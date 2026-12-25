import type { MarkName } from "../books/model.ts";

/** What a screen reader says for each of the author's signs. The drawings are
 *  public/books/plates/signs/<name>.svg, one hand for the PDF, the reader and the EPUB. */
export const MARK_LABELS: Record<MarkName, string> = {
  video: "Video",
  look: "Look closer",
  write: "Write",
  think: "Think",
};
