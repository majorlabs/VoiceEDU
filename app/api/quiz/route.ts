import { askSarvam, MAX_STUDY, readJson, textField } from "@/lib/ask";
import { isLanguageCode, languageName } from "@/lib/languages";
import { QUESTION_COUNT, quizTask } from "@/lib/prompts/quiz";
import { badRequest, sarvamFailure } from "@/lib/sarvam";
import type { QuizResponse } from "@/lib/types";

const ASKS_TWICE = /,? and (what|where|why|how|which|when|who)\b/i;

// A yes or no question can be answered with a guess.
const YES_OR_NO = /(^|, )(is|are|was|were|can|could|do|does|did|will|would|should|has|have) /i;

/** Writes 5 questions with Sarvam 105B. */
export async function POST(request: Request) {
  const body = await readJson(request);
  const notes = textField(body.notes, MAX_STUDY);
  const topics = textList(body.topics, 6);
  if (!notes || !topics?.length) return badRequest("Find the topics in your notes first.");
  if (!isLanguageCode(body.language)) return badRequest("Pick the language of your notes.");

  let replies = 0;
  try {
    const { questions } = await askSarvam<QuizResponse>(
      quizTask,
      {
        notes,
        topics,
        weak_topics: textList(body.weakTopics, 6) ?? [],
        previous_questions: textList(body.previousQuestions, 10) ?? [],
        language: languageName(body.language),
      },
      (reply) =>
        // A question that asks two things, or only yes or no, is poor practice out loud, so the first reply gets one more try.
        (++replies > 1 ||
          !reply.questions?.some((item) => ASKS_TWICE.test(item.question) || YES_OR_NO.test(item.question))) &&
        Array.isArray(reply.questions) &&
        reply.questions.length >= QUESTION_COUNT &&
        reply.questions.every((item) => item.question && item.model_answer && find(topics, item.topic)),
    );
    return Response.json({
      questions: questions.slice(0, QUESTION_COUNT).map((item, index) => ({
        ...item,
        topic: find(topics, item.topic)!,
        id: `q${index + 1}`,
      })),
    } satisfies QuizResponse);
  } catch (error) {
    return sarvamFailure("quiz", error);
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
