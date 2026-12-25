import type { SarvamAI } from "sarvamai";
import { readJson, textField } from "@/lib/ask";
import { isLanguageCode } from "@/lib/languages";
import { badRequest, sarvam, sarvamFailure } from "@/lib/sarvam";
import { VOICES } from "@/lib/voices";

const MAX_CHARACTERS = 2500;

/** Says a question or an explanation out loud with Bulbul. Returns MP3 audio. */
export async function POST(request: Request) {
  const body = await readJson(request);
  const text = textField(body.text, MAX_CHARACTERS);
  if (!text) return badRequest("There is nothing to read out.");
  if (!isLanguageCode(body.language)) return badRequest("Pick a language.");

  try {
    const { audios } = await sarvam().textToSpeech.convert({
      text,
      model: "bulbul:v4-flash",
      language_code: body.language,
      // The newest voices are live but missing from the SDK types until 1.1.26.
      speaker: VOICES[body.language] as SarvamAI.TextToSpeechSpeaker,
      output_audio_codec: "mp3",
    });
    if (!audios[0]) throw new Error("Bulbul returned no audio");
    return new Response(Buffer.from(audios[0], "base64"), {
      headers: { "content-type": "audio/mpeg", "cache-control": "no-store" },
    });
  } catch (error) {
    return sarvamFailure("speak", error);
  }
}
