# VoiceEDU project plan

All times are Lagos time (WAT). The hackathon runs on India time, which is 4 hours 30 minutes ahead, so every hackathon day ends at **7:30 PM Lagos**.

## Key dates and rules

* Hackathon ends: **Tuesday Dec 29, 7:30 PM Lagos** (12 AM IST Dec 30).
* Updates and social posts close at the same time.
* Leaderboard reviews take about 3 hours and pause from 7:30 PM to 3:30 AM Lagos. Send each day's update by about **4 PM Lagos** to see points the same day.
* Up to 5 social posts a day count, 4 points each. The count resets at 7:30 PM Lagos.
* The leaderboard is 10% of the final score. The judges' review is 90% and picks the track winners.
* Tie break: whoever sent their first update or post earlier ranks higher.
* The update form is not the final submission. Final submission details come on Discord before Dec 30.
* 1,000 credits for the hackathon.

## Day by day plan

### Day 1, Friday Dec 25 (ends 7:30 PM Lagos tonight)

**Goal:** repo live, first real Sarvam calls, first update sent. Stage: Started (10 points).

Build:
1. Create the public GitHub repo **VoiceEDU**.
2. Add these docs, scaffold Next.js (TypeScript, App Router, Tailwind) and install `sarvamai`.
3. Create the API key on Indus and put it in `.env.local` as `SARVAM_API_KEY`.
4. Write `/api/parse` (Document AI) and `/api/listen` (Saaras).
5. Run day one test 1: three photos (printed page, your handwriting, an Indian language page) through Parse.
6. Run day one test 2: five spoken answers in your own voice through Saaras, with English India and with auto detect.
7. Write the results in TESTS.md.

Commit: docs, scaffold, the two routes and TESTS.md. Push before 7:30 PM.

Deploy: connect the repo to Vercel so the live link exists, even if it only shows the upload screen.

Update form: registered email, public repo link, live link, and only the products the code already calls (Document AI and Saaras). Send it right after the push.

Post: one post on what you are building, for whom, and which Sarvam products it uses.

### Day 2, Saturday Dec 26

**Goal:** the full quiz loop works in English on the live link. Stage: Building (30 points).

Build: photo, Parse, edit box, topic split and questions with 105B, Bulbul speaks, record, Saaras transcribes, Prism marks, 105B explains, Bulbul speaks the explanation. Add Type my answer.

Commit: several small commits through the day, one per route. Last push before 7:30 PM.

Record: a 30 second clip of one full question round, as proof for the Building stage.

Update form: by about 4 PM, with live link, the clip as demo video, and products Document AI, Sarvam 105B, Bulbul, Saaras, Sarvam Prism.

Posts: a clip of VoiceEDU asking a question out loud, and a short thread on how Prism marks a spoken answer.

### Day 3, Sunday Dec 27

**Goal:** 10 Indian languages, backup reader, results screen.

Build: language picker for English plus Hindi, Bengali, Gujarati, Kannada, Malayalam, Marathi, Punjabi, Tamil, Telugu and Odia. Mayura detects and translates; 105B writes questions in the chosen language; Bulbul and Saaras use the matching language code. Add Hint and I don't know, the Token Factory backup reader and the results screen with weak topics and Quiz me again.

Test: one short quiz in each of the 10 languages with a sample page. Type answers where you can't speak the language. Write the results in TESTS.md.

Update form: add Mayura and Token Factory (7 products).

Posts: the same notes quizzed in three languages, and a before and after of a handwritten page and the text it read.

### Day 4, Monday Dec 28

**Goal:** polish.

Build: phone screens, loading states, friendly errors, Try a sample with two sample photos, caching of parsed notes and audio, daily streak and score per notes set.

Write: final README draft with live link, known limits and roadmap.

Feedback form: fill in Sarvam's product feedback form with your registered email, using real notes from the build (10 points once).

Update form: live link and README in place.

Posts: a full quiz on a phone, and one lesson learned building with Sarvam.

