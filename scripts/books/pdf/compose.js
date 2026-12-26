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
    numSmall: { family: SHOW, size: 17, lh: 19, weight: 600, cls: "t-num-small" },
    // What a thing does (a family of look-alike items): one size smaller, as one quiet block.
    quiet: { family: TEXT, size: 12, lh: 17, cls: "t-quiet" },
    // The name of a practice in a long catalogue.
    entry: { family: SHOW, size: 21, lh: 24, weight: 700, cls: "t-entry" },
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

  /** A word space wider than this (in em) sends a paragraph to look for a calmer size. */
  const FIT = 0.475;

  /** Lines of a paragraph as rows; two lines at least stay together at either end. */
  function textRows(src, st, path, o = {}) {
    const x = o.x || 0;
    const hang = o.hang || 0;
    const w = (o.width || PAGE.body - x) - hang;
    let lines = T.breakLines(src, st, { ...o, width: w });
    const widest = (set) => Math.max(0, ...set.filter((l) => !l.last).map((l) => l.gap));
    if (!o.align && widest(lines) > FIT) {
      // One paragraph in fifty has no calm way at this size; a change of 1-2 % that no eye sees finds one.
      // The nearest size first, and never more than 2 % larger: a paragraph that is set
      // larger than its neighbours seems to shout.
      // Every step is taken from the size of the text itself: steps that built on each other
      // had set single paragraphs up to 7 % wider than their neighbours.
      const own = st.size;
      for (const k of [
        0.99, 1.006, 0.985, 1.012, 0.98, 1.018, 0.975, 0.97, 0.965, 0.96, 0.955, 0.95,
      ]) {
        const near = { ...st, size: own * k, fitted: true };
        const set = T.breakLines(src, near, { ...o, width: w });
        if (widest(set) < widest(lines) - 0.02) [lines, st] = [set, near];
        if (widest(lines) <= FIT) break;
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
      const part = linePart(line, st, path, at, w);
      return { h: st.lh, gap: 0, pen, parts: [part], text: true, inner: i > 0 };
    });
  }

  const tallOf = (rows) => rows.reduce((sum, r) => sum + r.h + r.gap, 0);
  /** A session card under this share of a page is never cut by a page turn. */
  const WHOLE_CARD = 0.5;
  /** A list under this share of a page is not cut with more than `LIST_HOLE` lines of white left under its first part. */
  const SHORT_LIST = 0.6;
  /** A list of names in two columns that is cut by a page turn keeps this many names in each part. */
  const LEAST_WORDS = 6;
  const LIST_HOLE = 6;
  /** What a panel of questions at the head of a page costs: more than a thin page before it. */
  const BAND_FIRST = 30000;
  /** The share of its height that a picture gives to keep the last page of a chapter whole. */
  const PICTURE_GIVES = 0.3;
  /** Between the frame of a warning and the tint of a panel, from text line to text line, in px. */
  const FRAME_TO_BAND = 72;

  /** k of n: the place of a heading in a family of look-alike sections. */
  const dots = (k, n) => {
    let out = "";
    for (let i = 0; i < n; i++) {
      const at = `cx="${4 + i * 12}" cy="4"`;
      out +=
        i === k - 1
          ? `<circle ${at} r="3.3" style="fill:var(--gold-ink)"/>`
          : `<circle ${at} r="2.7" fill="none" style="stroke:var(--gold-line)" stroke-width="0.9"/>`;
    }
    return `<svg width="${n * 12}" height="8" viewBox="0 0 ${n * 12} 8">${out}</svg>`;
  };
  /** An open ring before a practice: something to tick. */
  const RING =
    '<svg width="13" height="13" viewBox="0 0 13 13"><circle cx="6.5" cy="6.5" r="5.4" fill="none" style="stroke:var(--gold-line)" stroke-width="1"/></svg>';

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
    lead: (b) => {
      const o = { align: "left" };
      const whole = textRows(b.text, ST.lead, [el("p")], o);
      if (whole.length <= 6) return { before: 0, after: 14, rows: whole };
      // Half a page of large type is no lead: the first sentences carry the reader in (five
      // lines at most), the rest of the author's paragraph follows as text.
      const sentences = b.text.match(/[^.!?]+[.!?]+["”’)]*\s*|[^.!?]+$/g) || [b.text];
      let take = 1;
      while (
        take < sentences.length - 1 &&
        textRows(sentences.slice(0, take + 1).join(""), ST.lead, [el("p")], o).length <= 5
      )
        take += 1;
      const rows = textRows(sentences.slice(0, take).join("").trim(), ST.lead, [el("p")], o);
      const rest = textRows(sentences.slice(take).join("").trim(), ST.body, [el("p")]);
      rest[0].gap = 14;
      return { before: 0, after: 0, rows: [...rows, ...rest], runsText: true };
    },
    p: (b, ctx) => {
      const runsOn = (ctx.prev === "p" || ctx.prev === "closing") && !b.fresh;
      if (b.verse) {
        // Short lines one under another (a signature, a list without bullets): flush, ragged,
        // a turned line hangs; an indent would only make stairs.
        const rows = textRows(b.text, ST.body, [el("p")], { align: "left", hang: 17 });
        rows.forEach((r, i) => i && (r.pen = NEVER));
        const opens = b.verse === "first";
        if (!opens) rows[0].pen = 900;
        return { before: opens ? 10 : 3, after: 0, rows, runsOn: !opens && runsOn, loose: true };
      }
      if (b.under) {
        // It belongs to the item above it: the same indent and the same ragged lines.
        const rows = textRows(b.text, ST.body, [el("p")], { x: b.under, align: "left" });
        return { before: 7, after: 12, rows, loose: true };
      }
      if (b.key) {
        // The key to the signs: each sign hangs in the margin at the size of a heading, and
        // the author's sentence about it stands beside it.
        const marks = [...b.text.matchAll(/\[\[(\w+)\]\]/g)].map((m) => m[1]);
        const rows = textRows(b.text, ST.body, [el("p")], { x: 38, align: "left" });
        rows.forEach((r, i) => i && (r.pen = NEVER));
        marks.forEach((m, i) =>
          rows[0].parts.unshift(
            sign(`<b class="ask">${T.markSvg(`${m}~`, 19)}</b>`, i * 0, -1 + i * 24),
          ),
        );
        const short = marks.length * 24 - rows.length * ST.body.lh;
        if (short > 0) rows.at(-1).h += short;
        return { before: 12, after: 2, rows, loose: true };
      }
      if (b.display) {
        // A line of the author's questions that the text announces stands as a display line.
        const o = { align: "center", x: 24, width: PAGE.body - 48, balance: true };
        const rows = textRows(b.text, ST.quote, [el("p")], o);
        rows.forEach((r, i) => i && (r.pen = NEVER));
        // It never ends a page: the text that answers it follows on the same one.
        return { before: 20, after: 22, rows, keep: true };
      }
      const rows = textRows(b.text, ST.body, [el("p")], { indent: runsOn ? 17 : 0, ring: true });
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
      // The heads of a family stand a step larger than their level.
      const large = b.level === 2 || Boolean(b.family);
      const st = b.asks ? ST.label : large ? ST.h3 : ST.h4;
      const tag = el(b.top ? "h1" : b.level === 2 ? "h3" : "h4", "", idOf(b.anchor));
      const text = b.exercise ? `${b.text} [[write~]]` : b.text;
      const rows = mark(textRows(text, st, [tag], { align: "left" }), b.anchor);
      rows.forEach((r, i) => i && (r.pen = NEVER));
      const over = (row, gap) => {
        rows[0].gap = gap;
        rows[0].pen = NEVER;
        rows.unshift(row);
      };
      if (b.family) over({ h: 8, gap: 0, pen: 0, parts: [sign(dots(...b.family), 0, 0)] }, 9);
      // An exercise opens as the sessions do: under a fine rule.
      if (b.exercise) over({ h: 1, gap: 0, pen: 0, parts: [rule(PAGE.body, 0, 0, "soft")] }, 16);
      if (b.fresh) rows[0].fresh = true;
      return { before: large ? 34 : 24, after: large ? 9 : 4, rows, keep: true };
    },
    idea: (b) => {
      if (b.tone === "warning") return warning(b);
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
        const drawn = (w, h) => ({
          raw: `<img src="${pic.src}" alt="${T.esc(b.alt)}" style="width:${w.toFixed(1)}px;height:${h.toFixed(1)}px">`,
          path: [wrap],
          x: (PAGE.body - w) / 2,
          y: 0,
        });
        const row = { h: size.h, gap: 0, pen: 0, parts: [drawn(size.w, size.h)] };
        row.pic = { id: b.id, w: size.w, h: size.h, dots: pic.w };
        // The page may ask a picture to give a little of its height (to the sign that closes a chapter).
        row.fit = (h) => {
          const w = (size.w * h) / size.h;
          Object.assign(row, { h, parts: [drawn(w, h)] });
          Object.assign(row.pic, { w, h, gave: true });
        };
        rows.push(row);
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
        parts.push({ raw, path: [el("figure", "", idOf(b.figure.anchor))], x: 0, y: 0 });
      }
      const rows = [{ h: Math.max(h, size), gap: 0, pen: 0, parts }];
      // The picture credits point to the picture.
      return { before: 16, after: 16, rows: mark(rows, b.figure.anchor) };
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
      // A short card (name, how often, a few lines, its link) is taken in at a glance: a page
      // turn never cuts it. A long one may still be cut where its text allows.
      if (tallOf(rows) < PAGE.height * WHOLE_CARD) {
        const card = ++serial;
        rows.forEach((r, i) => {
          r.card = card;
          if (i) r.pen = NEVER;
        });
      }
      return { before: 26, after: 22, rows: mark(rows, b.anchor) };
    },
    list: (b, ctx) => lists[listKind(b)](b, ctx),
  };

  const CAUTION =
    '<svg width="18" height="18" viewBox="0 0 18 18"><circle cx="9" cy="9" r="8" fill="none" style="stroke:var(--gold-ink)" stroke-width="1.2"/><path d="M9 4.6v5.6" fill="none" style="stroke:var(--gold-ink)" stroke-width="1.5" stroke-linecap="round"/><circle cx="9" cy="13" r="1" style="fill:var(--gold-ink)"/></svg>';
  /**
   * A warning beside an advice that can harm (our words, not the author's). Calm type in a
   * frame of one ink rule, the only frame of the book, with its sign: it cannot be overlooked,
   * in grey print either. It is never cut by a page turn, and it never leaves the advice it
   * stands under.
   */
  function warning(b) {
    const wrap = el("div", "warning");
    const inset = 22;
    const o = { align: "left", x: inset, width: PAGE.body - 2 * inset };
    const rows = textRows(b.title, ST.h4, [wrap, el("h4")], {
      ...o,
      x: inset + 26,
      width: o.width - 26,
    });
    rows[0].parts.unshift(sign(CAUTION, inset, 2));
    b.text.forEach((t) => {
      const set = textRows(t, ST.body, [wrap, el("p")], o);
      set[0].gap = 8;
      rows.push(...set);
    });
    const frame = ++serial;
    rows.forEach((r, i) => {
      r.frame = frame;
      if (i) r.pen = NEVER;
    });
    return { before: 38, after: 40, rows, glue: NEVER };
  }

  /**
   * A picture stands as large as its page and its sharpness allow: the full measure or the
   * full height; 64 mm for a small scan (under 880 dots wide it would blur when larger).
   */
  const WIDE = PAGE.body;
  const SMALL = 64 * MM;
  /** A picture is never enlarged past this many of its own dots per inch. */
  const DOTS = 220;
  /** 140 mm: what a page holds above a caption of three lines and the sign that closes a chapter. */
  const TALLEST = 140;
  function figureSize(pic, asked = false) {
    const small = asked || pic.w < 880;
    // As large as the page allows: the full measure, or the full height for an upright picture.
    let w = small ? SMALL : Math.min(WIDE, (pic.w / DOTS) * 96);
    // `asked`: the greatest height in mm of a picture that is to stand with its text.
    const most = (typeof asked === "number" ? asked : small ? 86 : TALLEST) * MM;
    if ((pic.h / pic.w) * w > most) w = (most * pic.w) / pic.h;
    const h = (pic.h / pic.w) * w;
    // A low picture would be lost on a page of its own: it stands under its text.
    return { w, h, small: small || h < PAGE.height * 0.4 };
  }

  function listKind(b) {
    if (b.entries) return "catalogue";
    if (b.look) return b.look;
    if (b.role !== "plain" && b.role !== "words") return b.role;
    const lengths = b.items.map((i) => T.parseInline(join(i.head, i.text)).length);
    const longest = Math.max(...lengths);
    const short = lengths.filter((n) => n <= 30).length >= lengths.length * 0.8;
    return b.items.length >= 6 && longest <= 66 && short && b.items.every((i) => !i.note)
      ? "words"
      : "plain";
  }

  /** The author's line above a list; right under a heading it is a sentence, not a second heading. */
  function titleRows(b, ctx, own = ST.h4, label = false) {
    if (!b.title) return [];
    // A whole sentence is no label: it is set as text, and the list follows after a breath.
    const sentence =
      !label && own === ST.h4 && (ctx.prev === "h" || T.parseInline(b.title).length > 46);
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
        const x = 24;
        const head = mark(
          textRows(it.head, ST.entry, [ul, li, el("h5")], { align: "left", x }),
          it.anchor,
        );
        const text = textRows(it.text, ST.body, [ul, li, el("p")], { x });
        head.forEach((r, i) => i && (r.pen = NEVER));
        head[0].parts.unshift(sign(RING, 0, 6));
        text[0].pen = NEVER;
        text[0].gap = 2;
        if (it.note) text.push(...noteRows(it.note, [ul, li, el("p")], x, text.length));
        return [...head, ...text];
      });
      // A small star after every eighth practice gives the eye a place to rest; in the middle
      // of a long catalogue the page ends, and the second half opens a page of its own.
      const half = b.items.length >= 32 ? Math.round(b.items.length / 16) * 8 : -1;
      items.forEach((set, i) => {
        if (i && i === half) Object.assign(set[0], { fresh: true, pause: true });
        else if (i && i % 8 === 0) {
          set.unshift({ h: 16, gap: 0, pen: 0, parts: [ornament("break")], rest: true });
          set[1].gap = 22;
          set[1].pen = NEVER;
        }
      });
      const rows = stack(titleRows(b, ctx), items, 22, 10, 0);
      // The star stays under the practice it follows: it never opens a page.
      rows.forEach((r) => r.rest && Object.assign(r, { gap: 30, pen: 5000 }));
      return { before: 22, after: 14, rows };
    },
    /** The same few aspects under every member of a family: one quiet block between two hairlines. */
    aspects: (b, ctx) => {
      const ul = el("ul", "aspects", idOf(b.anchor));
      const items = b.items.map((it) => {
        const li = el("li");
        const said = join(it.head, it.text).replace(/^\*\*([^*]+)\*\*/, "*$1*");
        const rows = textRows(said, ST.quiet, [ul, li], { ring: true });
        if (it.note) rows.push(...textRows(it.note, ST.quiet, [ul, li, el("p")]));
        return rows;
      });
      const rows = stack(titleRows(b, ctx), items, 5, 8);
      const line = (y) => ({ ...rule(PAGE.body, 0, y, "hair"), notAtTop: y < 0 });
      items[0][0].parts.unshift(line(-10));
      rows.at(-1).parts.push(line(ST.quiet.lh + 9));
      return { before: 22, after: 26, rows: mark(rows, b.anchor) };
    },
    plain: (b, ctx) => {
      const ul = el("ul", "", idOf(b.anchor));
      const items = b.items.map((it) => {
        const li = el("li");
        // "Squats - legs (...), Lunges - legs (...)": a table set as a sentence. Each name
        // opens a line, what belongs to it hangs under it.
        const clauses = it.text.split(/(?<=,) (?=[A-Z][^,]*? - )/);
        const table =
          Boolean(it.head) && clauses.length > 1 && clauses.every((c) => c.includes(" - "));
        const rows = table
          ? [`**${it.head}**`, ...clauses].flatMap((t, k) => {
              const set = textRows(t, ST.body, [ul, li], {
                x: 17,
                align: "left",
                hang: k ? 14 : 0,
              });
              set.forEach((r, n) => (k || n) && (r.pen = n ? NEVER : k === 1 ? NEVER : 30));
              // The space that stood between two clauses still stands there for a voice.
              const end = set.at(-1).parts[0];
              if (k < clauses.length) end.line = { ...end.line, html: `${end.line.html} ` };
              return set;
            })
          : textRows(join(it.head, it.text), ST.body, [ul, li], {
              x: 17,
              align: "left",
              ring: true,
            });
        rows[0].parts.unshift(sign('<i class="dot"></i>', 3, 8.5));
        // A name that fills the first line reads as a heading: three lines stay with it, as
        // under every heading, or it would end a page with one line of its text.
        if (it.head && T.parseInline(it.head).length > 36 && rows.length > 3) rows[2].pen = NEVER;
        // In a family the same few items come back in every member: each one stays whole.
        if (b.unit) rows.forEach((r, k) => k && (r.pen = NEVER));
        if (it.note) rows.push(...noteRows(it.note, [ul, li, el("p")], 17, rows.length));
        return rows;
      });
      const title = titleRows(b, ctx);
      const before = b.joined ? 7 : !b.title ? 12 : title.sentence ? 12 : 26;
      return {
        before,
        after: 12,
        loose: Boolean(b.joined),
        rows: mark(stack(title, items, 7, title.sentence ? 9 : 6), b.anchor),
      };
    },
    questions: (b, ctx) => {
      const ul = el("ul", "questions", idOf(b.anchor));
      // One sentence under a title that carries the signs needs no sign of its own.
      const lone = b.items.length === 1 && /\[\[\w+~?\]\]/.test(b.title || "");
      const inset = lone ? 0 : 24;
      const build = (st) => {
        const items = b.items.map((it) => {
          const li = el("li");
          const [, sign_, lead] = /^(?:\[\[(\w+~?)\]\]\s*)?([\s\S]*)$/.exec(it.head || it.text);
          const said = it.head ? join(lead, it.text) : lead;
          // A long exercise under its title (close your eyes and ...) is taken in one sentence
          // at a time: every sentence opens a line, its turned lines hang.
          const parts = lone ? said.match(/[^.!?]+[.!?]+["”’)]*\s*|[^.!?]+$/g) || [] : [];
          const rows =
            parts.length >= 4 && parts.every((t) => t.trim().length > 12)
              ? parts.flatMap((t, k) => {
                  const o = { x: inset, align: "left", hang: 14 };
                  const set = textRows(t.trim(), st, [ul, li], o);
                  const end = set.at(-1).parts[0];
                  if (k < parts.length - 1) end.line = { ...end.line, html: `${end.line.html} ` };
                  if (k) set[0].gap = 3;
                  return set;
                })
              : textRows(said, st, [ul, li], { x: inset, align: "left" });
          // One marker for every question: the author's sign where he set it, the same drawing
          // (silent for a screen reader) where he did not.
          const mark = sign_ || "think~";
          const svg = `<b class="ask">${T.markSvg(mark, 13.5)}</b>`;
          if (!lone)
            rows[0].parts.unshift(
              mark.endsWith("~") ? sign(svg, 0, 2.4) : { raw: svg, path: [ul, li], x: 0, y: 2.4 },
            );
          rows.forEach((r, i) => i && (r.pen = NEVER));
          if (it.note) rows.push(...noteRows(it.note, [ul, li, el("p")], inset, 0));
          return rows;
        });
        return stack(titleRows(b, ctx, ST.label), items, 11, 10, items.length < 4 ? NEVER : 1400);
      };
      let rows = build(ST.question);
      // A long set would be a coloured page and no panel: it stands on paper between two rules,
      // and upright, because sixty lines of italic tire the eye.
      const plain = !b.prompt && tallOf(rows) > PAGE.height * 0.8;
      if (plain) rows = build(ST.body);
      // The question that opens a section is a line with its sign; the tint belongs to the
      // panel that closes it.
      if (b.prompt) return { before: 18, after: 18, rows: mark(rows, b.anchor) };
      const band = ++serial;
      rows.forEach((r, i) => {
        r.band = band;
        r.plainBand = plain;
        // A panel is never cut by a page turn.
        if (!plain && i) r.pen = NEVER;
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
      const rows = stack(
        titleRows(b, ctx, ST.h4, true),
        items,
        15,
        17,
        items.length < 4 ? NEVER : 260,
      );
      // A handful of definitions is taken in at a glance: it stays on one page.
      if (tallOf(rows) < PAGE.height * 0.72) rows.forEach((r, i) => i && (r.pen = NEVER));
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
      const block = (from, to) => {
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
        const row = { h: tallest - pitch, gap: 0, pen: 0, parts, text: true };
        // Where the block opens a page and leaves a hole on the page before, textPages asks
        // for it in two parts: the first as tall as the hole, the second on the next page.
        // Each part is read down its two columns; never fewer than `LEAST_WORDS` names in a part.
        row.split = (room) => {
          let cut = 0;
          for (let k = from + LEAST_WORDS; k <= to - LEAST_WORDS; k++)
            if (block(from, k).h <= room) cut = k;
          if (!cut) return null;
          const second = block(cut, to);
          Object.assign(second, { gap: 10, pen: -400, flex: 0, part: 2 });
          return [block(from, cut), second];
        };
        return row;
      };
      const items = chunks.map(([from, to]) => [block(from, to)]);
      const title = titleRows(b, ctx);
      const before = !b.title ? 12 : title.sentence ? 12 : 26;
      const rows = stack(title, items, 10, title.sentence ? 9 : 6);
      return { before, after: 14, rows: mark(rows, b.anchor) };
    },
    steps: (b, ctx) => {
      const ol = el("ol", "steps", idOf(b.anchor));
      // The big numerals belong to steps one can take; a few bare lines get small ones.
      const bareLines = b.items.every((it) => !it.head && !it.note && it.text.length < 70);
      const x = bareLines ? 24 : 34;
      const numeral = bareLines ? ST.numSmall : ST.num;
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
        const n = T.breakLines(String(from + i + 1), numeral, { width: 26, align: "left" })[0];
        // `code` has no other use in the books; tags.mjs makes it the label of the item.
        const up = bareLines ? 0.5 : -5;
        rows[0].parts.unshift(linePart(n, numeral, [ol, li, el("code")], 0, 26, up));
        return rows;
      });
      const title = titleRows(b, ctx);
      const before = !b.title ? 14 : title.sentence ? 12 : 26;
      const gaps = bareLines ? [6, 9] : [11, 12];
      return { before, after: 14, rows: mark(stack(title, items, ...gaps), b.anchor) };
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

  /** Letters and figures of a name, to compare names with each other. */
  const bare = (t) =>
    (t || "")
      .replace(/\[\[\w+~?\]\]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, " ")
      .trim();
  const sizeOf = (b) =>
    b.kind === "list"
      ? b.items.reduce((n, i) => n + [i.head, i.text, i.note].join("").length, 0)
      : String(b.text || "").length;
  /** The first heading of a chapter that names an exercise opens a page, as the sessions do. */
  const EXERCISE = /\bchallenge\b/i;

  /**
   * Reads the build of a chapter off its blocks and marks what the makers set in a look of
   * its own. Nothing here knows a page or a line of the books; every mark follows from the
   * shape of the text:
   * - aspects: a list whose items all open with the same two words ("Impact on ...");
   * - family: three or more sections in a row that repeat the same named items. Long members
   *   open a page each, short ones are never cut; every head shows its place (2 of 5);
   * - headings the author numbered (1. ... 5.) open a page each and show their place too;
   * - under: paragraphs between the pieces of one list belong to the item above them;
   * - prompt: a question that opens a section, or is not the last of it, stands without tint;
   * - display: a short paragraph made of questions only;
   * - key: paragraphs in a row that explain the author's signs.
   */
  function shape(source) {
    const blocks = source.map((b) => ({ ...b }));
    const n = blocks.length;
    const heads = blocks.flatMap((b, i) => (b.kind === "h" ? [i] : []));
    const end = (i) => {
      let j = i + 1;
      while (j < n && !(blocks[j].kind === "h" && blocks[j].level <= blocks[i].level)) j++;
      return j;
    };
    const named = (b) =>
      b.kind === "list" && !b.entries && b.items.length >= 3 && b.items.every((it) => it.head);
    const opening = (t) => bare(t).split(" ").slice(0, 2).join(" ");
    for (const b of blocks)
      if (
        named(b) &&
        b.role === "plain" &&
        new Set(b.items.map((it) => opening(it.head))).size === 1
      )
        b.look = "aspects";

    // Families.
    const shared = (i) => {
      const at = blocks.slice(i + 1, end(i)).findIndex(named);
      return at < 0
        ? null
        : { at: i + 1 + at, key: blocks[i + 1 + at].items.map((it) => bare(it.head)).join("|") };
    };
    const place = (run, long) =>
      run.forEach((i, k) => {
        const b = blocks[i];
        b.family = [k + 1, run.length];
        if (!long) return;
        // The first member opens its page together with the heading that stands over it.
        const over = blocks.slice(0, i).findLastIndex((x) => x.kind === "h");
        const only =
          over >= 0 && blocks.slice(over + 1, i).every((x) => x.kind === "p" || x.kind === "lead");
        if (k === 0 && only && blocks[over].level < b.level) blocks[over].fresh = true;
        else b.fresh = true;
      });
    for (let k = 0; k < heads.length; k++) {
      const run = [heads[k]];
      const first = shared(heads[k]);
      if (!first) continue;
      while (k + 1 < heads.length) {
        const next = heads[k + 1];
        const same = blocks[next].level === blocks[run[0]].level && end(run.at(-1)) === next;
        if (!same || shared(next)?.key !== first.key) break;
        run.push(next);
        k += 1;
      }
      if (run.length < 3) continue;
      const span = (run.at(-1) - run[0]) / (run.length - 1);
      const size = blocks.slice(run[0], run.at(-1)).reduce((sum, b) => sum + sizeOf(b), 0);
      const long = size / (run.length - 1) > 2000;
      place(run, long);
      if (!long && span <= 4)
        for (const i of run) {
          const unit = ++serial;
          for (let j = i; j <= shared(i).at; j++) blocks[j].unit = unit;
        }
    }
    const numbered = heads.filter((i) => blocks[i].level === 2 && /^\d+\.\s/.test(blocks[i].text));
    if (numbered.length >= 3) {
      numbered.forEach((i, k) => {
        blocks[i].family = [k + 1, numbered.length];
        // The line that announces the family ("... key areas including:") opens the page with it.
        const leadIn = k === 0 && blocks[i - 1]?.kind === "p" && /:\s*$/.test(blocks[i - 1].text);
        blocks[leadIn ? i - 1 : i].fresh = true;
      });
    }
    const exercise = heads.find((i) => blocks[i].level === 2 && EXERCISE.test(blocks[i].text));
    if (exercise !== undefined) Object.assign(blocks[exercise], { exercise: true, fresh: true });

    // Sections between two headings of any level.
    const bounds = [-1, ...heads, n];
    for (let s = 0; s + 1 < bounds.length; s++) {
      const [from, to] = [bounds[s] + 1, bounds[s + 1]];
      const asks = [];
      const pieces = [];
      for (let i = from; i < to; i++) {
        const b = blocks[i];
        if (b.kind === "list" && b.role === "questions") asks.push(i);
        const piece = b.kind === "list" && !b.look && !b.entries && b.items.every((it) => it.head);
        if (piece && (b.role === "plain" || b.role === "steps")) pieces.push(i);
      }
      asks.slice(0, -1).forEach((i) => (blocks[i].prompt = true));
      // A question inside the text, without a name of its own, when the things to do come after it.
      for (const i of asks)
        if (!blocks[i].title && blocks[i].items.length === 1 && pieces.some((p) => p > i))
          blocks[i].prompt = true;
      // One short question right under the heading, with more of the section to come.
      for (const i of asks) {
        const b = blocks[i];
        const opens = blocks.slice(from, i).every((x) => x.kind === "p");
        const follows =
          blocks[i + 1] && blocks[i + 1].kind !== "h" && blocks[i + 1].kind !== "figure";
        if (b.items.length === 1 && sizeOf(b) < 160 && opens && follows && from > 0)
          b.prompt = true;
      }
      let joined = 0;
      pieces.forEach((i, k) => {
        const next = pieces[k + 1];
        const between = next === undefined ? [] : blocks.slice(i + 1, next);
        const goesOn =
          between.length > 0 &&
          between.every((x) => x.kind === "p") &&
          blocks[next].role === blocks[i].role &&
          !blocks[next].title;
        if (!goesOn) return;
        const under = blocks[i].role === "steps" ? 34 : 17;
        between.forEach((x) => (x.under = under));
        blocks[next].joined = true;
        joined = next;
      });
      // What follows the last piece up to the next heading belongs to its last item as well.
      if (joined && blocks[joined].role === "plain")
        for (let i = joined + 1; i < to && blocks[i].kind === "p"; i++) blocks[i].under = 17;
    }

    // The last panel of a chapter closes its page; the few words that lead on stand with the picture.
    const lastAsk = blocks.findLastIndex((b) => b.kind === "list" && b.role === "questions");
    const after = blocks.slice(lastAsk + 1);
    const leadsOn =
      lastAsk > 0 &&
      after.length >= 1 &&
      after.length <= 3 &&
      after[0].kind === "p" &&
      after.every((b, i) => b.kind === (i === after.length - 1 && i ? "figure" : "p")) &&
      after.reduce((sum, b) => sum + sizeOf(b), 0) < 700;
    if (leadsOn && !blocks[lastAsk].prompt) after[0].bridge = true;

    blocks.forEach((b, i) => {
      if (b.kind !== "p" || b.under) return;
      const said = T.parseInline(b.text);
      const text = said
        .map((c) => (c.mark ? "" : c.ch))
        .join("")
        .trim();
      const sentences = text.match(/[^?.!]+[?.!]+[”"]?/g) || [];
      const allAsk = sentences.length >= 3 && sentences.every((x) => /\?[”"]?\s*$/.test(x));
      if (allAsk && text.length < 160 && sentences.join("").length >= text.length - 2)
        b.display = true;
      const signed = (x) => x && x.kind === "p" && /\[\[\w+\]\]/.test(x.text) && !/\?/.test(x.text);
      if (signed(b) && (signed(blocks[i - 1]) || signed(blocks[i + 1]))) b.key = true;
    });
    return blocks;
  }

  /** A run of blocks as one list of rows, every block rounded up to the grid. */
  function flow(source, context, wrap = []) {
    const asks = (x) => x && x.kind === "list" && x.role === "questions";
    const shaped = context.inPractice ? source : shape(source);
    const blocks = versed(pairUp(shaped)).map((b, i, all) =>
      b.kind === "h" && asks(all[i + 1]) && !all[i + 1].prompt ? { ...b, asks: true } : b,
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
    let unit = 0;
    for (const b of blocks) {
      const set = makers[b.kind](b, { ...ctx, prev });
      // A heading that announces questions stands with them in the band.
      if (announced && asks(b))
        announced.forEach((r) => {
          r.band = set.rows[0].band;
          r.plainBand = set.rows[0].plainBand;
        });
      if (announced && asks(b) && !b.prompt) announced[0].pen = Math.max(announced[0].pen, 3000);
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
      if ((b.under || b.joined || b.key) && rows.length) first.gap = set.before;
      // A panel of questions never opens a page: it stands under the text it asks about.
      const tinted = (r) => Boolean(r && r.band && !r.plainBand);
      if (tinted(first) && rows.length && !tinted(rows.at(-1)))
        first.pen = Math.max(first.pen, BAND_FIRST);
      // Under the frame of a warning the tint keeps its distance: as much white as a panel
      // has above and below it elsewhere, and a full page does not take it back.
      const underFrame = tinted(first) && Boolean(rows.at(-1)?.frame);
      if (underFrame) first.gap = Math.max(first.gap, FRAME_TO_BAND);
      // Nor does a picture move up to the tint above it; it gives a little of its height instead.
      const underBand = b.kind === "figure" && tinted(rows.at(-1));
      // And a page gladly ends with it.
      if (tinted(rows.at(-1)) && !first.band && first.pen !== NEVER) {
        first.pen -= b.bridge ? 2500 : 150;
        first.bridge = Boolean(b.bridge);
      }
      // What a line announces ("... in practice:") stays near it.
      if (announces && rows.length) first.pen = Math.max(first.pen, 2500);
      announces = b.kind === "p" && /:\s*$/.test(b.text);
      if (set.glue && rows.length) first.pen = Math.max(first.pen, set.glue);
      first.flex = first.gap >= 10 && !keep && !underFrame && !underBand ? 1 : 0;
      // The rows of one list know each other: a page turn inside it is weighed in `breaks`.
      // Only a list that a page could hold whole; a long one must be cut somewhere.
      const short = b.kind === "list" && !asks(b) && tallOf(set.rows) < PAGE.height * SHORT_LIST;
      const listId = short ? ++serial : 0;
      set.rows.forEach((r, k) => {
        if (listId && !r.list) r.list = listId;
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
      // The members of a small family stay whole where the page allows it.
      if (b.unit)
        set.rows.forEach((r, k) => (k || b.unit === unit) && (r.pen = Math.max(r.pen, 400)));
      unit = b.unit || 0;
      rows.push(...set.rows);
      after = set.after;
      keep = Boolean(set.keep);
      prev = set.runsText ? "p" : b.kind;
    }
    return rows;
  }

  /** Best page breaks for one chapter; a row marked `fresh` always opens a page. */
  function paginate(rows, tail = 0) {
    const cuts = [0];
    rows.forEach((r, i) => i && r.fresh && cuts.push(i));
    cuts.push(rows.length);
    const pages = [];
    for (let c = 0; c + 1 < cuts.length; c++) {
      const designed = c > 0 || cuts.length > 2;
      const room = c + 2 === cuts.length ? tail : 0;
      const part = breaks(rows.slice(cuts[c], cuts[c + 1]), designed, room);
      pages.push(...part.map(([from, to]) => [from + cuts[c], to + cuts[c]]));
    }
    return { pages };
  }

  /** `tail`: px that the last page keeps free for the sign that closes a chapter. */
  function breaks(rows, designed, tail = 0) {
    const tinted = (r) => Boolean(r.band && !r.plainBand);
    const n = rows.length;
    const best = new Array(n + 1).fill(null);
    best[0] = { cost: 0, from: -1 };
    for (let i = 0; i < n; i++) {
      if (!best[i]) continue;
      const H = PAGE.height;
      let used = 0;
      let flex = 0;
      let give = 0;
      for (let j = i; j < n; j++) {
        used += rows[j].h + (j > i ? rows[j].gap : 0);
        if (j > i) flex += rows[j].flex || 0;
        // A small picture on the page that closes a chapter may give up to `PICTURE_GIVES` of
        // its height (textPages takes it) rather than stand alone on a page; a large one keeps
        // its size and its own page.
        if (rows[j].fit && rows[j].large === false)
          give = Math.max(give, rows[j].h * PICTURE_GIVES);
        // White space may close up a little when that keeps a page whole.
        const tight = Math.min(G * 1.4, flex * 7);
        const next = j + 1;
        const last = next === n;
        const lent = last && tail && give ? give - (tail - 14 - Math.min(42, 7 * flex)) - 1 : 0;
        if (used > H + Math.max(G * 1.4, lent) + 1) break;
        if (used > H + Math.max(tight, lent) + 0.5) continue;
        const pen = last ? 0 : rows[next].pen;
        if (pen === NEVER) continue;
        const fill = used / H;
        let cost;
        if (last) {
          // A chapter does not end with a few lines on a page of their own.
          cost =
            used > H
              ? 3 * (used - H)
              : fill < 0.26
                ? 9000 * (0.26 - fill + 0.3)
                : fill < 0.5
                  ? 4000 * (0.5 - fill)
                  : 0;
          if (i === 0 || designed) cost = used > H ? 3 * (used - H) : 0;
          // Nor does a section that opens a page of its own.
          if (designed && i > 0 && fill < 0.35) cost += 2500 * (0.35 - fill + 0.2);
          // The spiral that closes a chapter needs its room.
          if (tail && used + tail > H + 14) cost += 1800;
        } else {
          const rest = Math.max(0, (H - used) / G - flex * 0.5);
          // White under a panel of questions is a pause on purpose; other white is a hole.
          const paused = tinted(rows[j]) && !tinted(rows[next]);
          const least = paused ? (rows[next].bridge ? 0.2 : 0.3) : 0.45;
          cost = 5 * rest ** 2 * (paused ? 0.4 : 1) + (fill < least ? 12000 : 0) + pen;
          // A list cut in two with white under its first part looks ended; it then stays whole,
          // even where the next page comes out thin.
          if (rows[next].list && rows[next].list === rows[j].list && rest > LIST_HOLE)
            cost += 16000;
          if (used > H) cost += 3 * (used - H);
          // A page that ends inside a paragraph is a full page.
          if (rows[next].inner && (used + Math.min(10 * flex, H - used)) / H < 0.91) cost += 3000;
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
    const frames = new Map();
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
      if (r.frame) {
        const f = frames.get(r.frame) || { from: y, row: i };
        f.to = y + r.h;
        frames.set(r.frame, f);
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
    for (const f of frames.values())
      under += `<i class="frame" style="top:${(f.from - 18).toFixed(1)}px;height:${(f.to - f.from + 36).toFixed(1)}px"></i>`;
    const framed = [...frames.values()].map((f) => ({ first: f.row === 0 }));
    return {
      html: under + html,
      fill: (y - sink) / PAGE.height,
      lines: report,
      bands: marks,
      frames: framed,
    };
  }

  /**
   * A block of names in two columns that had to open a page (it is one row) leaves a hole on
   * the page before. It is then cut in two parts, the first as tall as the hole; the cut is
   * kept only if the two parts really stand on two pages and the chapter does not grow.
   */
  function fillHoles(rows, pages, tail) {
    for (let p = 1; p < pages.length; p++) {
      const [from, to] = pages[p];
      // The row itself, or the lines tied above it (its heading, the sentence that announces it).
      let at = from;
      while (at < to && !rows[at].split && rows[at + 1]?.pen === NEVER) at++;
      const row = rows[at];
      if (!row?.split || (at > from && row.pen !== NEVER)) continue;
      const [a, b] = pages[p - 1];
      const used = rows.slice(a, b).reduce((sum, r, i) => sum + r.h + (i ? r.gap : 0), 0);
      const above = rows.slice(from, at).reduce((sum, r) => sum + r.h + r.gap, 0);
      const room = PAGE.height - used - above - row.gap;
      const parts = room > 0 ? row.split(room) : null;
      if (!parts) continue;
      const [first, second] = parts;
      for (const part of parts)
        Object.assign(part, { kind: row.kind, list: row.list, anchors: row.anchors });
      Object.assign(first, { gap: row.gap, pen: row.pen, flex: row.flex });
      second.anchors = undefined;
      const tried = [...rows.slice(0, at), first, second, ...rows.slice(at + 1)];
      const again = paginate(tried, tail).pages;
      const cutAt = again.findIndex(([f]) => f === at + 1);
      if (cutAt < 0 || again.length > pages.length) continue;
      rows.splice(at, 1, first, second);
      return fillHoles(rows, again, tail);
    }
    return pages;
  }

  /** Blocks -> finished pages of running text. */
  function textPages(blocks, ctx, meta) {
    const rows = flow(blocks, ctx);
    if (!rows.length) return [];
    if (ctx.watch === meta.chapter)
      ctx.watched = rows.map((r, i) => ({
        i,
        kind: r.kind,
        h: Math.round(r.h),
        gap: Math.round(r.gap),
        pen: r.pen === NEVER ? "never" : Math.round(r.pen),
        band: r.band && !r.plainBand ? 1 : 0,
        fresh: r.fresh ? 1 : 0,
        text: r.parts.find((p) => p.line)?.line.text.slice(0, 40),
      }));
    const closesBand = rows.at(-1).band && !rows.at(-1).plainBand;
    const tail = meta.closes ? (closesBand ? 52 : 30) + 25 : 0;
    let { pages } = paginate(rows, tail);
    pages = fillHoles(rows, pages, tail);
    if (meta.closes) {
      // The end sign takes room that is left; it never makes a page of its own.
      const [from] = pages.at(-1);
      const own = rows.slice(from);
      const used = own.reduce((sum, r, i) => sum + r.h + (i ? r.gap : 0), 0);
      const gap = rows.at(-1).band && !rows.at(-1).plainBand ? 52 : 30;
      // White space of the page closes up a little for it, and a picture gives a little.
      const flexed = own.reduce((sum, r, i) => sum + (i ? r.flex || 0 : 0), 0);
      let over = used + gap + 25 - (PAGE.height + 14 + Math.min(42, 7 * flexed));
      const picture = own.find((r) => r.fit);
      if (over > 0 && picture && over < picture.h * PICTURE_GIVES) {
        picture.fit(picture.h - over);
        over = 0;
      }
      // Rather a spiral a little nearer to the text than a chapter without one.
      const near = over > 0 && over <= gap - 16 ? over : 0;
      if (over - near <= 0) {
        rows.push({ h: 25, gap: gap - near, pen: 0, parts: [ornament("end")], kind: "end" });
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
        frames: set.frames,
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
        midSentence: to < rows.length && Boolean(rows[to].inner),
        // What judge.mjs measures of round five: a short card stays whole, and a list that a
        // page could hold is not cut with a hole under its first part.
        cutCard: to < rows.length && Boolean(rows[to].card) && rows[to].card === rows[to - 1].card,
        listHole:
          to < rows.length &&
          Boolean(rows[to].list) &&
          rows[to].list === rows[to - 1].list &&
          (PAGE.height * (1 - set.fill)) / G > LIST_HOLE,
        pause: Boolean(own[0].pause),
        // The lines that lead on after a panel which closed the page before.
        bridgePage: from > 0 && Boolean(rows[from - 1].band && !rows[from - 1].plainBand),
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
    shape,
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
