import type { LanguageCode } from "./languages";
import type { Question, Topic } from "./types";

export type MarkedAnswer = {
  answer: string;
  correct: boolean;
  probability: number;
  explanation: string | null;
};

/** One set of notes. Its id is the Document AI job id. answers[i] belongs to questions[i]. */
export type Notebook = {
  id: string;
  language: LanguageCode;
  thumbnail: string;
  text: string | null;
  topics: Topic[];
  questions: Question[];
  answers: MarkedAnswer[];
};

const KEY = "voiceedu.notebooks";

export function loadNotebooks(): Notebook[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "[]") as Notebook[];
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

export function notebookTitle({ text, topics }: Notebook): string {
  const firstLine = text?.split("\n").find((line) => line.trim())?.trim();
  if (firstLine && firstLine.length <= 48) return firstLine;
  return topics[0]?.name ?? (firstLine ? `${firstLine.slice(0, 44).trimEnd()}…` : "New notes");
}

function store(notebooks: Notebook[]): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify(notebooks));
    return true;
  } catch {
    return false;
  }
}
