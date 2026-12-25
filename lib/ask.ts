import "server-only";
import { TRANSLATION } from "./notesText";
import { sarvam } from "./sarvam";

export const MAX_NOTES = 20_000;
/** Notes to learn from can hold a translation and the original. */
export const MAX_STUDY = 50_000;

const TWO_LANGUAGES = `
The notes come twice: first as the student wrote them, then, after ${TRANSLATION}, as a machine translation. That is one set of notes, so use each fact once. Take the meaning from the original and write it in the given language. The machine translation often picks the wrong word for a name, so check each one: in notes about planets, Mercury is the planet, never the metal. In Hindi that is बुध, not पारा, in Tamil புதன், not பாதரசம், and in Punjabi ਬੁੱਧ, not ਪਾਰਾ. Use the name that schools use in the given language.`;

export type Task = { name: string; system: string; schema: Record<string, unknown>; maxTokens: number };

class BadReplyError extends Error {
  name = "BadReplyError";
}

/** One strict JSON call to Sarvam 105B. A reply that fails the check is asked for again, up to three tries in all. */
export async function askSarvam<T>(
  task: Task,
  input: Record<string, unknown>,
  isValid: (reply: T) => boolean,
): Promise<T> {
  const translated = typeof input.notes === "string" && input.notes.includes(TRANSLATION);
  const system = translated ? task.system + TWO_LANGUAGES : task.system;
  for (let attempt = 0; attempt < 3; attempt++) {
    const response = await sarvam().chat.completionsV2({
      model: "sarvam-105b",
      messages: [
        { role: "system", content: system },
        { role: "user", content: JSON.stringify(input) },
      ],
      // Thinking tokens count toward max_tokens and can leave the reply empty, so thinking is off.
      reasoning_effort: "none",
      temperature: 0.3,
      max_tokens: task.maxTokens,
      response_format: {
        type: "json_schema",
        json_schema: { name: task.name, strict: true, schema: task.schema },
      },
    });
    try {
      const reply = JSON.parse(response.choices[0]?.message.content ?? "") as T;
      if (isValid(reply)) return reply;
    } catch {
      // Not JSON. Ask once more.
    }
  }
  throw new BadReplyError("Sarvam 105B did not return the agreed JSON");
}

export async function readJson(request: Request): Promise<Record<string, unknown>> {
  const body: unknown = await request.json().catch(() => null);
  return body && typeof body === "object" ? (body as Record<string, unknown>) : {};
}

/** Trimmed text within the limit, or null. */
export function textField(value: unknown, max: number): string | null {
  if (typeof value !== "string") return null;
  const text = value.trim();
  return text && text.length <= max ? text : null;
}
