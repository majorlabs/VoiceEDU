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

export type ErrorResponse = { error: string };
