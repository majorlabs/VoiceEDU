import type { NextRequest } from "next/server";
import { isLanguageCode } from "@/lib/languages";
import { badRequest, isRefused, sarvam, sarvamFailure } from "@/lib/sarvam";
import type { ListenResponse } from "@/lib/types";

const MAX_BYTES = 4 * 1024 * 1024;

/** Turns one spoken answer (under 30 seconds) into text with Saaras. */
export async function POST(request: NextRequest) {
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return badRequest("Send a recording of your answer.");
  }

  const audio = form.get("audio");
  const language = form.get("language");

  if (!(audio instanceof File) || audio.size === 0) {
    return badRequest("Send a recording of your answer.");
  }
  if (audio.size > MAX_BYTES) return badRequest("That recording is too long. Keep it under 30 seconds.", 413);
  if (language !== "unknown" && !isLanguageCode(language)) return badRequest("Pick a language.");

  // Browsers send types such as "audio/webm;codecs=opus". Keep only the container type.
  const type = audio.type.split(";")[0] || "audio/webm";
  const file = new File([audio], type === "audio/mp4" ? "answer.m4a" : "answer.webm", { type });

  try {
    const result = await sarvam().speechToText.transcribe({
      file,
      model: "saaras:v4",
      mode: "transcribe",
      language_code: language,
    });
    return Response.json({
      transcript: result.transcript,
      languageCode: result.language_code ?? null,
    } satisfies ListenResponse);
  } catch (error) {
    const tooLong = isRefused(error) && /duration/i.test(JSON.stringify(error.body));
    return sarvamFailure(
      "listen",
      error,
      tooLong
        ? "That recording is too long. Keep it under 30 seconds."
        : "We did not hear anything. Try again, or type your answer.",
    );
  }
}
