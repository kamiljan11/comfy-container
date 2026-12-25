import { plainText, type Block } from "../books/model";
import { hashOf, isLeadIn, type ReaderPage, type Section } from "./pages";

/** Fewer headings than this from the printed book's own list, and the reader makes a fuller one. */
const ENOUGH = 3;

function headingOf(b: Block): string | undefined {
  switch (b.kind) {
    case "h":
      return b.text;
    case "practice":
    case "idea":
      return b.title;
    case "list":
      return b.title && !isLeadIn(b.title) ? b.title : undefined;
    case "faq":
      return b.q;
    default:
      return undefined;
  }
}

/** The headings to jump to inside the chapter that is open: those of the printed contents, or, for a
 *  chapter it lists none of, every heading one meets while reading it. */
export function headingsInside(page: ReaderPage): Section[] {
  if ((page.sections?.length ?? 0) >= ENOUGH || page.kind === "back") return page.sections ?? [];
  return page.blocks.flatMap((b, block) => {
    const title = plainText(headingOf(b) ?? "")
      .replace(/[:\s]+$/, "")
      .trim();
    return title ? [{ title, hash: hashOf({ block }) }] : [];
  });
}
