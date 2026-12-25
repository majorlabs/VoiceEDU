import "server-only";
import { SarvamAIClient, SarvamAIError } from "sarvamai";
import type { ErrorResponse } from "./types";

let client: SarvamAIClient | undefined;

export function sarvam(): SarvamAIClient {
  if (!client) {
    const apiSubscriptionKey = process.env.SARVAM_API_KEY;
    if (!apiSubscriptionKey) throw new Error("SARVAM_API_KEY is not set");
    client = new SarvamAIClient({
      apiSubscriptionKey,
      baseUrl: process.env.SARVAM_API_BASE || undefined,
      // Waits and tries again when Sarvam is busy (429) or briefly down. 402 is never retried.
      maxRetries: 3,
      timeoutInSeconds: 60,
    });
  }
  return client;
}

export function badRequest(error: string, status = 400) {
  return Response.json({ error } satisfies ErrorResponse, { status });
}

/** Turns a failed Sarvam call into a friendly message. Logs no key and no student text. */
export function sarvamFailure(route: string, error: unknown) {
  const upstream = error instanceof SarvamAIError ? error.statusCode : undefined;
  const name = error instanceof Error ? error.name : "unknown";
  console.error("Sarvam call failed", { route, status: upstream ?? null, name });

  if (upstream === 402) {
    return badRequest("VoiceEDU has run out of Sarvam credits. Please try again later.", 402);
  }
  if (upstream === 429) {
    return badRequest("VoiceEDU is busy right now. Wait a few seconds and try again.", 429);
  }
  if (upstream === 401 || upstream === 403 || !process.env.SARVAM_API_KEY) {
    return badRequest("VoiceEDU is not connected to Sarvam yet. The API key needs a check.", 503);
  }
  return badRequest("Sarvam could not finish that. Please try again.", 502);
}
