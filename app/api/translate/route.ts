import { MAX_NOTES, readJson, textField } from "@/lib/ask";
import { isLanguageCode, type LanguageCode } from "@/lib/languages";
import { badRequest, sarvam, sarvamFailure } from "@/lib/sarvam";
import type { TranslateResponse } from "@/lib/types";

// Mayura takes 1,000 characters at a time. A little room is left for safety.
const CHUNK = 900;
const AT_ONCE = 2;
const DIVIDER = " | ";

/** Translates the notes with Mayura and keeps every line in its place. */
export async function POST(request: Request) {
  const body = await readJson(request);
  const text = textField(body.text, MAX_NOTES);
  if (!text) return badRequest("Add some notes first. Very long notes need to be split up.");
  const { from, to } = body;
  if (!isLanguageCode(from) || !isLanguageCode(to)) return badRequest("Pick a language.");
  if (from === to) return Response.json({ text } satisfies TranslateResponse);

  const lines = text.split("\n").map((line) => splitLine(line.trim()));
  // A piece with no letters, such as a sum, stays as it is.
  const pieces = lines.flat();
  const words = pieces.filter((piece) => /\p{L}/u.test(piece));
  const done = new Map<string, string>();

  try {
    await eachPair(group([...new Set(words)]), async (inputs) => {
      const outputs = (await translate(inputs.join(DIVIDER), from, to)).split("|").map((output) => output.trim());
      if (outputs.length !== inputs.length) return;
      inputs.forEach((input, i) => {
        if (outputs[i] && sameNumbers(input, outputs[i])) done.set(input, outputs[i]);
      });
    });
    // Lines that came back joined up, or with a changed number, are translated again by themselves.
    await eachPair(
      [...new Set(words)].filter((word) => !done.has(word)),
      async (word) => {
        done.set(word, await translate(word, from, to));
      },
    );
  } catch (error) {
    return sarvamFailure("translate", error);
  }

  const result = lines.map((line) => line.map((piece) => done.get(piece) ?? piece).join(" ")).join("\n");
  return Response.json({ text: result } satisfies TranslateResponse);
}

async function translate(input: string, from: LanguageCode, to: LanguageCode): Promise<string> {
  const reply = await sarvam().text.translate(
    { input, source_language_code: from, target_language_code: to, model: "mayura:v1", mode: "formal" },
    // Long notes need several calls, so wait out the rate limit instead of losing the work.
    { maxRetries: 4 },
  );
  return reply.translated_text;
}

async function eachPair<T>(items: T[], work: (item: T) => Promise<void>) {
  for (let i = 0; i < items.length; i += AT_ONCE) await Promise.all(items.slice(i, i + AT_ONCE).map(work));
}

/** Puts short lines together, so that a page needs a few calls and Mayura sees the lines around each one. */
function group(pieces: string[]): string[][] {
  const groups: string[][] = [];
  let size = Infinity;
  for (const piece of pieces) {
    // A line that has the divider in it would be cut in the wrong place, so it goes alone later.
    if (piece.includes("|")) continue;
    size += piece.length + DIVIDER.length;
    if (size > CHUNK) {
      groups.push([]);
      size = piece.length;
    }
    groups.at(-1)!.push(piece);
  }
  return groups;
}

/** True if both lines have the same numbers, whichever digits they are written in. */
function sameNumbers(before: string, after: string): boolean {
  const numbers = (line: string) =>
    (line.match(/\p{Nd}+(?:\.\p{Nd}+)?/gu) ?? [])
      .map((number) => number.replace(/\p{Nd}/gu, plainDigit))
      .sort()
      .join(" ");
  return numbers(before) === numbers(after);
}

/** Every script keeps its ten digits in a row, so counting back to the first one gives the value. */
function plainDigit(digit: string): string {
  const code = digit.codePointAt(0)!;
  let value = 0;
  while (value < 9 && /\p{Nd}/u.test(String.fromCodePoint(code - value - 1))) value++;
  return String(value);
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
