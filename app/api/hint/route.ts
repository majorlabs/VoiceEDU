import { askSarvam, readJson } from "@/lib/ask";
import { hintTask } from "@/lib/prompts/hint";
import { questionFields } from "@/lib/questionFields";
import { badRequest, sarvamFailure } from "@/lib/sarvam";
import type { HintResponse } from "@/lib/types";

/** True if the hint says a longer word from the answer that the question did not already say. */
function givesAway(hint: string, fields: { question: string; model_answer: string }): boolean {
  const words = (text: string) => text.toLowerCase().match(/[\p{L}\p{M}]{5,}/gu) ?? [];
  const asked = new Set(words(fields.question));
  const secret = new Set(words(fields.model_answer).filter((word) => !asked.has(word)));
  return words(hint).some((word) => secret.has(word));
}

/** Gives a clue with Sarvam 105B, without giving the answer away. */
export async function POST(request: Request) {
  const fields = questionFields(await readJson(request));
  if (!fields) return badRequest("We could not find a hint for that question.");

  try {
    let replies = 0;
    const { hint } = await askSarvam<HintResponse>(
      hintTask,
      fields,
      // A hint that gives the answer away is asked for once more.
      (reply) => Boolean(reply.hint) && (++replies > 1 || !givesAway(reply.hint, fields)),
    );
    return Response.json({ hint } satisfies HintResponse);
  } catch (error) {
    return sarvamFailure("hint", error);
  }
}
