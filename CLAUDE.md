# Rules for Claude Code and any AI coding agent working on VoiceEDU

Read this whole file before you write any code or run any git command. These rules apply to every coding agent and every assistant that touches this repo. AGENTS.md holds the same rules.

## 1. Authorship (most important)

* Regal is the only author of every commit in this repo.
* Never add Claude, Anthropic, or any AI tool, model or assistant as a git commit author, committer or co author.
* Never add a `Co-Authored-By:` line to any commit message, for anyone.
* Never add "Generated with", "Made with", "Written by" or any similar AI credit line to commit messages, pull request titles or descriptions, issues, code comments, README files or any other file.
* Never change the git `user.name` or `user.email` settings. Commit with the git identity already set on this machine, which is Regal's.
* Never put an AI name in `package.json` fields such as `author` or `contributors`, or in a license file.
* If your tool adds an attribution line by default, turn it off before you commit. If you cannot turn it off, stop and tell Regal instead of committing.
* Before every commit, read the full commit message and remove any attribution line.

This repo enforces the rule with a commit message hook. Turn it on once after cloning:

```bash
chmod +x .githooks/commit-msg
git update-index --chmod=+x .githooks/commit-msg
git config core.hooksPath .githooks
```

(The second line works once the hook file is committed. It makes git keep the file runnable for everyone who clones.)

The hook rejects any commit whose message has a `Co-Authored-By:` line or an AI credit line, or whose author or committer names Claude, Anthropic or another AI tool. Never skip it with `--no-verify`.

## 2. Commits and the repo

* The repo stays public for the whole hackathon.
* Commit and push at least once every hackathon day: Dec 25, 26, 27, 28 and 29. Each day ends at 7:30 PM Lagos time. Push before then.
* Make small commits with plain messages that say what changed, for example `Add Saaras listen route`.
* Never rewrite or force push published history.
* Never commit `.env`, `.env.local` or any file with a key in it.

## 3. Real Sarvam calls only

* Every feature calls the real Sarvam API. No mock data, fake replies or hardcoded answers in the shipped app.
* The sample notes for Try a sample are real photos. Their quiz is made by real Sarvam calls, though their parsed text may be cached.
* Use the seven products as ARCHITECTURE.md maps them: Document AI, Sarvam 105B, Bulbul, Saaras, Sarvam Prism, Mayura and Token Factory.
* Follow the model ids, routes and parameters in ARCHITECTURE.md. Where it says TO CHECK, read the Sarvam docs at https://docs.sarvam.ai before you write that call. Never guess an API shape.
* Every Sarvam 105B call uses strict JSON output with a fixed schema, and `reasoning_effort` set low or off.

## 4. Secrets

* Keep `SARVAM_API_KEY` in environment variables only: `.env.local` on a computer, Vercel environment variables in production.
* Call Sarvam only from server API routes. Never send the key to the browser and never use a `NEXT_PUBLIC_` name for it.
* Never print the key in logs, errors or test output.

## 5. Writing in the app and docs

* No hyphens or dashes in any text a user reads: screen text, buttons, errors, README prose and docs prose. Write "phone first", not the hyphenated form, and use "to" for ranges, as in "5 to 10".
* Code, file names, package names, language codes and model ids may keep the hyphens they need.
* Use plain, short, friendly sentences.
* Do not add a location to any text about Regal.
* When saving new files that are not code, use spaces in file names, not underscores.

## 6. Scope

* Build the loop first: photo, read, topics, quiz, speak, listen, mark, explain, results. Nothing else until that loop works on the live link.
* Stay inside the scope in PRODUCT.md. Ask Regal before adding anything listed there as out of scope.
* Every screen must work on a phone first.
* Keep Type my answer and the edit box for read notes working at all times.

## 7. Before you finish any task

* Run `npm run build` and fix every error.
* Test the changed route with a real Sarvam call and write what happened in TESTS.md.
* Check `git log -1 --format=full` shows Regal as author and committer, with no co author or AI credit lines.
* Tell Regal what you changed in plain words.
