"use client";

import { useSyncExternalStore } from "react";
import { isLanguageCode, languageTag, type LanguageCode } from "./languages";

/** English words, and the same words in another language. English itself needs no list. */
type Words = Record<string, string>;

export const SCREEN_KEY = "voiceedu.screen";

// Only the list for the chosen language is downloaded.
const LISTS: Record<Exclude<LanguageCode, "en-IN">, () => Promise<{ default: Words }>> = {
  "hi-IN": () => import("./words/hi.json"),
  "bn-IN": () => import("./words/bn.json"),
  "gu-IN": () => import("./words/gu.json"),
  "kn-IN": () => import("./words/kn.json"),
  "ml-IN": () => import("./words/ml.json"),
  "mr-IN": () => import("./words/mr.json"),
  "pa-IN": () => import("./words/pa.json"),
  "ta-IN": () => import("./words/ta.json"),
  "te-IN": () => import("./words/te.json"),
  "od-IN": () => import("./words/od.json"),
};

type Values = Record<string, string | number>;
type Screen = { code: LanguageCode; t: (english: string, values?: Values) => string };

function screenIn(code: LanguageCode, words: Words): Screen {
  return {
    code,
    t: (english, values = {}) =>
      (words[english] ?? english).replace(/\{(\w+)\}/g, (whole, name: string) => String(values[name] ?? whole)),
  };
}

const ENGLISH = screenIn("en-IN", {});
const watchers = new Set<() => void>();
let screen = ENGLISH;
let wanted: LanguageCode | null = null;

async function show(code: LanguageCode) {
  wanted = code;
  try {
    const next = code === "en-IN" ? ENGLISH : screenIn(code, (await LISTS[code]()).default);
    // A later choice wins, even if its list arrives first.
    if (wanted !== code) return;
    screen = next;
  } catch {
    // The list did not arrive. The words already on screen still work.
    if (wanted === code) wanted = screen.code;
  }
  document.documentElement.lang = languageTag(screen.code);
  delete document.documentElement.dataset.waiting;
  watchers.forEach((tell) => tell());
}

function watch(tell: () => void) {
  watchers.add(tell);
  if (wanted === null) {
    let saved: string | null = null;
    try {
      saved = localStorage.getItem(SCREEN_KEY);
    } catch {
      // Storage is blocked, so start in English.
    }
    show(isLanguageCode(saved) ? saved : "en-IN");
  }
  return () => void watchers.delete(tell);
}

/** Changes every button, menu and message in the app, and remembers the choice. */
export function pickScreenLanguage(code: LanguageCode) {
  try {
    localStorage.setItem(SCREEN_KEY, code);
  } catch {
    // It still changes for this visit.
  }
  show(code);
}

/** The words on screen, in the language the student picked. `t` takes the English words, with {names} for values. */
export function useWords(): Screen {
  return useSyncExternalStore(
    watch,
    () => screen,
    () => ENGLISH,
  );
}
