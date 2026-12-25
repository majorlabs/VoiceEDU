# VoiceEDU

![VoiceEDU: a page of class notes beside a phone asking a question about it](app/opengraph-image.jpg)

**Turn your class notes into a quiz that talks to you.**

VoiceEDU helps students get ready for tests. Take a photo of your notes, and it asks you five questions about them out loud. You answer with your voice. It checks each answer and explains what you got wrong, so you know what you still need to learn.

## Why it exists

Most students revise by reading their notes again. Testing yourself works far better, but nobody has the energy to write a quiz from their own notes every night.

VoiceEDU does that part for you. There is nothing to type and nothing to set up. You take a photo, you listen, and you talk.

## How it works

1. **Snap.** Take a photo of a page, handwritten or printed.
2. **Check.** Read the text it found and fix any word that looks wrong.
3. **See your topics.** VoiceEDU splits the page into the ideas you will be asked about.
4. **Listen and answer.** Each question is read to you. Answer with your voice, or type.
5. **Learn from it.** A wrong answer gets a short spoken explanation, based on your own notes.
6. **Practise what you missed.** The next quiz leans on the topics you got wrong.

Your notebooks and scores stay in your browser. There is no account to create.

## Powered by Sarvam AI

Each step calls a real Sarvam model. No reply is faked.

| Step | Model | Job |
|---|---|---|
| Read the photo | Document AI | Turns the page into text |
| Find topics, write questions, explain mistakes | Sarvam 105B | Returns strict JSON that follows a fixed schema |
| Ask out loud | Bulbul v4 Flash | Speaks questions and explanations |
| Listen | Saaras v4 | Turns a spoken answer into text |
| Mark | Sarvam Prism | Decides if the answer is right, and how sure it is |

## Languages

The full quiz is tested in English. You can also choose Hindi, Bengali, Gujarati, Kannada, Malayalam, Marathi, Punjabi, Tamil, Telugu or Odia, and the quiz stays in the language of your notes. These ten are early, and we are still testing them.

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

* A clear, flat, well lit photo reads best. You can always fix the text before the quiz.
* Each spoken answer can be up to 30 seconds.
* The English voice has an Indian accent.
* Notebooks live in one browser, so they do not move between devices.

## Coming next

* Hint and I don't know buttons
* A sample notebook to try without a photo
* A second reader for difficult handwriting
* Notes in one language, quiz in another
* A daily streak

## Learn more

* [How it is built](ARCHITECTURE.md)
* [What it is for](PRODUCT.md)
* [What we tested](TESTS.md)
