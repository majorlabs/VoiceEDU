"use client";

import { useEffect, useState } from "react";
import { MicButton } from "@/components/MicButton";
import { callApi } from "@/lib/api";
import type { ListenResponse } from "@/lib/types";

type Heard = { english: string; auto: string };

/** Day one test 2: sends one recording to Saaras twice, so both settings hear the same clip. */
export default function VoiceTestPage() {
  const [clipUrl, setClipUrl] = useState<string | null>(null);
  const [heard, setHeard] = useState<Heard | null>(null);
  const [listening, setListening] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => () => void (clipUrl && URL.revokeObjectURL(clipUrl)), [clipUrl]);

  async function listen(clip: Blob, language: string) {
    const form = new FormData();
    form.set("audio", clip, "answer");
    form.set("language", language);
    const result = await callApi<ListenResponse>("/api/listen", { method: "POST", body: form });
    const text = result.transcript || "Nothing heard";
    return language === "unknown" ? `${text} (${result.languageCode ?? "no language found"})` : text;
  }

  async function compare(clip: Blob) {
    setClipUrl(URL.createObjectURL(clip));
    setHeard(null);
    setError(null);
    setListening(true);
    try {
      const [english, auto] = await Promise.all([listen(clip, "en-IN"), listen(clip, "unknown")]);
      setHeard({ english, auto });
    } catch (problem) {
      setError((problem as Error).message);
    } finally {
      setListening(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl">Voice test</h1>
        <p className="mt-1 text-ink-soft">
          Record an answer of 5 to 20 seconds. Saaras hears it once as English and once with auto detect.
        </p>
      </div>
      <MicButton onRecorded={compare} onError={setError} disabled={listening} />
      {error && (
        <p role="alert" className="notice">
          {error}
        </p>
      )}
      <div aria-live="polite" className="space-y-4">
        {listening && <p>Listening to your answer</p>}
        {clipUrl && <audio controls src={clipUrl} className="w-full" />}
        {heard && (
          <dl className="space-y-4">
            <div>
              <dt className="font-semibold">Heard as English</dt>
              <dd>{heard.english}</dd>
            </div>
            <div>
              <dt className="font-semibold">Heard with auto detect</dt>
              <dd>{heard.auto}</dd>
            </div>
          </dl>
        )}
      </div>
    </div>
  );
}
