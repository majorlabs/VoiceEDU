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
      fetch: fetchSarvam,
    });
  }
  return client;
}

/**
 * A spent budget comes back as 429, like a busy moment, but waiting never clears it.
 * Passing it on as 402 stops the SDK from trying again and gives the student the right message.
 */
async function fetchSarvam(...request: Parameters<typeof fetch>): Promise<Response> {
  const response = await fetch(...request);
  if (response.status !== 429) return response;
  const body = await response.text();
  const status = body.includes("seat_budget_exhausted_error") ? 402 : 429;
  return new Response(body, { status, headers: response.headers });
}

export function badRequest(error: string, status = 400) {
  return Response.json({ error } satisfies ErrorResponse, { status });
}

/** Sarvam's own name for what went wrong. Most services put it inside `error`, Document AI does not. */
function errorCode(error: SarvamAIError): string | undefined {
  const body = error.body as { code?: unknown; error?: { code?: unknown } } | null | undefined;
  const code = body?.error?.code ?? body?.code;
  return typeof code === "string" ? code : undefined;
}

/** Logs what Sarvam support asks for. The message is left out, as it can repeat the student's words. */
export function logFailure(route: string, error: unknown) {
  const failure = error instanceof SarvamAIError ? error : undefined;
  console.error("Sarvam call failed", {
    route,
    status: failure?.statusCode ?? null,
    code: (failure && errorCode(failure)) ?? null,
    requestId: failure?.requestId ?? null,
    name: error instanceof Error ? error.name : "unknown",
  });
}

/** True if Sarvam turned down what we sent, so the same call would fail again. */
export function isRefused(error: unknown): error is SarvamAIError {
  return error instanceof SarvamAIError && [400, 404, 413, 422].includes(error.statusCode ?? 0);
}

/** Turns a failed Sarvam call into a friendly message. `refused` is what to say if Sarvam turned down the input. */
export function sarvamFailure(route: string, error: unknown, refused?: string) {
  const upstream = error instanceof SarvamAIError ? error.statusCode : undefined;
  logFailure(route, error);

  if (upstream === 402) {
    return badRequest("VoiceEDU has run out of Sarvam credits. Please try again later.", 402);
  }
  if (upstream === 429) {
    return badRequest("VoiceEDU is busy right now. Wait a few seconds and try again.", 429);
  }
  if (upstream === 401 || upstream === 403 || !process.env.SARVAM_API_KEY) {
    return badRequest("VoiceEDU is not connected to Sarvam yet. The API key needs a check.", 403);
  }
  if (isRefused(error)) {
    return badRequest(refused ?? "Sarvam could not finish that. Please try again.", 422);
  }
  return badRequest("Sarvam could not finish that. Please try again.", 502);
}
