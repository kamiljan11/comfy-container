export interface Paragraph {
  chapter: string;
  /** 1-based. */
  block: number;
}

/** The paragraph at a height of the window; between two chapters the nearest one. */
export function paragraphAt(root: HTMLElement, y: number): Paragraph | null {
  const all = [...root.querySelectorAll<HTMLElement>(".rd-chapter")];
  const chapter = all.find((c) => c.getBoundingClientRect().bottom > y) ?? all.at(-1);
  const blocks = chapter?.querySelectorAll(".rd-body > .rd-b");
  if (!chapter?.dataset.chapter || !blocks?.length) return null;
  let n = 0;
  while (n < blocks.length && blocks[n].getBoundingClientRect().top <= y) n++;
  return { chapter: chapter.dataset.chapter, block: Math.max(1, n) };
}

export const blockElement = (root: HTMLElement, p: Paragraph): HTMLElement | null =>
  root.querySelector<HTMLElement>(
    `[data-chapter="${CSS.escape(p.chapter)}"] .rd-body > .rd-b:nth-child(${p.block})`,
  );
