"use client";

import { useEffect, useRef, useState } from "react";

const MAX_SECONDS = 30;

export function MicButton({
  onStart,
  onRecorded,
  onError,
  disabled,
}: {
  onStart?: () => void;
  onRecorded: (clip: Blob) => void;
  onError: (message: string) => void;
  disabled?: boolean;
}) {
  const [state, setState] = useState<"idle" | "starting" | "recording">("idle");
  const [seconds, setSeconds] = useState(0);
  const recorder = useRef<MediaRecorder | null>(null);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      if (recorder.current?.state === "recording") recorder.current.stop();
    };
  }, []);

  useEffect(() => {
    if (state !== "recording") return;
    const startedAt = Date.now();
    const timer = setInterval(() => {
      const elapsed = Math.floor((Date.now() - startedAt) / 1000);
      setSeconds(Math.min(elapsed, MAX_SECONDS));
      // Stop just short of the Saaras limit so the clip is never rejected.
      if (Date.now() - startedAt >= MAX_SECONDS * 1000 - 500) {
        clearInterval(timer);
        if (recorder.current?.state === "recording") recorder.current.stop();
      }
    }, 200);
    return () => clearInterval(timer);
  }, [state]);

  async function start() {
    onStart?.();
    setState("starting");
    let stream: MediaStream;
    try {
      if (!navigator.mediaDevices || typeof MediaRecorder === "undefined") throw new Error();
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      setState("idle");
      onError("VoiceEDU cannot hear you yet. Allow the microphone in your browser and try again.");
      return;
    }
    const release = () => stream.getTracks().forEach((track) => track.stop());
    if (!mounted.current) return release();

    const mimeType = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4"].find((type) =>
      MediaRecorder.isTypeSupported(type),
    );
    const active = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
    const chunks: Blob[] = [];
    active.ondataavailable = (event) => chunks.push(event.data);
    active.onstop = () => {
      release();
      if (!mounted.current) return;
      setState("idle");
      onRecorded(new Blob(chunks, { type: active.mimeType }));
    };
    recorder.current = active;
    active.start();
    setSeconds(0);
    setState("recording");
  }

  const recording = state === "recording";
  return (
    <button
      type="button"
      className={recording ? "button button-recording" : "button button-primary"}
      disabled={disabled || state === "starting"}
      onClick={() => (recording ? recorder.current?.stop() : start())}
    >
      {recording ? `Stop recording (${MAX_SECONDS - seconds}s left)` : "Record my answer"}
    </button>
  );
}
