"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { LanguagePicker } from "@/components/LanguagePicker";
import { callApi } from "@/lib/api";
import type { LanguageCode } from "@/lib/languages";
import { shrinkPhoto } from "@/lib/photo";
import { saveNotes } from "@/lib/storage";
import type { ContentType, ParseStartResponse } from "@/lib/types";

const KINDS: { value: ContentType; label: string }[] = [
  { value: "handwritten", label: "Handwritten" },
  { value: "printed", label: "Printed" },
  { value: "mixed", label: "Both" },
];

export default function Home() {
  const router = useRouter();
  const picker = useRef<HTMLInputElement>(null);
  const [language, setLanguage] = useState<LanguageCode>("en-IN");
  const [kind, setKind] = useState<ContentType>("handwritten");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function send(photo: File) {
    setSending(true);
    setError(null);
    try {
      const small = await shrinkPhoto(photo).catch(() => {
        throw new Error("We could not open that file. Use a JPG or PNG photo.");
      });
      const form = new FormData();
      form.set("photo", small);
      form.set("language", language);
      form.set("contentType", kind);
      const { jobId } = await callApi<ParseStartResponse>("/api/parse", { method: "POST", body: form });
      saveNotes({ jobId, language, text: null });
      router.push("/notes");
    } catch (problem) {
      setError((problem as Error).message);
      setSending(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-4xl leading-tight text-balance">
          Turn today&apos;s notes into a spoken quiz
        </h1>
        <p className="mt-2 text-ink-soft">
          Take a photo of your notes. VoiceEDU reads the page so you can check every word.
        </p>
      </div>

      <LanguagePicker value={language} onChange={setLanguage} disabled={sending} />

      <fieldset disabled={sending}>
        <legend className="label">My notes are</legend>
        <div className="grid grid-cols-3 gap-2">
          {KINDS.map(({ value, label }) => (
            <label
              key={value}
              className="flex min-h-12 cursor-pointer items-center justify-center rounded-lg border-2 border-rule bg-white px-1 text-center has-checked:border-pen has-checked:font-semibold has-checked:text-pen has-focus-visible:outline-3 has-focus-visible:outline-margin-line"
            >
              <input
                type="radio"
                name="kind"
                className="sr-only"
                checked={kind === value}
                onChange={() => setKind(value)}
              />
              {label}
            </label>
          ))}
        </div>
      </fieldset>

      {error && (
        <p role="alert" className="notice">
          {error}
        </p>
      )}

      <input
        ref={picker}
        type="file"
        accept="image/*"
        className="hidden"
        aria-label="Photo of your notes"
        onChange={(event) => {
          const photo = event.target.files?.[0];
          event.target.value = "";
          if (photo) send(photo);
        }}
      />
      <button
        type="button"
        className="button button-primary"
        disabled={sending}
        onClick={() => picker.current?.click()}
      >
        {sending ? "Sending your photo" : "Snap my notes"}
      </button>
    </div>
  );
}
