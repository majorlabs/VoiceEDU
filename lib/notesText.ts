/** Turns model output into plain text a student can read and edit: no Markdown signs and no table code. */
export function toPlainText(text: string): string {
  return text
    // Document AI writes this in place of a page or picture without words.
    .replace(/<no_text>/gi, "")
    .replace(/<\/t[dh]>\s*<t[dh][^>]*>/gi, ", ")
    .replace(/<\/tr>|<br\s*\/?>/gi, "\n")
    .replace(/<\/?(?:table|thead|tbody|tr|td|th)\b[^>]*>/gi, "")
    .replace(/^\s*\|[\s:|-]+\|\s*$\n?/gm, "")
    .replace(/^\s*\|(.+)\|\s*$/gm, (_, row: string) =>
      row
        .split("|")
        .map((cell) => cell.trim())
        .join(", "),
    )
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/\*\*(.+?)\*\*/g, "$1")
    .trim();
}
