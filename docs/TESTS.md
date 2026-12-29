# What we tested

Every result here comes from live Sarvam calls. The test pages were typed or drawn, and the spoken answers were made with Bulbul, so each check can be repeated in the same way.

## All 11 languages

One round per language on 25 December 2026. Mayura put an English test page into each language, Bulbul spoke the answers and Saaras heard them. Three right answers and three wrong answers were marked in each language.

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

## The full lesson

| Check | What happened |
|---|---|
| Document AI reads the page | Every line of the test page came back right, with headings |
| Topics and 5 questions in English | 3 to 4 topics and 5 questions, about 1 second each |
| One fact per question | 17 of 30 questions asked two things at once. After a prompt change, 0 of 30 did |
| Bulbul speaks | A clip came back in all 11 languages. The English question played to the end in the browser |
| Saaras hears a spoken answer | The full sentence came back right |
| Prism marks answers | 14 of 14 test answers marked right, once it was also given the notes |
| Wrong answers | Two sentence explanation shown and spoken |
| Hindi | Questions, marking and explanation came back in Hindi. |
| Try a sample | A real photo of handwritten notes. A full round in English and in Hindi, and the first question reached in all 11 languages in 5 to 14 seconds |
| Real handwriting | Document AI read the English sample page with every number right, and the Hindi page with nearly every word right |
| Faster translation | A page that needed 17 calls to Mayura now needs a few. Every line and number stayed in place in 10 languages |
| Questions stay fair | Sarvam 105B writes 8 questions and Sarvam Prism checks each one: is it in the notes, does it give its answer away, is it right word for word, could another answer fit, and is it only yes or no? The best 5 are kept. 60 kept questions were read one by one, and all were right. 96 of 96 quizzes loaded, half of them in about 1.5 seconds |
| Short and odd notes | One line of notes gives a short quiz. Lists, dates, word meanings and formulas work, and random letters are turned away |
| Hint and I don't know | Both came back, were shown and were spoken. The app asks again if a hint says a word from the answer. 17 of 20 hints kept the answer secret |
| Backup reader | Gemma 4 read the test page again and replaced the wrong words. Removing a notebook also removes its photo |
| Daily streak | 2 earlier days plus a round today became 3 days in a row, on the home and results screens |
| Learning in another language | Mayura kept all 15 lines of the test page in place |
| One fact per question, again | 96 of 100 questions asked about one thing. All 20 rounds were written |
| Live link | The full loop ran on voiceedu.vercel.app with real calls and no errors, using a typed page and a computer voice in a phone sized browser. |
| First usage limit | 125 calls from one address: 120 went through and 5 were stopped with a friendly message. A second address was not affected. The full loop still ran with real calls and no errors |
| Learning first wording | The full loop ran again with real calls and no errors, using the new words on every screen |
| Black, bone and gold design | The full loop ran again with real calls and no errors. In a phone sized browser with the processor slowed 4 times, home, quiz and results held 60 frames a second. Reduced motion shows still dust. |
| Black and white redesign | The full loop ran again with real calls on a phone sized screen, with no errors. Home, notes and results were also opened at laptop size |
| Full loop on a phone sized screen | Photo to results to a second quiz. Reloading in the middle kept the place |
| PC, laptop, tablet and phone in desktop mode | Every screen was opened at 8 sizes, from a small phone to a wide monitor. PCs have a side by side layout. A phone in desktop mode now fills the screen with text at a readable size |
| Photos that are hard to read | Dark, sideways, tilted and very large pages all came back with their words. A table kept its rows. A blank page and a blurry one now get a clear message and the backup reader |
| Things that go wrong | No connection, no microphone, a server error, full storage and broken saved data each show a friendly message. A typed answer stays in the box and can be sent again |
| Moving around | Double taps, a reload, going back, and changing the notes after a round all lead to the right screen |
| Bad input to the server | Over 50 broken or tricky requests were sent and none crashed a route. An answer that asked to be marked right was marked wrong |

## Audits with open source tools

| Tool | What it checks | Result |
|---|---|---|
| Semgrep | Unsafe code | One low level note about a log line, now fixed |
| Gitleaks | Keys in any commit | None found |
| OSV Scanner and npm audit | Packages with known problems | None in 432 packages |
| Knip, Madge and jscpd | Unused code, tangled files and copied code | Two unused exports removed, no tangles, less than 1% copied |
| axe | Accessibility on 8 screens, at phone and PC size | No problems |
| Lighthouse | Home page on a phone | 96 speed, 100 accessibility, 100 best practices, 100 search |
| Autocannon | 50 visitors at once, without calling Sarvam | Over 1500 requests a second and no errors |

A code review also found 11 places to improve. Each one was fixed and then tested in the browser or with a direct call.

| Check | What happened |
|---|---|
| Changing language in the middle of a round | New questions are written in the new language |
| A photo with no words | The student can now type the notes instead |
| Losing the connection while a photo is read | The app keeps checking and finishes once the connection is back |
| Usage limit | 1600 calls from one address: 1500 went through and 100 were stopped |
| Yes or no questions | 0 in 80 questions |
| Share card | Made after a full English lesson, with one spoken answer, and a full Hindi lesson, using real calls. It takes about a quarter of a second, in a browser sized like a phone and like a computer. Long names in English and Tamil are shortened to fit, and axe found no problems |
| A lesson on a computer screen, 26 December | Real calls and no errors. A handwritten page was read twice, once by Document AI and once by the backup reader, and its topics came back in Hindi. In English, an answer in a computer voice was heard and marked, and the mistake was explained out loud. Hint, I don't know and Go over what I missed also worked |
| The whole app in 11 languages, 26 December | Every screen was opened in each language, sized like a phone and like a computer, plus the right and wrong screens and the share card on a phone, using a saved lesson. No English was left over and nothing ran off the screen. Then two full lessons with real calls: the Hindi sample in Hindi, and a page of English notes learned in Tamil. axe found no problems on their screens |
| Sarvam's errors page, 27 December | All 13 errors were sent to the app by a stand in for Sarvam. Busy and short problems were tried four times. A wrong key, spent credits, a spent budget and refused input were tried once. Each showed a friendly message, and no student words were logged. Then with real calls: a broken photo, an old photo job, a broken recording and a 34 second recording each said what to do next, and a full lesson ran with no errors. A recording left to run out was accepted by Saaras, also on a phone slowed 6 times |
| Two full lessons, 29 December | Real calls and no errors, in a browser sized like a phone. The English and Hindi sample pages each went from topics to five questions, spoken aloud, marked, explained and shown on the results screen in about half a minute. |

## Next tests

* More real handwriting, taken with a phone, in English and in Hindi
* Real students answering in their own voice
* A speaker of each language reading the questions
