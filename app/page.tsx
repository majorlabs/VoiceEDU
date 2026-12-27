"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Dust } from "@/components/Dust";
import { Icon } from "@/components/Icon";
import { Logo } from "@/components/Logo";
import { NotesPicture } from "@/components/NotesPicture";
import { ScreenLanguage } from "@/components/ScreenLanguage";
import { Streak } from "@/components/Streak";
import { callApi } from "@/lib/api";
import { LANGUAGES, languageTag, type LanguageCode } from "@/lib/languages";
import { preparePhoto } from "@/lib/photo";
import { savePhoto } from "@/lib/photoStore";
import { sampleNotebook } from "@/lib/samples";
import { loadNotebooks, notebookPath, notebookTitle, saveNotebook, type Notebook } from "@/lib/storage";
import { useHere } from "@/lib/useHere";
import { useWords } from "@/lib/useWords";
import type { ContentType, ParseStartResponse } from "@/lib/types";

const KINDS: { value: ContentType; label: string }[] = [
  { value: "handwritten", label: "Handwritten" },
  { value: "printed", label: "Printed" },
  { value: "mixed", label: "Both" },
];

export default function Home() {
  const router = useRouter();
  const here = useHere();
  const { t, code: screenLanguage } = useWords();
  const picker = useRef<HTMLInputElement>(null);
  const [notebooks, setNotebooks] = useState<Notebook[]>([]);
  const [language, setLanguage] = useState<LanguageCode>("en-IN");
  const [kind, setKind] = useState<ContentType>("handwritten");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const open = async () => setNotebooks(loadNotebooks());
    open();
  }, []);

  async function send(file: File) {
    setSending(true);
    setError(null);
    try {
      const { photo, thumbnail } = await preparePhoto(file).catch(() => {
        throw new Error("We could not open that file. Use a JPG or PNG photo.");
      });
      const form = new FormData();
      form.set("photo", photo);
      form.set("language", language);
      form.set("contentType", kind);
      const { jobId } = await callApi<ParseStartResponse>("/api/parse", { method: "POST", body: form });
      await savePhoto(jobId, photo);
      const saved = saveNotebook({
        id: jobId,
        language,
        // A student who picked a language for the app most likely wants to talk in it too. They can change it next.
        talkIn: screenLanguage === "en-IN" || screenLanguage === language ? undefined : screenLanguage,
        thumbnail,
        text: null,
        topics: [],
        questions: [],
        answers: [],
      });
      if (!saved) throw new Error("Your browser has no room left. Remove an old notebook, or leave private mode.");
      if (here.current) router.push(`/notes?id=${encodeURIComponent(jobId)}`);
    } catch (problem) {
      setError((problem as Error).message);
      setSending(false);
    }
  }

  const sample = sampleNotebook(language === "en-IN" ? screenLanguage : language);

  function trySample() {
    if (!sample) return;
    const opened = loadNotebooks().find((notebook) => notebook.id === sample.id) ?? sample;
    if (!saveNotebook(opened)) return setError("Your browser has no room left. Leave private mode and try again.");
    router.push(notebookPath(opened));
  }

  return (
    <div className="screen ink relative overflow-hidden">
      <Dust state={sending ? "gather" : "drift"} />
      <div className="relative mx-auto max-w-2xl wide:max-w-6xl px-5 pb-16 sm:px-8">
        <header className="flex items-center justify-between gap-4 py-4">
          <Logo />
          <ScreenLanguage />
        </header>

        <main>
          <section className="grid items-center gap-x-16 wide:grid-cols-2">
            <div className="py-6 wide:py-8">
              <h1 className="display text-[2.7rem] leading-[1.04] wide:text-[4.1rem]">
                {t("Understand your notes by talking about them")}
              </h1>
              <p className="mt-4 text-lg text-muted wide:mt-5 wide:max-w-lg wide:text-xl">
                {t(
                  "Take a photo of your class notes. VoiceEDU asks you about them, listens as you explain, and helps with the parts you missed.",
                )}
              </p>

              <div className="mt-7 space-y-3 wide:max-w-lg">
                <button
                  type="button"
                  data-dust
                  className="button button-solid w-full"
                  disabled={sending}
                  onClick={() => picker.current?.click()}
                >
                  <Icon name="camera" />
                  {t(sending ? "Sending your photo" : "Snap my notes")}
                </button>
                {sample && (
                  <button type="button" className="button button-line w-full" disabled={sending} onClick={trySample}>
                    <Icon name="page" />
                    {t("Try a sample")}
                  </button>
                )}
                {error && (
                  <p role="alert" className="notice">
                    {t(error)}
                  </p>
                )}
                <fieldset disabled={sending} className="grid grid-cols-3 rounded-full border border-line p-1">
                  <legend className="sr-only">{t("How your notes are written")}</legend>
                  {KINDS.map(({ value, label }) => (
                    <label
                      key={value}
                      className="flex min-h-11 cursor-pointer items-center justify-center rounded-full text-muted has-checked:bg-raised has-checked:font-semibold has-checked:text-fg has-focus-visible:outline-3 has-focus-visible:outline-fg"
                    >
                      <input
                        type="radio"
                        name="kind"
                        className="sr-only"
                        checked={kind === value}
                        onChange={() => setKind(value)}
                      />
                      {t(label)}
                    </label>
                  ))}
                </fieldset>
                <label className="flex min-h-13 items-center gap-3 rounded-full border border-line pr-2 pl-5 has-focus-visible:outline-3 has-focus-visible:outline-fg">
                  <span className="shrink-0 text-muted">{t("Notes language")}</span>
                  <select
                    className="min-h-11 min-w-0 flex-1 cursor-pointer rounded-full bg-transparent text-right font-semibold outline-none"
                    value={language}
                    disabled={sending}
                    onChange={(event) => setLanguage(event.target.value as LanguageCode)}
                  >
                    {LANGUAGES.map(({ code, name, native }) => (
                      <option key={code} value={code}>
                        {name === native ? name : `${native} (${name})`}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <input
                ref={picker}
                type="file"
                accept="image/*"
                className="hidden"
                aria-label={t("Photo of your notes")}
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  event.target.value = "";
                  if (file) send(file);
                }}
              />
            </div>
            <NotesPicture className="mx-auto w-full max-w-xl wide:max-w-none" />
          </section>

          <div className="mt-8">
            <Streak />
          </div>

          {notebooks.length > 0 && (
            <section className="mt-10 border-t border-line pt-8">
              <h2 className="display text-3xl">{t("My notebooks")}</h2>
              <ul className="mt-5 grid grid-cols-2 gap-4 wide:grid-cols-4">
                {notebooks.map((notebook) => (
                  <NotebookTile key={notebook.id} notebook={notebook} />
                ))}
              </ul>
            </section>
          )}
        </main>
      </div>
    </div>
  );
}

