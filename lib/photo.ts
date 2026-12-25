/** Shrinks a phone photo to a JPG that fits the upload limit, and makes a small picture for the library. */
export async function preparePhoto(file: File): Promise<{ photo: File; thumbnail: string }> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const large = draw(bitmap, 2400);
  const thumbnail = draw(bitmap, 480).toDataURL("image/jpeg", 0.7);
  bitmap.close();

  const blob = await new Promise<Blob | null>((resolve) => large.toBlob(resolve, "image/jpeg", 0.88));
  if (!blob) throw new Error("No photo");
  return { photo: new File([blob], "notes.jpg", { type: "image/jpeg" }), thumbnail };
}

function draw(bitmap: ImageBitmap, maxSide: number): HTMLCanvasElement {
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const context = canvas.getContext("2d");
  if (!context) throw new Error("No canvas");
  context.fillStyle = "#fff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return canvas;
}
