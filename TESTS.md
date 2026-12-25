# VoiceEDU tests

Real tests on real Sarvam APIs. Write what each call returned, with the date.

## Day one test 1: reading notes from a phone photo (Document AI Parse)

Take three photos in daylight, flat and straight. Send each with the right `language` and `content_type`.

| Photo | language | content_type | Key terms right | Notes | Pass |
|---|---|---|---|---|---|
| Printed page | `en-IN` | printed | TO FILL IN | TO FILL IN | [ ] |
| My handwriting | `en-IN` | handwritten | TO FILL IN | TO FILL IN | [ ] |
| Hindi or Tamil page | `hi-IN` or `ta-IN` | printed | TO FILL IN | TO FILL IN | [ ] |

Pass means the key terms are mostly right and Sarvam 105B can write sensible questions from the text.

## Day one test 2: Saaras hearing my English

Record five answers in my own voice, 5 to 20 seconds each, in a quiet room, as WebM from the browser.

| Answer | What I said | With `en-IN` | With auto detect | Meaning kept | Pass |
|---|---|---|---|---|---|
| 1 | TO FILL IN | TO FILL IN | TO FILL IN | [ ] | [ ] |
| 2 | TO FILL IN | TO FILL IN | TO FILL IN | [ ] | [ ] |
| 3 | TO FILL IN | TO FILL IN | TO FILL IN | [ ] | [ ] |
| 4 | TO FILL IN | TO FILL IN | TO FILL IN | [ ] | [ ] |
| 5 | TO FILL IN | TO FILL IN | TO FILL IN | [ ] | [ ] |

Better setting: TO FILL IN

## Language tests (Day 3)

One short quiz per language with a sample page.

| Language | Code | Questions written | Spoken | Answer heard or typed | Marked | Pass |
|---|---|---|---|---|---|---|
| English | `en-IN` | [ ] | [ ] | [ ] | [ ] | [ ] |
| Hindi | `hi-IN` | [ ] | [ ] | [ ] | [ ] | [ ] |
| Bengali | `bn-IN` | [ ] | [ ] | [ ] | [ ] | [ ] |
| Gujarati | `gu-IN` | [ ] | [ ] | [ ] | [ ] | [ ] |
| Kannada | `kn-IN` | [ ] | [ ] | [ ] | [ ] | [ ] |
| Malayalam | `ml-IN` | [ ] | [ ] | [ ] | [ ] | [ ] |
| Marathi | `mr-IN` | [ ] | [ ] | [ ] | [ ] | [ ] |
| Punjabi | `pa-IN` | [ ] | [ ] | [ ] | [ ] | [ ] |
| Tamil | `ta-IN` | [ ] | [ ] | [ ] | [ ] | [ ] |
| Telugu | `te-IN` | [ ] | [ ] | [ ] | [ ] | [ ] |
| Odia | `od-IN` | [ ] | [ ] | [ ] | [ ] | [ ] |

## Quiz loop checks (Dec 25)

These used real Sarvam calls, but not a real student. The notes page was typed and turned into an image, and the spoken answer was made with Bulbul and played into the browser microphone. The day one tests above still need a real photo, real handwriting and a real voice.

| Check | What happened |
|---|---|
| Document AI reads the page | Every line of the test page came back right, with headings |
| Topics and 5 questions in English | 3 to 4 topics and 5 questions, about 1 second each |
| One fact per question | 17 of 30 questions asked two things at once. After a prompt change, 0 of 30 did |
| Bulbul speaks | A clip came back in all 11 languages. The English question played to the end in the browser |
| Saaras hears a spoken answer | The full sentence came back right |
| Prism marks answers | 14 of 14 test answers marked right, once it was also given the notes |
| Wrong answers | Two sentence explanation shown and spoken |
| Hindi | Questions, marking and explanation came back in Hindi. Not yet checked by a Hindi speaker |
| Live link | The full loop ran on voiceedu.vercel.app with real calls and no errors, using a typed page and a computer voice in a phone sized browser. Real handwriting and a real phone are still to be tried |
| Usage limit | 125 calls from one address: 120 went through and 5 were stopped with a friendly message. A second address was not affected. The full loop still ran with real calls and no errors |
| Learning first wording | The full loop ran again with real calls and no errors, using the new words on every screen |
| Black, bone and gold design | The full loop ran again with real calls and no errors. In a phone sized browser with the processor slowed 4 times, home, quiz and results held 60 frames a second. Reduced motion shows still dust. Not yet tried on a real phone |
| Black and white redesign | The full loop ran again with real calls on a phone sized screen, with no errors. Home, notes and results were also opened at laptop size |
| Full loop on a phone sized screen | Photo to results to a second quiz. Reloading in the middle kept the place |
| Backup reader model and Mayura | One direct call each worked. They are not in the app yet |
