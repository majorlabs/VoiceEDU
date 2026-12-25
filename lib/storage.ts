import type { LanguageCode } from "./languages";
import type { Question, Topic } from "./types";

export type NotesDraft = { jobId: string; language: LanguageCode; text: string | null };

export type MarkedAnswer = {
  answer: string;
  correct: boolean;
  probability: number;
  explanation: string | null;
};

/** answers[i] belongs to questions[i], so the next question is always answers.length. */
export type SavedQuiz = {
  notes: string;
  language: LanguageCode;
  topics: Topic[];
  questions: Question[];
  answers: MarkedAnswer[];
};

const NOTES_KEY = "voiceedu.notes";
const QUIZ_KEY = "voiceedu.quiz";

export const loadNotes = () => load<NotesDraft>(NOTES_KEY);
export const saveNotes = (notes: NotesDraft) => save(NOTES_KEY, notes);
export const loadQuiz = () => load<SavedQuiz>(QUIZ_KEY);
export const saveQuiz = (quiz: SavedQuiz) => save(QUIZ_KEY, quiz);

function load<T>(key: string): T | null {
  try {
    const saved = localStorage.getItem(key);
    return saved ? (JSON.parse(saved) as T) : null;
  } catch {
    return null;
  }
}

function save(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Private windows can block storage. The page still works until it is closed.
  }
}
