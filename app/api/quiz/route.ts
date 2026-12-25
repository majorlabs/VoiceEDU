import { askSarvam, MAX_STUDY, readJson, textField } from "@/lib/ask";
import { isLanguageCode, languageName } from "@/lib/languages";
import { QUESTION_COUNT, quizTask } from "@/lib/prompts/quiz";
import { badRequest, sarvam, sarvamFailure } from "@/lib/sarvam";
import type { Question, QuizResponse } from "@/lib/types";

const ASKS_TWICE = /,? and (what|where|why|how|which|when|who)\b/i;

// A yes or no question can be answered with a guess.
const YES_OR_NO = /(^|, )(is|are|was|were|can|could|do|does|did|will|would|should|has|have) /i;

const MAX_ROUNDS = 3;

type Draft = Omit<Question, "id">;

/** Writes 5 questions with Sarvam 105B, and has Sarvam Prism check each one against the notes. */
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
    let replies = 0;
    const { questions } = await askSarvam<{ questions: Draft[] }>(
      quizTask,
      { notes, topics, weak_topics: weakTopics, previous_questions: asked, language: languageName(language) },
      (reply) =>
        // A question that asks two things, or only yes or no, is poor practice out loud, so the first reply gets one more try.
        (++replies > 1 ||
          !reply.questions?.some((item) => ASKS_TWICE.test(item.question) || YES_OR_NO.test(item.question))) &&
        Array.isArray(reply.questions) &&
        reply.questions.length >= QUESTION_COUNT &&
        reply.questions.every((item) => item.question && item.model_answer && find(topics!, item.topic)),
    );
    return questions.slice(0, QUESTION_COUNT);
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
      checked.push(...(await Promise.all(written.map(async (item) => ({ item, score: await support(notes, item) })))));
    }
    // Best first, so a question the notes do not back is only used if there is nothing better.
    const best = [...good(), ...checked.filter(({ score }) => score < 0.5).sort((a, b) => b.score - a.score)];
    return Response.json({
      questions: best.slice(0, QUESTION_COUNT).map(({ item }, index) => ({
        ...item,
        topic: find(topics, item.topic)!,
        id: `q${index + 1}`,
      })),
    } satisfies QuizResponse);
  } catch (error) {
    return sarvamFailure("quiz", error);
  }
}

/** How sure Sarvam Prism is, from 0 to 1, that the notes back the answer to this question. */
async function support(notes: string, { question, model_answer }: Draft): Promise<number> {
  try {
    const { answers } = await sarvam().decisions.create({
      model: "sarvam-prism",
      state: { notes, question, answer: model_answer },
      questions: {
        backed: {
          type: "noul",
          instructions: "Do the notes state this answer to the question, with nothing in the notes against it?",
          criteria: {
            true: "The notes state the fact in the answer, in the same or other words.",
            false:
              "The answer adds, compares or works out something the notes do not state, clashes with a fact in the notes, or another item in the notes fits the question just as well.",
          },
        },
      },
    });
    return answers.backed && "noul" in answers.backed ? answers.backed.noul : 1;
  } catch {
    // The check is an extra. If it is not available, the student still gets the quiz.
    return 1;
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
