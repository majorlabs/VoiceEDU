# How VoiceEDU is built

## Stack

| Part | Choice | Why |
|---|---|---|
| App | Next.js, App Router, TypeScript, Tailwind CSS, phone first | One repo for pages and API routes |
| Hosting | Vercel | Live link from day one; the key stays in an environment variable |
| Sarvam calls | The `sarvamai` npm package, or `fetch` to the REST API, only inside API routes | The key never reaches the browser |
| Recording | Browser MediaRecorder, WebM audio, 28 seconds max | Saaras REST takes clips shorter than 30 seconds |
| Storage | Browser localStorage | No database or sign in to build; caches parsed notes and audio so replays cost no credits |
| Sample data | Two real pages of handwritten notes in `public/samples` (English and Hindi), with the text Document AI read from them in `lib/samples.ts`. Other languages start from the English page, translated by Mayura | Anyone can try a quiz in one minute |

## Components

```
app/
  page.tsx               Home: Snap my notes, language picker, My notebooks
  notes/page.tsx         Reading your notes, edit box, backup reader, topics
  quiz/page.tsx          One question at a time: listen, answer, mark, explain
  results/page.tsx       Score, weak topics, Go over what I missed, share card, streak
  api/parse/route.ts     Document AI Parse
  api/backupread/route.ts Token Factory vision model
  api/topics/route.ts    Sarvam 105B topic split
  api/quiz/route.ts      Sarvam 105B questions, checked by Sarvam Prism
  api/speak/route.ts     Bulbul text to speech
  api/listen/route.ts    Saaras speech to text
  api/mark/route.ts      Sarvam Prism
  api/explain/route.ts   Sarvam 105B explanation of a wrong answer
  api/hint/route.ts      Sarvam 105B hint
  api/teach/route.ts     Sarvam 105B answer for I don't know
  api/translate/route.ts Mayura translate
lib/
  sarvam.ts              One client, reads SARVAM_API_KEY from the environment
  prompts/               One prompt file per 105B task, each with a fixed JSON schema
  languages.ts           Language list and codes
  useWords.ts            The words on screen, in the language the student picked
  words/                 One list of screen words for each language
  storage.ts             localStorage helpers for notes sets and scores
  streak.ts              The days the student learned
  shareCard.ts           Draws the score as a picture, on the device
  photoStore.ts          Keeps the full photo on the device for the backup reader
  samples.ts             The sample notebooks
components/
  Streak.tsx, ShareCard.tsx, NotebookScreen.tsx, Dust.tsx, Waveform.tsx, NotesPicture.tsx, ScreenLanguage.tsx, Logo.tsx, Icon.tsx
```

## Screen sizes

* Every size is in `rem`, and `app/globals.css` grows the root size with the screen.
* The `wide` variant is a landscape screen of at least 1024. It turns on the side by side layouts for PCs.
* A phone in desktop mode reports a tall screen about 980 wide, so the root size grows and the text stays readable.

## Shared API details

From the Sarvam docs, read Dec 25, 2026:

* REST base: `https://api.sarvam.ai`
* Auth header: `api-subscription-key: <SARVAM_API_KEY>`. Chat completions also accept `Authorization: Bearer <key>`.
* SDK: `npm install sarvamai`. In Python the client takes `api_subscription_key`.

Language codes used by Bulbul, Saaras and Mayura:

| Language | Code |
|---|---|
| English (India) | `en-IN` |
| Hindi | `hi-IN` |
| Bengali | `bn-IN` |
| Gujarati | `gu-IN` |
| Kannada | `kn-IN` |
| Malayalam | `ml-IN` |
| Marathi | `mr-IN` |
| Punjabi | `pa-IN` |
| Tamil | `ta-IN` |
| Telugu | `te-IN` |
| Odia | `od-IN` for REST speech to text, text to speech and translate (`or-IN` only for realtime speech to text) |

Sarvam 105B takes no language code. Tell it the target language in the prompt.

## The call behind each step

### 1. Read the photo: `/api/parse`

