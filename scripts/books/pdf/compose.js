// Runs inside the page. Blocks -> rows -> pages. A row is one line (or one thing that cannot
// be cut) with its height and the cost of a page break before it; the best breaks are then
// chosen over the whole chapter at once, never page by page.
(() => {
  const T = window.Typeset;
  const NEVER = Infinity;
  /** Page geometry in CSS px (96 per inch). 20 px = 15 pt = one line of the grid. */
  const MM = 96 / 25.4;
  const G = 20;
  // 560 px = 420 pt: Chrome rounds the sheet to whole points, and a night page must reach its edge.
  const PAGE = { w: 560, h: 210 * MM, x: 19.5 * MM + 0.3, top: 19.4 * MM, lines: 32 };
  PAGE.body = PAGE.w - 2 * PAGE.x;
  PAGE.height = PAGE.lines * G;

  const TEXT = "Literata";
  const SHOW = "Cormorant Garamond";
  const ST = {
    body: { family: TEXT, size: 13.6, lh: 20, cls: "t-body" },
    lead: { family: TEXT, size: 15.8, lh: 24, cls: "t-lead" },
    question: { family: TEXT, size: 13.6, lh: 20, italic: true, cls: "t-question" },
    small: { family: TEXT, size: 11.4, lh: 16, cls: "t-small" },
    caption: { family: TEXT, size: 11.2, lh: 15, italic: true, cls: "t-caption" },
    link: { family: TEXT, size: 12, lh: 18, italic: true, cls: "t-link" },
    h3: { family: SHOW, size: 24, lh: 26, weight: 600, cls: "t-h3" },
    h4: { family: SHOW, size: 19, lh: 22, weight: 600, cls: "t-h4" },
    label: { family: SHOW, size: 18.5, lh: 22, weight: 600, italic: true, cls: "t-label" },
    idea: { family: SHOW, size: 21, lh: 26, weight: 500, bold: 600, cls: "t-idea" },
    word: { family: SHOW, size: 18, lh: 22, weight: 600, cls: "t-word" },
    quote: { family: SHOW, size: 21, lh: 26, weight: 500, italic: true, bold: 600, cls: "t-quote" },
    opener: { family: SHOW, size: 35, lh: 40, weight: 600, cls: "t-opener" },
    num: { family: SHOW, size: 27, lh: 26, weight: 500, bold: 600, cls: "t-num" },
  };

  /** Ornaments of the book (public/books/plates/ornaments), centred on the measure. */
  const ornaments = {};
  const useOrnaments = (files) => Object.assign(ornaments, files);
  const SIZE = { break: [80, 16], end: [30, 25], rule: [150, 7.5] };
  const ornament = (name) => {
    const [w, h] = SIZE[name];
    const svg = ornaments[name].trim().replace("<svg", `<svg width="${w}" height="${h}"`);
    return { ...sign(`<b class="orn">${svg}</b>`, (PAGE.body - w) / 2, 0), w, h };
  };

  let serial = 0;
  const el = (tag, cls = "", attrs = "") => ({ tag, cls, attrs, key: ++serial });

  /** One set line as a part of a row. */
  const linePart = (line, st, path, x, w, y = 0) => ({ line, st, path, x, w, y });

  const lineHtml = (p, top) => {
    const { line, st } = p;
    let left = p.x;
    if (line.align === "center") left += (p.w - line.nat) / 2;
    else left += line.indent;
    const css = [`left:${left.toFixed(2)}px`, `top:${(top + p.y).toFixed(2)}px`];
    const fit =
      line.align === "justify" && line.ws
        ? ` data-right="${(p.x + p.w + line.hang).toFixed(2)}"`
        : "";
    if (line.ws) css.push(`word-spacing:${line.ws.toFixed(3)}px`);
    const track = (st.track || 0) + line.ls;
    if (track) css.push(`letter-spacing:${track.toFixed(3)}px`);
    if (st.fitted) css.push(`font-size:${st.size.toFixed(3)}px`);
    if (st.cls.startsWith("d-")) css.push(`font-size:${st.size}px`, `line-height:${st.lh}px`);
    if (st.cls.startsWith("d-") && st.weight) css.push(`font-weight:${st.weight}`);
    if (st.cls.startsWith("d-")) css.push(`font-style:${st.italic ? "italic" : "normal"}`);
    return `<span class="ln ${st.cls}"${fit} style="${css.join(";")}">${line.html}</span>`;
  };

  /** Lines of a paragraph as rows; two lines at least stay together at either end. */
  function textRows(src, st, path, o = {}) {
    const x = o.x || 0;
    const w = o.width || PAGE.body - x;
    let lines = T.breakLines(src, st, { ...o, width: w });
    const widest = (set) => Math.max(0, ...set.filter((l) => !l.last).map((l) => l.gap));
    if (!o.align && widest(lines) > 0.49) {
      // One paragraph in fifty has no calm way at this size; a change of 1-2 % that no eye sees finds one.
      for (const k of [0.99, 1.01, 0.98, 1.015]) {
        const near = { ...st, size: st.size * k, fitted: true };
        const set = T.breakLines(src, near, { ...o, width: w });
        if (widest(set) < widest(lines) - 0.02) [lines, st] = [set, near];
        if (widest(lines) <= 0.49) break;
      }
    }
    return lines.map((line, i) => {
      let pen = 0;
      if (i > 0) {
        pen = 4;
        if (i === 1 || i === lines.length - 1) pen = NEVER;
        else if (lines[i - 1].hyphen) pen = 30;
      }
      return { h: st.lh, gap: 0, pen, parts: [linePart(line, st, path, x, w)], text: true };
    });
  }

  const join = (head, text) => {
    if (!head) return text;
    if (!text) return `**${head}**`;
    if (/^\s*[:.,;]/.test(text)) return `**${head}**${text}`;
    // The model keeps the author's dash between name and text as structure; here it is a sign again.
    return /[.:;!?,…"”]\s*$/.test(head) || /[-–—]\s*$/.test(head) || /^\s*[-–—(]/.test(text)
      ? `**${head}** ${text}`
      : `**${head}** – ${text}`;
  };

  /** Extra signs that belong to a row but are no text for a screen reader. */
  const sign = (html, x, y) => ({ raw: html, x, y });

  const rule = (w, x, y, cls = "") => ({
    raw: `<i class="rule ${cls}" style="width:${w}px"></i>`,
    x,
    y,
  });

  /** Blocks: before/after = white space, rows, keep = the next block must follow on the page. */
  const makers = {
    lead: (b) => ({
      before: 0,
      after: 14,
      rows: textRows(b.text, ST.lead, [el("p")], { align: "left" }),
    }),
    p: (b, ctx) => {
      const runsOn = ctx.prev === "p" || ctx.prev === "closing";
      let rows = textRows(b.text, ST.body, [el("p")], { indent: runsOn ? 17 : 0 });
      // One-line paragraphs in a row are set flush, like verse; an indent would only make stairs.
      const flush = runsOn && ctx.memo.oneLine && rows.length === 1;
      if (flush) rows = textRows(b.text, ST.body, [el("p")]);
      ctx.memo.oneLine = rows.length === 1 && (flush || !runsOn);
      return { before: runsOn ? 0 : 10, after: 0, rows, runsOn };
    },
    opener: (b) => {
      const rows = textRows(b.text, ST.opener, [el(b.tag)], { align: "center", balance: true });
      rows.forEach((r, i) => i && (r.pen = NEVER));
      rows.unshift({ h: 16, gap: 0, pen: 0, parts: [ornament("break")] });
      rows[1].gap = 18;
      rows[1].pen = NEVER;
      return { before: 0, after: 30, rows, keep: true };
    },
    closing: (b) => {
      const rows = textRows(b.text, ST.body, [el("p")]);
      rows.unshift({
        h: 16,
        gap: 0,
        pen: 0,
        parts: [ornament("break")],
      });
      rows[1].gap = 14;
      rows[1].pen = NEVER;
      return { before: 26, after: 10, rows };
    },
    /** A small star that opens matter without a title of its own. */
    star: () => ({
      before: 0,
      after: 26,
      keep: true,
      rows: [{ h: 16, gap: 0, pen: 0, parts: [ornament("break")] }],
    }),
    h: (b) => {
      const st = b.level === 2 ? ST.h3 : ST.h4;
      const rows = textRows(b.text, st, [el(b.level === 2 ? "h3" : "h4")], { align: "left" });
      rows.forEach((r, i) => i && (r.pen = NEVER));
      return { before: b.level === 2 ? 34 : 24, after: b.level === 2 ? 9 : 4, rows, keep: true };
    },
    idea: (b) => {
      const long = b.text.join("").length > 430;
      const w = PAGE.body - 40;
      const rows = [{ h: 8, gap: 0, pen: 0, parts: [ornament("rule")] }];
      const wrap = el("div", "idea");
      const title = textRows(b.title, ST.label, [wrap, el("p")], {
        align: "center",
        x: 20,
        width: w,
      });
      title[0].gap = 8;
      rows.push(...title);
      b.text.forEach((t, i) => {
        const set = textRows(t, long ? ST.body : ST.idea, [wrap, el("p")], {
          align: long ? "left" : "center",
          x: 20,
          width: w,
          balance: !long,
        });
        set[0].gap = i ? 10 : 8;
        rows.push(...set);
      });
      rows.push({ h: 8, gap: 12, pen: 0, parts: [ornament("rule")] });
      const cut = rows.length > 12 ? 60 : NEVER;
      rows.forEach(
        (r, i) => i && (r.pen = i < 4 || i > rows.length - 3 ? NEVER : Math.max(r.pen, cut)),
      );
      return { before: 26, after: 26, rows };
    },
    quote: (b) => {
      const wrap = el("blockquote");
      const o = { align: "center", x: 24, width: PAGE.body - 48, balance: true };
      const rows = textRows(b.text, ST.quote, [wrap, el("p")], o);
      if (b.by) {
        const by = textRows(b.by, ST.small, [wrap, el("p")], o);
        by[0].gap = 4;
        rows.push(...by);
      }
      rows.forEach((r, i) => i && (r.pen = NEVER));
      return { before: 24, after: 24, rows };
    },
    link: (b, ctx) => {
      const inner = b.text.replace(/([[\]])/g, "\\$1");
      const rows = textRows(`[${inner}](${ctx.target(b)})`, ST.link, [el("p")], {
        align: ctx.inPractice ? "left" : "center",
        balance: !ctx.inPractice,
        x: ctx.inPractice ? 0 : 20,
        width: ctx.inPractice ? PAGE.body : PAGE.body - 40,
      });
      rows.forEach((r, i) => i && (r.pen = NEVER));
      // The pointer belongs to the text above it; it never opens a page of its own.
      return { before: ctx.inPractice ? 8 : 22, after: ctx.inPractice ? 0 : 20, rows, glue: 4000 };
    },
    faq: (b) => {
      const q = textRows(b.q, ST.h4, [el("h3")], { align: "left" });
      const a = textRows(b.a, ST.body, [el("p")]);
      q.forEach((r, i) => i && (r.pen = NEVER));
      a[0].gap = 4;
      a[0].pen = NEVER;
      return { before: 24, after: 0, rows: [...q, ...a] };
    },
    figure: (b, ctx) => {
      const pic = ctx.figure(b.id);
      const wrap = el("figure");
      const rows = [];
      const cap = b.caption
        ? textRows(b.caption, ST.caption, [wrap, el("figcaption")], {
            align: "center",
            x: 24,
            width: PAGE.body - 48,
            balance: true,
          })
        : [];
      const maxH = 400 - cap.length * ST.caption.lh;
      if (pic) {
        // Every picture keeps 300 dots per inch.
        const k = Math.min(PAGE.body / pic.w, maxH / pic.h, 96 / 300);
        const w = pic.w * k;
        const h = pic.h * k;
        const css = `width:${w.toFixed(1)}px;height:${h.toFixed(1)}px`;
        rows.push({
          h,
          gap: 0,
          pen: 0,
          parts: [
            {
              raw: `<img src="${pic.src}" alt="${T.esc(b.alt)}" style="${css}">`,
              path: [wrap],
              x: (PAGE.body - w) / 2,
              y: 0,
            },
          ],
        });
      }
      if (cap.length) cap[0].gap = pic ? 10 : 0;
      rows.push(...cap);
      rows.forEach((r, i) => i && (r.pen = NEVER));
      return { before: 26, after: 24, rows };
    },
    /** A small picture with its heading and paragraph beside it. */
    duo: (b, ctx) => {
      const pic = ctx.figure(b.figure.id);
      const h = 164;
      const w = pic ? (pic.w / pic.h) * h : 0;
      const x = pic ? w + 20 : 0;
      const head = textRows(b.head.text, ST.h4, [el("h4")], { align: "left", x });
      const text = textRows(b.p.text, ST.body, [el("p")], { align: "left", x });
      text[0].gap = 6;
      const parts = [];
      const size = [...head, ...text].reduce((sum, r) => sum + r.h + r.gap, 0);
      let y = Math.max(0, (h - size) / 2);
      for (const r of [...head, ...text]) {
        y += r.gap;
        for (const part of r.parts) parts.push({ ...part, y: y + part.y });
        y += r.h;
      }
      if (pic) {
        const css = `width:${w.toFixed(1)}px;height:${h}px`;
        const raw = `<img src="${pic.src}" alt="${T.esc(b.figure.alt)}" style="${css}">`;
        parts.push({ raw, path: [el("figure")], x: 0, y: 0 });
      }
      return { before: 16, after: 16, rows: [{ h: Math.max(h, size), gap: 0, pen: 0, parts }] };
    },
    practice: (b, ctx) => {
      const wrap = el("section", "practice");
      const rows = [{ h: 1, gap: 0, pen: -20, parts: [rule(PAGE.body, 0, 0, "soft")] }];
      const title = textRows(b.title, ST.h3, [wrap, el("h3")], { align: "left" });
      title[0].gap = 14;
      rows.push(...title);
      if (b.when) rows.push(...textRows(b.when, ST.label, [wrap, el("p")], { align: "left" }));
      rows.forEach((r, i) => i && (r.pen = NEVER));
      const inner = flow([...b.blocks, ...b.links], { ...ctx, inPractice: true }, [wrap]);
      if (inner.length) {
        inner[0].gap = 8;
        inner[0].pen = NEVER;
      }
      rows.push(...inner);
      return { before: 26, after: 22, rows };
    },
    list: (b, ctx) => lists[listKind(b)](b, ctx),
  };

  function listKind(b) {
    if (b.role !== "plain") return b.role;
    // A long run of named items, each with a paragraph, is a catalogue and not a bullet list.
    const mean = b.items.reduce((sum, i) => sum + i.text.length, 0) / b.items.length;
    if (b.items.length >= 24 && mean > 140 && b.items.every((i) => i.head)) return "catalogue";
    const longest = Math.max(...b.items.map((i) => (i.head || "").length + i.text.length));
    return b.items.length >= 6 && longest <= 44 && b.items.every((i) => !i.note)
      ? "words"
      : "plain";
  }

  /** The author's line above a list; right under a heading it is a sentence, not a second heading. */
  function titleRows(b, ctx, own = ST.h4) {
    const st = ctx.prev === "h" ? ST.body : own;
    if (!b.title) return [];
    const rows = textRows(b.title, st, [el("p")], { align: "left" });
    rows.forEach((r, i) => i && (r.pen = NEVER));
    return rows;
  }

  /** Puts items one under another; an item splits only when long, the first two stay with the title. */
  function stack(title, items, gap, titleGap, whole = 170) {
    const rows = [...title];
    items.forEach((set, i) => {
      set[0].gap = i ? gap : title.length ? titleGap : 0;
      set[0].pen = i === 0 && title.length ? NEVER : 0;
      if (i === 1 || (i > 0 && i === items.length - 1)) set[0].pen = whole;
      set[0].flex = i > 0 ? 0.45 : 0;
      rows.push(...set);
    });
    return rows;
  }

  /** Lines that go on under an item: same type, new line, never cut off from a short beginning. */
  function noteRows(note, path, x, linesBefore) {
    const rows = textRows(note, ST.body, path, { x, align: "left" });
    rows[0].pen = linesBefore < 3 || rows.length < 2 ? NEVER : 40;
    return rows;
  }

  const lists = {
    catalogue: (b, ctx) => {
      const ul = el("ul", "catalogue");
      const items = b.items.map((it) => {
        const li = el("li");
        const head = textRows(it.head, ST.h4, [ul, li, el("p")], { align: "left" });
        const text = textRows(it.text, ST.body, [ul, li, el("p")]);
        head.forEach((r, i) => i && (r.pen = NEVER));
        text[0].pen = NEVER;
        text[0].gap = 1;
        if (it.note) text.push(...noteRows(it.note, [ul, li, el("p")], 0, text.length));
        return [...head, ...text];
      });
      return { before: 22, after: 14, rows: stack(titleRows(b, ctx), items, 17, 10, 0) };
    },
    plain: (b, ctx) => {
      const ul = el("ul");
      const items = b.items.map((it) => {
        const li = el("li");
        const rows = textRows(join(it.head, it.text), ST.body, [ul, li], { x: 17, align: "left" });
        rows[0].parts.unshift(sign('<i class="dot"></i>', 3, 8.5));
        if (it.note) rows.push(...noteRows(it.note, [ul, li], 17, rows.length));
        return rows;
      });
      return { before: b.title ? 26 : 12, after: 12, rows: stack(titleRows(b, ctx), items, 7, 6) };
    },
    questions: (b, ctx) => {
      const ul = el("ul", "questions");
      // Where the sign stands in the title already, a single question needs none of its own.
      const inset = b.items.length > 1 || /^\[\[/.test(b.items[0].head || b.items[0].text) ? 24 : 0;
      const items = b.items.map((it) => {
        const li = el("li");
        const [, mark, lead] = /^(?:\[\[(\w+)\]\]\s*)?([\s\S]*)$/.exec(it.head || it.text);
        const rows = textRows(it.head ? join(lead, it.text) : lead, ST.question, [ul, li], {
          x: inset,
          align: "left",
        });
        // The author's sign for a question hangs in front of it.
        if (mark) {
          rows[0].parts.unshift({
            raw: `<b class="ask">${T.markSvg(mark, 13.5)}</b>`,
            path: [ul, li],
            x: 0,
            y: 2.4,
          });
        } else if (inset) rows[0].parts.unshift(sign('<i class="dot"></i>', 5, 8.5));
        rows.forEach((r, i) => i && (r.pen = NEVER));
        if (it.note) rows.push(...noteRows(it.note, [ul, li], inset, 0));
        return rows;
      });
      const rows = stack(
        titleRows(b, ctx, ST.label),
        items,
        11,
        10,
        items.length < 4 ? NEVER : 1400,
      );
      const band = ++serial;
      const tall = rows.reduce((sum, r) => sum + r.h + r.gap, 0);
      rows.forEach((r) => {
        r.band = band;
        r.pen = Math.max(r.pen, tall < PAGE.height * 0.45 ? 900 : 340);
      });
      return { before: 48, after: 52, rows };
    },
    definitions: (b, ctx) => {
      const ul = el("ul", "definitions");
      const items = b.items.map((it) => {
        const rows = textRows(join(it.head, it.text), ST.body, [ul, el("li")], { align: "left" });
        rows[0].parts.unshift({ ...rule(PAGE.body, 0, -8, "hair"), notAtTop: true });
        if (it.note) rows.push(...noteRows(it.note, [ul, el("li")], 0, 0));
        return rows;
      });
      return {
        before: 28,
        after: 18,
        rows: stack(titleRows(b, ctx), items, 15, 17, items.length < 4 ? NEVER : 260),
      };
    },
    words: (b, ctx) => {
      const ul = el("ul", "words");
      const inCols = (width) =>
        b.items.map((it) =>
          T.breakLines(join(it.head, it.text).replace(/^\*\*|\*\*$/g, ""), ST.word, {
            width,
            align: "left",
          }),
        );
      let colW = (PAGE.body - 24) / 2;
      let sets = inCols(colW);
      // A short list of longer phrases reads better in one column than broken in two.
      const single =
        sets.length <= 12 && sets.filter((set) => set.length > 1).length > sets.length / 5;
      if (single) {
        colW = PAGE.body;
        sets = inCols(colW);
      }
      const pitch = 5;
      const heights = sets.map((s) => s.length * ST.word.lh + pitch);
      const chunks = [];
      // Up to 26 words stand as one table; longer lists break into tables of 26.
      for (let i = 0; i < sets.length; i += 26) chunks.push([i, Math.min(sets.length, i + 26)]);
      const items = chunks.map(([from, to]) => {
        const sum = heights.slice(from, to).reduce((a, c) => a + c, 0);
        const parts = [];
        let col = 0;
        let y = 0;
        let tallest = 0;
        for (let i = from; i < to; i++) {
          if (!single && col === 0 && y + heights[i] / 2 > sum / 2) {
            col = 1;
            y = 0;
          }
          const li = el("li");
          sets[i].forEach((line, k) =>
            parts.push(
              linePart(line, ST.word, [ul, li], col * (colW + 24), colW, y + k * ST.word.lh),
            ),
          );
          y += heights[i];
          parts.push(rule(colW, col * (colW + 24), y - 3, "hair"));
          tallest = Math.max(tallest, y);
        }
        return [{ h: tallest - 2, gap: 0, pen: 0, parts, text: true }];
      });
      return { before: b.title ? 26 : 14, after: 18, rows: stack(titleRows(b, ctx), items, 0, 8) };
    },
    steps: (b, ctx) => {
      const ol = el("ol", "steps");
      const x = 34;
      // A single step after a paragraph goes on counting from the list before it.
      const from = b.items.length === 1 && ctx.memo.steps ? ctx.memo.steps : 0;
      ctx.memo.steps = from + b.items.length;
      const items = b.items.map((it, i) => {
        const li = el("li", "", ` value="${from + i + 1}"`);
        const rows = [];
        if (it.head)
          rows.push(
            ...textRows(`**${it.head}**`, ST.body, [ol, li, el("p")], { x, align: "left" }),
          );
        if (it.text)
          rows.push(...textRows(it.text, ST.body, [ol, li, el("p")], { x, align: "left" }));
        if (it.note) rows.push(...noteRows(it.note, [ol, li, el("p")], x, rows.length));
        rows.forEach((r, k) => k > 0 && k < 3 && (r.pen = NEVER));
        const n = T.breakLines(String(from + i + 1), ST.num, { width: 26, align: "left" })[0];
        rows[0].parts.unshift({ ...linePart(n, ST.num, null, 0, 26, -5), quiet: true });
        return rows;
      });
      return { before: b.title ? 26 : 14, after: 14, rows: stack(titleRows(b, ctx), items, 11, 8) };
    },
  };

  /** Heading + picture without words + paragraph become one figure with its text beside it. */
  function pairUp(blocks) {
    const out = [];
    for (let i = 0; i < blocks.length; i++) {
      const [head, figure, p] = blocks.slice(i, i + 3);
      const bare = head.kind === "h" && figure?.kind === "figure" && !figure.caption;
      if (bare && p?.kind === "p") {
        out.push({ kind: "duo", head, figure, p });
        i += 2;
      } else out.push(head);
    }
    return out;
  }

  /** A run of blocks as one list of rows, every block rounded up to the grid. */
  function flow(source, context, wrap = []) {
    const blocks = pairUp(source);
    const ctx = { ...context, memo: {} };
    const rows = [];
    let after = 0;
    let keep = false;
    let prev = null;
    let announced = null;
    let announces = false;
    for (const [i, b] of blocks.entries()) {
      const set = makers[b.kind](b, { ...ctx, prev });
      const asks = (x) => x && x.kind === "list" && x.role === "questions";
      // A heading that announces questions stands with them in the band.
      if (announced && asks(b)) announced.forEach((r) => (r.band = set.rows[0].band));
      announced = b.kind === "h" && asks(blocks[i + 1]) ? set.rows : null;
      if (announced) set.before = 48;
      if (!set.rows.length) continue;
      const first = set.rows[0];
      const own =
        set.rows.reduce((sum, r) => sum + r.h + r.gap, 0) - first.gap + (set.keep ? set.after : 0);
      first.gap = rows.length && !set.runsOn ? Math.max(set.before, after) : 0;
      if (keep) {
        // The heading took its share of the grid; what it announces follows closely.
        first.gap = after;
        first.pen = NEVER;
      } else if (rows.length && !ctx.inPractice && !set.runsOn) {
        // To the nearest line of the grid, but never much tighter than asked.
        const step = ["p", "h", "closing", "lead"].includes(b.kind) ? G : G / 2;
        const over = (own + first.gap) % step;
        first.gap += over <= Math.min(7, first.gap * 0.3) ? -over : (step - over) % step;
      }
      // What a line announces ("... in practice:") stays near it.
      if (announces && rows.length) first.pen = Math.max(first.pen, 420);
      announces = b.kind === "p" && /:\s*$/.test(b.text);
      if (set.glue && rows.length) first.pen = Math.max(first.pen, set.glue);
      first.flex = first.gap >= 10 && !keep ? 1 : 0;
      set.rows.forEach((r) => {
        r.kind = r.kind || b.kind;
        if (wrap.length)
          r.parts.forEach((p) => p.path && p.path[0] !== wrap[0] && p.path.unshift(...wrap));
      });
      rows.push(...set.rows);
      after = set.after;
      keep = Boolean(set.keep);
      prev = b.kind;
    }
    return rows;
  }

  /** Best page breaks for one chapter. */
  function paginate(rows, sink = 0) {
    const n = rows.length;
    const best = new Array(n + 1).fill(null);
    best[0] = { cost: 0, from: -1 };
    for (let i = 0; i < n; i++) {
      if (!best[i]) continue;
      const H = PAGE.height - (i === 0 ? sink : 0);
      let used = 0;
      let flex = 0;
      for (let j = i; j < n; j++) {
        used += rows[j].h + (j > i ? rows[j].gap : 0);
        if (j > i) flex += rows[j].flex || 0;
        // White space may close up a little when that keeps a page whole.
        const tight = Math.min(G * 1.4, flex * 7);
        if (used > H + G * 1.4 + 1) break;
        if (used > H + tight + 0.5) continue;
        const next = j + 1;
        const last = next === n;
        const pen = last ? 0 : rows[next].pen;
        if (pen === NEVER) continue;
        const fill = used / H;
        let cost;
        if (last) {
          cost =
            used > H
              ? 3 * (used - H)
              : fill < 0.26
                ? 9000 * (0.26 - fill + 0.3)
                : fill < 0.4
                  ? 300 * (0.4 - fill)
                  : 0;
          if (i === 0) cost = 0;
        } else {
          const rest = Math.max(0, (H - used) / G - flex * 0.5);
          cost = 5 * rest ** 2 + (fill < 0.45 ? 12000 : 0) + pen;
          if (used > H) cost += 3 * (used - H);
        }
        const total = best[i].cost + cost + 1;
        if (!best[next] || total < best[next].cost) best[next] = { cost: total, from: i };
      }
    }
    if (!best[n]) throw new Error("No way to break this chapter into pages");
    const pages = [];
    for (let j = n; j > 0; j = best[j].from) pages.unshift([best[j].from, j]);
    return { pages, cost: best[n].cost };
  }

  /** Rows of one page -> positioned HTML, wrapped in the right elements. */
  function layPage(rows, { last, sink = 0, opens, goesOn }) {
    const H = PAGE.height - sink;
    const used = rows.reduce((s, r, i) => s + r.h + (i ? r.gap : 0), 0);
    const flexed = rows.reduce((sum, r, i) => sum + (i ? r.flex || 0 : 0), 0);
    const free = H - used;
    const add = !flexed || (last && free > 0) ? 0 : Math.max(-7, Math.min(10, free / flexed));
    let y = sink;
    let html = "";
    let under = "";
    const open = [];
    const bands = new Map();
    const report = [];
    const close = (to) => {
      while (open.length > to) html += `</${open.pop().tag}>`;
    };
    rows.forEach((r, i) => {
      if (i) y += r.gap + add * (r.flex || 0);
      for (const p of r.parts) {
        if (p.notAtTop && i === 0) continue;
        if (p.raw !== undefined && !p.path) {
          html += `<span class="sig" aria-hidden="true" style="left:${p.x.toFixed(2)}px;top:${(y + p.y).toFixed(2)}px">${p.raw}</span>`;
          continue;
        }
        if (p.quiet) {
          html += lineHtml(p, y).replace("<span", '<span aria-hidden="true"');
          continue;
        }
        let k = 0;
        while (k < open.length && k < p.path.length && open[k].key === p.path[k].key) k++;
        close(k);
        for (; k < p.path.length; k++) {
          const e = p.path[k];
          html += `<${e.tag}${e.cls ? ` class="${e.cls}"` : ""}${e.attrs}>`;
          open.push(e);
        }
        html +=
          p.raw !== undefined
            ? `<span class="sig" style="left:${p.x.toFixed(2)}px;top:${(y + p.y).toFixed(2)}px">${p.raw}</span>`
            : lineHtml(p, y);
        if (p.line) report.push({ y: y + p.y, ...p.line, html: undefined, size: p.st.size });
      }
      if (r.band) {
        const b = bands.get(r.band) || { from: y, row: i };
        b.to = y + r.h;
        b.end = i;
        bands.set(r.band, b);
      }
      y += r.h;
    });
    close(0);
    for (const [id, b] of bands) {
      const fromEdge = b.row === 0 && (opens === id || b.from <= sink + 1);
      const toEdge = b.end === rows.length - 1 && goesOn === id;
      const top = fromEdge ? -PAGE.top : b.from - 24;
      const bottom = toEdge ? PAGE.h - PAGE.top : Math.min(b.to + 24, PAGE.height + 18);
      under += `<i class="band" style="top:${top.toFixed(1)}px;height:${(bottom - top).toFixed(1)}px"></i>`;
    }
    return { html: under + html, fill: (y - sink) / PAGE.height, lines: report };
  }

  /** Blocks -> finished pages of running text. */
  function textPages(blocks, ctx, meta) {
    const rows = flow(blocks, ctx);
    if (!rows.length) return [];
    const { pages } = paginate(rows);
    if (meta.closes) {
      // The end sign takes room that is left; it never makes a page of its own.
      const [from] = pages.at(-1);
      const used = rows.slice(from).reduce((sum, r, i) => sum + r.h + (i ? r.gap : 0), 0);
      if (used < PAGE.height - 82) {
        rows.push({
          h: 25,
          gap: rows.at(-1).band ? 52 : 30,
          pen: 0,
          parts: [ornament("end")],
          kind: "end",
        });
        pages.at(-1)[1] = rows.length;
      }
    }
    return pages.map(([from, to], i) => {
      const goesOn = to < rows.length && rows[to].band === rows[to - 1].band ? rows[to].band : 0;
      const opens = from > 0 && rows[from].band === rows[from - 1].band ? rows[from].band : 0;
      const own = rows.slice(from, to);
      // A picture alone on its page hangs like one on a wall, a little above the middle.
      const alone = i > 0 && own.every((r) => r.kind === "figure" || r.kind === "end");
      const used = own.reduce((sum, r, k) => sum + r.h + (k ? r.gap : 0), 0);
      const sink = alone ? Math.max(0, (PAGE.height - used) * 0.4) : 0;
      const set = layPage(own, { last: to === rows.length, sink, opens, goesOn });
      return {
        ...meta,
        kind: "text",
        body: set.html,
        fill: set.fill,
        plate: alone,
        lines: set.lines,
        last: to === rows.length,
        first: i === 0,
        startsWith: rows[from].kind,
        endsWith: rows[to - 1].kind,
      };
    });
  }

  window.Compose = {
    PAGE,
    ST,
    G,
    useOrnaments,
    ornament,
    MM,
    el,
    flow,
    textRows,
    textPages,
    layPage,
    linePart,
    lineHtml,
    sign,
    rule,
  };
})();
