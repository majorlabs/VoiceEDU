import { MAX_NOTES, textField } from "./ask";
import { isLanguageCode, languageName } from "./languages";

/** The checked facts about one question, ready for a Sarvam 105B prompt. Null if any is missing. */
export function questionFields(body: Record<string, unknown>) {
  const notes = textField(body.notes, MAX_NOTES);
  const question = textField(body.question, 1000);
  const modelAnswer = textField(body.modelAnswer, 1000);
  if (!notes || !question || !modelAnswer || !isLanguageCode(body.language)) return null;
  return { notes, question, model_answer: modelAnswer, language: languageName(body.language) };
}
