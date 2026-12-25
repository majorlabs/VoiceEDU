"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { callApi } from "@/lib/api";
import { loadNotes, saveNotes, type NotesDraft } from "@/lib/storage";
import type { ParseStatusResponse } from "@/lib/types";

const POLL_MS = 2500;
const GIVE_UP_MS = 3 * 60 * 1000;

export default function NotesPage() {
  const [notes, setNotes] = useState<NotesDraft | null | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);
  const [partial, setPartial] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const stop = new AbortController();

    async function read() {
      const saved = loadNotes();
      setNotes(saved);
      if (!saved || saved.text !== null) return;

      const startedAt = Date.now();
      while (!stop.signal.aborted) {
        const result = await callApi<ParseStatusResponse>(
          `/api/parse?jobId=${encodeURIComponent(saved.jobId)}`,
          { signal: stop.signal },
        );
        if (stop.signal.aborted) return;
        if (result.status === "done") {
          const ready = { ...saved, text: result.text };
          setPartial(result.partial);
          setNotes(ready);
          saveNotes(ready);
          return;
        }
        if (Date.now() - startedAt > GIVE_UP_MS) {
          throw new Error("This photo is taking too long to read. Check again in a moment.");
        }
        await new Promise((resolve) => setTimeout(resolve, POLL_MS));
      }
    }

    read().catch((problem: Error) => {
      if (!stop.signal.aborted) setError(problem.message);
    });
    return () => stop.abort();
  }, [attempt]);

  if (notes === undefined) return null;

  if (notes === null) {
    return (
      <div className="space-y-6">
        <h1 className="font-display text-3xl">No notes yet</h1>
        <Link href="/" className="button button-primary">
          Snap my notes
        </Link>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-4">
        <h1 className="font-display text-3xl">We could not read your notes</h1>
        <p role="alert" className="notice">
          {error}
        </p>
        <button
          type="button"
          className="button button-primary"
          onClick={() => {
            setError(null);
            setAttempt((count) => count + 1);
          }}
        >
          Check again
        </button>
        <Link href="/" className="button button-quiet">
          Use another photo
        </Link>
      </div>
    );
  }

  if (notes.text === null) {
    return (
      <div role="status">
        <h1 className="font-display text-3xl">Reading your notes</h1>
        <p className="mt-2 text-ink-soft">This can take up to a minute. Keep this page open.</p>
        <div aria-hidden className="ruled mt-6 h-64 motion-safe:animate-pulse" />
      </div>
    );
  }

  function edit(text: string) {
    if (!notes) return;
    const edited = { ...notes, text };
    setNotes(edited);
    saveNotes(edited);
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-display text-3xl">Check your notes</h1>
        <p className="mt-1 text-ink-soft">Fix any word that looks wrong. Your changes save as you type.</p>
      </div>
      {partial && <p className="notice">Part of this page was hard to read. Fill in what is missing.</p>}
      {notes.text === "" && (
        <p className="notice">We found no text in that photo. Type your notes here, or use another photo.</p>
      )}
      <textarea
        aria-label="Text from your notes"
        lang={notes.language}
        className="ruled block"
        rows={14}
        value={notes.text}
        onChange={(event) => edit(event.target.value)}
      />
      <Link href="/" className="button button-quiet">
        Use another photo
      </Link>
    </div>
  );
}
