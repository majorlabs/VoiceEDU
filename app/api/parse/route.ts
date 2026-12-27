import type { NextRequest } from "next/server";
import { isLanguageCode } from "@/lib/languages";
import { toPlainText } from "@/lib/notesText";
import { MAX_PHOTO_BYTES, photoProblem } from "@/lib/photoCheck";
import { badRequest, sarvam, sarvamFailure } from "@/lib/sarvam";
import {
  CONTENT_TYPES,
  type ContentType,
  type ParseStartResponse,
  type ParseStatusResponse,
} from "@/lib/types";

const PAGE_FURNITURE = new Set(["header", "footer", "page-number", "folio"]);

/** Starts a Document AI Parse job for one photo. */
export async function POST(request: NextRequest) {
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return badRequest("Send a photo of your notes.");
  }

  const photo = form.get("photo");
  const language = form.get("language");
  const contentType = form.get("contentType");

  if (!(photo instanceof File)) return badRequest("Send a photo of your notes.");
  const problem = photoProblem(photo);
  if (problem) return badRequest(problem, photo.size > MAX_PHOTO_BYTES ? 413 : 400);
  if (!isLanguageCode(language)) return badRequest("Pick the language of your notes.");
  if (!CONTENT_TYPES.includes(contentType as ContentType)) {
    return badRequest("Say if your notes are handwritten, printed or both.");
  }

  try {
    const job = await sarvam().docAi.parse({
      file: [photo],
      language,
      content_type: contentType as ContentType,
      output_format: "md",
      auto_orient: true,
    });
    return Response.json({ jobId: job.job_id } satisfies ParseStartResponse);
  } catch (error) {
    return sarvamFailure("parse", error, "We could not read that photo. Try a brighter, flatter one.");
  }
}

/** Checks a Parse job, and returns the notes text once it is ready. */
export async function GET(request: NextRequest) {
  const jobId = request.nextUrl.searchParams.get("jobId");
  if (!jobId || !/^[\w-]{1,100}$/.test(jobId)) return badRequest("That photo could not be found.");

  try {
    const { status } = await sarvam().docAi.getStatus(jobId);
    if (status === "failed" || status === "rejected") {
      return badRequest("We could not read that photo. Try a brighter, flatter one.", 422);
    }
    if (status !== "completed" && status !== "partially_completed") {
      return Response.json({ status: "reading" } satisfies ParseStatusResponse);
    }

    const results = await sarvam().docAi.getResults(jobId);
    if (!("documents" in results) || !results.documents) {
      return badRequest("We could not read that photo. Please try again.", 502);
    }
    const text = pageText(results.documents as ParsedDocument[]);
    if (!text) return badRequest("We found no words in that photo. Try a brighter, flatter one.", 422);
    return Response.json({
      status: "done",
      text,
      partial: status === "partially_completed",
    } satisfies ParseStatusResponse);
  } catch (error) {
    // Sarvam keeps a photo for 8 days, so an old one can be gone.
    return sarvamFailure("parse", error, "That photo could not be found.");
  }
}

type ParsedDocument = {
  pages?: { blocks?: { text?: string; layout_tag?: string; reading_order?: number }[] }[];
};

/** The words on the page, in reading order. */
function pageText(documents: ParsedDocument[]): string {
  return documents
    .flatMap((document) => document.pages ?? [])
    .flatMap((page) =>
      [...(page.blocks ?? [])].sort((a, b) => (a.reading_order ?? 0) - (b.reading_order ?? 0)),
    )
    .filter((block) => !PAGE_FURNITURE.has(block.layout_tag ?? ""))
    .map((block) => toPlainText(block.text ?? ""))
    .filter(Boolean)
    .join("\n\n");
}
