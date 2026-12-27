import { askSarvam, MAX_STUDY, readJson, textField } from "@/lib/ask";
import { isLanguageCode, languageName } from "@/lib/languages";
import { DRAFT_COUNT, QUESTION_COUNT, quizTask } from "@/lib/prompts/quiz";
import { badRequest, logFailure, sarvam, sarvamFailure } from "@/lib/sarvam";
import type { Question, QuizResponse } from "@/lib/types";

// Two questions in one are hard to answer out loud.
const ASKS_TWICE = /,? and (what|where|why|how|which|when|who)\b/i;

const MAX_ROUNDS = 3;
const APPLY_COUNT = 2;

type Draft = Omit<Question, "id">;

/** Sarvam 105B writes 8 questions, Sarvam Prism checks each one, and the student gets the best 5. */
export async function POST(request: Request) {
  const body = await readJson(request);
  const notes = textField(body.notes, MAX_STUDY);
  const topics = textList(body.topics, 6);
  if (!notes || !topics?.length) return badRequest("Find the topics in your notes first.");
  if (!isLanguageCode(body.language)) return badRequest("Pick the language of your notes.");

  const { language } = body;
  const weakTopics = textList(body.weakTopics, 6) ?? [];
  const asked = textList(body.previousQuestions, 10) ?? [];

  async function write(): Promise<Draft[]> {
    const { questions } = await askSarvam<{ questions: Draft[] }>(
      quizTask,
      { notes, topics, weak_topics: weakTopics, previous_questions: asked, language: languageName(language) },
      (reply) =>
        Array.isArray(reply.questions) &&
        reply.questions.length > 0 &&
        reply.questions.every((item) => item.question && item.model_answer && find(topics!, item.topic)),
    );
    return questions.slice(0, DRAFT_COUNT);
  }

  try {
    const checked: { item: Draft; score: number }[] = [];
    const good = () => checked.filter(({ score }) => score >= 0.5);
    for (let round = 0; round < MAX_ROUNDS && good().length < QUESTION_COUNT; round++) {
      const written = await write().catch((error) => {
        // With questions already in hand, a failed extra round must not cost the student the quiz.
        if (checked.length === 0) throw error;
        return null;
      });
      if (!written) break;
      asked.push(...written.map((item) => item.question));
      const scores = await check(notes, written);
      checked.push(
        ...written.map((item, index) => ({ item, score: ASKS_TWICE.test(item.question) ? 0 : scores[index] })),
      );
      // Short notes hold only a few facts, so a short quiz is right for them.
      if (written.length < QUESTION_COUNT && good().length > 0) break;
    }
    // A shorter quiz is better than a weak question, so those are only used if there is nothing else.
    const best = good().length
      ? withApply(spread(good(), topics, weakTopics))
      : checked.sort((a, b) => b.score - a.score).slice(0, QUESTION_COUNT);
    return Response.json({
      questions: best.map(({ item }, index) => ({
        ...item,
        topic: find(topics, item.topic)!,
        id: `q${index + 1}`,
      })),
    } satisfies QuizResponse);
  } catch (error) {
    return sarvamFailure("quiz", error);
  }
}

/** Keeps at least two everyday questions in the ones the student sees, when there are any to spare. */
function withApply<T extends { item: Draft }>(list: T[]): T[] {
  const chosen = list.slice(0, QUESTION_COUNT);
  const spare = list.slice(QUESTION_COUNT).filter(({ item }) => item.kind === "apply");
  while (spare.length > 0 && chosen.filter(({ item }) => item.kind === "apply").length < APPLY_COUNT) {
    const last = chosen.findLastIndex(({ item }) => item.kind === "recall");
    chosen[last] = spare.shift()!;
  }
  return chosen;
}

