import type { LanguageCode } from "./languages";

export type NotesDraft = { jobId: string; language: LanguageCode; text: string | null };

const NOTES_KEY = "voiceedu.notes";

export function loadNotes(): NotesDraft | null {
  try {
    const saved = localStorage.getItem(NOTES_KEY);
    return saved ? (JSON.parse(saved) as NotesDraft) : null;
  } catch {
    return null;
  }
}

export function saveNotes(notes: NotesDraft) {
  try {
    localStorage.setItem(NOTES_KEY, JSON.stringify(notes));
  } catch {
    // Private windows can block storage. The page still works until it is closed.
  }
}
