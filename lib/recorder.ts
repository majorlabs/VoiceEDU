"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export const MAX_SECONDS = 30;

/** Records one answer. Stops by itself just before the 30 second limit. */
export function useRecorder(onRecorded: (clip: Blob) => void, onError: (message: string) => void) {
  const [state, setState] = useState<"idle" | "starting" | "recording">("idle");
  const [secondsLeft, setSecondsLeft] = useState(MAX_SECONDS);
  const [analyser, setAnalyser] = useState<AnalyserNode | null>(null);
  const recorder = useRef<MediaRecorder | null>(null);
  const mounted = useRef(true);

  const stop = useCallback(() => {
    if (recorder.current?.state === "recording") recorder.current.stop();
  }, []);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      stop();
    };
  }, [stop]);

  useEffect(() => {
    if (state !== "recording") return;
    const startedAt = Date.now();
    const timer = setInterval(() => {
      const elapsed = Date.now() - startedAt;
      setSecondsLeft(Math.max(0, Math.ceil(MAX_SECONDS - elapsed / 1000)));
      if (elapsed >= MAX_SECONDS * 1000 - 500) stop();
    }, 200);
    return () => clearInterval(timer);
  }, [state, stop]);

  async function start() {
    setState("starting");
    let stream: MediaStream;
    try {
      if (!navigator.mediaDevices || typeof MediaRecorder === "undefined") throw new Error();
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      setState("idle");
      onError("We cannot hear you yet. Allow the microphone in your browser, or type your answer.");
      return;
    }
    const context = new AudioContext();
    const release = () => {
      stream.getTracks().forEach((track) => track.stop());
      context.close();
    };
    if (!mounted.current) return release();

    // Some phones start this paused, which would leave the wave flat.
    context.resume().catch(() => {});
    const node = context.createAnalyser();
    node.fftSize = 256;
    context.createMediaStreamSource(stream).connect(node);

    const mimeType = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4"].find((type) =>
      MediaRecorder.isTypeSupported(type),
    );
    const active = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
    const chunks: Blob[] = [];
    active.ondataavailable = (event) => chunks.push(event.data);
    active.onstop = () => {
      release();
      if (!mounted.current) return;
      setAnalyser(null);
      setState("idle");
      onRecorded(new Blob(chunks, { type: active.mimeType }));
    };
    recorder.current = active;
    try {
      active.start();
    } catch {
      release();
      setState("idle");
      onError("Recording did not start. Try again, or type your answer.");
      return;
    }
    setAnalyser(node);
    setSecondsLeft(MAX_SECONDS);
    setState("recording");
  }

  return { state, secondsLeft, analyser, start, stop };
}
