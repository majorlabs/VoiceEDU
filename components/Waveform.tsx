"use client";

import { useEffect, useRef } from "react";

const BARS = 27;
const REST = "scaleY(0.09)";
const shape = (i: number) => 0.35 + 0.65 * Math.sin((Math.PI * (i + 0.5)) / BARS) * (i % 3 === 1 ? 0.7 : 1);

/** Rests as a dotted line, moves while the tutor speaks, and follows the real microphone level. */
export function Waveform({ speaking, analyser }: { speaking: boolean; analyser: AnalyserNode | null }) {
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const bars = [...(box.current?.children ?? [])] as HTMLElement[];
    if (!analyser) {
      bars.forEach((bar) => (bar.style.transform = REST));
      return;
    }
    const data = new Uint8Array(analyser.frequencyBinCount);
    let frame = 0;
    const draw = () => {
      analyser.getByteFrequencyData(data);
      bars.forEach((bar, i) => {
        const distance = Math.abs(i - (BARS - 1) / 2);
        const level = data[2 + Math.floor(distance * 1.6)] / 255;
        bar.style.transform = `scaleY(${Math.max(0.09, level)})`;
      });
      frame = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(frame);
  }, [analyser]);

  return (
    <div ref={box} data-dust aria-hidden className={`flex h-24 items-center gap-1.5 ${speaking ? "speaking" : ""}`}>
      {[...Array(BARS)].map((_, i) => (
        <span
          key={i}
          className="w-1.5 rounded-full"
          style={{ height: `${shape(i) * 100}%`, transform: REST,
            background: `color-mix(in oklab, var(--sandstone) ${Math.round(Math.abs(i / (BARS - 1) - 0.5) * 200)}%, var(--fg))`,
            animationDelay: `${-((i * 37) % 90) / 100}s` }}
        />
      ))}
    </div>
  );
}
