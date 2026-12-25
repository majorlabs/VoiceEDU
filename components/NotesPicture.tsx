const WAVE = [14, 30, 52, 88, 60, 112, 150, 96, 180, 132, 210, 158, 104, 172, 120, 78, 136, 92, 54, 70, 38, 22];

/** A page of handwritten notes with a voice wave coming out of it. */
export function NotesPicture({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 560 440" className={`overflow-visible ${className ?? ""}`}>
      <defs>
        <linearGradient id="sheet" x2="1" y2="1">
          <stop stopColor="#fffdf7" />
          <stop offset="1" stopColor="#d9cdb4" />
        </linearGradient>
        <linearGradient id="voice" gradientUnits="userSpaceOnUse" x1="330" x2="560">
          <stop stopColor="#f4efe4" />
          <stop offset="1" stopColor="#d2b97f" />
        </linearGradient>
        <radialGradient id="light">
          <stop stopColor="#a98b52" stopOpacity="0.5" />
          <stop offset="1" stopColor="#a98b52" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="350" cy="280" rx="210" ry="170" fill="url(#light)" />
      <g transform="rotate(-7 210 220)">
        <rect x="50" y="14" width="300" height="392" rx="5" fill="url(#sheet)" style={{ filter: "drop-shadow(12px 18px 16px #000b)" }} />
        {[...Array(11)].map((_, i) => (
          <path key={i} d={`M50 ${82 + i * 29}H350`} stroke="#cdbf9f" />
        ))}
        <path d="M88 14V406" stroke="#a98b52" />
        <g fill="#14110d" fontFamily="var(--font-handwriting)" fontSize="27">
          <text x="102" y="74" fontSize="38" fontWeight="700">
            Photosynthesis
          </text>
          <text x="102" y="106">leaf makes the food</text>
          <text x="102" y="135">needs light + water</text>
          <text x="102" y="164">CO₂ enters by stomata</text>
        </g>
        <path d="M100 172q50 7 176 1" stroke="#14110d" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        <g fill="none" stroke="#14110d" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M112 352C104 268 156 214 250 206C252 292 206 354 112 352Z" />
          <path d="M96 370C136 318 180 268 232 224M140 318L136 276M172 284L170 242M152 306L198 306M188 266L226 262" />
        </g>
      </g>
      {WAVE.map((height, i) => (
        <rect
          key={i}
          className="breathe"
          style={{ animationDelay: `${i * -170}ms` }}
          x={246 + i * 14.5}
          y={288 - height / 2}
          width="8.5"
          height={height}
          rx="4.25"
          fill="url(#voice)"
          stroke="#080706"
          strokeWidth="5"
          paintOrder="stroke"
        />
      ))}
    </svg>
  );
}
