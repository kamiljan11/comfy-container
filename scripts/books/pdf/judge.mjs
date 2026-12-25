// Measures the set pages against the rules of the house (see SKLAD.md). Every rule has a
// number that can fail the build check (check.mjs reads the faults).
// openGap: widest word space allowed in a justified line, in em (0.5 is the printer's limit).
// tightGap: narrowest, as a share of the natural space of the text face (Literata: 0.19 em).
export const RULES = {
  minFill: 0.4,
  minEndFill: 0.25,
  /** The last page of a chapter after a panel that closed the page before: the bridge and the spiral. */
  minBridgeFill: 0.2,
  /** No paragraph is set more than this much larger than the text around it. */
  largerType: 1.02,
  hyphenRun: 2,
  openGap: 0.5,
  tightGap: 0.78,
  /** px that must stand under a heading before the page ends: two lines. */
  underHeading: 38,
  /** A tinted panel of questions stands on one page: a page turn never cuts it. */
  panelPages: 1,
  /** Tinted panels on one page. */
  panelsOnPage: 1,
  /** A page that ends inside a sentence is full; less than this share is a page that looks finished. */
  fullWhenCut: 0.9,
  /** Light type on a night plate, in px: nothing under 10 pt, and nothing in the regular cut under 11 pt. */
  /** A picture alone on a page fills at least this share of the height of the text. */
  aloneShare: 0.4,
  /** The room of a picture alone on its page, in px (109 x 140 mm), and the least sharpness it is enlarged to. */
  pictureRoom: [412, 529],
  pictureDots: 220,
  plateType: 13.3,
  plateTypeRegular: 14.6,
  /** No word of a plate ends nearer to the foot than 18 mm (page 210 mm; 96 px per inch). */
  plateFloor: ((210 - 18) * 96) / 25.4 + 0.5,
  /** Words on the opening page of a chapter, under its title. */
  plateWords: 64,
};

