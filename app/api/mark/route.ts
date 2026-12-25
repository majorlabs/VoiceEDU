import { MAX_STUDY, readJson, textField } from "@/lib/ask";
import { badRequest, sarvam, sarvamFailure } from "@/lib/sarvam";
import type { MarkResponse } from "@/lib/types";

/** Marks one answer with Sarvam Prism. */
export async function POST(request: Request) {
  const body = await readJson(request);
  const notes = textField(body.notes, MAX_STUDY);
  const question = textField(body.question, 1000);
  const modelAnswer = textField(body.modelAnswer, 1000);
  const answer = textField(body.answer, 2000);
  if (!notes || !question || !modelAnswer) return badRequest("That question could not be found.");
  if (!answer) return badRequest("Say or type an answer first.");

  try {
    const result = await sarvam().decisions.create({
      model: "sarvam-prism",
      state: { notes, question, model_answer: modelAnswer, student_answer: answer },
      questions: {
        correct: {
          type: "noul",
          instructions:
            "Is the student answer a correct answer to the question, judged by the notes and the model answer?",
          criteria: {
            true: "It answers the question correctly. Different words, short answers, spoken filler and other correct facts from the notes are fine.",
            false:
              "It is wrong, contradicts the notes, does not answer the question, or says they do not know.",
          },
        },
      },
    });
    const correct = result.answers.correct;
    if (!correct || !("noul" in correct)) throw new Error("Prism returned no probability");
    return Response.json({
      correct: correct.noul >= 0.5,
      probability: correct.noul,
    } satisfies MarkResponse);
  } catch (error) {
    return sarvamFailure("mark", error);
  }
}
