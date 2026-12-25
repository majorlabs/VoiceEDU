export const CONTENT_TYPES = ["handwritten", "printed", "mixed"] as const;
export type ContentType = (typeof CONTENT_TYPES)[number];

export type ParseStartResponse = { jobId: string };
export type ParseStatusResponse =
  | { status: "reading" }
  | { status: "done"; text: string; partial: boolean };

export type ListenResponse = {
  transcript: string;
  languageCode: string | null;
};

export type Topic = { name: string; summary: string };
export type TopicsResponse = { topics: Topic[] };

export type Question = {
  id: string;
  topic: string;
  kind: "recall" | "apply";
  question: string;
  model_answer: string;
};
export type QuizResponse = { questions: Question[] };

export type MarkResponse = { correct: boolean; probability: number };
export type ExplainResponse = { explanation: string; notes_line: string };

export type HintResponse = { hint: string };
export type TeachResponse = { explanation: string };
export type TranslateResponse = { text: string };
export type BackupReadResponse = { text: string };

export type ErrorResponse = { error: string };
