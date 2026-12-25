import { useRouter } from "@tanstack/react-router";
import { useCallback, type RefObject } from "react";
import type { BookKey } from "../../../lib/reader/pages";

/** Lines of the last screen that stay in sight on the next one. */
const OVERLAP = 64;

const linkTo = (root: HTMLElement, rel: "next" | "prev") =>
  root.querySelector<HTMLAnchorElement>(`.rd-bar a[rel="${rel}"]`);

/** What "Back" and "Next" do. There is no end to run into: before the first page of a book stands its title
 *  page, and after the last one the page that offers the other book and the files. */
export function useSteps({
  root,
  book,
  pages,
  turn,
  toEnd,
  before,
}: {
  root: RefObject<HTMLElement | null>;
  book: BookKey;
  /** Page by page; otherwise the text scrolls. */
  pages: { first: boolean; last: boolean } | null;
  turn: (by: 1 | -1) => void;
  /** Shows the panel of the last page. */
  toEnd: () => void;
  /** Sets the chapter before above the text (useFlow.ts). */
  before: () => Promise<boolean>;
}) {
  const router = useRouter();
  return useCallback(
    (by: 1 | -1) => {
      const el = root.current;
      if (!el) return;
      const toTitle = () =>
        void router.navigate({ to: "/ksiazki/$book", params: { book }, search: true });
      if (pages) {
        if (by === -1 && pages.first) toTitle();
        else if (by === 1 && pages.last) toEnd();
        else turn(by);
        return;
      }
      const bar = el.querySelector(".rd-bar")?.getBoundingClientRect().top ?? window.innerHeight;
      const move = () => {
        const from = window.scrollY;
        window.scrollBy({ top: by * Math.max(80, bar - OVERLAP), behavior: "instant" });
        return Math.abs(window.scrollY - from) > 1;
      };
      if (move()) return;
      if (by === 1) {
        const next = linkTo(el, "next");
        if (next) next.click();
        else toEnd();
        return;
      }
      if (!linkTo(el, "prev")) return toTitle();
      void before().then((ready) => {
        if (ready) move();
        else if (root.current) linkTo(root.current, "prev")?.click();
      });
    },
    [root, router, book, pages, turn, toEnd, before],
  );
}
