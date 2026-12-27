"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Dust } from "@/components/Dust";
import { Icon } from "@/components/Icon";
import { Logo } from "@/components/Logo";
import { NotebookScreen, type Update } from "@/components/NotebookScreen";
import { ShareCard } from "@/components/ShareCard";
import { Streak } from "@/components/Streak";
import { postJson } from "@/lib/api";
import { unlockSound } from "@/lib/player";
import { languageTag } from "@/lib/languages";
import { useHere } from "@/lib/useHere";
import { useWords } from "@/lib/useWords";
import { notebookTitle, studyFrom, type Notebook } from "@/lib/storage";
import type { QuizResponse } from "@/lib/types";

export default function ResultsPage() {
  return <NotebookScreen>{(notebook, update) => <Results notebook={notebook} update={update} />}</NotebookScreen>;
}

function Results({ notebook, update }: { notebook: Notebook; update: Update }) {
  const router = useRouter();
  const here = useHere();
  const { t, code: screenLanguage } = useWords();
  const [writing, setWriting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { id, topics, questions, answers, lastScore } = notebook;
  const { notes, language } = studyFrom(notebook);
  const notesPath = `/notes?id=${encodeURIComponent(id)}`;
  const quizPath = `/quiz?id=${encodeURIComponent(id)}`;
  const finished = questions.length > 0 && answers.length === questions.length;

  const bands = useMemo(() => answers.map((answer) => answer.correct), [answers]);

  useEffect(() => {
    if (!finished) router.replace(quizPath);
  }, [finished, quizPath, router]);

  if (!finished) return <div className="screen ink" />;

  const title = notebookTitle(notebook) ?? t("New notes");
  const score = answers.filter((answer) => answer.correct).length;
  const byTopic = topics
    .map(({ name }) => ({
      name,
      marks: questions.flatMap((question, i) => (question.topic === name ? [answers[i].correct] : [])),
    }))
    .filter(({ marks }) => marks.length > 0);
  const weakTopics = byTopic.filter(({ marks }) => marks.includes(false)).map(({ name }) => name);

  async function quizAgain() {
    unlockSound();
    if (topics.length === 0) return router.push(notesPath);
    if (!update({})) return;
    setWriting(true);
    setError(null);
    try {
      const reply = await postJson<QuizResponse>("/api/quiz", {
        notes,
        language,
        topics: topics.map((topic) => topic.name),
        weakTopics,
        previousQuestions: questions.map((question) => question.question),
      });
      if (update({ questions: reply.questions, answers: [], lastScore: score }) && here.current) router.push(quizPath);
    } catch (problem) {
      setError((problem as Error).message);
      setWriting(false);
    }
  }

  return (
    <main>
      <div className="ink relative overflow-hidden bg-bg bg-[radial-gradient(120%_90%_at_12%_0%,#4a3820b0,transparent_65%)] text-fg">
        <Dust state="settle" bands={bands} />
        <div className="relative mx-auto max-w-2xl wide:max-w-6xl px-5 pb-36 sm:px-8">
          <header className="py-4">
            <Logo />
          </header>
          <div className="grid items-end gap-8 pt-4 wide:gap-16 wide:grid-cols-2">
            <div>
              <p lang={languageTag(notebook.language)} className="text-muted">
                {title}
              </p>
              <h1 className="display mt-1 text-[7rem] leading-none wide:text-[12rem]">
                <span className="sr-only">
                  {t("{right} of {total} right", { right: score, total: questions.length })}
                </span>
                <span aria-hidden>
                  {score}
                  <span className="text-gold">/{questions.length}</span>
                </span>
              </h1>
              <div aria-hidden className="mt-5 flex max-w-sm gap-2">
                {answers.map((answer, i) => (
                  <span
                    key={i}
                    className={`h-4 flex-1 rounded-full border-2 ${answer.correct ? "medal border-transparent" : "border-muted"}`}
                  />
                ))}
              </div>
              {lastScore !== undefined && (
                <p className="mt-4 text-muted">
                  {t("Last time you got {score}.", { score: lastScore })}{" "}
                  {score > lastScore && t("You are getting better.")}
                </p>
              )}
            </div>
            <div className="space-y-4">
              {error && (
                <p role="alert" className="notice text-left">
                  {t(error)}
                </p>
              )}
              <button type="button" className="button button-solid w-full" disabled={writing} onClick={quizAgain}>
                {t(writing ? "Getting ready" : weakTopics.length > 0 ? "Go over what I missed" : "Go again")}
                {!writing && <Icon name="arrow" />}
              </button>
              <ShareCard
                card={{
                  title,
                  marks: bands,
                  topics: byTopic.map(({ name, marks }) => ({
                    name,
                    right: marks.filter(Boolean).length,
                    total: marks.length,
                  })),
                }}
              />
              <Streak />
            </div>
          </div>
        </div>
      </div>

      <div className="screen paper">
        <div className="mx-auto grid max-w-2xl wide:max-w-6xl gap-x-14 gap-y-10 px-5 pt-9 pb-16 sm:px-8 wide:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
          <section>
            {byTopic.length > 0 && <h2 className="display text-3xl">{t("What you know so far")}</h2>}
            <ul className="mt-4 space-y-5">
              {byTopic.map(({ name, marks }) => {
                const right = marks.filter(Boolean).length;
                return (
                  <li key={name}>
                    <div className="flex items-baseline justify-between gap-4">
                      <span lang={languageTag(language)} className="font-semibold">
                        {name}
                      </span>
                      <span className="shrink-0 text-muted">
                        {t("{right} of {total}", { right, total: marks.length })}
                      </span>
                    </div>
                    <div aria-hidden className="mt-2 h-2.5 overflow-hidden rounded-full bg-line">
                      <div
                        className="h-full rounded-full bg-bronze"
                        style={{ width: `${(right / marks.length) * 100}%` }}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
            <div className="mt-8 space-y-3">
              <Link href={notesPath} className="button button-line w-full">
                {t("See my notes")}
              </Link>
              <Link href="/" className="button button-line w-full">
                {t("My notebooks")}
              </Link>
            </div>
          </section>

          <section>
            <h2 className="display text-3xl">{t("Your answers")}</h2>
            <ol className="mt-4 divide-y divide-line border-t border-line">
              {questions.map((question, i) => (
                <li key={question.id} className="flex gap-4 py-5">
                  <span
                    role="img"
                    aria-label={t(answers[i].correct ? "Right" : "Wrong")}
                    className={`flex size-9 shrink-0 items-center justify-center rounded-full ${answers[i].correct ? "medal" : "border-2 border-fg"}`}
                  >
                    <Icon name={answers[i].correct ? "check" : "cross"} size={20} />
                  </span>
                  <div lang={languageTag(language)} className="min-w-0 space-y-1.5">
                    <p className="text-lg leading-snug font-semibold">{question.question}</p>
                    <p lang={answers[i].skipped ? languageTag(screenLanguage) : undefined} className="text-muted">
                      {answers[i].skipped ? t("You did not know this one yet") : answers[i].answer}
                    </p>
                    {!answers[i].correct && <p>{question.model_answer}</p>}
                  </div>
                </li>
              ))}
            </ol>
          </section>
        </div>
      </div>
    </main>
  );
}
