"use client";

import { useCallback, useEffect, useRef, useState } from "react";

// Sarvam refuses a clip of 30 seconds. A slow phone can stop a second late, so this leaves room.
const MAX_SECONDS = 28;

/** Records one answer. Stops by itself before the 30 second limit. */
export function useRecorder(onRecorded: (clip: Blob) => void, onError: (message: string) => void) {
  const [state, setState] = useState<"idle" | "starting" | "recording">("idle");
  const [secondsLeft, setSecondsLeft] = useState(MAX_SECONDS);
  const [analyser, setAnalyser] = useState<AnalyserNode | null>(null);
  const recorder = useRef<MediaRecorder | null>(null);
  const mounted = useRef(true);
  const wanted = useRef(0);

  const stop = useCallback(() => {
    if (recorder.current?.state === "recording") recorder.current.stop();
  }, []);

  /** Gives up on a recording that is still waiting for the microphone. */
  const cancel = useCallback(() => {
    wanted.current++;
    setState((now) => (now === "starting" ? "idle" : now));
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
      if (elapsed >= MAX_SECONDS * 1000) stop();
    }, 200);
    return () => clearInterval(timer);
  }, [state, stop]);

  async function start() {
    const request = ++wanted.current;
    setState("starting");
    let stream: MediaStream;
    try {
      if (!navigator.mediaDevices || typeof MediaRecorder === "undefined") throw new Error();
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      if (request !== wanted.current) return;
      setState("idle");
      onError("We cannot hear you yet. Allow the microphone in your browser, or type your answer.");
      return;
    }
    let context: AudioContext | null = null;
    const release = () => {
      stream.getTracks().forEach((track) => track.stop());
      context?.close();
    };
    if (!mounted.current || request !== wanted.current) return release();

    try {
      context = new AudioContext();
      record(stream, context, release);
    } catch {
      release();
      setState("idle");
      onError("Recording did not start. Try again, or type your answer.");
    }
  }

  function record(stream: MediaStream, context: AudioContext, release: () => void) {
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
    active.start();
    setAnalyser(node);
    setSecondsLeft(MAX_SECONDS);
    setState("recording");
  }

  return { state, secondsLeft, analyser, start, stop, cancel };
}
