"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Dust } from "@/components/Dust";
import { Icon } from "@/components/Icon";
import { Logo } from "@/components/Logo";
import { NotebookScreen } from "@/components/NotebookScreen";
import { callApi, postJson } from "@/lib/api";
import { removeNotebook, type Notebook } from "@/lib/storage";
import type { ParseStatusResponse, QuizResponse, TopicsResponse } from "@/lib/types";

const POLL_MS = 2500;
const GIVE_UP_MS = 3 * 60 * 1000;

type Props = { notebook: Notebook; update: (changes: Partial<Notebook>) => void };

export default function NotesPage() {
  return (
    <NotebookScreen>
      {(notebook, update) =>
        notebook.text === null ? (
          <Reading notebook={notebook} update={update} />
        ) : (
          <Checking notebook={notebook} update={update} />
        )
      }
    </NotebookScreen>
  );
}

function Reading({ notebook, update }: Props) {
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const stop = new AbortController();
    async function read() {
      const startedAt = Date.now();
      while (!stop.signal.aborted) {
        const result = await callApi<ParseStatusResponse>(`/api/parse?jobId=${encodeURIComponent(notebook.id)}`, {
          signal: stop.signal,
        });
        if (stop.signal.aborted) return;
        if (result.status === "done") return update({ text: result.text });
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
  }, [attempt, notebook.id, update]);

  return (
    <div className="screen ink relative flex flex-col overflow-hidden px-5">
      <Dust state={error ? "drift" : "scan"} />
      <header className="relative py-4">
        <Logo />
      </header>
      <main className="relative m-auto w-full max-w-sm pb-12 text-center">
        <div className="relative mx-auto w-fit overflow-hidden rounded-lg">
          {/* eslint-disable-next-line @next/next/no-img-element -- a small picture kept on this device */}
          <img
            src={notebook.thumbnail}
            alt="Your notes"
            className="max-h-[46dvh] [filter:brightness(.4)_sepia(.3)]"
          />
          {!error && (
            // eslint-disable-next-line @next/next/no-img-element -- the lit copy, uncovered as the light passes
            <img src={notebook.thumbnail} alt="" className="uncover absolute inset-0 size-full [filter:sepia(.18)]" />
          )}
          {!error && (
            <span aria-hidden data-dust className="scan-line absolute inset-x-0 h-px bg-pale shadow-[0_0_44px_14px_var(--sandstone)]" />
          )}
        </div>
        {error ? (
          <div className="mt-7 space-y-3">
            <h1 className="display text-4xl">We could not read this page</h1>
            <p role="alert" className="text-muted">
              {error}
            </p>
            <button
              type="button"
              className="button button-solid w-full"
              onClick={() => {
                setError(null);
                setAttempt((count) => count + 1);
              }}
            >
              Check again
            </button>
            <Link href="/" className="button button-line w-full">
              Use another photo
            </Link>
          </div>
        ) : (
          <div role="status" className="mt-7">
            <h1 className="display text-4xl">Reading your notes</h1>
            <p className="mt-2 text-muted">This can take up to a minute.</p>
          </div>
        )}
      </main>
    </div>
  );
}

function Checking({ notebook, update }: Props) {
  const router = useRouter();
  const [working, setWorking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { text, language, topics, id } = notebook;
  const topicList = useRef<HTMLElement>(null);

  async function run(work: () => Promise<void>) {
    setWorking(true);
    setError(null);
    try {
      await work();
    } catch (problem) {
      setError((problem as Error).message);
    }
    setWorking(false);
  }

  const findTopics = () =>
    run(async () => {
      update(await postJson<TopicsResponse>("/api/topics", { notes: text, language }));
      // On a phone the topics sit below the notes, so bring them into view.
      requestAnimationFrame(() => topicList.current?.scrollIntoView({ block: "start" }));
    });

  const startQuiz = () =>
    run(async () => {
      const { questions } = await postJson<QuizResponse>("/api/quiz", {
        notes: text,
        language,
        topics: topics.map((topic) => topic.name),
      });
      update({ questions, answers: [] });
      router.push(`/quiz?id=${encodeURIComponent(id)}`);
    });

  const found = topics.length > 0;
  return (
    <div className="screen paper">
      <div className="mx-auto max-w-6xl px-5 pb-32 sm:px-8">
        <header className="flex items-center justify-between py-4">
          <Logo />
          <button
            type="button"
            className="min-h-11 cursor-pointer px-2 font-medium text-muted underline underline-offset-4 hover:text-fg"
            onClick={() => {
              if (!window.confirm("Remove these notes and their scores from this device?")) return;
              removeNotebook(id);
              router.push("/");
            }}
          >
            Remove
          </button>
        </header>

        <main className="grid gap-x-12 gap-y-8 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <section>
            <h1 className="display text-5xl leading-tight">Check your notes</h1>
            <p className="mt-1.5 text-muted">Tap any word that looks wrong and fix it.</p>
            {text === "" && (
              <p className="notice mt-4">We found no words in that photo. Type your notes here, or use another photo.</p>
            )}
            <textarea
              aria-label="Text from your notes"
              lang={language}
              className="ruled mt-5 block field-sizing-content max-h-[56dvh] min-h-64 w-full rounded-md pr-4 pl-14 text-[1.0625rem]"
              value={text ?? ""}
              disabled={working}
              onChange={(event) => update({ text: event.target.value, topics: [] })}
            />
          </section>

          <section ref={topicList} aria-live="polite" className={found ? "scroll-mt-6" : "hidden lg:block"}>
            <h2 className="display text-3xl lg:mt-2.5">{found ? "You will be asked about" : "Your page"}</h2>
            {found ? (
              <ul lang={language} className="mt-4">
                {topics.map((topic, i) => (
                  <li key={topic.name}>
                    <div className="hairline" style={{ animationDelay: `${i * 90}ms` }} />
                    <div className="rise py-4" style={{ animationDelay: `${120 + i * 90}ms` }}>
                    <p className="font-semibold">{topic.name}</p>
                    <p className="text-muted">{topic.summary}</p>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              // eslint-disable-next-line @next/next/no-img-element -- a small picture kept on this device
              <img src={notebook.thumbnail} alt="Photo of your notes" className="mt-4 rounded-2xl border border-line sepia-[.18]" />
            )}
          </section>
        </main>
      </div>

      <div className="fixed inset-x-0 bottom-0 border-t border-line bg-bg px-5 py-4 sm:px-8">
        <div className="mx-auto max-w-6xl space-y-3">
          {error && (
            <p role="alert" className="notice">
              {error}
            </p>
          )}
          <button
            type="button"
            className="button button-solid w-full sm:w-auto sm:min-w-72"
            disabled={working || !text?.trim()}
            onClick={found ? startQuiz : findTopics}
          >
            {found ? (working ? "Writing your questions" : "Start the quiz") : working ? "Finding the topics" : "Looks right"}
            {!working && <Icon name="arrow" />}
          </button>
        </div>
      </div>
    </div>
  );
}
