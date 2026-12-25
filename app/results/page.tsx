"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { postJson } from "@/lib/api";
import { loadQuiz, saveQuiz, type SavedQuiz } from "@/lib/storage";
import type { QuizResponse } from "@/lib/types";

export default function ResultsPage() {
  const router = useRouter();
  const [quiz, setQuiz] = useState<SavedQuiz | null | undefined>(undefined);
  const [writing, setWriting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function open() {
      const saved = loadQuiz();
      if (saved && saved.answers.length < saved.questions.length) return router.replace("/quiz");
      setQuiz(saved);
    }
    open();
  }, [router]);

  if (quiz === undefined) return null;
  if (quiz === null) {
    return (
      <div className="space-y-6">
        <h1 className="font-display text-3xl">No results yet</h1>
        <Link href="/" className="button button-primary">
          Snap my notes
        </Link>
      </div>
    );
  }

  const score = quiz.answers.filter((answer) => answer.correct).length;
  const weakTopics = [
    ...new Set(quiz.questions.filter((_, i) => !quiz.answers[i].correct).map((question) => question.topic)),
  ];

  async function quizAgain() {
    if (!quiz) return;
    setWriting(true);
    setError(null);
    try {
      const { questions } = await postJson<QuizResponse>("/api/quiz", {
        notes: quiz.notes,
        language: quiz.language,
        topics: quiz.topics.map((topic) => topic.name),
        weakTopics,
        previousQuestions: quiz.questions.map((question) => question.question),
      });
      saveQuiz({ ...quiz, questions, answers: [] });
      router.push("/quiz");
    } catch (problem) {
      setError((problem as Error).message);
      setWriting(false);
    }
  }

  return (
    <div className="space-y-7">
      <h1 className="font-display text-4xl leading-tight">
        You got {score} out of {quiz.questions.length}
      </h1>

      {weakTopics.length > 0 && (
        <section>
          <h2 className="font-display text-xl">Topics to work on</h2>
          <ul lang={quiz.language} className="mt-2 list-disc space-y-1 pl-5 marker:text-margin-line">
            {weakTopics.map((topic) => (
              <li key={topic}>{topic}</li>
            ))}
          </ul>
        </section>
      )}

      {error && (
        <p role="alert" className="notice">
          {error}
        </p>
      )}
      <div className="space-y-3">
        <button type="button" className="button button-primary" disabled={writing} onClick={quizAgain}>
          {writing ? "Writing new questions" : weakTopics.length > 0 ? "Quiz me again on these" : "Quiz me again"}
        </button>
        <Link href="/" className="button button-quiet">
          Use new notes
        </Link>
      </div>

      <section>
        <h2 className="font-display text-xl">Your answers</h2>
        <ol className="mt-2 divide-y-2 divide-rule">
          {quiz.questions.map((question, i) => (
            <li key={question.id} className="space-y-1 py-4">
              <p className={`font-semibold ${quiz.answers[i].correct ? "text-right-mark" : "text-wrong-mark"}`}>
                {quiz.answers[i].correct ? "Right" : "Wrong"}
              </p>
              <p lang={quiz.language} className="font-semibold">
                {question.question}
              </p>
              <p>
                You said: <span lang={quiz.language}>{quiz.answers[i].answer}</span>
              </p>
              {!quiz.answers[i].correct && (
                <p>
                  Model answer: <span lang={quiz.language}>{question.model_answer}</span>
                </p>
              )}
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
