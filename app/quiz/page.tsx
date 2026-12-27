"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Dust, type DustState } from "@/components/Dust";
import { Icon } from "@/components/Icon";
import { NotebookScreen } from "@/components/NotebookScreen";
import { Waveform } from "@/components/Waveform";
import { callApi, postJson } from "@/lib/api";
import { getPlayer, unlockSound } from "@/lib/player";
import { useRecorder } from "@/lib/recorder";
import { languageTag } from "@/lib/languages";
import { fetchSpeech } from "@/lib/speech";
import { studyFrom, type MarkedAnswer, type Notebook } from "@/lib/storage";
import { markToday } from "@/lib/streak";
import { useWords } from "@/lib/useWords";
import type { ExplainResponse, HintResponse, ListenResponse, MarkResponse, TeachResponse } from "@/lib/types";

export default function QuizPage() {
  return (
    <NotebookScreen>
      {(notebook, update) => <Quiz notebook={notebook} onMarked={(answers) => update({ answers })} />}
    </NotebookScreen>
  );
}

const NOT_HEARD = "We did not hear anything. Try again, or type your answer.";

type Scene = { state: DustState; analyser: AnalyserNode | null };

function Quiz({ notebook, onMarked }: { notebook: Notebook; onMarked: (answers: MarkedAnswer[]) => void }) {
  const router = useRouter();
  const [index, setIndex] = useState(notebook.answers.length);
  const [scene, setScene] = useState<Scene>({ state: "drift", analyser: null });
  const id = encodeURIComponent(notebook.id);
  const total = notebook.questions.length;
  const elsewhere =
    total === 0 || notebook.topics.length === 0 ? `/notes?id=${id}` : index >= total ? `/results?id=${id}` : null;

  useEffect(() => {
    if (elsewhere) router.replace(elsewhere);
  }, [elsewhere, router]);

  if (elsewhere) return <div className="screen ink" />;
  return (
    <div className="relative overflow-hidden">
      <Round
        key={index}
        notebook={notebook}
        index={index}
        onScene={setScene}
        onMarked={(answer) => {
          onMarked([...notebook.answers.slice(0, index), answer]);
          if (index + 1 === total) markToday();
        }}
        onNext={() => (index + 1 === total ? router.push(`/results?id=${id}`) : setIndex(index + 1))}
      />
      <Dust {...scene} />
    </div>
  );
}

