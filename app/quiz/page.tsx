"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Dust, type DustState } from "@/components/Dust";
import { Icon } from "@/components/Icon";
import { NotebookScreen } from "@/components/NotebookScreen";
import { Waveform } from "@/components/Waveform";
import { callApi, postJson } from "@/lib/api";
import { useRecorder } from "@/lib/recorder";
import { fetchSpeech } from "@/lib/speech";
import type { MarkedAnswer, Notebook } from "@/lib/storage";
import type { ExplainResponse, ListenResponse, MarkResponse } from "@/lib/types";

export default function QuizPage() {
  return (
    <NotebookScreen>
      {(notebook, update) => (
        <Quiz notebook={notebook} onMarked={(answers) => update({ answers })} />
      )}
    </NotebookScreen>
  );
}

type Scene = { state: DustState; analyser: AnalyserNode | null };

function Quiz({ notebook, onMarked }: { notebook: Notebook; onMarked: (answers: MarkedAnswer[]) => void }) {
  const router = useRouter();
  const [index, setIndex] = useState(notebook.answers.length);
  const [scene, setScene] = useState<Scene>({ state: "drift", analyser: null });
  const id = encodeURIComponent(notebook.id);
  const total = notebook.questions.length;
  const elsewhere = total === 0 ? `/notes?id=${id}` : index >= total ? `/results?id=${id}` : null;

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
        onMarked={(answer) => onMarked([...notebook.answers.slice(0, index), answer])}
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
  const { language, questions } = notebook;
  const question = questions[index];
  const [answer, setAnswer] = useState("");
  const [answering, setAnswering] = useState(false);
  const [busy, setBusy] = useState<"listening" | "marking" | "explaining" | null>(null);
  const [marked, setMarked] = useState<MarkedAnswer | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [speaking, setSpeaking] = useState(false);
  const player = useRef<HTMLAudioElement | null>(null);
  const audio = useRef(new Map<string, string>());
  const latest = useRef<string | null>(null);
  const openedAt = useRef(0);
  const here = useRef(true);

  const hush = useCallback(() => {
    latest.current = null;
    player.current?.pause();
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
        if (!player.current) {
          player.current = new Audio();
          player.current.onplaying = () => setSpeaking(true);
          player.current.onpause = () => setSpeaking(false);
        }
        player.current.pause();
        setSpeaking(false);
        player.current.src = url;
        await player.current.play();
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
      const form = new FormData();
      form.set("audio", clip, "answer");
      form.set("language", language);
      const { transcript } = await callApi<ListenResponse>("/api/listen", { method: "POST", body: form });
      if (!transcript.trim()) throw new Error("We did not hear anything. Try again, or type your answer.");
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

  async function mark() {
    hush();
    setBusy("marking");
    setError(null);
    const facts = { notes: notebook.text, question: question.question, modelAnswer: question.model_answer, answer };
    try {
      const { correct, probability } = await postJson<MarkResponse>("/api/mark", facts);
      const result: MarkedAnswer = { answer, correct, probability, explanation: null };
      setMarked(result);
      onMarked(result);
      if (correct) return;
      // The mark shows straight away. If the explanation fails, the good answer is still on screen.
      setBusy("explaining");
      const explanation = await postJson<ExplainResponse>("/api/explain", { ...facts, language }).then(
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
    <div className={`screen flex flex-col ${marked?.correct ? "paper daylight" : "ink"}`}>
      <header className="mx-auto flex w-full max-w-2xl items-center gap-4 px-5 pt-4">
        <Link href="/" aria-label="Leave the quiz" className="-ml-2 flex size-11 items-center justify-center rounded-full">
          <Icon name="cross" />
        </Link>
        <div role="img" aria-label={`Question ${index + 1} of ${questions.length}`} className="flex flex-1 gap-1.5">
          {questions.map((item, i) => (
            <span
              key={item.id}
              className={`h-3 flex-1 rounded-full border-2 ${i < marks.length ? (marks[i].correct ? "border-gold bg-gold" : "border-fg") : i === index ? "border-muted" : "border-line"}`}
            />
          ))}
        </div>
      </header>

      {marked ? (
        <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col px-5 pb-6">
          <div role="status" className="flex-1 py-8">
            <span
              data-dust={marked.correct || undefined}
              className={`rise flex size-20 items-center justify-center rounded-full ${marked.correct ? "medal" : "border-2 border-fg"}`}
            >
              <Icon name={marked.correct ? "check" : "cross"} size={44} />
            </span>
            <h1 className="display mt-5 text-6xl">{marked.correct ? "That's right" : "Not quite"}</h1>
            <p className="mt-1.5 text-muted">
              We are {Math.round((marked.correct ? marked.probability : 1 - marked.probability) * 100)}% sure
            </p>
            {busy === "explaining" && <p className="mt-6 animate-pulse text-xl text-muted">Working out how to explain it</p>}
            {marked.explanation && (
              <p lang={language} className="rise mt-6 text-xl leading-relaxed">
                {marked.explanation}
              </p>
            )}
            <dl className="mt-7 divide-y divide-line border-y border-line">
              <div className="py-3.5">
                <dt className="text-sm text-muted">You said</dt>
                <dd lang={language}>{marked.answer}</dd>
              </div>
              <div className="-mx-3 rounded-xl bg-linear-to-br from-gold/25 to-transparent px-3 py-3.5">
                <dt className="text-sm text-muted">A good answer</dt>
                <dd lang={language}>{question.model_answer}</dd>
              </div>
            </dl>
          </div>
          {error && (
            <p role="alert" className="notice mb-3">
              {error}
            </p>
          )}
          <div className="flex gap-3">
            {marked.explanation && (
              <button
                type="button"
                aria-label="Hear it again"
                className="button button-line px-4"
                onClick={() => speak(marked.explanation!)}
              >
                <Icon name="replay" />
              </button>
            )}
            <button type="button" className="button button-solid flex-1" onClick={onNext}>
              {index + 1 === questions.length ? "See my results" : "Next question"}
              <Icon name="arrow" />
            </button>
          </div>
        </main>
      ) : (
        <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col px-5 pb-6">
          <div className="rise flex flex-1 flex-col justify-center py-6">
            <p lang={language} className="text-muted">
              {question.topic}
            </p>
            <h1 lang={language} className="mt-2 text-[2rem] leading-[1.14] sm:text-5xl">
              {question.question}
            </h1>
          </div>

          {error && (
            <p role="alert" className="notice mb-4">
              {error}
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
                <span className="mb-2 block text-muted">Your answer. Fix anything we misheard.</span>
                <textarea
                  autoFocus
                  rows={3}
                  maxLength={2000}
                  lang={language}
                  className="field py-3.5 text-lg"
                  value={answer}
                  disabled={!!busy}
                  onChange={(event) => setAnswer(event.target.value)}
                />
              </label>
              <button type="submit" data-dust className="button button-solid w-full" disabled={!!busy || !answer.trim()}>
                {busy ? "Checking" : "Check my answer"}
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
                Say it instead
              </button>
            </form>
          ) : (
            <div className="flex flex-col items-center">
              <Waveform speaking={speaking} analyser={recorder.analyser} />
              <p role="status" className="mt-2 h-7 text-muted">
                {busy
                  ? "Writing down your answer"
                  : recording
                    ? "Listening. Tap to finish."
                    : speaking
                      ? "Listen to the question"
                      : "Tap the mic and answer"}
              </p>
              <div className="mt-5 grid w-full max-w-sm grid-cols-3 items-center justify-items-center">
                <SideButton label="Hear it" disabled={!!busy || recording} onClick={() => speak(question.question)}>
                  <Icon name="replay" />
                </SideButton>
                <button
                  type="button"
                  aria-label={recording ? "Finish my answer" : "Record my answer"}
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
                <SideButton label="Type it" disabled={!!busy || recording} onClick={() => setAnswering(true)}>
                  <Icon name="keyboard" />
                </SideButton>
              </div>
            </div>
          )}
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
      <span className="flex size-14 items-center justify-center rounded-full border border-line bg-raised">{children}</span>
      {label}
    </button>
  );
}
