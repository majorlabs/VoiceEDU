/** Turns model output into plain text a student can read and edit: no Markdown signs and no table code. */
export function toPlainText(text: string): string {
  return text
    .replace(/<\/t[dh]>\s*<t[dh][^>]*>/gi, ", ")
    .replace(/<\/tr>|<br\s*\/?>/gi, "\n")
    .replace(/<\/?(?:table|thead|tbody|tr|td|th)\b[^>]*>/gi, "")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/\*\*(.+?)\*\*/g, "$1")
    .trim();
}