### Day 5, Tuesday Dec 29 (ends 7:30 PM Lagos, hard deadline)

* Morning: bug fixes only. Check Discord for the final submission details.
* By 1 PM: record the demo video, 2 to 3 minutes: the problem in one line, a handwritten photo, a quiz in English, a wrong answer with its spoken explanation, the same notes in Hindi, the results screen, then the product map.
* By 3 PM: add the video link to the README, push the last commit, send the final leaderboard update with the demo video.
* By 5 PM: send the final submission from Discord, with **Learn a New Skill** as the track.
* Posts: the demo video, a thank you thread with the live link, and your final leaderboard spot.

## Daily tracker

| Day | Commit pushed | Update form sent | Posts added (max 5) |
|---|---|---|---|
| Fri Dec 25 | [ ] | [ ] | 0 |
| Sat Dec 26 | [ ] | [ ] | 0 |
| Sun Dec 27 | [ ] | [ ] | 0 |
| Mon Dec 28 | [ ] | [ ] | 0 |
| Tue Dec 29 | [ ] | [ ] | 0 |

Every post tags **@SarvamAI** and **@SarvamForDevs**, uses **#SarvamYearEndHackathon**, and is added with the Add a social post form. Allowed sites: X, LinkedIn, Instagram, Threads, YouTube, Facebook, Bluesky, Reddit, Medium, DEV or Hashnode.

## Judging rubric and how we meet it

Judges give 0 to 10 for each of five questions (50 points at most on the leaderboard, and the same ideas guide the full review).

| Question | What it means | How VoiceEDU scores |
|---|---|---|
| Does it work? | Someone can use the main feature from start to finish | Try a sample runs the full loop on the live link with no sign in |
| Sarvam depth | Sarvam is at the heart of the project, not one small call | Seven products, one per step, shown in the README map and the video |
| Usefulness | Solves a real problem for a resolution or the track | Daily self testing from your own notes, in your own language |
| Originality | A fresh idea or a new take on a known one | Fully spoken quiz from a photo of handwriting |
| Polish | Easy to use, clear README and demo | Three clean phone screens, clear README, 2 to 3 minute video |

## Leaderboard points checklist

| Item | Points | Done |
|---|---|---|
| Shipped stage (README with setup steps, plus a working link or demo video) | 50 | [ ] |
| Sarvam products: 10 each for the first 3, then 5 each (7 products) | 50 | [ ] |
| Build streak: 5 per day for 5 days, plus 15 bonus | 40 | [ ] |
| Indian languages: 2 each, up to 10 | 20 | [ ] |
| Live link anyone can open | 10 | [ ] |
| Demo video | 10 | [ ] |
| README with clear setup steps | 5 | [ ] |
| Product feedback form | 10 | [ ] |
| Social posts: 4 each, up to 5 a day | 4 each | [ ] |
| Project score from the five questions | up to 50 | [ ] |

That is about 195 fixed points before posts and the project score.

## Final submission checklist

Tick each one before 7:30 PM Lagos on Tuesday Dec 29.

* [ ] The repo is public and has commits on each of the 5 days
* [ ] Every commit is authored by Regal only, with no AI author or co author lines
* [ ] The code really calls all 7 products: Document AI, Sarvam 105B, Bulbul, Saaras, Sarvam Prism, Mayura, Token Factory
* [ ] The live link opens with no sign in, and Try a sample runs a full quiz
* [ ] A quiz works in English and in each of the 10 Indian languages
* [ ] Type my answer and the edit box for read notes both work
* [ ] The API key is only in Vercel environment variables, never in the repo
* [ ] The README has the problem, who it is for, the product map, setup steps, live link, demo video, known limits and roadmap
* [ ] The demo video is 2 to 3 minutes, public or unlisted, and linked in the README
* [ ] The product feedback form is sent with the registered email
* [ ] The last leaderboard update is sent with the live link, demo video and all 7 products
* [ ] The final submission from Discord is sent with the team members, the problem statement (see PRODUCT.md) and the track **Learn a New Skill**
