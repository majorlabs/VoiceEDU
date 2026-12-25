// Run with: node --env-file=.env scripts/hello-sarvam.mjs
import { SarvamAIClient } from "sarvamai";

const apiSubscriptionKey = process.env.SARVAM_API_KEY;
if (!apiSubscriptionKey) {
  console.error("SARVAM_API_KEY is empty. Paste your key into .env first.");
  process.exit(1);
}

const client = new SarvamAIClient({ apiSubscriptionKey });

const response = await client.chat.completionsV2({
  model: "sarvam-105b",
  messages: [{ role: "user", content: "Say hello to a student in one short sentence." }],
  reasoning_effort: "none", // Turns thinking off. With null the model still thinks and can return an empty reply.
  max_tokens: 500,
});

console.log(response.choices[0].message.content);
