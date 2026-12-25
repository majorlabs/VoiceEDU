"use client";

import { useEffect, useRef } from "react";

export type DustState = "drift" | "scan" | "speak" | "listen" | "gather" | "right" | "wrong" | "settle";

const ON_DARK = ["#ebddbd", "#d2b97f", "#a98b52"];
const ON_PAPER = ["#a98b52", "#7a5f30", "#4a3820"];

/** How fast a grain is pulled to its place, and how much the air slows it. */
const PULL: Record<DustState, [number, number]> = {
  drift: [0, 1.2],
  scan: [16, 5],
  speak: [46, 9],
  listen: [70, 11],
  gather: [26, 6],
  right: [60, 9],
  wrong: [9, 4],
  settle: [22, 7],
};

/**
 * Fine gold dust over its parent. It gathers around the element marked data-dust, moves with
 * sound, and settles. It never blocks a tap. For "settle", bands holds one entry per answer:
 * a right answer becomes a layer of gold and a wrong one stays empty.
 */
export function Dust({
  state,
  analyser = null,
  bands,
}: {
  state: DustState;
  analyser?: AnalyserNode | null;
  bands?: boolean[];
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const scene = useRef({ state, analyser, bands, since: 0 });
  const wake = useRef<() => void>(() => {});

  useEffect(() => {
    scene.current = { state, analyser, bands, since: performance.now() };
    wake.current();
  }, [state, analyser, bands]);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const context = canvas.getContext("2d");
    if (!context) return;
    const parent = canvas.parentElement!;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const count = (window.innerWidth < 768 ? 260 : 420) * (scene.current.bands ? 9 : 1);
    const grains = Array.from({ length: count }, () => {
      const spread = Math.random() + Math.random() + Math.random() - 1.5;
      return {
        x: Math.random(),
        y: Math.random(),
        vx: 0,
        vy: 0,
        along: Math.random(),
        spread,
        seed: Math.random() * 6.283,
        size: Math.random() > 0.94 ? 2.6 : 0.9 + Math.random() * 1.1,
        tone: Math.floor(Math.random() * 3),
        alpha: 0.25 + Math.random() * 0.7,
      };
    });
    let width = 0;
    let height = 0;
    let frame = 0;
    let last = 0;
    let level = 0;
    let placed = false;
    let samples: Uint8Array<ArrayBuffer> | null = null;

    function resize() {
      width = parent.clientWidth;
      height = parent.clientHeight;
      if (!width || !height) return;
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5, Math.sqrt(1.6e6 / (width * height)));
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context!.setTransform(ratio, 0, 0, ratio, 0, 0);
      if (!placed) {
        placed = true;
        for (const grain of grains) {
          grain.x *= width;
          grain.y *= height * (scene.current.bands ? 0.3 : 1);
        }
      }
      wake.current();
    }

    function soundLevel(now: number): number {
      const { state, analyser } = scene.current;
      if (state === "speak") {
        // Spoken playback is never routed through Web Audio, which can mute phones. This is a speech like pulse.
        return 0.35 + 0.65 * Math.abs(Math.sin(now / 118) * Math.sin(now / 410 + 1));
      }
      if (state !== "listen" || !analyser) return 0;
      if (samples?.length !== analyser.fftSize) samples = new Uint8Array(analyser.fftSize);
      analyser.getByteTimeDomainData(samples);
      let sum = 0;
      for (const value of samples) sum += ((value - 128) / 128) ** 2;
      return Math.min(1, Math.sqrt(sum / samples.length) * 5);
    }

    function step(now: number, dt: number) {
      const { state, bands, since } = scene.current;
      const age = (now - since) / 1000;
      const target = parent.querySelector("[data-dust]")?.getBoundingClientRect();
      const home = parent.getBoundingClientRect();
      const box = target
        ? { x: target.left - home.left, y: target.top - home.top, w: target.width, h: target.height }
        : { x: 0, y: height / 2, w: width, h: 0 };
      const cx = box.x + box.w / 2;
      const cy = box.y + box.h / 2;
      const heard = soundLevel(now);
      level += (heard - level) * Math.min(1, dt * (heard > level ? 20 : 6));
      const [pull, air] = PULL[state];
      const filled = bands?.flatMap((right, i) => (right ? [i] : [])) ?? [];

      for (const grain of grains) {
        // Every state leaves some grains loose in the light, so the room never looks empty.
        const loose = state !== "settle" && grain.seed > (state === "right" ? 5 : 3.6);
        let ax = Math.cos(now / 2900 + grain.seed) * 9 + 4;
        let ay = Math.sin(now / 3700 + grain.seed * 2) * 8 + 3;
        if (pull && !loose) {
          let tx = cx;
          let ty = cy;
          if (state === "speak" || state === "listen") {
            const reach = Math.min(width, box.w * 1.5);
            const bell = Math.sin(Math.PI * grain.along);
            const ripple = Math.sin(grain.along * 19 - now / 170 + grain.seed * 0.3);
            tx = cx + (grain.along - 0.5) * reach;
            ty = cy + (grain.spread * 34 + ripple * 26) * bell * (0.25 + level * 1.5);
          } else if (state === "scan") {
            tx = box.x - 14 + grain.along * (box.w + 28);
            ty = cy + grain.spread * 26 + Math.sin(now / 300 + grain.seed) * 10;
          } else if (state === "gather") {
            const turn = grain.seed + now / 700;
            const ring = box.w * 0.16 + Math.abs(grain.spread) * 38;
            tx = cx + Math.cos(turn) * ring * 1.7;
            ty = cy + Math.sin(turn) * ring;
          } else if (state === "right") {
            const ring = box.w / 2 + 6 + Math.abs(grain.spread) * (age < 0.25 ? 260 : 46);
            tx = cx + Math.cos(grain.seed * 1.3) * ring;
            ty = cy + Math.sin(grain.seed * 1.3) * ring;
          } else if (state === "wrong") {
            tx = grain.along * width;
            ty = height - 4 - Math.abs(grain.spread) * 16;
          } else if (bands) {
            const band = filled.length ? filled[Math.floor((grain.seed / 6.284) * filled.length)] : 0;
            const thick = Math.min(120, height * 0.34) / bands.length;
            const wave = Math.sin(grain.along * 9 + band) * 5 + Math.sin(grain.along * 23 + band * 2) * 2;
            tx = grain.along * width;
            ty = filled.length ? height - 3 - (band + 0.5) * thick + wave + grain.spread * thick * 0.36 : height + 9;
          }
          // Results fill from left to right, like sand being poured.
          const ready = state !== "settle" || age > grain.along * 0.7;
          if (ready) {
            ax = (tx - grain.x) * pull;
            ay = (ty - grain.y) * pull;
          }
        }
        grain.vx += (ax - air * grain.vx) * dt;
        grain.vy += (ay - air * grain.vy) * dt;
        grain.x += grain.vx * dt;
        grain.y += grain.vy * dt;
        if (!pull || loose) {
          if (grain.x > width + 4) grain.x = -4;
          if (grain.x < -4) grain.x = width + 4;
          if (grain.y > height + 4) grain.y = -4;
          if (grain.y < -4) grain.y = height + 4;
        }
      }
    }

    function draw() {
      const { state } = scene.current;
      const tones = state === "right" ? ON_PAPER : ON_DARK;
      const strength = state === "wrong" ? 0.45 : state === "drift" ? 0.8 : 1;
      context!.clearRect(0, 0, width, height);
      tones.forEach((tone, i) => {
        context!.fillStyle = tone;
        for (const grain of grains) {
          if (grain.tone !== i) continue;
          context!.globalAlpha = grain.alpha * strength;
          context!.fillRect(grain.x, grain.y, grain.size, grain.size);
        }
      });
    }

    function tick(now: number) {
      frame = 0;
      step(now, Math.min(0.032, (now - last) / 1000));
      last = now;
      draw();
      const { state, since } = scene.current;
      // Once the score has settled there is nothing left to move.
      if (state === "settle" && now - since > 4000) return;
      if (!document.hidden) frame = requestAnimationFrame(tick);
    }

    wake.current = () => {
      if (!width || !height || document.hidden) return;
      if (still.matches) {
        const now = performance.now();
        scene.current.since = now - 5000;
        for (let i = 0; i < 150; i++) step(now, 0.016);
        return draw();
      }
      if (!frame) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    };
    const observer = new ResizeObserver(resize);
    observer.observe(parent);
    const onVisible = () => wake.current();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisible);
      wake.current = () => {};
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden className="pointer-events-none absolute inset-0 size-full" />;
}
