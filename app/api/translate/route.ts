import { MAX_NOTES, readJson, textField } from "@/lib/ask";
import { isLanguageCode } from "@/lib/languages";
import { badRequest, sarvam, sarvamFailure } from "@/lib/sarvam";
import type { TranslateResponse } from "@/lib/types";

// Mayura takes 1,000 characters at a time. A little room is left for safety.
const CHUNK = 900;
const AT_ONCE = 2;

/** Translates the notes with Mayura, one paragraph at a time so the layout stays the same. */
export async function POST(request: Request) {
  const body = await readJson(request);
  const text = textField(body.text, MAX_NOTES);
  if (!text) return badRequest("Add some notes first. Very long notes need to be split up.");
  const { from, to } = body;
  if (!isLanguageCode(from) || !isLanguageCode(to)) return badRequest("Pick a language.");

  const lines = text.split("\n").map((line) => splitLine(line.trim()));
  const pieces = lines.flat();
  const translated: string[] = [];
  try {
    for (let i = 0; i < pieces.length; i += AT_ONCE) {
      const replies = await Promise.all(
        pieces.slice(i, i + AT_ONCE).map(async (input) => {
          // A line with no letters, such as a sum, stays as it is.
          if (!/\p{L}/u.test(input)) return input;
          const reply = await sarvam().text.translate(
            {
              input,
              source_language_code: from,
              target_language_code: to,
              model: "mayura:v1",
              mode: "formal",
            },
            // Long notes need many calls, so wait out the rate limit instead of losing the work.
            { maxRetries: 4 },
          );
          return reply.translated_text;
        }),
      );
      translated.push(...replies);
    }
  } catch (error) {
    return sarvamFailure("translate", error);
  }

  let next = 0;
  const result = lines.map((line) => line.map(() => translated[next++]).join(" ")).join("\n");
  return Response.json({ text: result } satisfies TranslateResponse);
}

/** Splits a long line at the ends of sentences, or at a space if a sentence is very long. */
function splitLine(line: string): string[] {
  const pieces: string[] = [];
  let rest = line;
  while (rest.length > CHUNK) {
    const part = rest.slice(0, CHUNK);
    const stop = Math.max(part.lastIndexOf(". "), part.lastIndexOf("। "), part.lastIndexOf("? "));
    const cut = stop > 0 ? stop + 1 : part.lastIndexOf(" ") > 0 ? part.lastIndexOf(" ") : CHUNK;
    pieces.push(rest.slice(0, cut).trim());
    rest = rest.slice(cut).trim();
  }
  return rest ? [...pieces, rest] : pieces;
}
