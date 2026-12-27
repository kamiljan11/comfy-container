/** The whole book stands on the page, and nearly all of it out of sight. The browser is told how tall such a
 *  chapter is and leaves it alone (`content-visibility`, reader.css): else a change of one word anywhere, the
 *  title for one, would style all of it anew. `edition` = the look of the text it was measured in. */
export function measureTall(chapter: HTMLElement, edition: number): void {
  delete chapter.dataset.tall;
  const { height } = chapter.getBoundingClientRect();
  chapter.style.setProperty("--rd-tall", `${height}px`);
  chapter.dataset.tall = String(edition);
}

/** The chapter whose height is not known in this look, the nearest to the one being read first. The last one
 *  has an end below it that goes when another chapter comes: it is measured then. */
export function unmeasured(chapters: HTMLElement[], edition: number): HTMLElement | undefined {
  const here = chapters.findIndex((c) => c.dataset.here !== undefined);
  const far = (c: HTMLElement) => Math.abs(chapters.indexOf(c) - here + 0.1);
  return chapters
    .slice(0, -1)
    .filter((c) => c.dataset.tall !== String(edition))
    .sort((a, b) => far(a) - far(b))[0];
}
