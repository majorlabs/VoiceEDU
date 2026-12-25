import "server-only";
import { sarvam } from "./sarvam";

export const MAX_NOTES = 20_000;

export type Task = { name: string; system: string; schema: Record<string, unknown>; maxTokens: number };

export class BadReplyError extends Error {
  name = "BadReplyError";
}

/** One strict JSON call to Sarvam 105B. A reply that fails the check is asked for again, up to three tries in all. */
export async function askSarvam<T>(
  task: Task,
  input: Record<string, unknown>,
  isValid: (reply: T) => boolean,
): Promise<T> {
  for (let attempt = 0; attempt < 3; attempt++) {
    const response = await sarvam().chat.completionsV2({
      model: "sarvam-105b",
      messages: [
        { role: "system", content: task.system },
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

