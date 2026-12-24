// openGap: widest word space allowed in a justified line, in em (0.25 is normal, 0.5 the printer's limit).
// Measures the set pages against the rules of the house (see SKLAD.md).
export const RULES = { minFill: 0.4, minEndFill: 0.25, hyphenRun: 2, openGap: 0.5 };

export function judge({ pages, missing }) {
  const text = pages.filter((p) => p.kind === "text");
  const faults = [];
  const fault = (p, what) => faults.push(`p. ${p.no} (${p.chapter ?? p.kind}): ${what}`);
  let justified = 0;
  let open = 0;
  let hyphens = 0;
  let worst = 0;
  for (const p of pages) if (p.over) fault(p, "text runs out of its page");
  for (const p of text) {
    const limit = p.last ? RULES.minEndFill : RULES.minFill;
    if (p.fill < limit && !p.plate) fault(p, `filled ${Math.round(p.fill * 100)} %`);
    if (p.endsWith === "h") fault(p, "heading at the foot");
    const lines = p.lines;
    let run = 0;
    lines.forEach((l, i) => {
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
  const fills = text.map((p) => p.fill);
  const mean = fills.reduce((a, b) => a + b, 0) / Math.max(1, fills.length);
  const summary = {
    pages: pages.length,
    textPages: text.length,
    meanFill: Number(mean.toFixed(3)),
    under40: text.filter((p) => !p.last && p.fill < 0.4).length,
    endsUnder25: text.filter((p) => p.last && !p.plate && p.fill < 0.25).length,
    justifiedLines: justified,
    openLines: open,
    widestGap: Number(worst.toFixed(2)),
    brokenLineEnds: hyphens,
    missing,
  };
  return {
    summary,
    faults,
    text: `${JSON.stringify(summary)}\n${faults.length} faults${faults.map((f) => `\n  ${f}`).join("")}`,
  };
}
