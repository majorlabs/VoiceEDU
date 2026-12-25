// Vercel accepts request bodies up to 4.5 MB. The browser shrinks photos before upload.
export const MAX_PHOTO_BYTES = 4 * 1024 * 1024;
const IMAGE_TYPES = ["image/jpeg", "image/png"];

/** What is wrong with an uploaded photo, or null if it is fine. */
export function photoProblem(photo: File): string | null {
  if (photo.size === 0) return "Send a photo of your notes.";
  if (!IMAGE_TYPES.includes(photo.type)) return "Use a JPG or PNG photo.";
  if (photo.size > MAX_PHOTO_BYTES) return "That photo is too big. Try a smaller one.";
  return null;
}
