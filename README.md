# VoiceEDU

**Snap your notes. Hear the quiz. Answer out loud.**

VoiceEDU is a study app that turns a photo of today's class notes into a spoken quiz. The finished app will read the notes, ask you questions out loud in English or your own language, listen to your spoken answers, mark them, and tell you what you got wrong. Every step is designed to run on Sarvam AI.

Built for the **Sarvam Year End Hackathon**, track **Learn a New Skill**: "Build a tutor or practice app for learning something new."

| | |
|---|---|
| Live app | TO FILL IN (Vercel link) |
| Demo video | TO FILL IN (YouTube or Loom link, 2 to 3 minutes) |
| Track | Learn a New Skill |
| Team | Regal (Isheno Ebenezer), [github.com/datwebguy](https://github.com/datwebguy) |

## Status

VoiceEDU is being built during the hackathon, from Dec 25 to Dec 29. This README describes the full product. This is where the build stands today.

| Part | Status |
|---|---|
| Quiz loop in English: photo, read, edit, topics, 5 questions, spoken questions, spoken or typed answers, marking, spoken explanations, results, Quiz me again | Working in our tests with real Sarvam calls. See [TESTS.md](TESTS.md) |
| Real phone, real handwriting and a real student voice | Testing next |
| Live link | Next |
| Quizzes in 10 Indian languages | Hindi questions, marking and explanations tested. The other languages need full tests |
| Mayura translation, backup reader, Hint, I don't know, Try a sample, streak | Planned |

## The problem

Students sit through a full day of classes, write pages of notes, and then revise by reading those notes again. Reading back is the weakest way to learn. Testing yourself works far better, but nobody turns their own notes into a quiz every night, and most study apps only work in English and only with typed PDFs.

Many students take handwritten notes, think best in their own language, and revise at night when typing feels like work. They need a tutor that can read their notes, ask them questions out loud, and listen to them answer.

## What VoiceEDU will do

See Status above for what works today.

1. **Snap your notes.** Take a photo of today's notes, printed or handwritten.
2. **VoiceEDU reads them.** Sarvam Document AI turns the photo into text, and you can fix any word it misread.
3. **It finds the topics.** The notes are split into topics, so the quiz covers all of them.
4. **It writes the quiz.** Sarvam 105B writes 5 questions, including questions that ask you to apply the idea to a new example, not just repeat it.
5. **It asks you out loud.** Bulbul reads each question in English or one of 10 Indian languages.
6. **You answer out loud.** Saaras turns your spoken answer into text. You can also type your answer.
7. **It marks you.** Sarvam Prism decides if your answer matches the model answer, with a confidence score.
8. **It explains.** Sarvam 105B explains what was wrong in two sentences, tied to your notes, and Bulbul says it out loud.
9. **It remembers your weak topics.** The results screen shows which topics you keep missing, and Quiz me again targets them.

Stuck on a question? Tap **Hint** or **I don't know**, and VoiceEDU helps you the way a tutor would.

No notes with you? Tap **Try a sample** to run a full quiz in under a minute.

## Sarvam products

This is the plan for all seven products. The code calls five today: Document AI, Sarvam 105B, Bulbul, Saaras and Sarvam Prism. Mayura and the Token Factory backup reader come next. Nothing is mocked.

| Step | Sarvam product | What it does in VoiceEDU |
|---|---|---|
| Read the photo | Document AI (Parse) | Reads printed and handwritten notes into Markdown |
| Backup reader | Token Factory vision model | Reads a hard photo when Parse returns weak text |
| Split topics, write questions, explain mistakes, give hints | Sarvam 105B | Returns strict JSON for every call |
| Speak questions and feedback | Bulbul v4 Flash | Turns text into natural speech in 11 languages |
| Hear answers | Saaras v4 | Turns a spoken answer into text |
| Mark answers | Sarvam Prism | Gives a yes or no with a probability |
| Switch languages | Mayura | Detects the notes language and translates notes and screen text |

## Languages

Planned: English, plus Hindi, Bengali, Gujarati, Kannada, Malayalam, Marathi, Punjabi, Tamil, Telugu and Odia.

The English voice uses Bulbul's English (India) voice, since that is the English voice Sarvam offers.

## Tech stack

* Next.js (App Router, TypeScript) with Tailwind CSS, built phone first
* The `sarvamai` npm package, called only from server API routes
* Browser MediaRecorder for recording answers (WebM, up to 30 seconds)
* Browser localStorage for notes sets, scores and streaks (no database, no sign in)
* Hosted on Vercel

See [ARCHITECTURE.md](ARCHITECTURE.md) for every API call and how data flows.

## Run it yourself

You need Node.js and a Sarvam API key.

1. Get an API key from Indus, Sarvam's dashboard. The hackathon page links to it under Get your API key.
2. Clone the repo:

   ```bash
   git clone https://github.com/majorlabs/VoiceEDU.git
   cd VoiceEDU
   ```

3. Install the packages:

   ```bash
   npm install
   ```

4. Copy the example environment file and add your key:

   ```bash
   cp .env.example .env.local
   ```

   Then open `.env.local` and set `SARVAM_API_KEY`.

5. Start the app:

   ```bash
   npm run dev
   ```

6. Open [http://localhost:3000](http://localhost:3000) on your computer, or on your phone on the same network.

### Deploy to Vercel

1. Import the GitHub repo into Vercel.
2. Add `SARVAM_API_KEY` under Project Settings, Environment Variables.
3. Deploy. The key stays on the server and never reaches the browser.

## Try it in one minute

These steps are for the finished app. Try a sample is not built yet.

1. Open the live app.
2. Tap **Try a sample**.
3. Pick a language.
4. Answer the first question out loud, or tap **Type my answer**.
5. Get one wrong on purpose to hear the spoken explanation.
6. Finish the quiz and see your weak topics on the results screen.

## Known limits

These describe the finished app.

* **Handwriting:** Document AI reads handwriting, but messy or blurry photos can come back with errors. You can fix the text before the quiz, or tap **Try the backup reader**.
* **Accents:** Saaras is tuned for Indian and global English. If it mishears you, the transcript is shown so you can retry, or type your answer.
* **English voice:** the English voice has an Indian accent.
* **Answer length:** each spoken answer can be up to 30 seconds.
* **Storage:** your notes and scores live in your browser only, so they do not move between devices.

## Roadmap

* Spaced repetition, so weak topics come back on the right day
* A teacher view that sends one set of notes to a whole class
* Compare your notes with the textbook page and ask about what you left out
* A live conversation mode using Sarvam Voice Agents

## Project docs

* [PRODUCT.md](PRODUCT.md): problem statement, users, flow and scope
* [ARCHITECTURE.md](ARCHITECTURE.md): stack, API calls, data flow and fallbacks
* [PROJECT.md](PROJECT.md): day by day plan and submission checklists
* [TESTS.md](TESTS.md): results of our real tests on Sarvam APIs
* [AGENTS.md](AGENTS.md): rules for coding agents working on this repo

## License

TO FILL IN (for example MIT).
