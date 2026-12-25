import type { ErrorResponse } from "./types";

const GIVE_UP_MS = 3 * 60 * 1000;

/** Calls one of our API routes and throws its friendly message if it fails. */
export async function callApi<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(path, { signal: AbortSignal.timeout(GIVE_UP_MS), ...init });
  } catch (error) {
    if (init?.signal?.aborted) throw error;
    if ((error as Error).name === "TimeoutError") throw new Error("That took too long. Please try again.");
    throw new Error("You seem to be offline. Check your connection and try again.");
  }
  const body: unknown = await response.json().catch(() => null);
  if (!response.ok || body === null) {
    throw new Error((body as ErrorResponse | null)?.error ?? "Something went wrong. Please try again.");
  }
  return body as T;
}

export function postJson<T>(path: string, body: unknown): Promise<T> {
  return callApi<T>(path, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
}
