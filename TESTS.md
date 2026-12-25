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

One round per language on Dec 25, from an English test page we made, put into each language by Mayura. The answers were spoken by Bulbul and heard by Saaras. For each language, 3 right answers and 3 wrong answers were marked. No speaker of these languages has checked the wording yet, and no real person has spoken the answers.

| Language | Code | Questions written | Spoken | Answer heard or typed | Marked | Pass |
|---|---|---|---|---|---|---|
| English | `en-IN` | 5 of 5 | 3 of 3 | 3 of 3 heard | 6 of 6 | By computer |
| Hindi | `hi-IN` | 5 of 5 | 3 of 3 | 3 of 3 heard | 6 of 6 | By computer |
| Bengali | `bn-IN` | 5 of 5 | 3 of 3 | 3 of 3 heard | 6 of 6 | By computer |
| Gujarati | `gu-IN` | 5 of 5 | 3 of 3 | 3 of 3 heard | 6 of 6 | By computer |
| Kannada | `kn-IN` | 5 of 5 | 3 of 3 | 3 of 3 heard | 6 of 6 | By computer |
| Malayalam | `ml-IN` | 5 of 5 | 3 of 3 | 3 of 3 heard | 6 of 6 | By computer |
| Marathi | `mr-IN` | 5 of 5 | 3 of 3 | 3 of 3 heard | 6 of 6 | By computer |
| Punjabi | `pa-IN` | 5 of 5 | 3 of 3 | 3 of 3 heard | 6 of 6 | By computer |
| Tamil | `ta-IN` | 5 of 5 | 3 of 3 | 3 of 3 heard | 6 of 6 | By computer |
| Telugu | `te-IN` | 5 of 5 | 3 of 3 | 3 of 3 heard | 6 of 6 | By computer |
| Odia | `od-IN` | 5 of 5 | 3 of 3 | 3 of 3 heard | 6 of 6 | By computer |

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
| Try a sample | Tested with a page we drew: finished in English, opened to the first question in Tamil. The button stays hidden until real photos are added |
| Hint and I don't know | Both came back, were shown and were spoken. The app asks again if a hint says a word from the answer. 3 of 20 hints still said one |
| Backup reader | Gemma 4 read the test page again and replaced the wrong words. Removing a notebook also removes its photo |
| Daily streak | 2 earlier days plus a round today became 3 days in a row, on the home and results screens |
| Learning in another language | Mayura kept all 15 lines of the test page in place |
| One fact per question, again | 4 of 100 questions asked two things at once. All 20 rounds were written with no failure |
| Live link | The full loop ran on voiceedu.vercel.app with real calls and no errors, using a typed page and a computer voice in a phone sized browser. Real handwriting and a real phone are still to be tried |
| Usage limit | 125 calls from one address: 120 went through and 5 were stopped with a friendly message. A second address was not affected. The full loop still ran with real calls and no errors |
| Learning first wording | The full loop ran again with real calls and no errors, using the new words on every screen |
| Black, bone and gold design | The full loop ran again with real calls and no errors. In a phone sized browser with the processor slowed 4 times, home, quiz and results held 60 frames a second. Reduced motion shows still dust. Not yet tried on a real phone |
| Black and white redesign | The full loop ran again with real calls on a phone sized screen, with no errors. Home, notes and results were also opened at laptop size |
| Full loop on a phone sized screen | Photo to results to a second quiz. Reloading in the middle kept the place |
