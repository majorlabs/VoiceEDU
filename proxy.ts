import { NextResponse, type NextRequest } from "next/server";
import type { ErrorResponse } from "@/lib/types";

// One full round uses about 30 calls. A class on one school network shares an address, so leave plenty of room.
const LIMIT = 600;
const WINDOW_MS = 10 * 60 * 1000;

const visitors = new Map<string, { count: number; resetAt: number }>();

/**
 * Stops one visitor from using up the Sarvam credits. Counts live in the memory of each server,
 * so this slows misuse down but is not an exact limit.
 */
export function proxy(request: NextRequest) {
  // Checking on a photo is free, and the app does it every few seconds.
  if (request.method === "GET") return NextResponse.next();

  const now = Date.now();
  if (visitors.size > 5000) {
    for (const [key, visitor] of visitors) if (visitor.resetAt <= now) visitors.delete(key);
  }

  const address = request.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
  const visitor = visitors.get(address);
  if (!visitor || visitor.resetAt <= now) {
    visitors.set(address, { count: 1, resetAt: now + WINDOW_MS });
    return NextResponse.next();
  }
  visitor.count += 1;
  if (visitor.count <= LIMIT) return NextResponse.next();

  return NextResponse.json(
    { error: "You have done a lot of learning. Take a short break and try again in 10 minutes." } satisfies ErrorResponse,
    { status: 429, headers: { "Retry-After": String(Math.ceil((visitor.resetAt - now) / 1000)) } },
  );
}

export const config = { matcher: "/api/:path*" };
