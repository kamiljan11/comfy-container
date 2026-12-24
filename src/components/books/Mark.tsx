import type { MarkName } from "../../lib/books/model";
import { MARK_LABELS } from "../../lib/reader/marks";

/** One of the author's signs (video, look closer, write, think), in the colour of the theme. */
export function Mark({ name }: { name: MarkName }) {
  return <span className={`rd-mark rd-mark-${name}`} role="img" aria-label={MARK_LABELS[name]} />;
}
