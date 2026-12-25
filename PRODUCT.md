# VoiceEDU product

## Problem statement

Students write pages of notes every day, but they revise by reading them again, which is the weakest way to learn. Testing yourself works far better, yet turning your own notes into a quiz takes time nobody has at night, and most study tools expect typed English PDFs. Students with handwritten notes, who think best in their own language, are left out.

**VoiceEDU turns a photo of today's notes into a spoken quiz in English or one of 10 Indian languages. It asks questions out loud, listens to spoken answers, marks them, explains mistakes, and keeps track of the topics a student keeps missing.**

(Use the bold sentence above as the one line problem statement in the final submission.)

## Who it is for

* **The main user:** a school or college student who takes handwritten notes in class, revises at night, and learns best in their own language. They may be in India or anywhere else, studying in English or in an Indian language.
* **Also useful for:** adults learning a new skill from a course or a book, who want to test themselves on what they read without typing.
* **Hackathon judges:** they must be able to try the full loop in one minute with no sign in, using the built in sample notes.

## Why voice

* Speaking an answer is faster than typing one on a phone.
* Explaining an idea out loud shows real understanding, not just recognition of the right option.
* A spoken question in your own language feels like a tutor, not a form.
* Voice works when the student is tired, walking, or doing chores.

## User flow

1. **Home.** Two big buttons: Snap my notes and Try a sample. A language picker sits at the top.
2. **Snap.** The student takes or uploads a photo of their notes.
3. **Reading your notes.** Document AI reads the photo. The student sees the text and can fix any word. If the text looks wrong, they tap Try the backup reader.
4. **Topics.** The app shows the topics it found, so the student knows what will be asked.
5. **Quiz.** For each of 5 questions:
   * Bulbul reads the question out loud.
   * The student taps the mic and answers out loud, or taps Type my answer.
   * The app shows what it heard, so the student can retry before marking.
   * Prism marks the answer. Sarvam 105B explains a wrong answer in two sentences, and Bulbul says it.
   * Hint and I don't know are always there.
6. **Results.** Score, each question with right or wrong, weak topics, and a Quiz me again on these button.
7. **Streak.** A daily streak and a score per notes set bring the student back each school day.

## Features

### In scope for the hackathon (must have)

* Photo upload and camera capture
* Reading notes with Sarvam Document AI, with printed, handwritten and mixed content
* Edit box for the read text
* Backup reader with a Token Factory vision model
* Topic split with Sarvam 105B
* 5 questions per quiz with model answers, including apply it questions
* Spoken questions with Bulbul v4 Flash
* Spoken answers with Saaras v4, plus Type my answer
* Marking with Sarvam Prism, with a confidence score
* Spoken explanations of wrong answers
* Hint and I don't know buttons
* Language picker: English plus Hindi, Bengali, Gujarati, Kannada, Malayalam, Marathi, Punjabi, Tamil, Telugu and Odia, with Mayura translation
* Results screen with weak topics and Quiz me again
* Daily streak and score per notes set, kept in the browser
* Try a sample with preloaded sample notes (English and Hindi)
* Phone first design, live on Vercel, no sign in

### Nice to have, only if time allows

* More questions per quiz (up to 10)
* Caching audio so replays cost nothing
* A share card of the day's score

### Out of scope for the hackathon

* Accounts, sign in and a database
* A teacher or class view
* Spaced repetition scheduling
* A live voice conversation with Sarvam Voice Agents
* Native mobile apps
* PDFs longer than a few pages

## What success looks like

* A judge opens the live link, taps Try a sample, and finishes a spoken quiz in about a minute.
* The same notes can be quizzed in at least 10 Indian languages.
* Every step in the loop calls a real Sarvam API.
* A student gets a wrong answer, hears why, and sees that topic come back on the next quiz.

## How VoiceEDU answers the judges' five questions

| Question | VoiceEDU's answer |
|---|---|
| Does it work? | One full loop, from photo to spoken quiz to marked results, works on the live link |
| Sarvam depth | Seven Sarvam products, each doing a real step of the loop |
| Usefulness | Self testing every school day from your own notes, in your own language |
| Originality | Voice from end to end: you hear the question and speak the answer, from a photo of handwriting |
| Polish | Phone first screens, Try a sample, clear README and a short demo video |