function Round({
  notebook,
  index,
  onScene,
  onMarked,
  onNext,
}: {
  notebook: Notebook;
  index: number;
  onScene: (scene: Scene) => void;
  onMarked: (answer: MarkedAnswer) => void;
  onNext: () => void;
}) {
  const { t } = useWords();
  const { questions } = notebook;
  const { notes, language } = studyFrom(notebook);
  const question = questions[index];
  const [answer, setAnswer] = useState("");
  const [answering, setAnswering] = useState(false);
  const [busy, setBusy] = useState<"listening" | "marking" | "explaining" | "hinting" | null>(null);
  const [marked, setMarked] = useState<MarkedAnswer | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [speaking, setSpeaking] = useState(false);
  const [hint, setHint] = useState<string | null>(null);
  const audio = useRef(new Map<string, string>());
  const latest = useRef<string | null>(null);
  const openedAt = useRef(0);
  const here = useRef(true);

  const hush = useCallback(() => {
    latest.current = null;
    getPlayer().pause();
  }, []);

  const speak = useCallback(
    async (text: string) => {
      latest.current = text;
      setError(null);
      try {
        let url = audio.current.get(text);
        if (!url) {
          url = URL.createObjectURL(await fetchSpeech(text, language));
          audio.current.set(text, url);
        }
        // Recording, moving on or a newer line makes this one out of date.
        if (latest.current !== text) return;
        const player = getPlayer();
        player.pause();
        setSpeaking(false);
        player.src = url;
        await player.play();
      } catch (problem) {
        // Phones can block sound until a tap. The Hear it button covers that.
        const name = (problem as Error).name;
        if (latest.current === text && name !== "NotAllowedError" && name !== "AbortError") {
          setError((problem as Error).message);
        }
      }
    },
    [language],
  );

  useEffect(() => {
    const urls = audio.current;
    openedAt.current = Date.now();
    here.current = true;
    const player = getPlayer();
    player.onplaying = () => setSpeaking(latest.current !== null);
    player.onpause = () => setSpeaking(false);
    const timer = setTimeout(() => speak(question.question));
    return () => {
      clearTimeout(timer);
      here.current = false;
      hush();
      urls.forEach((url) => URL.revokeObjectURL(url));
      urls.clear();
    };
  }, [hush, question.question, speak]);

  async function listen(clip: Blob) {
    setBusy("listening");
    setError(null);
    try {
      if (clip.size === 0) throw new Error(NOT_HEARD);
      const form = new FormData();
      form.set("audio", clip, "answer");
      form.set("language", language);
      const { transcript } = await callApi<ListenResponse>("/api/listen", { method: "POST", body: form });
      if (!transcript.trim()) throw new Error(NOT_HEARD);
      setAnswer(transcript);
      setAnswering(true);
    } catch (problem) {
      setError((problem as Error).message);
    } finally {
      setBusy(null);
    }
  }

  const recorder = useRecorder(listen, setError);
  const recording = recorder.state === "recording";

  const state: DustState = marked
    ? marked.correct
      ? "right"
      : "wrong"
    : busy
      ? "gather"
      : recording
        ? "listen"
        : speaking
          ? "speak"
          : "drift";
  const { analyser } = recorder;
  useEffect(() => onScene({ state, analyser }), [analyser, onScene, state]);

  const facts = { notes, language, question: question.question, modelAnswer: question.model_answer };

  async function giveHint() {
    recorder.cancel();
    if (hint) return speak(hint);
    hush();
    setBusy("hinting");
    setError(null);
    try {
      const reply = await postJson<HintResponse>("/api/hint", facts);
      if (!here.current) return;
      setHint(reply.hint);
      speak(reply.hint);
    } catch (problem) {
      setError((problem as Error).message);
    } finally {
      setBusy(null);
    }
  }

  async function teachMe() {
    recorder.cancel();
    hush();
    setError(null);
    const result: MarkedAnswer = { answer: "", correct: false, probability: 1, explanation: null, skipped: true };
    setMarked(result);
    onMarked(result);
    setBusy("explaining");
    // If this fails, the good answer is still on screen.
    const reply = await postJson<TeachResponse>("/api/teach", facts).catch(() => null);
    setBusy(null);
    if (!reply || !here.current) return;
    setMarked({ ...result, explanation: reply.explanation });
    onMarked({ ...result, explanation: reply.explanation });
    speak(reply.explanation);
  }

  async function mark() {
    hush();
    setBusy("marking");
    setError(null);
    try {
      const { correct, probability } = await postJson<MarkResponse>("/api/mark", { ...facts, answer });
      // After leaving, the notes may change, so an answer to the old question must not be saved.
      if (!here.current) return;
      const result: MarkedAnswer = { answer, correct, probability, explanation: null };
      setMarked(result);
      onMarked(result);
      if (correct) return;
      // The mark shows straight away. If the explanation fails, the good answer is still on screen.
      setBusy("explaining");
      const explanation = await postJson<ExplainResponse>("/api/explain", { ...facts, answer }).then(
        (reply) => reply.explanation,
        () => null,
      );
      if (!explanation || !here.current) return;
      setMarked({ ...result, explanation });
      onMarked({ ...result, explanation });
      speak(explanation);
    } catch (problem) {
      setError((problem as Error).message);
    } finally {
      setBusy(null);
    }
  }

  const marks = marked ? [...notebook.answers.slice(0, index), marked] : notebook.answers.slice(0, index);

  return (
    // A right answer lights the whole screen. Everything else stays dark.
    <div onClickCapture={unlockSound} className={`screen flex flex-col ${marked?.correct ? "paper daylight" : "ink"}`}>
      <header className="mx-auto flex w-full max-w-2xl items-center gap-4 px-5 pt-4 sm:px-8 wide:max-w-6xl wide:pt-6">
        <Link
          href="/"
          aria-label={t("Stop for now")}
          className="-ml-2 flex size-11 items-center justify-center rounded-full"
        >
          <Icon name="cross" />
        </Link>
        <div role="img" aria-label={t("Question {number} of {total}", { number: index + 1, total: questions.length })} className="flex flex-1 gap-1.5">
          {questions.map((item, i) => (
            <span
              key={item.id}
              className={`h-3 flex-1 rounded-full border-2 ${i < marks.length ? (marks[i].correct ? "border-gold bg-gold" : "border-fg") : i === index ? "border-muted" : "border-line"}`}
            />
          ))}
        </div>
        <Link
          href={`/notes?id=${encodeURIComponent(notebook.id)}`}
          aria-label={t("See my notes")}
          className="-mr-2 flex size-11 items-center justify-center rounded-full"
        >
          <Icon name="page" />
        </Link>
      </header>

      {marked ? (
        <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col px-5 pb-6 sm:px-8 wide:grid wide:max-w-6xl wide:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] wide:items-center wide:gap-16">
          <div role="status" className="py-8">
            <span
              data-dust={marked.correct || undefined}
              className={`rise flex size-20 items-center justify-center rounded-full ${marked.correct ? "medal" : "border-2 border-fg"}`}
            >
              <Icon name={marked.correct ? "check" : marked.skipped ? "bulb" : "cross"} size={44} />
            </span>
            <h1 className="display mt-5 text-6xl">
              {t(marked.correct ? "That's right" : marked.skipped ? "Let's learn it" : "Not quite")}
            </h1>
            {!marked.skipped && (
              <p className="mt-1.5 text-muted">
                {t("We are {percent}% sure", {
                  percent: Math.round((marked.correct ? marked.probability : 1 - marked.probability) * 100),
                })}
              </p>
            )}
            {marked.correct && (
              <p lang={languageTag(language)} className="mt-6 hidden text-2xl leading-snug font-semibold wide:block">
                {question.question}
              </p>
            )}
            {busy === "explaining" && (
              <p className="mt-6 animate-pulse text-xl text-muted">{t("Working out how to explain it")}</p>
            )}
            {marked.explanation && (
              <p lang={languageTag(language)} className="rise mt-6 text-xl leading-relaxed">
                {marked.explanation}
              </p>
            )}
          </div>
          <div className="flex flex-1 flex-col wide:block wide:rounded-[2rem] wide:border wide:border-line wide:border-t-gold/40 wide:bg-raised/80 wide:p-10">
            <dl className="mb-7 flex-1 divide-y divide-line border-t border-line">
              {!marked.skipped && (
                <div className="py-3.5">
                  <dt className="text-sm text-muted">{t("You said")}</dt>
                  <dd lang={languageTag(language)}>{marked.answer}</dd>
                </div>
              )}
              <div className="-mx-3 rounded-xl bg-linear-to-br from-gold/25 to-transparent px-3 py-3.5">
                <dt className="text-sm text-muted">{t("A good answer")}</dt>
                <dd lang={languageTag(language)}>{question.model_answer}</dd>
              </div>
            </dl>
            {error && (
              <p role="alert" className="notice mb-3">
                {t(error)}
              </p>
            )}
            <div className="flex gap-3">
              {marked.explanation && (
                <button
                  type="button"
                  aria-label={t("Hear it again")}
                  className="button button-line px-4"
                  onClick={() => speak(marked.explanation!)}
                >
                  <Icon name="replay" />
                </button>
              )}
              <button type="button" className="button button-solid flex-1" onClick={onNext}>
                {t(index + 1 === questions.length ? "See my results" : "Next question")}
                <Icon name="arrow" />
              </button>
            </div>
          </div>
        </main>
      ) : (
        <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col px-5 pb-6 sm:px-8 wide:grid wide:max-w-6xl wide:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] wide:items-center wide:gap-16">
          <div className="rise flex flex-1 flex-col justify-center py-6">
            <p lang={languageTag(language)} className="text-muted">
              {question.topic}
            </p>
            <h1 lang={languageTag(language)} className="mt-2 text-[2rem] leading-[1.14] wide:text-[3.4rem]">
              {question.question}
            </h1>
            {hint && (
              <p lang={languageTag(language)} role="status" className="rise mt-5 flex gap-3 text-lg text-sandstone">
                <Icon name="bulb" />
                {hint}
              </p>
            )}
            <div className="mt-5 flex flex-wrap gap-2.5">
              <button type="button" className="chip" disabled={!!busy || recording} onClick={giveHint}>
                <Icon name="bulb" size={20} />
                {t(busy === "hinting" ? "Thinking of a hint" : hint ? "Hear the hint" : "Give me a hint")}
              </button>
              <button type="button" className="chip" disabled={!!busy || recording} onClick={teachMe}>
                {t("I don't know")}
              </button>
            </div>
          </div>

          <div className="wide:rounded-[2rem] wide:border wide:border-line wide:border-t-gold/40 wide:bg-raised/80 wide:p-10">
            {error && (
              <p role="alert" className="notice mb-4">
                {t(error)}
              </p>
            )}

            {answering ? (
              <form
                className="space-y-3"
                onSubmit={(event) => {
                  event.preventDefault();
                  mark();
                }}
              >
                <label className="block">
                  <span className="mb-2 block text-muted">{t("Your answer. Fix anything we misheard.")}</span>
                  <textarea
                    autoFocus
                    rows={3}
                    maxLength={2000}
                    lang={languageTag(language)}
                    className="field py-3.5 text-lg"
                    value={answer}
                    disabled={!!busy}
                    onChange={(event) => setAnswer(event.target.value)}
                  />
                </label>
                <button
                  type="submit"
                  data-dust
                  className="button button-solid w-full"
                  disabled={!!busy || !answer.trim()}
                >
                  {t(busy === "marking" ? "Checking" : "Check my answer")}
                </button>
                <button
                  type="button"
                  className="button w-full border-transparent"
                  disabled={!!busy}
                  onClick={() => {
                    setAnswer("");
                    setAnswering(false);
                  }}
                >
                  <Icon name="mic" />
                  {t("Say it instead")}
                </button>
              </form>
            ) : (
              <div className="flex flex-col items-center">
                <Waveform speaking={speaking} analyser={recorder.analyser} />
                <p role="status" className="mt-2 h-7 text-muted">
                  {t(
                    busy === "hinting"
                      ? "Thinking of a hint"
                      : busy
                        ? "Writing down your answer"
                        : recording
                          ? "Listening. Tap to finish."
                          : speaking
                            ? "Listen"
                            : "Tap the mic and answer",
                  )}
                </p>
                <div className="mt-5 grid w-full max-w-sm grid-cols-3 items-center justify-items-center">
                  <SideButton
                    label={t("Hear it")}
                    disabled={!!busy || recording}
                    onClick={() => {
                      recorder.cancel();
                      speak(question.question);
                    }}
                  >
                    <Icon name="replay" />
                  </SideButton>
                  <button
                    type="button"
                    aria-label={t(recording ? "Finish my answer" : "Record my answer")}
                    disabled={!!busy || recorder.state === "starting"}
                    className="flex size-24 cursor-pointer items-center justify-center rounded-full bg-fg text-bg disabled:opacity-45"
                    onClick={() => {
                      // The Next button sat here a moment ago, so ignore the second half of a double tap.
                      if (Date.now() - openedAt.current < 300) return;
                      if (recording) return recorder.stop();
                      hush();
                      setError(null);
                      recorder.start();
                    }}
                  >
                    {recording ? (
                      <span className="flex size-14 items-center justify-center rounded-xl bg-bg text-xl font-bold text-fg tabular-nums">
                        {recorder.secondsLeft}
                      </span>
                    ) : (
                      <Icon name="mic" size={42} />
                    )}
                  </button>
                  <SideButton
                    label={t("Type it")}
                    disabled={!!busy || recording}
                    onClick={() => {
                      recorder.cancel();
                      setAnswering(true);
                    }}
                  >
                    <Icon name="keyboard" />
                  </SideButton>
                </div>
              </div>
            )}
          </div>
        </main>
      )}
    </div>
  );
}

function SideButton({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string;
  disabled: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="flex cursor-pointer flex-col items-center gap-1.5 text-sm font-medium disabled:opacity-35"
    >
      <span className="flex size-14 items-center justify-center rounded-full border border-line bg-raised">
        {children}
      </span>
      {label}
    </button>
  );
}
