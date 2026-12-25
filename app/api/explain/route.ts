import { askSarvam, MAX_NOTES, readJson, textField } from "@/lib/ask";
import { isLanguageCode, languageName } from "@/lib/languages";
import { explainTask } from "@/lib/prompts/explain";
import { badRequest, sarvamFailure } from "@/lib/sarvam";
import type { ExplainResponse } from "@/lib/types";

/** Explains a wrong answer in two sentences with Sarvam 105B. */
export async function POST(request: Request) {
  const body = await readJson(request);
  const notes = textField(body.notes, MAX_NOTES);
  const question = textField(body.question, 1000);
  const modelAnswer = textField(body.modelAnswer, 1000);
  const answer = textField(body.answer, 2000);
  if (!notes || !question || !modelAnswer || !answer || !isLanguageCode(body.language)) {
    return badRequest("That answer could not be explained.");
  }

  try {
    const reply = await askSarvam<ExplainResponse>(
      explainTask,
      {
        notes,
        question,
        model_answer: modelAnswer,
        student_answer: answer,
        language: languageName(body.language),
      },
      (item) => Boolean(item.explanation) && typeof item.notes_line === "string",
    );
    return Response.json(reply satisfies ExplainResponse);
  } catch (error) {
    return sarvamFailure("explain", error);
  }
}
