import { NextResponse, type NextRequest } from "next/server";
import type { ErrorResponse } from "@/lib/types";

// One full round uses about 30 calls, and a whole class can share one school address.
// Checking on a photo is free and happens every few seconds, so it has its own count.
const LIMITS = { learn: 1500, check: 3000 };
const WINDOW_MS = 10 * 60 * 1000;

const visitors = new Map<string, { count: number; resetAt: number }>();

function refuse(error: string, status: number, headers?: HeadersInit) {
  return NextResponse.json({ error } satisfies ErrorResponse, { status, headers });
}

/**
 * Stops other websites and any one visitor from using up the Sarvam credits. Counts live in the
 * memory of each server, so this slows misuse down but is not an exact limit.
 */
export function proxy(request: NextRequest) {
  if (request.headers.get("sec-fetch-site") === "cross-site") return refuse("Please open VoiceEDU to learn.", 403);

  const now = Date.now();
  if (visitors.size > 5000) {
    for (const [key, visitor] of visitors) if (visitor.resetAt <= now) visitors.delete(key);
  }

  const kind = request.method === "GET" ? "check" : "learn";
  const address = request.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
  const key = `${kind} ${address}`;
  const visitor = visitors.get(key);
  if (!visitor || visitor.resetAt <= now) {
    visitors.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return NextResponse.next();
  }
  visitor.count += 1;
  if (visitor.count <= LIMITS[kind]) return NextResponse.next();

  return refuse("You have done a lot of learning. Take a short break and try again in 10 minutes.", 429, {
    "Retry-After": String(Math.ceil((visitor.resetAt - now) / 1000)),
  });
}

export const config = { matcher: "/api/:path*" };