function NotebookTile({ notebook }: { notebook: Notebook }) {
  const { t } = useWords();
  const { language, thumbnail, topics, questions, answers } = notebook;
  const done = questions.length > 0 && answers.length === questions.length;
  return (
    <li>
      <Link
        href={notebookPath(notebook)}
        className="block overflow-hidden rounded-2xl border border-line border-t-gold/40 bg-raised transition-transform duration-300 hover:-translate-y-1 active:scale-[.98]"
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- a small picture kept on this device */}
        <img
          src={thumbnail}
          alt=""
          className="aspect-4/3 w-full object-cover object-top [filter:grayscale(1)_sepia(.18)] [mask-image:linear-gradient(#000_55%,transparent)]"
        />
        <div className="space-y-2 p-3.5">
          <p lang={languageTag(language)} className="line-clamp-2 font-semibold leading-snug">
            {notebookTitle(notebook) ?? t("New notes")}
          </p>
          {questions.length > 0 && <Marks total={questions.length} answers={answers.map((a) => a.correct)} />}
          <p className="text-sm text-muted">
            {done
              ? t("{right} of {total} right", {
                  right: answers.filter((answer) => answer.correct).length,
                  total: questions.length,
                })
              : questions.length > 0
                ? t("Keep going")
                : topics.length > 0
                  ? t(topics.length === 1 ? "1 topic" : "{count} topics", { count: topics.length })
                  : t("Ready to check")}
          </p>
        </div>
      </Link>
    </li>
  );
}

/** Right is filled in, wrong is an outline, still to come is a thin line. */
function Marks({ total, answers }: { total: number; answers: boolean[] }) {
  return (
    <span aria-hidden className="flex gap-1.5">
      {[...Array(total)].map((_, i) => (
        <span
          key={i}
          className={`size-3 rounded-full border-2 ${i >= answers.length ? "border-line" : answers[i] ? "medal border-transparent" : "border-muted"}`}
        />
      ))}
    </span>
  );
}
