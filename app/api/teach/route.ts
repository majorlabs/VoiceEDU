import { askSarvam, readJson } from "@/lib/ask";
import { teachTask } from "@/lib/prompts/hint";
import { questionFields } from "@/lib/questionFields";
import { badRequest, sarvamFailure } from "@/lib/sarvam";
import type { TeachResponse } from "@/lib/types";

/** Teaches the answer with Sarvam 105B when a student says they do not know it. */
export async function POST(request: Request) {
  const fields = questionFields(await readJson(request));
  if (!fields) return badRequest("That answer could not be explained.");

  try {
    const { explanation } = await askSarvam<TeachResponse>(teachTask, fields, (reply) => Boolean(reply.explanation));
    return Response.json({ explanation } satisfies TeachResponse);
  } catch (error) {
    return sarvamFailure("teach", error);
  }
}