/** Puts weak topics first on a repeat round, and otherwise one question from each topic first. */
function spread<T extends { item: Draft }>(list: T[], topics: string[], weakTopics: string[]): T[] {
  const seen = new Set<string>();
  const isFirst = ({ item }: T) => {
    const topic = find(topics, item.topic)!;
    if (weakTopics.length > 0) return Boolean(find(weakTopics, topic));
    return !seen.has(topic) && Boolean(seen.add(topic));
  };
  const first = list.filter(isFirst);
  return [...first, ...list.filter((entry) => !first.includes(entry))];
}

/** What Sarvam Prism is asked about each question. A good question gets `wanted` on all of them. */
const CHECKS = [
  {
    id: "backed",
    wanted: true,
    ask: "Do the notes state its answer, with nothing in the notes against it?",
    criteria: {
      true: "The notes state the fact in the answer, in the same or other words.",
      false:
        "The answer adds, compares or works out something the notes do not state, clashes with a fact in the notes, or another item in the notes fits the question just as well.",
    },
  },
  {
    id: "told",
    wanted: false,
    ask: "Could a student who never read the notes work out the answer just from what the question says?",
    criteria: {
      true: "The question already states the fact asked for, in the same words or in other words, or it only asks the student to repeat, name or explain what it has just said. A student who never read the notes could answer from the question alone.",
      false:
        "The question gives a clue or describes something, but the fact asked for is missing from it, so the student has to know it.",
    },
  },
  {
    id: "exact",
    wanted: true,
    ask: "Is its answer correct for exactly what the question asks, word for word?",
    criteria: {
      true: "The answer is correct for the question exactly as worded, and it is the only thing in the notes that fits.",
      false:
        "The answer fits a slightly different question, mixes up two things, or something else in the notes fits the question equally well.",
    },
  },
  {
    id: "other",
    wanted: false,
    ask: "Could a careful student who knows the notes give a different answer that is also correct?",
    criteria: {
      true: "Another item in the notes fits the question equally well, or the question as worded has a different correct answer.",
      false: "The notes lead to only this answer.",
    },
  },
  {
    id: "yes_or_no",
    wanted: false,
    ask: "Is it a question that a student can answer with just yes or no, or by picking one of two choices it offers?",
    criteria: {
      true: "One word such as yes, no or one of the two choices is a full answer, so a guess is right half the time.",
      false: "It asks what, which, where, how, how much, why or who, so the student has to say a fact.",
    },
  },
];

/** Scores each question from 0 to 1 by its weakest check. One call holds them all, as marking shares the rate limit. */
async function check(notes: string, drafts: Draft[]): Promise<number[]> {
  const name = (index: number) => `question_${index + 1}`;
  const quiz = Object.fromEntries(
    drafts.map(({ question, model_answer }, index) => [name(index), { question, answer: model_answer }]),
  );
  const questions = Object.fromEntries(
    drafts.flatMap((_, index) =>
      CHECKS.map(({ id, ask, criteria }) => [
        `${id}_${index}`,
        { type: "noul" as const, instructions: `Look only at ${name(index)} in the quiz. ${ask}`, criteria },
      ]),
    ),
  );
  try {
    const { answers } = await sarvam().decisions.create({ model: "sarvam-prism", state: { notes, quiz }, questions });
    return drafts.map((_, index) =>
      Math.min(
        ...CHECKS.map(({ id, wanted }) => {
          const answer = answers[`${id}_${index}`];
          if (!answer || !("noul" in answer)) return 1;
          return wanted ? answer.noul : 1 - answer.noul;
        }),
      ),
    );
  } catch (error) {
    logFailure("quiz check", error);
    // The check is an extra. If it is not available, the student still gets the quiz.
    return drafts.map(() => 1);
  }
}

/** The topic with this name, whatever its capitals and spaces. */
function find(topics: string[], name: string): string | undefined {
  const plain = (text: string) => text?.trim().toLowerCase();
  return topics.find((topic) => plain(topic) === plain(name));
}

function textList(value: unknown, maxItems: number): string[] | null {
  if (!Array.isArray(value) || value.length > maxItems) return null;
  const items = value.map((item) => textField(item, 1000));
  return items.includes(null) ? null : (items as string[]);
}