* Product: Document AI Parse.
* Flow: one parse call creates and starts a job and returns a `job_id`, then poll the status until `completed` or `partially_completed` (stop on `failed` or `rejected`), then get the results.
* Python SDK names from the docs: `client.doc_ai.parse(file=..., language=..., output_format="md")`, `client.doc_ai.get_status(job_id=...)`, `client.doc_ai.get_download_url(job_id=...)`, `client.doc_ai.get_results(job_id=...)`. The JavaScript SDK (`sarvamai` 1.1.24 or later) uses `client.docAi.parse`, `client.docAi.getStatus(jobId)` and `client.docAi.getResults(jobId)`. Older versions ignore `output_format`.
* Parameters: `language` is the main language of the page (for example `en-IN`). `content_type` is `printed`, `handwritten` or `mixed`; any other value returns 400. `output_format` must be `md`; `markdown` returns 400.
* Images: JPG or PNG.
* In the app: `POST /api/parse` starts the job and returns a job id. The page then calls `GET /api/parse?jobId=...` every few seconds, so no request has to stay open while the photo is read.
* Returns to the app: the notes as plain text, built from the text blocks in `getResults`, in reading order. Page headers, footers and page numbers are left out.

### 1b. Backup reader: `/api/backupread`

* Product: Token Factory vision model, `gemma4`.
* Call: `POST /v2/chat/completions` with the photo and the instruction "Write out all the text on this page exactly."
* Image format, from the Gemma 4 docs page: a content part `{ "type": "image_url", "image_url": { "url": "data:image/jpeg;base64,..." } }` next to a `text` part. In JavaScript: `client.chat.completionsV2`.
* Used only when the student taps Try the backup reader.

### 2. Split the notes into topics: `/api/topics`

* Product: Sarvam 105B, model `sarvam-105b`.
* Call: `POST /v2/chat/completions` with `response_format` set to `json_schema` and `reasoning_effort` set to `low` (or `"none"` to turn thinking off; in our tests on Dec 25, `null` still used thinking tokens).
* Returns: `{ "topics": [ { "name": string, "summary": string } ] }`

### 3. Write the quiz: `/api/quiz`

* Product: Sarvam 105B, model `sarvam-105b`, strict JSON, `reasoning_effort` low.
* Prompt: stay inside the notes; write 5 questions across all topics; at least 2 must ask the student to apply the idea to a new example; write in the chosen language; prefer weak topics when a list is given.
* Returns: `{ "questions": [ { "id": string, "topic": string, "kind": "recall" | "apply", "question": string, "model_answer": string } ] }`
* 105B writes 8 questions and the student gets the best 5, so one call is usually enough. Short notes get a shorter quiz.
* Sarvam Prism scores all 8 in one call: do the notes back the answer, does the question give it away, is the answer right for the exact words, could another answer fit, and is it only yes or no? Anything under 0.5 is replaced, with up to 3 rounds of writing.

### 4. Speak the question: `/api/speak`

* Product: Bulbul, model `bulbul:v4-flash` (the default without a model is `bulbul:v3`, so always set it).
* Call: `POST /text-to-speech` with `text`, `model`, `language_code`, `speaker`.
* Limit: 2,500 characters per REST call.
* Returns: `audios`, an array of base64 audio (WAV by default). The route returns it as audio to the browser.
* Voices: one per language, in `lib/voices.ts`. The app asks for MP3 to keep the download small.

### 5. Hear the answer: `/api/listen`

* Product: Saaras, model `saaras:v4`.
* Call: `POST /speech-to-text` with the WebM clip, `model`, `language_code` (or auto detect) and `mode` set to `transcribe`.
* Limit: a clip must be shorter than 30 seconds. One of exactly 30 seconds is refused, so the recorder stops at 28.
* Returns: the transcript, shown to the student before marking.
* Safari on iPhone may record MP4 audio instead of WebM. Saaras accepts both.

### 6. Mark the answer: `/api/mark`

* Product: Sarvam Prism, model `sarvam-prism`.
* Call: `POST /v2/systemone` (SDK: `client.decisions.create`, `sarvamai` 0.1.43 or later).
* Body:

  ```json
  {
    "model": "sarvam-prism",
    "state": {
      "notes": "...",
      "question": "...",
      "model_answer": "...",
      "student_answer": "..."
    },
    "questions": {
      "correct": {
        "type": "noul",
        "instructions": "Is the student answer a correct answer to the question, judged by the notes and the model answer?",
        "criteria": { "true": "...", "false": "..." }
      }
    }
  }
  ```

