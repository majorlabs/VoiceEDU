# VoiceEDU

![VoiceEDU: understand your notes by talking about them](app/opengraph-image.jpg)

**Understand your notes by talking about them.**

**[Try VoiceEDU](https://voiceedu.vercel.app)**

VoiceEDU helps students truly learn what they are taught. Take a photo of your class notes and it talks them through with you. It asks you about each idea, listens as you explain it in your own words, and helps you with the parts you missed.

## Why it exists

You can read your notes five times and still go blank when someone asks you a simple question about them. Reading feels like learning, but you only find out what you know when you have to explain it.

A good tutor knows this. They ask, they listen, and they explain again when something is not clear. Most students do not have someone to do that every evening. VoiceEDU is a small step towards giving them one.

## How it helps you learn

1. **Start with your own notes.** Take a photo of a page, handwritten or printed, and fix any word that was read wrong.
2. **See the big ideas.** VoiceEDU picks out the topics on the page and sums up each one.
3. **Explain it yourself.** It asks you five questions out loud. You answer with your voice, or type.
4. **Clear up what you missed.** When an answer is wrong, you hear a short explanation based on your own notes.
5. **See what you know so far.** Each topic shows what you got right and what still needs work.
6. **Go over it again.** The next round spends more time on the topics you found hard.
7. **Come back tomorrow.** A daily streak marks each day you finish a round.

Stuck on a question? Tap **Give me a hint** for a clue, or **I don't know** and VoiceEDU will teach you the answer.

Your notebooks and progress stay in your browser. There is no account to create.

## Powered by Sarvam AI

Each step calls a real Sarvam model. No reply is faked.

| Step | Model | Job |
|---|---|---|
| Read the photo | Document AI | Turns the page into text |
| Find topics, write questions, give hints, explain | Sarvam 105B | Returns strict JSON that follows a fixed schema |
| Read a hard photo again | Gemma 4 on Token Factory | The backup reader, when lots of words are wrong |
| Learn in another language | Mayura | Puts your notes into the language you pick |
| Ask out loud | Bulbul v4 Flash | Speaks questions and explanations |
| Listen | Saaras v4 | Turns a spoken answer into text |
| Mark | Sarvam Prism | Decides if the answer is right, and how sure it is |

## Languages

Learn in English, Hindi, Bengali, Gujarati, Kannada, Malayalam, Marathi, Punjabi, Tamil, Telugu or Odia. Your notes can be in one language and the talk in another. Pick the language under "Talk to me in".

Every language has passed a test round with a computer voice. We still want people who speak each one to check the wording. Buttons and menus are in English for now.

## Run it on your computer

You need Node.js 22 or later and a [Sarvam API key](https://indus.sarvam.ai/key-management).

```bash
git clone https://github.com/majorlabs/VoiceEDU.git
cd VoiceEDU
npm install
cp .env.example .env.local
```

Open `.env.local`, add your key after `SARVAM_API_KEY=`, then start the app:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Browsers only allow the microphone on `localhost` or a secure `https` address.

### Deploy

Import the repo into [Vercel](https://vercel.com/new), add `SARVAM_API_KEY` as an environment variable, and deploy. The key stays on the server and never reaches the browser.

## Built with

Next.js, React, TypeScript, Tailwind CSS and the official `sarvamai` package.

## Good to know

* A clear, flat, well lit photo reads best. You can always fix the text before you start.
* Each spoken answer can be up to 30 seconds.
* The English voice has an Indian accent.
* Notebooks live in one browser, so they do not move between devices.

## Coming next

* Try a sample, for when you have no notes with you
* Tests with more real handwriting and real voices
* Buttons and menus in every language
* A card to share your day

## Learn more

* [How it is built](ARCHITECTURE.md)
* [What it is for](PRODUCT.md)
* [What we tested](TESTS.md)
