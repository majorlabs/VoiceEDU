// A row, a divider such as | --- |, then more rows. The divider tells a table from bars in maths, such as |x|.
const TABLE = /^[ \t]*\|.*\|[ \t]*\n[ \t]*\|[ :|-]*-[ :|-]*\|[ \t]*(?:\n[ \t]*\|.*\|[ \t]*)*$/gm;

/** Stands between the student's own notes and their translation. */
export const TRANSLATION = "[machine translation]";

/** Turns model output into plain text a student can read and edit: no Markdown signs and no table code. */
export function toPlainText(text: string): string {
  return (
    text
      // Document AI writes this in place of a page or picture without words.
      .replace(/<no_text>/gi, "")
      .replace(/<\/t[dh]>\s*<t[dh][^>]*>/gi, ", ")
      .replace(/<\/tr>|<br\s*\/?>/gi, "\n")
      .replace(/<\/?(?:table|thead|tbody|tr|td|th)\b[^>]*>/gi, "")
      .replace(TABLE, (table) =>
        table
          .split("\n")
          .filter((_, i) => i !== 1)
          .map((row) =>
            row
              .trim()
              .slice(1, -1)
              .split("|")
              .map((cell) => cell.trim())
              .join(", "),
          )
          .join("\n"),
      )
      .replace(/^#{1,6}\s+/gm, "")
      .replace(/\*\*(.+?)\*\*/g, "$1")
      .trim()
  );
}
