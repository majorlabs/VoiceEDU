const WAVE = [14, 30, 52, 88, 60, 112, 150, 96, 180, 132, 210, 158, 104, 172, 120, 78, 136, 92, 54, 70, 38, 22];

/** A page of handwritten notes with a voice wave coming out of it. */
export function NotesPicture({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 560 440" className={className}>
      <g transform="rotate(-7 210 220)">
        <rect x="62" y="26" width="300" height="392" rx="6" fill="#4a4a4a" />
        <rect x="50" y="14" width="300" height="392" rx="6" fill="#fff" />
        {[...Array(11)].map((_, i) => (
          <path key={i} d={`M50 ${82 + i * 29}H350`} stroke="#dcdcdc" />
        ))}
        <path d="M88 14V406" stroke="#bdbdbd" />
        <g fill="#0a0a0a" fontFamily="var(--font-handwriting)" fontSize="27">
          <text x="102" y="74" fontSize="38" fontWeight="700">
            Photosynthesis
          </text>
          <text x="102" y="106">leaf makes the food</text>
          <text x="102" y="135">needs light + water</text>
          <text x="102" y="164">CO₂ enters by stomata</text>
        </g>
        <path d="M100 172q50 7 176 1" stroke="#0a0a0a" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        <g fill="none" stroke="#0a0a0a" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M112 352C104 268 156 214 250 206C252 292 206 354 112 352Z" />
          <path d="M96 370C136 318 180 268 232 224M140 318L136 276M172 284L170 242M152 306L198 306M188 266L226 262" />
        </g>
      </g>
      {WAVE.map((height, i) => (
        <rect
          key={i}
          x={246 + i * 14.5}
          y={288 - height / 2}
          width="8.5"
          height={height}
          rx="4.25"
          fill="#fff"
          stroke="#0a0a0a"
          strokeWidth="5"
          paintOrder="stroke"
        />
      ))}
    </svg>
  );
}
