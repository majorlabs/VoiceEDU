import type { LanguageCode } from "./languages";
import type { ErrorResponse } from "./types";

/** Asks Bulbul to say something, and returns the audio. */
export async function fetchSpeech(text: string, language: LanguageCode): Promise<Blob> {
  const response = await fetch("/api/speak", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ text, language }),
    signal: AbortSignal.timeout(60_000),
  }).catch(() => null);
  if (!response?.ok) {
    const body = (await response?.json().catch(() => null)) as ErrorResponse | null | undefined;
    throw new Error(body?.error ?? "We could not play the sound. You can read the question instead.");
  }
  return response.blob();
}
