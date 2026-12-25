import type { LanguageCode } from "./languages";
import type { Notebook } from "./storage";

type Sample = { id: string; picture: string; text: string; credit: { text: string; link: string } };

/**
 * Real pages of notes written by hand in `public/samples`, each with the text Document AI read from it.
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
    credit: {
      text: "Sample photo from GNHK by Lee, Chung and Lee, CC BY 4.0, made smaller",
      link: "https://goodnotes.com/gnhk",
    },
  },
  "hi-IN": {
    id: "sample-c-language",
    picture: "/samples/c-language.jpg",
    text: `Constant वे होते है जिनकी value change नहीं होती । एक बार value
declare करने के बाद उसमें कोई change नहीं किया जा सकता ।
constant की value fixed होती है इसी को हम लिटरल्स literals
भी कहते । Constant को हम दो तरह से declare कर सकते है -
Using const keywords and using # define pre-processor . C-
language में कुछ special symbols का use किया जाता है जिसका
अपना एक विशेष अर्थ होता है तथा जिनका किसी और दूसरे
उद्देश्य के लिए उपयोग नहीं किया जा सकता हैं । opening और
closing brakets का उपयोग Array element के reference में
किया जाता है यह single और multi-dimensional subscript
को indicate करता है । Parenthesis का उपयोग C- language में
function call और function declaration में किया जाता है ।
Curly Braces का उपयोग code को start और end करने के
लिए किया जाता है । Curly Braces compiler को बताता है
कि code कहां से start और कहां से end होगा ।`,
    credit: {
      text: "Sample page from In-house Bilingual Dataset by Naresh Purohit, CC BY 4.0, made smaller",
      link: "https://doi.org/10.5281/zenodo.12154497",
    },
  },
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

/** The licence of each sample page asks for this credit. */
export function sampleCredit({ thumbnail }: Notebook): Sample["credit"] | undefined {
  return Object.values(SAMPLES).find((sample) => sample.picture === thumbnail)?.credit;
}
