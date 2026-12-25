"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { callApi, postJson } from "@/lib/api";
import { loadNotes, saveNotes, saveQuiz, type NotesDraft } from "@/lib/storage";
import type { ParseStatusResponse, QuizResponse, Topic, TopicsResponse } from "@/lib/types";

const POLL_MS = 2500;
const GIVE_UP_MS = 3 * 60 * 1000;

export default function NotesPage() {
  const router = useRouter();
  const [topics, setTopics] = useState<Topic[] | null>(null);
  const [working, setWorking] = useState(false);
  const [quizError, setQuizError] = useState<string | null>(null);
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
    setTopics(null);
  }

  async function run(work: (text: string, language: NotesDraft["language"]) => Promise<void>) {
    if (!notes?.text) return;
    setWorking(true);
    setQuizError(null);
    try {
      await work(notes.text, notes.language);
    } catch (problem) {
      setQuizError((problem as Error).message);
    }
    setWorking(false);
  }

  const findTopics = () =>
    run(async (text, language) => {
      const found = await postJson<TopicsResponse>("/api/topics", { notes: text, language });
      setTopics(found.topics);
    });

  const startQuiz = () =>
    run(async (text, language) => {
      if (!topics) return;
      const { questions } = await postJson<QuizResponse>("/api/quiz", {
        notes: text,
        language,
        topics: topics.map((topic) => topic.name),
      });
      saveQuiz({ notes: text, language, topics, questions, answers: [] });
      router.push("/quiz");
    });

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
        disabled={working}
        onChange={(event) => edit(event.target.value)}
      />
      {topics && (
        <section aria-live="polite">
          <h2 className="font-display text-xl">Topics in your notes</h2>
          <ul lang={notes.language} className="mt-2 space-y-2">
            {topics.map((topic) => (
              <li key={topic.name}>
                <span className="font-semibold">{topic.name}</span>
                <span className="block text-ink-soft">{topic.summary}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
      {quizError && (
        <p role="alert" className="notice">
          {quizError}
        </p>
      )}
      {topics ? (
        <button type="button" className="button button-primary" disabled={working} onClick={startQuiz}>
          {working ? "Writing your questions" : "Start the quiz"}
        </button>
      ) : (
        <button
          type="button"
          className="button button-primary"
          disabled={working || !notes.text.trim()}
          onClick={findTopics}
        >
          {working ? "Finding your topics" : "Find my topics"}
        </button>
      )}
      <Link href="/" className="button button-quiet">
        Use another photo
      </Link>
    </div>
  );
}
