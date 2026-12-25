import type { ErrorResponse } from "./types";

const GIVE_UP_MS = 3 * 60 * 1000;

export class ApiError extends Error {
  /** `mayPass` is true for a lost connection or a busy server, where the same call can work a moment later. */
  constructor(
    message: string,
    readonly mayPass: boolean,
  ) {
    super(message);
  }
}

/** Calls one of our API routes and throws its friendly message if it fails. */
export async function callApi<T>(path: string, init: RequestInit = {}, giveUpMs = GIVE_UP_MS): Promise<T> {
  const stop = new AbortController();
  const leave = () => stop.abort();
  if (init.signal?.aborted) leave();
  init.signal?.addEventListener("abort", leave);
  let late = false;
  const timer = setTimeout(() => {
    late = true;
    stop.abort();
  }, giveUpMs);

  try {
    const response = await fetch(path, { ...init, signal: stop.signal });
    const body: unknown = await response.json().catch(() => null);
    if (late) throw new Error();
    if (!response.ok || body === null) {
      throw new ApiError(
        (body as ErrorResponse | null)?.error ?? "Something went wrong. Please try again.",
        response.status >= 500 || response.status === 429,
      );
    }
    return body as T;
  } catch (error) {
    if (error instanceof ApiError || init.signal?.aborted) throw error;
    throw new ApiError(
      late ? "That took too long. Please try again." : "You seem to be offline. Check your connection and try again.",
      true,
    );
  } finally {
    clearTimeout(timer);
    init.signal?.removeEventListener("abort", leave);
  }
}

export function postJson<T>(path: string, body: unknown): Promise<T> {
  return callApi<T>(path, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
}
