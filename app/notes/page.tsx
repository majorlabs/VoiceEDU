"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Dust } from "@/components/Dust";
import { Icon } from "@/components/Icon";
import { Logo } from "@/components/Logo";
import { NotebookScreen, type Update } from "@/components/NotebookScreen";
import { ApiError, callApi, postJson } from "@/lib/api";
import { LANGUAGES, languageTag, type LanguageCode } from "@/lib/languages";
import { unlockSound } from "@/lib/player";
import { loadPhoto, removePhoto } from "@/lib/photoStore";
import { sampleCredit } from "@/lib/samples";
import { removeNotebook, studyFrom, type Notebook } from "@/lib/storage";
import { useHere } from "@/lib/useHere";
import { useWords } from "@/lib/useWords";
import type {
  BackupReadResponse,
  ParseStatusResponse,
  QuizResponse,
  TopicsResponse,
  TranslateResponse,
} from "@/lib/types";

const POLL_MS = 2500;
const CHECK_MS = 30_000;
const MAX_MISSES = 5;
const GIVE_UP_MS = 3 * 60 * 1000;

type Props = { notebook: Notebook; update: Update };

/** Reads the photo again with the second reader. */
async function readAgain(notebook: Notebook): Promise<string> {
  const photo = await loadPhoto(notebook);
  if (!photo) throw new Error("This photo is no longer on this device. Take it again, or type your notes.");
  const form = new FormData();
  form.set("photo", photo);
  return (await callApi<BackupReadResponse>("/api/backupread", { method: "POST", body: form })).text;
}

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
  const { t } = useWords();
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [second, setSecond] = useState(false);

  async function trySecondReader() {
    setSecond(true);
    try {
      update({ text: await readAgain(notebook) });
    } catch (problem) {
      setError((problem as Error).message);
      setSecond(false);
    }
  }

  useEffect(() => {
    const stop = new AbortController();
    async function read() {
      const startedAt = Date.now();
      let misses = 0;
      while (!stop.signal.aborted) {
        try {
          const path = `/api/parse?jobId=${encodeURIComponent(notebook.id)}`;
          const result = await callApi<ParseStatusResponse>(path, { signal: stop.signal }, CHECK_MS);
          if (stop.signal.aborted) return;
          if (result.status === "done") {
            update({ text: result.text, partial: result.partial });
            return;
          }
          misses = 0;
        } catch (problem) {
          // The page is still being read, so a short loss of connection is worth waiting out.
          if (!(problem instanceof ApiError && problem.mayPass) || ++misses >= MAX_MISSES) throw problem;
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
  }, [attempt, notebook.id, update]);

  return (
    <div className="screen ink relative flex flex-col overflow-hidden px-5">
      <Dust state={error && !second ? "drift" : "scan"} />
      <header className="relative py-4">
        <Logo />
      </header>
      <main className="relative m-auto w-full max-w-sm pb-12 text-center">
        <div className="relative mx-auto w-fit overflow-hidden rounded-lg">
          {/* eslint-disable-next-line @next/next/no-img-element -- a small picture kept on this device */}
          <img src={notebook.thumbnail} alt={t("Your notes")} className="max-h-[46dvh] [filter:brightness(.4)_sepia(.3)]" />
          {!error && (
            // eslint-disable-next-line @next/next/no-img-element -- the lit copy, uncovered as the light passes
            <img src={notebook.thumbnail} alt="" className="uncover absolute inset-0 size-full [filter:sepia(.18)]" />
          )}
          {!error && (
            <span
              aria-hidden
              data-dust
              className="scan-line absolute inset-x-0 h-px bg-pale shadow-[0_0_44px_14px_var(--sandstone)]"
            />
          )}
        </div>
        {error ? (
          <div className="mt-7 space-y-3">
            <h1 className="display text-4xl">{t("We could not read this page")}</h1>
            <p role="alert" className="text-muted">
              {t(error)}
            </p>
            <button type="button" className="button button-solid w-full" disabled={second} onClick={trySecondReader}>
              {t(second ? "Reading it another way" : "Try the backup reader")}
            </button>
            <button
              type="button"
              className="button button-line w-full"
              disabled={second}
              onClick={() => {
                setError(null);
                setAttempt((count) => count + 1);
              }}
            >
              {t("Check again")}
            </button>
            <button
              type="button"
              className="button button-line w-full"
              disabled={second}
              onClick={() => update({ text: "" })}
            >
              {t("Type my notes")}
            </button>
            <Link href="/" className="button button-line w-full">
              {t("Use another photo")}
            </Link>
          </div>
        ) : (
          <div role="status" className="mt-7">
            <h1 className="display text-4xl">{t("Reading your notes")}</h1>
            <p className="mt-2 text-muted">{t("This can take up to a minute.")}</p>
          </div>
        )}
      </main>
    </div>
  );
}

function Checking({ notebook, update }: Props) {
  const { t } = useWords();
  const router = useRouter();
  const here = useHere();
  const [working, setWorking] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { text, language, topics, id, talkIn } = notebook;
  const credit = sampleCredit(notebook);
  const topicLanguage = studyFrom(notebook).language;
  const topicList = useRef<HTMLElement>(null);

  async function run(label: string, work: () => Promise<void>) {
    setWorking(label);
    setError(null);
    try {
      await work();
    } catch (problem) {
      setError((problem as Error).message);
    }
    setWorking(null);
  }

  const quizPath = `/quiz?id=${encodeURIComponent(id)}`;
  const unfinished = topics.length > 0 && notebook.answers.length < notebook.questions.length;

  const findTopics = () =>
    run("Finding the topics", async () => {
      let { translated } = notebook;
      if (talkIn && !translated) {
        setWorking("Translating your notes");
        translated = (await postJson<TranslateResponse>("/api/translate", { text, from: language, to: talkIn })).text;
        update({ translated });
        setWorking("Finding the topics");
      }
      const study = studyFrom({ ...notebook, translated });
      const found = await postJson<TopicsResponse>("/api/topics", study);
      // The notes or the language may have changed, so questions from before no longer fit.
      update({ topics: found.topics, questions: [], answers: [], lastScore: undefined });
      // On a phone the topics sit below the notes, so bring them into view.
      requestAnimationFrame(() => topicList.current?.scrollIntoView({ block: "start" }));
    });

  const startQuiz = () => {
    unlockSound();
    if (unfinished) return router.push(quizPath);
    if (!update({})) return;
    run("Getting ready", async () => {
      const { questions } = await postJson<QuizResponse>("/api/quiz", {
        ...studyFrom(notebook),
        topics: topics.map((topic) => topic.name),
      });
      if (update({ questions, answers: [], lastScore: undefined }) && here.current) router.push(quizPath);
    });
  };

  const readPhotoAgain = () => {
    if (text && !window.confirm(t("Read the photo again? This replaces the words on this page."))) return;
    run("Reading it another way", async () => {
      update({ text: await readAgain(notebook), topics: [], translated: undefined, partial: undefined });
    });
  };

  const found = topics.length > 0;
  return (
    <div className="screen paper">
      <div className="mx-auto max-w-2xl wide:max-w-6xl px-5 pb-32 sm:px-8 wide:pb-12">
        <header className="flex items-center justify-between py-4">
          <Logo />
          <button
            type="button"
            className="min-h-11 cursor-pointer px-2 font-medium text-muted underline underline-offset-4 hover:text-fg"
            onClick={() => {
              if (!window.confirm(t("Remove these notes and their scores from this device?"))) return;
              removeNotebook(id);
              removePhoto(id);
              router.push("/");
            }}
          >
            {t("Remove")}
          </button>
        </header>

        <main className="grid items-start gap-x-14 gap-y-8 wide:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <section>
            <h1 className="display text-[2.6rem] leading-tight wide:text-5xl">{t("Check your notes")}</h1>
            <p className="mt-1.5 text-muted">{t("Tap any word that looks wrong and fix it.")}</p>
            <label className="mt-5 flex min-h-14 items-center gap-3 rounded-full border border-line bg-raised pr-2 pl-5 has-focus-visible:outline-3 has-focus-visible:outline-fg">
              <span className="shrink-0 text-muted">{t("Talk to me in")}</span>
              <select
                className="min-h-11 min-w-0 flex-1 cursor-pointer rounded-full bg-transparent text-right font-semibold outline-none"
                value={talkIn ?? language}
                disabled={!!working}
                onChange={(event) => {
                  const picked = event.target.value as LanguageCode;
                  update({ talkIn: picked === language ? undefined : picked, translated: undefined, topics: [] });
                }}
              >
                {LANGUAGES.map(({ code, name, native }) => (
                  <option key={code} value={code}>
                    {name === native ? name : `${native} (${name})`}
                  </option>
                ))}
              </select>
            </label>
            {text === "" && (
              <p className="notice mt-4">{t("Type your notes here, or go back and use another photo.")}</p>
            )}
            {notebook.partial && (
              <p className="notice mt-4">
                {t("We read only part of this page. Add what is missing, or try the backup reader below.")}
              </p>
            )}
            <textarea
              aria-label={t("Text from your notes")}
              lang={languageTag(language)}
              className="ruled mt-5 block field-sizing-content max-h-[56dvh] wide:max-h-[60dvh] min-h-64 w-full rounded-md pr-4 pl-14 text-[1.0625rem]"
              value={text ?? ""}
              disabled={!!working}
              onChange={(event) => update({ text: event.target.value, topics: [], translated: undefined })}
            />
            <button
              type="button"
              className="mt-2 min-h-11 cursor-pointer font-medium text-muted underline underline-offset-4 hover:text-fg disabled:opacity-45"
              disabled={!!working}
              onClick={readPhotoAgain}
            >
              {t("Lots of wrong words? Try the backup reader")}
            </button>
            {credit && (
              <p className="text-sm text-muted">
                <a
                  href={credit.link}
                  target="_blank"
                  rel="noreferrer"
                  className="underline underline-offset-4 hover:text-fg"
                >
                  {credit.text}
                </a>
              </p>
            )}
          </section>

          <aside className="wide:sticky wide:top-6">
            <section ref={topicList} aria-live="polite" className={found ? "scroll-mt-6" : "hidden wide:block"}>
              <h2 className="display text-3xl wide:mt-2.5">{t(found ? "What you will go over" : "Your page")}</h2>
              {found ? (
                <ul lang={languageTag(topicLanguage)} className="mt-4 wide:max-h-[60dvh] wide:overflow-y-auto">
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
                <img
                  src={notebook.thumbnail}
                  alt={t("Photo of your notes")}
                  className="mt-4 max-h-[54dvh] rounded-2xl border border-line sepia-[.18]"
                />
              )}
            </section>

            <div className="fixed inset-x-0 bottom-0 border-t border-line bg-bg py-4 wide:static wide:mt-6 wide:border-0 wide:bg-transparent wide:p-0">
              <div className="mx-auto max-w-2xl space-y-3 px-5 sm:px-8 wide:max-w-none wide:px-0">
                {error && (
                  <p role="alert" className="notice">
                    {t(error)}
                  </p>
                )}
                <button
                  type="button"
                  className="button button-solid w-full"
                  disabled={!!working || !text?.trim()}
                  onClick={found ? startQuiz : findTopics}
                >
                  {t(working ?? (unfinished ? "Keep going" : found ? "Start learning" : "Looks right"))}
                  {!working && <Icon name="arrow" />}
                </button>
              </div>
            </div>
          </aside>
        </main>
      </div>
    </div>
  );
}
