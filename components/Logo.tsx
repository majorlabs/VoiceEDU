import Link from "next/link";

/** Five voice bars that hang in the shape of a V. */
export function Logo() {
  return (
    <Link href="/" className="inline-flex min-h-11 items-center gap-2.5 text-xl font-bold tracking-tight">
      <svg aria-hidden width="28" height="24" viewBox="0 0 42 36" fill="currentColor" className="text-sandstone in-[.paper]:text-bronze">
        {[13, 24, 35, 24, 13].map((height, i) => (
          <rect key={i} x={i * 9} width="6" height={height} rx="3" />
        ))}
      </svg>
      VoiceEDU
    </Link>
  );
}
