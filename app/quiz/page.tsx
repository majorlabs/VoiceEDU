"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { MicButton } from "@/components/MicButton";
import { callApi, postJson } from "@/lib/api";
import { loadQuiz, saveQuiz, type MarkedAnswer, type SavedQuiz } from "@/lib/storage";
import { fetchSpeech } from "@/lib/speech";
import type { ExplainResponse, ListenResponse, MarkResponse } from "@/lib/types";

export default function QuizPage() {
  const router = useRouter();
  const [quiz, setQuiz] = useState<SavedQuiz | null | undefined>(undefined);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    async function open() {
      const saved = loadQuiz();
      if (saved && saved.answers.length >= saved.questions.length) return router.replace("/results");
      setIndex(saved?.answers.length ?? 0);
      setQuiz(saved);
    }
    open();
  }, [router]);

  if (quiz === undefined) return null;
  if (quiz === null) {
    return (
      <div className="space-y-6">
        <h1 className="font-display text-3xl">No quiz yet</h1>
        <Link href="/" className="button button-primary">
          Snap my notes
        </Link>
      </div>
    );
  }

  return (
    <QuestionRound
      key={index}
      quiz={quiz}
      index={index}
      onMarked={(answer) => {
        const updated = { ...quiz, answers: [...quiz.answers.slice(0, index), answer] };
        setQuiz(updated);
        saveQuiz(updated);
      }}
      onNext={() => (index + 1 < quiz.questions.length ? setIndex(index + 1) : router.push("/results"))}
    />
  );
}

function QuestionRound({
  quiz,
  index,
  onMarked,
  onNext,
}: {
  quiz: SavedQuiz;
  index: number;
  onMarked: (answer: MarkedAnswer) => void;
  onNext: () => void;
}) {
  const question = quiz.questions[index];
  const [answer, setAnswer] = useState("");
  const [answering, setAnswering] = useState(false);
  const [busy, setBusy] = useState<"listening" | "marking" | null>(null);
  const [marked, setMarked] = useState<MarkedAnswer | null>(null);
  const [error, setError] = useState<string | null>(null);
  const player = useRef<HTMLAudioElement | null>(null);
  const audio = useRef(new Map<string, string>());
  const latest = useRef<string | null>(null);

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
          url = URL.createObjectURL(await fetchSpeech(text, quiz.language));
          audio.current.set(text, url);
        }
        // Recording, moving on or a newer line makes this one out of date.
        if (latest.current !== text) return;
        player.current ??= new Audio();
        player.current.src = url;
        await player.current.play();
      } catch (problem) {
        // Phones can block sound until a tap. The Hear it again button covers that.
        const name = (problem as Error).name;
        if (latest.current === text && name !== "NotAllowedError" && name !== "AbortError") {
          setError((problem as Error).message);
        }
      }
    },
    [quiz.language],
  );

  useEffect(() => {
    const urls = audio.current;
    const timer = setTimeout(() => speak(question.question));
    return () => {
      clearTimeout(timer);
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
      form.set("language", quiz.language);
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

  async function mark() {
    hush();
    setBusy("marking");
    setError(null);
    const facts = { notes: quiz.notes, question: question.question, modelAnswer: question.model_answer, answer };
    try {
      const { correct, probability } = await postJson<MarkResponse>("/api/mark", facts);
      let explanation: string | null = null;
      if (!correct) {
        // The mark still counts if the explanation fails. The model answer is shown either way.
        explanation = await postJson<ExplainResponse>("/api/explain", {
          ...facts,
          language: quiz.language,
        }).then(
          (reply) => reply.explanation,
          () => null,
        );
      }
      const result = { answer, correct, probability, explanation };
      setMarked(result);
      onMarked(result);
      if (explanation) speak(explanation);
    } catch (problem) {
      setError((problem as Error).message);
    } finally {
      setBusy(null);
    }
  }

  const last = index + 1 === quiz.questions.length;

  return (
    <div className="space-y-5">
      <div>
        <p className="text-ink-soft">
          Question {index + 1} of {quiz.questions.length}
        </p>
        <h1 lang={quiz.language} className="mt-1 font-display text-2xl leading-snug text-balance">
          {question.question}
        </h1>
      </div>

      {!marked && (
        <button type="button" className="button button-quiet" disabled={!!busy} onClick={() => speak(question.question)}>
          Hear it again
        </button>
      )}

      {error && (
        <p role="alert" className="notice">
          {error}
        </p>
      )}

      {marked ? (
        <div className="space-y-5">
          <div role="status" className={`space-y-3 border-l-4 pl-4 ${marked.correct ? "border-right-mark" : "border-margin-line"}`}>
            <p className="font-display text-2xl">{marked.correct ? "Correct" : "Not quite"}</p>
            <p className="text-ink-soft">
              Prism is {Math.round((marked.correct ? marked.probability : 1 - marked.probability) * 100)}% sure
            </p>
            {marked.explanation && <p lang={quiz.language}>{marked.explanation}</p>}
            <p>
              <span className="font-semibold">Your answer: </span>
              <span lang={quiz.language}>{marked.answer}</span>
            </p>
            <p>
              <span className="font-semibold">Model answer: </span>
              <span lang={quiz.language}>{question.model_answer}</span>
            </p>
          </div>
          {marked.explanation && (
            <button type="button" className="button button-quiet" onClick={() => speak(marked.explanation!)}>
              Hear the explanation again
            </button>
          )}
          <button type="button" className="button button-primary" onClick={onNext}>
            {last ? "See my results" : "Next question"}
          </button>
        </div>
      ) : answering ? (
        <form
          className="space-y-3"
          onSubmit={(event) => {
            event.preventDefault();
            mark();
          }}
        >
          <label className="block">
            <span className="label">My answer</span>
            <textarea
              autoFocus
              rows={3}
              maxLength={2000}
              lang={quiz.language}
              className="field py-2"
              value={answer}
              disabled={!!busy}
              onChange={(event) => setAnswer(event.target.value)}
            />
          </label>
          <button type="submit" className="button button-primary" disabled={!!busy || !answer.trim()}>
            {busy === "marking" ? "Marking your answer" : "Mark my answer"}
          </button>
          <button
            type="button"
            className="button button-quiet"
            disabled={!!busy}
            onClick={() => {
              setAnswer("");
              setAnswering(false);
            }}
          >
            Record it instead
          </button>
        </form>
      ) : (
        <div className="space-y-3">
          <MicButton onStart={hush} onRecorded={listen} onError={setError} disabled={!!busy} />
          <p role="status" className="sr-only">
            {busy === "listening" ? "Writing down your answer" : ""}
          </p>
          <button type="button" className="button button-quiet" disabled={!!busy} onClick={() => setAnswering(true)}>
            {busy === "listening" ? "Writing down your answer" : "Type my answer"}
          </button>
        </div>
      )}
    </div>
  );
}
