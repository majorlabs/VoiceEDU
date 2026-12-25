import type { NextRequest } from "next/server";
import { isLanguageCode } from "@/lib/languages";
import { badRequest, sarvam, sarvamFailure } from "@/lib/sarvam";
import {
  CONTENT_TYPES,
  type ContentType,
  type ParseStartResponse,
  type ParseStatusResponse,
} from "@/lib/types";

// Vercel accepts request bodies up to 4.5 MB. The browser shrinks photos before upload.
const MAX_BYTES = 4 * 1024 * 1024;
const IMAGE_TYPES = ["image/jpeg", "image/png"];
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

  if (!(photo instanceof File) || photo.size === 0) return badRequest("Send a photo of your notes.");
  if (!IMAGE_TYPES.includes(photo.type)) return badRequest("Use a JPG or PNG photo.");
  if (photo.size > MAX_BYTES) return badRequest("That photo is too big. Try a smaller one.", 413);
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
    return sarvamFailure("parse", error);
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
    return Response.json({
      status: "done",
      text: toPlainText(results.documents as ParsedDocument[]),
      partial: status === "partially_completed",
    } satisfies ParseStatusResponse);
  } catch (error) {
    return sarvamFailure("parse", error);
  }
}

type ParsedDocument = {
  pages?: { blocks?: { text?: string; layout_tag?: string; reading_order?: number }[] }[];
};

/** Plain text a student can read and edit: no Markdown signs and no table code. */
function toPlainText(documents: ParsedDocument[]): string {
  return documents
    .flatMap((document) => document.pages ?? [])
    .flatMap((page) =>
      [...(page.blocks ?? [])].sort((a, b) => (a.reading_order ?? 0) - (b.reading_order ?? 0)),
    )
    .filter((block) => !PAGE_FURNITURE.has(block.layout_tag ?? ""))
    .map((block) =>
      (block.text ?? "")
        .replace(/<\/t[dh]>\s*<t[dh][^>]*>/gi, ", ")
        .replace(/<\/tr>|<br\s*\/?>/gi, "\n")
        .replace(/<\/?(?:table|thead|tbody|tr|td|th)\b[^>]*>/gi, "")
        .replace(/^#{1,6}\s+/gm, "")
        .replace(/\*\*(.+?)\*\*/g, "$1")
        .trim(),
    )
    .filter(Boolean)
    .join("\n\n");
}