export function judge({ pages, missing, spaces = {} }) {
  const text = pages.filter((p) => p.kind === "text");
  const faults = [];
  const fault = (p, what) => faults.push(`p. ${p.no} (${p.chapter ?? p.kind}): ${what}`);
  let justified = 0;
  let open = 0;
  let hyphens = 0;
  let worst = 0;
  // Lines whose letters were moved apart or together, or set in another size, to fill the measure.
  const touched = { spaced: 0, sized: 0, most: 0, larger: 13.6 };
  for (const p of pages) if (p.over) fault(p, "text runs out of its page");
  for (const p of pages.filter((x) => x.kind === "index"))
    if (p.headless) fault(p, `${p.headless} columns of the index open without a chapter name`);
  for (const p of pages.filter((x) => x.kind === "plate" || x.kind === "part")) {
    if (p.foot > RULES.plateFloor)
      fault(p, `words end ${Math.round(((793.7 - p.foot) * 25.4) / 96)} mm above the foot`);
    if (p.kind === "plate" && !p.second && p.words > RULES.plateWords)
      fault(p, `${p.words} words on the opening page`);
    const pt = (px) => `${(px * 0.75).toFixed(1)} pt`;
    if (p.least?.size < RULES.plateType) fault(p, `type of ${pt(p.least.size)} on a night plate`);
    else if (p.least?.light < RULES.plateTypeRegular)
      fault(p, `regular type of ${pt(p.least.light)} on a night plate`);
  }
  for (const p of text) {
    const endLimit = p.bridgePage ? RULES.minBridgeFill : RULES.minEndFill;
    const limit = p.last ? endLimit : RULES.minFill;
    if (p.fill < limit && !p.plate && !p.designed) fault(p, `filled ${Math.round(p.fill * 100)} %`);
    if (p.endsWith === "h") fault(p, "heading at the foot");
    else if (!p.last && !p.designed && p.afterHead < RULES.underHeading)
      fault(p, `only ${Math.round(p.afterHead)} px under a heading at the foot`);
    if (p.hyphenEnd) fault(p, "a word is broken over the page");
    if (p.smallAlone) fault(p, "a small picture alone on the page");
    if (p.plate && p.picture) {
      const { w, h, dots } = p.picture;
      if (h / 640 < RULES.aloneShare)
        fault(p, `a picture alone on the page fills ${Math.round((h / 640) * 100)} % of it`);
      const k = Math.min(RULES.pictureRoom[0] / w, RULES.pictureRoom[1] / h);
      if (k > 1.03 && dots / ((w * k) / 96) >= RULES.pictureDots)
        fault(p, `the picture could stand ${k.toFixed(2)} times larger on its page`);
    }
    const tinted = (p.bands ?? []).filter((b) => !b.plain).length;
    if (tinted > RULES.panelsOnPage) fault(p, `${tinted} tinted panels on one page`);
    if (p.bandFirst) fault(p, "a panel of questions opens the page");
    if (p.cutWhole) fault(p, `a short list is cut by the page turn (${p.cutWhole})`);
    if (p.listHole)
      fault(p, "a list that a page could hold is cut with white under its first part");
    if (p.cutCard) fault(p, "a short session card is cut by the page turn");
    if (p.midSentence && !p.designed && p.fill < RULES.fullWhenCut)
      fault(p, `ends inside a sentence, filled ${Math.round(p.fill * 100)} %`);
    if (p.restFirst) fault(p, "an ornament opens the page");
    if ((p.frames ?? []).some((f) => f.first))
      fault(p, "a warning opens the page, apart from the advice it belongs to");
    if (p.last && p.closes && !p.closed) fault(p, "the chapter ends without its spiral");
    const lines = p.lines;
    let run = 0;
    lines.forEach((l, i) => {
      if (l.ls) {
        touched.spaced += 1;
        touched.most = Math.max(touched.most, Math.abs(l.ls) / l.size);
      }
      if (Math.abs(l.size - 13.6) > 0.01 && Math.abs(l.size - 13.6) < 0.5) touched.sized += 1;
      if (l.size > 13.6 * 1.0005 && l.size < 14.1)
        touched.larger = Math.max(touched.larger, l.size);
      if (l.starts && l.size > 13.6 * RULES.largerType && l.size < 14.1)
        fault(p, `a paragraph set ${((l.size / 13.6 - 1) * 100).toFixed(1)} % larger: ${l.text}`);
      if (l.align === "justify" && !l.last) {
        justified += 1;
        worst = Math.max(worst, l.gap);
        if (l.gap > RULES.openGap) {
          open += 1;
          fault(p, `open line (${l.gap.toFixed(2)}): ${l.text}`);
        }
      }
      run = l.hyphen ? run + 1 : 0;
      if (l.hyphen) {
        hyphens += 1;
        const before = /([A-Za-z]+)-$/.exec(l.text);
        const next = lines[i + 1] ?? null;
        const after = next && /^[^A-Za-z]*([A-Za-z]+)/.exec(next.text);
        if (before && before[1].length < 3) fault(p, `short break: ${l.text}`);
        if (after && after[1].length < 3) fault(p, `short rest: ${next.text}`);
      }
      if (run > RULES.hyphenRun) fault(p, `${run} broken lines in a row: ${l.text}`);
    });
    // A paragraph never leaves one line behind or ahead.
    if (lines.length > 1 && lines[0].last && !lines[0].starts)
      fault(p, `lone line at the head: ${lines[0].text}`);
    const end = lines.at(-1);
    if (end && end.starts && !end.last) fault(p, `lone line at the foot: ${end.text}`);
  }
  // Panels of questions: how many pages in a row carry the same tint.
  const runs = new Map();
  for (const p of text)
    for (const b of p.bands ?? []) if (!b.plain) runs.set(b.id, [...(runs.get(b.id) ?? []), p]);
  let longestPanel = 0;
  for (const set of runs.values()) {
    longestPanel = Math.max(longestPanel, set.length);
    if (set.length > RULES.panelPages)
      fault(set[0], `a panel of questions over ${set.length} pages`);
  }
  // Word spaces as Chrome really sets them, after the last fit to the margin.
  for (const line of spaces.tight ?? [])
    faults.push(`word space under ${RULES.tightGap} of the natural space: ${line}`);
  for (const line of spaces.open ?? [])
    if (!faults.some((f) => f.includes("open line"))) faults.push(`open as set: ${line}`);
  const inChapter = text.filter((p) => !p.last && !p.plate && !p.designed);
  const fills = text.map((p) => p.fill);
  const mean = fills.reduce((a, b) => a + b, 0) / Math.max(1, fills.length);
  const least = (set) => Number(Math.min(1, ...set.map((p) => p.fill)).toFixed(2));
  const summary = {
    pages: pages.length,
    textPages: text.length,
    meanFill: Number(mean.toFixed(3)),
    leastFill: least(inChapter),
    leastEndFill: least(text.filter((p) => p.last && !p.plate && !p.designed)),
    justifiedLines: justified,
    openLines: open,
    widestGap: Number(worst.toFixed(2)),
    naturalSpace: Number((spaces.natural ?? 0).toFixed(3)),
    setSpaces: [
      Number((spaces.narrowest ?? 0).toFixed(3)),
      Number((spaces.widest ?? 0).toFixed(3)),
    ],
    brokenLineEnds: hyphens,
    lettersSpaced: touched.spaced,
    mostLetterSpace: Number(touched.most.toFixed(4)),
    linesInAnotherSize: touched.sized,
    largestTextSize: Number((touched.larger / 13.6).toFixed(3)),
    longestPanel,
    chaptersClosedBySpiral: `${text.filter((p) => p.closed).length} of ${text.filter((p) => p.last && p.closes).length}`,
    missing,
  };
  return {
    summary,
    faults,
    text: `${JSON.stringify(summary)}\n${faults.length} faults${faults.map((f) => `\n  ${f}`).join("")}`,
  };
}
