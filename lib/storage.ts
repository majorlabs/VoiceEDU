import type { LanguageCode } from "./languages";
import { TRANSLATION } from "./notesText";
import type { Question, Topic } from "./types";

export type MarkedAnswer = {
  answer: string;
  correct: boolean;
  probability: number;
  explanation: string | null;
  /** The student tapped I don't know. */
  skipped?: boolean;
};

/** One set of notes. Its id is the Document AI job id, or the name of a sample. answers[i] belongs to questions[i]. */
export type Notebook = {
  id: string;
  language: LanguageCode;
  thumbnail: string;
  text: string | null;
  topics: Topic[];
  questions: Question[];
  answers: MarkedAnswer[];
  sample?: boolean;
  /** Only part of the page could be read. */
  partial?: boolean;
  /** The language to learn in, if it is not the language of the notes, with the notes put into it. */
  talkIn?: LanguageCode;
  translated?: string;
  /** Right answers in the round before this one. */
  lastScore?: number;
};

/** The notes and language that questions are written from. A translation keeps the original beside it, to settle any wrong word. */
export function studyFrom({ text, language, talkIn, translated }: Notebook): { notes: string; language: LanguageCode } {
  return talkIn && translated
    ? { notes: `${text}\n\n${TRANSLATION}\n\n${translated}`, language: talkIn }
    : { notes: text ?? "", language };
}

/** The screen a notebook opens on. */
export function notebookPath({ id, topics, questions, answers }: Notebook): string {
  // Changing the notes clears the topics, so that round is over and the notes come first again.
  const page =
    topics.length === 0 || questions.length === 0 ? "notes" : answers.length === questions.length ? "results" : "quiz";
  return `/${page}?id=${encodeURIComponent(id)}`;
}

const KEY = "voiceedu.notebooks";

export function loadNotebooks(): Notebook[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(saved) ? (saved as Notebook[]) : [];
  } catch {
    return [];
  }
}

/** Saves a notebook and moves it to the front. Returns false if the browser refused. */
export function saveNotebook(notebook: Notebook): boolean {
  return store([notebook, ...loadNotebooks().filter(({ id }) => id !== notebook.id)]);
}

export function removeNotebook(id: string) {
  store(loadNotebooks().filter((notebook) => notebook.id !== id));
}

/** The first line of the notes or the first topic. Null until there are any words. */
export function notebookTitle({ text, topics }: Notebook): string | null {
  const firstLine = text
    ?.split("\n")
    .find((line) => line.trim())
    ?.trim();
  if (firstLine && firstLine.length <= 48) return firstLine;
  return topics[0]?.name ?? (firstLine ? `${firstLine.slice(0, 44).trimEnd()}…` : null);
}

function store(notebooks: Notebook[]): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify(notebooks));
    return true;
  } catch {
    return false;
  }
}
