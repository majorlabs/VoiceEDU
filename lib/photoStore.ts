import type { Notebook } from "./storage";

const CACHE = "voiceedu.photos";
const key = (id: string) => `/photos/${encodeURIComponent(id)}`;

/** Keeps the full photo on this device, so the backup reader can use it later. */
export async function savePhoto(id: string, photo: Blob): Promise<void> {
  try {
    const cache = await caches.open(CACHE);
    await cache.put(key(id), new Response(photo, { headers: { "content-type": photo.type } }));
  } catch {
    // The browser has no room or is in private mode. Only the backup reader needs this photo.
  }
}

export async function loadPhoto({ id, sample, thumbnail }: Notebook): Promise<File | null> {
  try {
    const saved = sample ? await fetch(thumbnail) : await (await caches.open(CACHE)).match(key(id));
    if (!saved?.ok) return null;
    const blob = await saved.blob();
    return new File([blob], "notes.jpg", { type: blob.type });
  } catch {
    return null;
  }
}

export async function removePhoto(id: string): Promise<void> {
  try {
    await (await caches.open(CACHE)).delete(key(id));
  } catch {
    // Nothing was saved.
  }
}
