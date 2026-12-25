import { useEffect, useState, type RefObject } from "react";
import type { Note } from "../../../lib/reader/notes";

/** Whether the part that marks words is wanted: something is marked in this book, or words of it have just
 *  been selected. A browser that cannot paint a range is not offered it. */
export function useMarking(root: RefObject<HTMLElement | null>, notes: Note[]): boolean {
  const [selected, setSelected] = useState(false);
  const [able, setAble] = useState(false);
  useEffect(() => setAble(typeof Highlight !== "undefined" && "highlights" in CSS), []);
  useEffect(() => {
    if (!able || selected) return;
    const read = () => {
      const selection = window.getSelection();
      if (!selection || selection.isCollapsed) return;
      const at = selection.anchorNode;
      const el = at instanceof Element ? at : at?.parentElement;
      if (el?.closest(".rd-body") && root.current?.contains(el)) setSelected(true);
    };
    document.addEventListener("selectionchange", read);
    return () => document.removeEventListener("selectionchange", read);
  }, [root, able, selected]);
  return able && (selected || notes.some((n) => n.kind === "highlight"));
}
