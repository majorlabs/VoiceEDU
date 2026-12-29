<div align="center">

<a href="https://voiceedu.vercel.app"><img src="docs/images/title.png" alt="VoiceEDU" width="420"></a>

### Understand your notes by talking about them

[![Live app](https://img.shields.io/badge/live%20app-voiceedu.vercel.app-b08f4f?labelColor=14110d)](https://voiceedu.vercel.app)
[![Sarvam AI](https://img.shields.io/badge/Sarvam%20AI-7%20products-b08f4f?labelColor=14110d)](#powered-by-sarvam-ai)
[![Languages](https://img.shields.io/badge/languages-11-b08f4f?labelColor=14110d)](#learn-in-your-own-language)
[![Phone and desktop](https://img.shields.io/badge/works%20on-phone%20and%20desktop-b08f4f?labelColor=14110d)](https://voiceedu.vercel.app)

<a href="https://voiceedu.vercel.app"><img src="app/opengraph-image.jpg" alt="VoiceEDU on a phone, asking a question about a page of handwritten notes" width="860"></a>

</div>

**VoiceEDU turns a photo of your class notes into a tutor you can talk to.** It asks you about each idea out loud, listens as you explain it in your own words, and teaches you the parts you missed.

> It is the night before the test. You have read the same page five times and every line looks familiar. Then a friend asks, "So how does it work?" and your mind goes quiet.

**We built VoiceEDU for that moment.** The page only looks familiar because you just read it. You find out what you really know when you say it out loud, and that is also when it starts to stay with you. In a [Washington University study](https://source.washu.edu/2006/03/repeated-testtaking-better-for-retention-than-repeated-studying-research-shows/), students who practised recalling a passage remembered 61% of it a week later. Students who only read it again remembered 40%.

A good tutor knows this. They ask, they listen, and they explain it another way when you get stuck. VoiceEDU gives every student that, with the notes already in their bag.

## See it

<div align="center">
<a href="https://youtu.be/EN7vDSRFcp4"><img src="docs/images/demo.jpg" alt="Watch the VoiceEDU demo video on YouTube" width="860"></a>

**[Watch the demo on YouTube](https://youtu.be/EN7vDSRFcp4)** or see the [one minute version](docs/video/VoiceEDU%20demo.mp4)

<br>

<img src="docs/images/phones.jpg" alt="Four phone screens: checking the notes, answering a question with a hint, learning an answer, and the results" width="860">
</div>

<br>

| Answer out loud | See what you know |
|---|---|
| <img src="docs/images/question.jpg" alt="A question on a computer, with a hint and a microphone"> | <img src="docs/images/results.jpg" alt="Results on a computer, with a score, a streak and each topic"> |

## Try it in two minutes

1. Open **[voiceedu.vercel.app](https://voiceedu.vercel.app)** on your phone or computer. It opens straight away, with nothing to sign up for.
2. Tap **Snap my notes** and take a photo of any page, handwritten or printed.
3. Read what it found, fix a word if you need to, and tap **Looks right**.
4. Tap **Start learning**, then answer with your voice.

## How it helps you learn

1. **It starts with your own notes.** You learn what your teacher taught you, in the words you wrote down.
2. **It finds the big ideas.** Each topic on the page gets a short summary, so you know what you are about to go over.
3. **It asks, and you explain.** Up to five questions, spoken like a tutor would. Some ask what you remember. Others ask you to use the idea somewhere new.
4. **It helps when you are stuck.** Tap **Give me a hint** for a nudge, or **I don't know** and it teaches you the answer with a simple example.
5. **It explains what you missed.** You hear why, using your own notes.
6. **It comes back to the hard parts.** The next round spends more time on the topics you found difficult.
7. **It keeps you going.** Finish a round today and your daily streak grows.
8. **You can show your friends.** Tap **Share my score** to turn your round into a picture you can post or save.

## Learn in your own language

English, Hindi, Bengali, Gujarati, Kannada, Malayalam, Marathi, Punjabi, Tamil, Telugu and Odia.

Tap the globe at the top and the whole app changes to your language: every button, menu and message, and the picture you share.

Your notes can be in one language and your tutor in another. Pick the one you think in under **Talk to me in**, and VoiceEDU asks, listens and explains in that language.

## Powered by Sarvam AI

Seven Sarvam products work together in every part of the lesson. Each one does the job it is best at.

<div align="center">
<img src="docs/images/tools.gif" alt="VoiceEDU on a computer reading a page, asking a question, hearing the answer and explaining it, with each Sarvam tool turning gold as it works" width="860">

The real app in 15 seconds, with the waiting cut out. The tool in gold is the one at work.
</div>

| What the student does | Sarvam product | How we use it | See the code |
|---|---|---|---|
| Takes a photo | **Document AI** | Reads handwritten and printed pages into text the student can fix | [`parse`](app/api/parse/route.ts) |
| Picks another language | **Mayura** `mayura:v1` | Puts the notes into the language the student thinks in | [`translate`](app/api/translate/route.ts) |
| Starts learning | **Sarvam 105B** `sarvam-105b` | Finds the topics and writes 8 questions from the notes | [`topics`](app/api/topics/route.ts), [`quiz`](app/api/quiz/route.ts) |
| Gets a fair question | **Sarvam Prism** `sarvam-prism` | Checks all 8 questions against the notes, so the student gets the best 5 | [`quiz`](app/api/quiz/route.ts) |
| Listens | **Bulbul** `bulbul:v4-flash` | Speaks every question, hint and explanation | [`speak`](app/api/speak/route.ts) |
| Answers out loud | **Saaras** `saaras:v4` | Turns the spoken answer into words the student can check | [`listen`](app/api/listen/route.ts) |
| Gets an answer marked | **Sarvam Prism** `sarvam-prism` | Decides if the idea is right, and says how sure it is | [`mark`](app/api/mark/route.ts) |
| Gets stuck or misses one | **Sarvam 105B** `sarvam-105b` | Gives a hint, teaches the answer or explains the mistake | [`hint`](app/api/hint/route.ts), [`teach`](app/api/teach/route.ts), [`explain`](app/api/explain/route.ts) |
| Asks for another reading | **Token Factory** `gemma4` | Reads the photo again with a vision model | [`backupread`](app/api/backupread/route.ts) |

**How Prism keeps the questions fair.** Before a question reaches the student, Prism answers five things about it: is the answer in the notes, does the question give it away, is the answer right word for word, could another answer fit, and is it only yes or no?

Every question, mark and explanation is made live from the student's own page.

## What we measured

Checked on 25 December 2026 with live Sarvam calls, using typed test pages and a computer voice.

| What we checked | Result |
|---|---|
| Spoken answers heard correctly, across 11 languages | **33 of 33** |
| Right and wrong answers marked correctly, across 11 languages | **66 of 66** |
| Rounds of questions written from start to finish | **96 of 96** |
| Questions read one by one and found right | **60 of 60** |
| Smoothness on a slowed down phone screen | **60 frames a second** |

The full list is in [What we tested](docs/TESTS.md).

## Your notes stay yours

Your notebooks, scores and streak are kept on your own device. Photos and answers go to Sarvam AI only to be read, heard and marked, and the key that connects them stays safely on the server.

## How it is built

```
Photo  →  Document AI  →  your notes  →  Mayura, if you pick another language
                              ↓
                         Sarvam 105B  →  topics and 8 questions
                              ↓
                       Sarvam Prism  →  the best 5
                              ↓
        Bulbul asks  →  you answer  →  Saaras listens  →  Prism marks
                              ↓
              Sarvam 105B explains  →  Bulbul says it  →  next round
```

Next.js, React, TypeScript and Tailwind CSS, with the official `sarvamai` package. The app is live on Vercel.

| Folder | What is inside |
|---|---|
| [`app`](app) | The four screens, and one server route for each step of the lesson |
| [`components`](components) | The gold dust, the voice wave, the streak and other shared pieces |
| [`lib`](lib) | Prompts, languages, voices, recording and saving on the device |
| [`docs`](docs) | How it is built and what we tested |

## Run it yourself

You need Node.js 22 or later and a [Sarvam API key](https://indus.sarvam.ai/key-management).

```bash
git clone https://github.com/majorlabs/VoiceEDU.git
cd VoiceEDU
npm install
cp .env.example .env.local
```

Put your key after `SARVAM_API_KEY=` in `.env.local`, then start it:

```bash
npm run dev
```

Open [localhost:3000](http://localhost:3000) and snap a page.

To put your own copy online, import the repo into [Vercel](https://vercel.com/new) and add `SARVAM_API_KEY` as an environment variable.

## What comes next

* **Real students**, learning out loud in their own voice
* **A speaker of each language**, reading every screen with us

## Sample notes

No notes near you? Tap **Try a sample** and start with a real page of handwriting. English opens notes about Mercury and Venus, and Hindi opens notes about the C language.

The English photo is from [GNHK: A Dataset for English Handwriting in the Wild](https://goodnotes.com/gnhk) by Alex W. C. Lee, Jonathan Chung and Marco Lee, shared under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The Hindi page is from the [In-house Bilingual Dataset](https://doi.org/10.5281/zenodo.12154497) by Naresh Purohit, shared under the same licence. We made both smaller.

## Read more

[How it is built](docs/ARCHITECTURE.md) · [What we tested](docs/TESTS.md)

<div align="center">
<br>

**Learn out loud.**

Built by [Datwebguy](https://github.com/Datwebguy) · [@Datweb3guy](https://x.com/Datweb3guy)

</div>
