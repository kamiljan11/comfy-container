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
    credit: { family: TEXT, size: 10.8, lh: 15, cls: "t-credit" },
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

  /** Keys of the elements that a page has opened, and the language that marks them as going on. */
  const begun = new Set();
  const GOES_ON = "x-on";
  let serial = 0;
  const el = (tag, cls = "", attrs = "") => ({ tag, cls, attrs, key: ++serial });
  /** A place the contents or the index of exercises points to. */
  const idOf = (anchor) => (anchor ? ` id="${anchor}"` : "");
  const mark = (rows, anchor) => {
    if (anchor && rows.length) rows[0].anchors = [...(rows[0].anchors || []), anchor];
    return rows;
  };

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
    const hang = o.hang || 0;
    const w = (o.width || PAGE.body - x) - hang;
    let lines = T.breakLines(src, st, { ...o, width: w });
    const widest = (set) => Math.max(0, ...set.filter((l) => !l.last).map((l) => l.gap));
    if (!o.align && widest(lines) > 0.49) {
      // One paragraph in fifty has no calm way at this size; a change of 1-2 % that no eye sees finds one.
      for (const k of [0.99, 1.01, 0.98, 1.015, 0.975, 1.02, 0.97, 1.025, 0.965, 1.03]) {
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
        // A word is never cut in two by a page.
        else if (lines[i - 1].hyphen) pen = 6000;
      }
      const at = i && hang ? x + hang : x;
      return { h: st.lh, gap: 0, pen, parts: [linePart(line, st, path, at, w)], text: true };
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
      if (b.verse) {
        // Short lines one under another (a signature, a list without bullets): flush, ragged,
        // a turned line hangs; an indent would only make stairs.
        const rows = textRows(b.text, ST.body, [el("p")], { align: "left", hang: 17 });
        rows.forEach((r, i) => i && (r.pen = NEVER));
        const opens = b.verse === "first";
        if (!opens) rows[0].pen = 900;
        return { before: opens ? 10 : 3, after: 0, rows, runsOn: !opens && runsOn, loose: true };
      }
      const rows = textRows(b.text, ST.body, [el("p")], { indent: runsOn ? 17 : 0 });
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
      const st = b.asks ? ST.label : b.level === 2 ? ST.h3 : ST.h4;
      const tag = el(b.top ? "h1" : b.level === 2 ? "h3" : "h4", "", idOf(b.anchor));
      const rows = mark(textRows(b.text, st, [tag], { align: "left" }), b.anchor);
      rows.forEach((r, i) => i && (r.pen = NEVER));
      if (b.fresh) rows[0].fresh = true;
      return { before: b.level === 2 ? 34 : 24, after: b.level === 2 ? 9 : 4, rows, keep: true };
    },
    idea: (b) => {
      const long = b.text.join("").length > 430;
      const w = PAGE.body - 40;
      const rows = [{ h: 8, gap: 0, pen: 0, parts: [ornament("rule")] }];
      const wrap = el("div", "idea");
      const title = textRows(b.title, ST.label, [wrap, el("h4")], {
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
      const wrap = el("figure", "", idOf(b.anchor));
      const rows = [];
      const o = { align: "center", x: 24, width: PAGE.body - 48, balance: true };
      const cap = b.caption ? textRows(b.caption, ST.caption, [wrap, el("figcaption")], o) : [];
      if (b.credit) {
        const by = textRows(b.credit, ST.credit, [wrap, el("p", "credit")], o);
        by[0].gap = 3;
        cap.push(...by);
      }
      const size = pic ? figureSize(pic, b.small) : null;
      if (pic) {
        const css = `width:${size.w.toFixed(1)}px;height:${size.h.toFixed(1)}px`;
        rows.push({
          h: size.h,
          gap: 0,
          pen: 0,
          pic: { id: b.id, w: size.w, h: size.h, dots: pic.w },
          parts: [
            {
              raw: `<img src="${pic.src}" alt="${T.esc(b.alt)}" style="${css}">`,
              path: [wrap],
              x: (PAGE.body - size.w) / 2,
              y: 0,
            },
          ],
        });
      }
      if (cap.length) cap[0].gap = pic ? 10 : 0;
      rows.push(...cap);
      rows.forEach((r, i) => i && (r.pen = NEVER));
      mark(rows, b.anchor);
      // A small picture never stands alone on a page: it stays under the text it follows.
      return {
        before: 26,
        after: 24,
        rows,
        glue: size && size.small ? 9000 : 0,
        large: !size?.small,
      };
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
      const wrap = el("section", "practice", idOf(b.anchor));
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
      return { before: 26, after: 22, rows: mark(rows, b.anchor) };
    },
    list: (b, ctx) => lists[listKind(b)](b, ctx),
  };

  /**
   * Three sizes, by the shape and the sharpness of a picture: the full measure, 96 mm for an
   * upright picture, 64 mm for a small one (under 880 dots wide it would blur when larger).
   */
  const WIDE = PAGE.body;
  const UPRIGHT = 96 * MM;
  const SMALL = 64 * MM;
  function figureSize(pic, asked = false) {
    const small = asked || pic.w < 880;
    const upright = pic.h > pic.w * 1.08;
    let w = small ? SMALL : upright ? UPRIGHT : WIDE;
    // `asked`: the greatest height in mm of a picture that is to stand with its text.
    const most = (typeof asked === "number" ? asked : small ? 86 : 132) * MM;
    if ((pic.h / pic.w) * w > most) w = (most * pic.w) / pic.h;
    return { w, h: (pic.h / pic.w) * w, small };
  }

  function listKind(b) {
    if (b.entries) return "catalogue";
    if (b.role !== "plain" && b.role !== "words") return b.role;
    const lengths = b.items.map((i) => T.parseInline(join(i.head, i.text)).length);
    const longest = Math.max(...lengths);
    const short = lengths.filter((n) => n <= 30).length >= lengths.length * 0.8;
    return b.items.length >= 6 && longest <= 66 && short && b.items.every((i) => !i.note)
      ? "words"
      : "plain";
  }

  /** The author's line above a list; right under a heading it is a sentence, not a second heading. */
  function titleRows(b, ctx, own = ST.h4) {
    if (!b.title) return [];
    // A whole sentence is no label: it is set as text, and the list follows after a breath.
    const sentence = own === ST.h4 && (ctx.prev === "h" || T.parseInline(b.title).length > 46);
    const tag = el(sentence ? "p" : b.top ? "h1" : "h4");
    const rows = textRows(b.title, sentence ? ST.body : own, [tag], { align: "left" });
    rows.forEach((r, i) => i && (r.pen = NEVER));
    rows.sentence = sentence;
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
        const li = el("li", "", idOf(it.anchor));
        const head = mark(
          textRows(it.head, ST.h4, [ul, li, el("h5")], { align: "left" }),
          it.anchor,
        );
        const text = textRows(it.text, ST.body, [ul, li, el("p")]);
        head.forEach((r, i) => i && (r.pen = NEVER));
        text[0].pen = NEVER;
        text[0].gap = 1;
        if (it.note) text.push(...noteRows(it.note, [ul, li, el("p")], 0, text.length));
        return [...head, ...text];
      });
      // A small star after every eighth practice gives the eye a place to rest.
      items.forEach((set, i) => {
        if (i && i % 8 === 0) {
          set.unshift({ h: 16, gap: 0, pen: 0, parts: [ornament("break")], rest: true });
          set[1].gap = 22;
          set[1].pen = NEVER;
        }
      });
      const rows = stack(titleRows(b, ctx), items, 24, 10, 0);
      rows.forEach((r) => r.rest && (r.gap = 30));
      return { before: 22, after: 14, rows };
    },
    plain: (b, ctx) => {
      const ul = el("ul", "", idOf(b.anchor));
      const items = b.items.map((it) => {
        const li = el("li");
        const rows = textRows(join(it.head, it.text), ST.body, [ul, li], { x: 17, align: "left" });
        rows[0].parts.unshift(sign('<i class="dot"></i>', 3, 8.5));
        if (it.note) rows.push(...noteRows(it.note, [ul, li, el("p")], 17, rows.length));
        return rows;
      });
      const title = titleRows(b, ctx);
      const before = !b.title ? 12 : title.sentence ? 12 : 26;
      return {
        before,
        after: 12,
        rows: mark(stack(title, items, 7, title.sentence ? 9 : 6), b.anchor),
      };
    },
    questions: (b, ctx) => {
      const ul = el("ul", "questions", idOf(b.anchor));
      const inset = 24;
      const items = b.items.map((it) => {
        const li = el("li");
        const [, sign_, lead] = /^(?:\[\[(\w+~?)\]\]\s*)?([\s\S]*)$/.exec(it.head || it.text);
        const rows = textRows(it.head ? join(lead, it.text) : lead, ST.question, [ul, li], {
          x: inset,
          align: "left",
        });
        // One marker for every question: the author's sign where he set it, the same drawing
        // (silent for a screen reader) where he did not.
        const mark = sign_ || "think~";
        const svg = `<b class="ask">${T.markSvg(mark, 13.5)}</b>`;
        rows[0].parts.unshift(
          mark.endsWith("~") ? sign(svg, 0, 2.4) : { raw: svg, path: [ul, li], x: 0, y: 2.4 },
        );
        rows.forEach((r, i) => i && (r.pen = NEVER));
        if (it.note) rows.push(...noteRows(it.note, [ul, li, el("p")], inset, 0));
        return rows;
      });
      const rows = stack(
        titleRows(b, ctx, ST.label),
        items,
        11,
        10,
        items.length < 4 ? NEVER : 1400,
      );
      const tall = rows.reduce((sum, r) => sum + r.h + r.gap, 0);
      // A long set would be a coloured page and no panel: it stands on paper between two rules.
      const plain = tall > PAGE.height * 0.8;
      const band = ++serial;
      rows.forEach((r) => {
        r.band = band;
        r.plainBand = plain;
        if (!plain) r.pen = Math.max(r.pen, tall < PAGE.height * 0.45 ? 900 : 340);
      });
      return { before: plain ? 40 : 48, after: plain ? 44 : 52, rows: mark(rows, b.anchor) };
    },
    definitions: (b, ctx) => {
      const ul = el("ul", "definitions");
      const items = b.items.map((it) => {
        const li = el("li");
        const rows = textRows(join(it.head, it.text), ST.body, [ul, li], { align: "left" });
        rows[0].parts.unshift({ ...rule(PAGE.body, 0, -8, "hair"), notAtTop: true });
        if (it.note) rows.push(...noteRows(it.note, [ul, li, el("p")], 0, 0));
        return rows;
      });
      const rows = stack(titleRows(b, ctx), items, 15, 17, items.length < 4 ? NEVER : 260);
      const whole = ++serial;
      rows.forEach((r) => Object.assign(r, { whole, wholeKind: "definitions" }));
      return { before: 28, after: 18, rows };
    },
    words: (b, ctx) => {
      // Short items: the same type and the same point as every list, in two columns that are
      // read down the first and then down the second.
      const ul = el("ul", "words", idOf(b.anchor));
      const gutter = 22;
      const colW = (PAGE.body - gutter) / 2;
      const inset = 17;
      const sets = b.items.map((it) =>
        T.breakLines(join(it.head, it.text), ST.body, { width: colW - inset, align: "left" }),
      );
      const pitch = 5;
      const heights = sets.map((set) => set.length * ST.body.lh + pitch);
      const chunks = [];
      // Up to 26 items stand as one block; a longer list breaks into even blocks.
      const each = Math.ceil(sets.length / Math.ceil(sets.length / 26));
      for (let i = 0; i < sets.length; i += each) chunks.push([i, Math.min(sets.length, i + each)]);
      const items = chunks.map(([from, to]) => {
        const sum = heights.slice(from, to).reduce((a, c) => a + c, 0);
        const parts = [];
        let col = 0;
        let y = 0;
        let tallest = 0;
        for (let i = from; i < to; i++) {
          if (col === 0 && y + heights[i] / 2 > sum / 2) {
            col = 1;
            y = 0;
          }
          const li = el("li");
          const x = col * (colW + gutter);
          parts.push(sign('<i class="dot"></i>', x + 3, y + 8.5));
          sets[i].forEach((line, k) =>
            parts.push(
              linePart(line, ST.body, [ul, li], x + inset, colW - inset, y + k * ST.body.lh),
            ),
          );
          y += heights[i];
          tallest = Math.max(tallest, y);
        }
        return [{ h: tallest - pitch, gap: 0, pen: 0, parts, text: true }];
      });
      const title = titleRows(b, ctx);
      const before = !b.title ? 12 : title.sentence ? 12 : 26;
      const rows = stack(title, items, 10, title.sentence ? 9 : 6);
      return { before, after: 14, rows: mark(rows, b.anchor) };
    },
    steps: (b, ctx) => {
      const ol = el("ol", "steps", idOf(b.anchor));
      const x = 34;
      const from = (b.start ?? 1) - 1;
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
        // `code` has no other use in the books; tags.mjs makes it the label of the item.
        rows[0].parts.unshift(linePart(n, ST.num, [ol, li, el("code")], 0, 26, -5));
        return rows;
      });
      const title = titleRows(b, ctx);
      const before = !b.title ? 14 : title.sentence ? 12 : 26;
      return { before, after: 14, rows: mark(stack(title, items, 11, 12), b.anchor) };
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

  /** Short lines in a row (a signature, a list without bullets) are marked as verse. */
  function versed(blocks) {
    const short = (b) =>
      b && b.kind === "p" && T.parseInline(b.text).length <= 92 && !/:\s*$/.test(b.text);
    return blocks.map((b, i) => {
      if (!short(b) || !(short(blocks[i - 1]) || short(blocks[i + 1]))) return b;
      return { ...b, verse: short(blocks[i - 1]) ? "next" : "first" };
    });
  }

  /** A run of blocks as one list of rows, every block rounded up to the grid. */
  function flow(source, context, wrap = []) {
    const asks = (x) => x && x.kind === "list" && x.role === "questions";
    const blocks = versed(pairUp(source)).map((b, i, all) =>
      b.kind === "h" && asks(all[i + 1]) ? { ...b, asks: true } : b,
    );
    const ctx = context;
    const rows = [];
    let after = 0;
    let keep = false;
    let prev = null;
    let announced = null;
    let announces = false;
    // Lines that must still follow a heading on its page.
    let held = 0;
    for (const b of blocks) {
      const set = makers[b.kind](b, { ...ctx, prev });
      // A heading that announces questions stands with them in the band.
      if (announced && asks(b))
        announced.forEach((r) => {
          r.band = set.rows[0].band;
          r.plainBand = set.rows[0].plainBand;
        });
      announced = b.asks ? set.rows : null;
      if (announced) set.before = 48;
      if (!set.rows.length) continue;
      const first = set.rows[0];
      if (b.fresh) first.fresh = true;
      const own =
        set.rows.reduce((sum, r) => sum + r.h + r.gap, 0) - first.gap + (set.keep ? set.after : 0);
      first.gap = rows.length && !set.runsOn ? Math.max(set.before, after) : 0;
      if (keep) {
        // The heading took its share of the grid; what it announces follows closely.
        first.gap = after;
        first.pen = NEVER;
      } else if (rows.length && !ctx.inPractice && !set.runsOn && !set.loose) {
        // To the nearest line of the grid, but never much tighter than asked.
        const step = ["p", "h", "closing", "lead"].includes(b.kind) ? G : G / 2;
        const over = (own + first.gap) % step;
        first.gap += over <= Math.min(7, first.gap * 0.3) ? -over : (step - over) % step;
      }
      if (set.loose && rows.length && b.verse === "next") first.gap = set.before;
      // What a line announces ("... in practice:") stays near it.
      if (announces && rows.length) first.pen = Math.max(first.pen, 2500);
      announces = b.kind === "p" && /:\s*$/.test(b.text);
      if (set.glue && rows.length) first.pen = Math.max(first.pen, set.glue);
      first.flex = first.gap >= 10 && !keep ? 1 : 0;
      set.rows.forEach((r, k) => {
        r.kind = r.kind || b.kind;
        if (b.kind === "figure") r.large = set.large;
        // A heading is never left with one line under it: three lines follow, or the block ends.
        if (held > 0 && b.kind !== "h") {
          if (b.kind !== "figure" && (k > 0 || rows.length)) r.pen = NEVER;
          held -= 1;
        }
        if (wrap.length)
          r.parts.forEach((p) => p.path && p.path[0] !== wrap[0] && p.path.unshift(...wrap));
      });
      if (b.kind === "h") held = 3;
      rows.push(...set.rows);
      after = set.after;
      keep = Boolean(set.keep);
      prev = b.kind;
    }
    return rows;
  }

  /** Best page breaks for one chapter; a row marked `fresh` always opens a page. */
  function paginate(rows) {
    const cuts = [0];
    rows.forEach((r, i) => i && r.fresh && cuts.push(i));
    cuts.push(rows.length);
    const pages = [];
    for (let c = 0; c + 1 < cuts.length; c++) {
      const part = breaks(rows.slice(cuts[c], cuts[c + 1]), c > 0 || cuts.length > 2);
      pages.push(...part.map(([from, to]) => [from + cuts[c], to + cuts[c]]));
    }
    return { pages };
  }

  function breaks(rows, designed) {
    const n = rows.length;
    const best = new Array(n + 1).fill(null);
    best[0] = { cost: 0, from: -1 };
    for (let i = 0; i < n; i++) {
      if (!best[i]) continue;
      const H = PAGE.height;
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
          if (i === 0 || designed) cost = used > H ? 3 * (used - H) : 0;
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
    return pages;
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
        let k = 0;
        while (k < open.length && k < p.path.length && open[k].key === p.path[k].key) k++;
        close(k);
        for (; k < p.path.length; k++) {
          const e = p.path[k];
          // Opened on a page before: the same paragraph, item or list goes on (see tags.mjs).
          const attrs = begun.has(e.key) ? ` lang="${GOES_ON}"` : e.attrs;
          html += `<${e.tag}${e.cls ? ` class="${e.cls}"` : ""}${attrs}>`;
          open.push(e);
          begun.add(e.key);
        }
        html +=
          p.raw !== undefined
            ? `<span class="sig" style="left:${p.x.toFixed(2)}px;top:${(y + p.y).toFixed(2)}px">${p.raw}</span>`
            : lineHtml(p, y);
        if (p.line) report.push({ y: y + p.y, ...p.line, html: undefined, size: p.st.size });
      }
      if (r.band) {
        const b = bands.get(r.band) || { from: y, row: i, plain: r.plainBand };
        b.to = y + r.h;
        b.end = i;
        bands.set(r.band, b);
      }
      y += r.h;
    });
    close(0);
    const marks = [];
    for (const [id, b] of bands) {
      const fromEdge = b.row === 0 && (opens === id || b.from <= sink + 1);
      const toEdge = b.end === rows.length - 1 && goesOn === id;
      if (b.plain) {
        // A long set of questions: paper, with a fine rule where it begins and where it ends.
        const line = (at) =>
          `<span class="sig" aria-hidden="true" style="left:0;top:${at.toFixed(1)}px"><i class="rule soft" style="width:${PAGE.body}px"></i></span>`;
        if (!fromEdge) under += line(b.from - 20);
        if (!toEdge) under += line(b.to + 20);
        marks.push({ id, plain: true, first: b.row === 0 && opens !== id });
        continue;
      }
      // A panel that goes on begins under the running head and ends above the page number.
      const top = fromEdge ? -14 : b.from - 24;
      const bottom = toEdge ? PAGE.height + 16 : Math.min(b.to + 24, PAGE.height + 16);
      under += `<i class="band" style="top:${top.toFixed(1)}px;height:${(bottom - top).toFixed(1)}px"></i>`;
      marks.push({ id, plain: false, first: b.row === 0 && opens !== id });
    }
    return { html: under + html, fill: (y - sink) / PAGE.height, lines: report, bands: marks };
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
      const gap = rows.at(-1).band && !rows.at(-1).plainBand ? 52 : 30;
      if (used + gap + 25 <= PAGE.height + 14) {
        rows.push({ h: 25, gap, pen: 0, parts: [ornament("end")], kind: "end" });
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
        smallAlone: alone && own.some((r) => r.kind === "figure" && r.large === false),
        designed: Boolean(own[0].fresh) || Boolean(rows[to]?.fresh),
        lines: set.lines,
        bands: set.bands,
        anchors: own.flatMap((r) => r.anchors || []),
        last: to === rows.length,
        first: i === 0,
        closed: own.at(-1).kind === "end",
        startsWith: rows[from].kind,
        endsWith: rows[to - 1].kind,
        afterHead: (() => {
          // How much stands under the last heading of the page, in px (two lines are 40).
          const at = own.map((r) => r.kind).lastIndexOf("h");
          if (at < 0) return 99;
          return own.slice(at + 1).reduce((sum, r) => sum + r.h, 0);
        })(),
        hyphenEnd: Boolean(to < rows.length && own.at(-1).parts.some((p) => p.line?.hyphen)),
        // What check.mjs measures of the rules for bands, short lists and the foot of a page.
        bandCut: Boolean(goesOn || opens) && set.bands.some((b) => !b.plain),
        bandFirst: set.bands.some((b) => !b.plain && b.first),
        cutWhole:
          to < rows.length && rows[to].whole && rows[to].whole === rows[to - 1].whole
            ? rows[to].wholeKind
            : null,
        midSentence:
          to < rows.length && own.at(-1).parts.some((p) => p.line && !p.line.last && !p.raw),
        restFirst: Boolean(own[0].rest),
        picture: own.find((r) => r.pic)?.pic ?? null,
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
    figureSize,
    listKind,
    idOf,
    linePart,
    lineHtml,
    sign,
    rule,
  };
})();