* The full wording is in `app/api/mark/route.ts`. Giving Prism the notes marked 14 of 14 test answers right, against 13 of 14 with the model answer alone.
* Returns: `answers.correct.noul`, the probability that the answer is right. Mark correct at 0.5 or more; show the probability as confidence.

### 7. Explain, hint, I don't know: `/api/explain`, `/api/hint`, `/api/teach`

* Product: Sarvam 105B, strict JSON.
* Explain returns `{ "explanation": string, "notes_line": string }`, two sentences tied to the notes.
* Hint returns `{ "hint": string }`. If the hint says a longer word from the answer, the route asks once more.
* I don't know returns `{ "explanation": string }`, which gives the answer first.
* Bulbul then speaks the text.

### 8. Switch languages: `/api/translate`

* Product: Mayura, model `mayura:v1`.
* Translate: `POST /translate` with `input`, `source_language_code` (or `auto`), `target_language_code`, `model`.
* Mayura takes 1,000 characters at a time and drops line breaks, so the route sends one line at a time, two calls at once.
* The notes are translated once and kept in the notebook. Sarvam 105B then writes the questions straight in the chosen language. Buttons, menus and messages have their own lists, see below.

### 9. The words on screen: `lib/useWords.ts`

* Every button, menu and message is written in English in the code. `t("Next question")` finds the same words in `lib/words`, which has one list for each of the other ten languages.
* The globe on the home screen picks the language. The choice is kept on the device, and only that one list is downloaded.
* Server routes send errors in English, and the screen puts them into the chosen language.
* When the app is not in English, a new photo starts with **Talk to me in** set to the app language. The student can change it.
* Sarvam 105B wrote the first version of the lists, with a fixed set of words for each language. We then went through every line and corrected the wording.
* To add new words, write them in `t()` and add the same English line to all ten lists.

## Data flow

```
Photo
  -> /api/parse (Document AI) -> notes text
       -> edit box (student fixes text)
       -> /api/backupread (Token Factory) if text is weak
  -> /api/translate (Mayura) if notes language differs from the chosen language
  -> /api/topics (105B) -> topics
  -> /api/quiz (105B) -> 8 questions with model answers, best 5 kept after each is checked against the notes (Prism)
  -> for each question:
       /api/speak (Bulbul) -> question audio
       mic -> /api/listen (Saaras) -> transcript   or   Type my answer
       /api/mark (Prism) -> right or wrong with confidence
       if wrong: /api/explain (105B) -> /api/speak (Bulbul)
  -> results saved to localStorage -> weak topics -> next quiz
```

## Fallbacks

| Problem | What the app does |
|---|---|
| Parse misreads the photo | Edit box shows the text before the quiz; Try the backup reader sends the photo to a Token Factory vision model |
| Parse is slow | Parse right after upload and show Reading your notes; cache the result |
| Saaras mishears an answer | Show the transcript with Try again; Type my answer is on every question |
| Answer longer than 30 seconds | The recorder counts down and stops at 28 seconds, then shows what it heard |
| 105B returns broken JSON | Strict `json_schema` output on one line, stopped at the first blank line; on a failure, ask again up to five times in all, then show a friendly error |
| Credits run out (HTTP 402), or a budget is spent (HTTP 429 with `seat_budget_exhausted_error`) | Show a clear message; do not retry. Cached notes and audio still replay |
| Rate limit (HTTP 429), or a short problem at Sarvam (HTTP 500, 502 or 503) | Wait and retry up to three times, then show a friendly message |
| Sarvam refuses the photo or the recording (HTTP 400, 404 or 422) | Do not retry. Say what to do next: take a brighter photo, answer again or type the answer |
| The key is wrong (HTTP 401 or 403) | Do not retry. Say that the key needs a check |
| One visitor makes too many calls | `proxy.ts` stops them after 1500 calls in 10 minutes, which leaves room for a class on one school network. The count is kept in server memory, so it slows misuse but is not exact |
| No microphone permission | Switch that question to Type my answer |

## Rules for every API route

* Read `SARVAM_API_KEY` from `process.env` only. Never send it to the browser.
* Call the real Sarvam API. No mock replies in the shipped app.
* Return small, typed JSON to the page.
* Log errors on the server with the route, the status, Sarvam's error code and the request ID. Never log the key, the student's notes or Sarvam's message, which can repeat them.
