import type { LanguageCode } from "./languages";
import type { Notebook } from "./storage";

type Sample = { id: string; picture: string; text: string };

/**
 * Real photos of notes in `public/samples`, each with the text Document AI read from it.
 * Try a sample shows on the home screen once the English photo is here.
 */
const SAMPLES: Partial<Record<LanguageCode, Sample>> = {};

/** A ready made notebook. Languages without their own photo start from the English one, translated. */
export function sampleNotebook(language: LanguageCode): Notebook | null {
  const own = SAMPLES[language] ? language : "en-IN";
  const sample = SAMPLES[own];
  if (!sample) return null;
  return {
    id: own === language ? sample.id : `${sample.id}-${language}`,
    sample: true,
    language: own,
    talkIn: own === language ? undefined : language,
    thumbnail: sample.picture,
    text: sample.text,
    topics: [],
    questions: [],
    answers: [],
  };
}
