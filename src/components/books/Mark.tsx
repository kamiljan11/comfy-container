import type { MarkName } from "../../lib/books/model";
import { MARK_LABELS } from "../../lib/reader/marks";

/** One of the author's signs (video, look closer, write, think), in the colour of the theme. `silent`
 *  where its word would only be repeated, before every question or in a heading that says the same. */
export function Mark({ name, silent = false }: { name: MarkName; silent?: boolean }) {
  return (
    <span
      className={`rd-mark rd-mark-${name}`}
      {...(silent ? { "aria-hidden": true } : { role: "img", "aria-label": MARK_LABELS[name] })}
    />
  );
}
