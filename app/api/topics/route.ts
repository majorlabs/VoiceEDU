import { askSarvam, MAX_STUDY, readJson, textField } from "@/lib/ask";
import { isLanguageCode, languageName } from "@/lib/languages";
import { topicsTask } from "@/lib/prompts/topics";
import { badRequest, sarvamFailure } from "@/lib/sarvam";
import type { TopicsResponse } from "@/lib/types";

/** Splits the notes into topics with Sarvam 105B. */
export async function POST(request: Request) {
  const body = await readJson(request);
  const notes = textField(body.notes, MAX_STUDY);
  if (!notes) return badRequest("Add some notes first. Very long notes need to be split up.");
  if (!isLanguageCode(body.language)) return badRequest("Pick the language of your notes.");

  let replies = 0;
  try {
    const { topics } = await askSarvam<TopicsResponse>(
      topicsTask,
      { notes, language: languageName(body.language) },
      (reply) =>
        Array.isArray(reply.topics) &&
        // Good notes are sometimes called empty, so ask once more before turning a student away.
        (reply.topics.length > 0 || ++replies > 1) &&
        reply.topics.every((topic) => topic.name?.trim() && topic.summary),
    );
    // Results are counted by topic name, so each name must be clean and appear once.
    const named = new Map(topics.map(({ name, summary }) => [name.trim(), { name: name.trim(), summary }]));
    if (named.size === 0) {
      return badRequest("We could not find anything to talk about yet. Add a bit more to your notes.", 422);
    }
    return Response.json({ topics: [...named.values()].slice(0, 6) } satisfies TopicsResponse);
  } catch (error) {
    return sarvamFailure("topics", error);
  }
}
