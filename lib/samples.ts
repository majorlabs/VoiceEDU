import type { LanguageCode } from "./languages";
import type { Notebook } from "./storage";

type Sample = { id: string; picture: string; text: string };

/**
 * Real photos of notes in `public/samples`, each with the text Document AI read from it.
 * Everything after that is a live call.
 */
const SAMPLES: Partial<Record<LanguageCode, Sample>> = {
  "en-IN": {
    id: "sample-planets",
    picture: "/samples/planets.jpg",
    text: `Mercury

- The closest planet from the Sun.
- Mercury is a terrestrial planet
- 88 Earth days = 1 year
- Mercury 2.6x smaller then Earth
- It can get up to 430°C and -180°C
- Has no moons
- There are no rings around mercury
- Smallest planet in our Solar System

Venus

- 2nd closet to the Sun.
- Venus is terrestrial planet
- 225 Earth days = 1 year
- Venus is 1.1x smaller then Earth
- It can be 471°C
- Has no moons
- Has no rings
- Spins backwards on axis`,
  },
};

/** The licence of the sample photo asks for this credit. */
export const SAMPLE_CREDIT = {
  text: "Sample photo from GNHK by Lee, Chung and Lee, CC BY 4.0, made smaller",
  link: "https://goodnotes.com/gnhk",
};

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
