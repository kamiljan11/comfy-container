// Runs inside the page. Puts the whole book together: display pages, text pages, heads, numbers.
(() => {
  const { PAGE, ST, ornament, MM, textPages, lineHtml, linePart, flow, layPage } = window.Compose;
  const T = window.Typeset;
  const WORDS = ["", "One", "Two", "Three", "Four"];
  const NIGHT = { family: "Cormorant Garamond", weight: 600, bold: 700 };
  const DISPLAY = {
    edition: { ...NIGHT, size: 21, lh: 26, italic: true, weight: 500, cls: "d-edition" },
    half: { ...NIGHT, size: 25, lh: 31, cls: "d-half" },
    title: { ...NIGHT, size: 43, lh: 48, cls: "d-title" },
    author: { ...NIGHT, size: 25, lh: 30, cls: "d-author" },
    part: { ...NIGHT, size: 48, lh: 52, cls: "d-cream" },
    over: { ...NIGHT, size: 21, lh: 26, italic: true, weight: 500, cls: "d-gold" },
    chapter: { ...NIGHT, size: 37, lh: 40, cls: "d-cream" },
    chapterSmall: { ...NIGHT, size: 31, lh: 34, cls: "d-cream" },
    plateText: { family: "Literata", size: 13.4, lh: 20, cls: "d-words" },
    plateCaps: { ...NIGHT, size: 14, lh: 20, weight: 600, track: 1.3, cls: "d-gold" },
    plateLabel: { ...NIGHT, size: 18, lh: 24, italic: true, cls: "d-gold" },
    plateItem: { family: "Literata", size: 12.2, lh: 17, cls: "d-words" },
    contents: { ...NIGHT, size: 37, lh: 42, cls: "d-title" },
  };

  /** Centred (or left) lines at y; returns html and the next y. */
  function set(text, st, y, o = {}) {
    const x = o.x ?? PAGE.x;
    const w = o.w ?? PAGE.w - 2 * PAGE.x;
    const lines = T.breakLines(text, st, { width: w, align: "center", balance: true, ...o });
    const tag = o.tag || "p";
    const inner = lines
      .map((l, i) => lineHtml(linePart(l, st, null, x, w), y + i * st.lh))
      .join("");
    return {
      html: `<${tag}${o.attrs || ""}>${inner}</${tag}>`,
      y: y + lines.length * st.lh,
      n: lines.length,
    };
  }
  /** Several texts one under another. */
  function column(y, items) {
    let html = "";
    for (const it of items) {
      if (it.gap) y += it.gap;
      if (it.raw)
        html += `<span class="sig" aria-hidden="true" style="left:${it.x}px;top:${y}px">${it.raw}</span>`;
      if (it.raw && it.h) y += it.h;
      if (it.text) {
        const r = set(it.text, it.st, y, it);
        html += r.html;
        y = r.y;
      }
    }
    return { html, y };
  }
  const orn = (name) => {
    const o = ornament(name);
    return { raw: o.raw, x: (PAGE.w - o.w) / 2, h: o.h };
  };

  /** A quiet sky for pages whose drawing does not exist yet. */
  function sky(seed, rings, quiet = null) {
    let s = seed;
    const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    let out = "";
    for (let i = 0; i < 46; i++) {
      const r = (0.12 + rnd() * 0.32).toFixed(2);
      const [x, y] = [rnd() * 154, rnd() * 216];
      // No star behind the type.
      if (quiet && x > 30 && x < 124 && y > quiet[0] && y < quiet[1]) continue;
      out += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="#e2b25b" opacity="${(0.25 + rnd() * 0.6).toFixed(2)}"/>`;
    }
    for (let i = 0; i < rings; i++) {
      out += `<circle cx="77" cy="66" r="${8 + i * 5.5}" fill="none" stroke="#e2b25b" stroke-width=".22" opacity="${(0.75 - i * 0.075).toFixed(2)}"/>`;
    }
    return `<svg class="art" viewBox="0 0 154 216" aria-hidden="true">${out}</svg>`;
  }
  const art = (url, seed, rings = 8) =>
    url ? `<img class="art" src="${url}" alt="" aria-hidden="true">` : sky(seed, rings, [118, 206]);

  /** The smallest type of the book is 11.2 px (8.4 pt); the words of a plate never go under it. */
  const SMALLEST = 11.2;
  const nbsp = "\u00A0";

  /**
   * The words of a plate, in cream on the night ground, set at `k` of their full size.
   * mode 0: lists side by side; 1: the last list under the others; 2: all one under another,
   * lists of short items run on in centred lines with a point between them.
   */
  function plateWords(blocks, y0, k, mode = 0) {
    const x0 = PAGE.x;
    const full = PAGE.body;
    const text = { ...DISPLAY.plateText, size: 13.4 * k, lh: 20 * k };
    const item = { ...DISPLAY.plateItem, size: 12.4 * k, lh: 17 * k, bold: 600 };
    const label = { ...DISPLAY.plateLabel, size: 18.5 * k, lh: 24 * k };
    const caps = { ...DISPLAY.plateCaps, size: 14 * k, lh: 21 * k };
    const labelFor = (t) => (t === t.toUpperCase() ? caps : label);
    const number = { ...DISPLAY.plateLabel, italic: false, size: 16.5 * k, lh: 17 * k };
    const gutter = 20;
    const colW = (full - gutter) / 2;
    let y = y0;
    let html = "";
    const put = (t, st, at, o = {}) => {
      const r = set(t, st, at, o);
      html += r.html;
      return r.y;
    };
    const title = (b, x, w, at, align) =>
      b.title ? put(b.title, labelFor(b.title), at, { x, w, align, balance: false }) + 3 * k : at;
    const wide = (t, strong) => T.textWidth(t || "", item, false, strong);
    /** Name and text of an item stand on one line where the line has room for both. */
    const linesOf = (it, w) => {
      if (!it.head) return [it.text, it.note].filter(Boolean);
      const one = `**${it.head}** ${it.text}`;
      const fits = wide(it.head, true) + wide(it.text, false) + 8 < w;
      return [...(fits ? [one] : [`**${it.head}**`, it.text]), it.note].filter(Boolean);
    };
    /** The items of one list in a column; returns the next y. */
    const items = (b, some, first, x, w, at, align) => {
      const steps = b.role === "steps";
      const inset = align === "left" && steps ? 19 : 0;
      let cy = at;
      html += steps ? "<ol>" : "<ul>";
      some.forEach((it, i) => {
        html += "<li>";
        if (inset) put(`${first + i + 1}`, number, cy, { x, w: 19, align: "left" });
        const centred =
          steps && !inset ? { ...it, head: `${first + i + 1} ${it.head || ""}`.trim() } : it;
        for (const t of linesOf(centred, w - inset)) {
          const o = { x: x + inset, w: w - inset, align, balance: align === "center" };
          cy = put(t, item, cy, o);
        }
        html += "</li>";
        cy += (it.head && it.text ? 5 : 3) * k;
      });
      html += steps ? "</ol>" : "</ul>";
      return cy;
    };
    const lineW = (b) =>
      Math.max(...b.items.flatMap((i) => [wide(i.text, false), wide(i.head, true)]));
    const column = (l, x, at) =>
      items(l, l.items, 0, x, colW, title(l, x, colW, at, "left"), "left");
    /** A list over the whole measure. */
    const across = (b, at) => {
      const cy = title(b, x0, full, at, "center");
      const short = b.items.every((i) => !i.head && !i.note && i.text.length < 52);
      const asks = b.items.some((i) => /\?$/.test(i.text) && i.text.length > 32);
      if (short && !asks && b.role !== "steps" && b.items.length > 3) {
        const keep = (t) => (t.length < 30 ? t.replace(/ /g, nbsp) : t);
        const line = b.items.map((i) => keep(i.text)).join(" · ");
        return put(line, { ...item, lh: 19 * k }, cy, { x: x0, w: full });
      }
      return items(b, b.items, 0, x0, full, cy, "center");
    };
    const sideBySide = (run, at) => {
      // Two columns in reading order, as even as they can be.
      const before = html;
      const heights = run.map((l) => column(l, x0, 0) + 9 * k);
      html = before;
      const sum = (from, to) => heights.slice(from, to).reduce((s, h) => s + h, 0);
      const cuts = run.slice(1).map((_, c) => c + 1);
      const tallest = (c) => Math.max(sum(0, c), sum(c));
      const cut = cuts.reduce((a, c) => (tallest(c) < tallest(a) ? c : a));
      const ends = [run.slice(0, cut), run.slice(cut)].map((side, c) =>
        side.reduce((cy, l) => column(l, x0 + c * (colW + gutter), cy) + 9 * k, at),
      );
      return Math.max(...ends);
    };
    for (let i = 0; i < blocks.length; i++) {
      const b = blocks[i];
      if (b.kind !== "list") {
        const said = [b.title, b.text, b.q, b.a].flat().filter(Boolean);
        for (const t of said) {
          y += (blocks[i - 1]?.kind === "p" ? 2 : 9) * k;
          y = put(t, text, y, { x: x0 + 6, w: full - 12 });
        }
        continue;
      }
      const run = [b];
      while (blocks[i + 1]?.kind === "list") run.push(blocks[++i]);
      y += 13 * k;
      if (mode === 2 || (run.length === 2 && mode === 1)) {
        for (const l of run) y = across(l, y) + 9 * k;
      } else if (run.length > 1) {
        const last = mode === 1 ? run.pop() : null;
        y = sideBySide(run, y);
        if (last) y = across(last, y) + 4 * k;
      } else if (b.items.length > 5 && lineW(b) < colW * 1.9) {
        y = title(b, x0, full, y, "center") + 2 * k;
        const half = Math.ceil(b.items.length / 2);
        const left = items(b, b.items.slice(0, half), 0, x0, colW, y, "left");
        const right = items(b, b.items.slice(half), half, x0 + colW + gutter, colW, y, "left");
        y = Math.max(left, right);
      } else y = across(b, y);
    }
    return { html, y };
  }

  /** The largest size, and the calmest way, in which the words end above `floor`; or null. */
  function fitWords(blocks, y0, floor, { largest = 1, centred = false } = {}) {
    const ways = [
      [0, 0.94],
      [1, 0.92],
      [2, SMALLEST / 12.4],
    ];
    for (const [mode, least] of centred ? ways.slice(2) : ways) {
      for (let k = largest; k >= least; k -= 0.02) {
        const r = plateWords(blocks, y0, k, mode);
        if (r.y <= floor) return { ...r, k, mode };
      }
    }
    return null;
  }

  /** The opening page of a chapter: drawing, number, title and the words of its plate. */
  function chapterPages(ch, plate) {
    const list = plate.kind === "list";
    const words = plate.words;
    const long = list || ch.title.length > 44 || words.some((b) => b.kind === "list");
    const titleSt = long ? DISPLAY.chapterSmall : DISPLAY.chapter;
    const floor = (list ? 202 : 200) * MM;
    const attrs = ` id="${ch.id}"`;
    const tag = ch.part === null ? "h1" : "h2";
    const head = (y) =>
      column(y, [
        ...(ch.number === null ? [] : [{ text: `Chapter ${ch.number}`, st: DISPLAY.over }]),
        { gap: ch.number === null ? 0 : 6, text: ch.title, st: titleSt, tag, attrs },
      ]);
    const from = (list ? (words.length ? 88 : 108) : words.length ? 121.5 : 125) * MM;
    let top = head(from);
    const none = { html: "", y: top.y, k: 1, mode: 0 };
    const fill = (some) => (some.length ? fitWords(some, top.y + 6, floor) : none);
    // What does not fit in readable type goes on to a second night page: a full one, never a
    // single line, and never away from the sentence that announces it.
    const second = [34 * MM, 190 * MM];
    let here = words.length;
    let fit = fill(words);
    while (!fit || here < words.length) {
      const before = words[here - 1];
      const rest = words.slice(here);
      const enough = rest.length && plateWords(rest, 0, 1, 2).y > 105;
      if (fit && enough && !(before?.kind === "p" && /:$/.test(before.text))) break;
      here -= 1;
      fit = fill(words.slice(0, here));
    }
    // The type sits a little above the middle of the room it has.
    top = head(from + Math.max(0, Math.min((floor - fit.y) * 0.36, 60)));
    if (here) fit = { ...fit, ...plateWords(words.slice(0, here), top.y + 6, fit.k, fit.mode) };
    const page = { kind: "plate", night: true, chapter: ch.id, scale: fit.k };
    const pages = [
      { ...page, html: art(plate.url, ch.id.length * 7919 + 11) + top.html + fit.html },
    ];
    if (here < words.length) {
      const rest = words.slice(here);
      const more = fitWords(rest, second[0], second[1], { largest: 1.1, centred: true });
      if (!more) throw new Error(`The words of plate ${ch.plate} need a third page`);
      const down = second[0] + Math.max(0, (second[1] - more.y) * 0.42);
      const laid = plateWords(rest, down, more.k, more.mode);
      const mark = column(down - 34, [orn("break")]);
      const html = sky(311, 0, [20, 205]) + mark.html + laid.html;
      pages.push({ ...page, scale: more.k, second: true, html });
    }
    return pages;
  }

  function build(data) {
    const { book, plates, figures, meta, otherPages } = data;
    const bookTitle = book.title;
    const pages = [];
    const missing = { plates: [], figures: [] };
    const ctx = {
      figure: (id) => {
        if (!figures[id]) missing.figures.push(id);
        return figures[id] || null;
      },
      target: (b) => (b.to && otherPages[b.to] ? `${b.href}#page=${otherPages[b.to]}` : b.href),
    };
    const plateOf = (id) => {
      const p = plates[id] || {};
      if (!p.url) missing.plates.push(id);
      return p;
    };

    // 1 cover, as scripts/books/plates/covers.mjs sets it
    const c = meta.coverWords;
    const goals = c.goals.map((t) => `<p>${t}</p>`).join("");
    pages.push({
      kind: "cover",
      night: true,
      html:
        art(plateOf(meta.cover).url, 4242, 0) +
        `<div class="front"><header><p class="first">${c.first}</p><p class="big">${c.second}</p>` +
        `<p class="big">${c.third}</p><p class="edition">${c.edition}</p></header>` +
        `<footer><div class="goals">${goals}</div><p class="author">${c.author}</p>` +
        `<p class="from">${c.from}</p></footer></div>`,
    });

    // 2 half title, facing 3 title
    const half = column(76 * MM, [
      orn("break"),
      { gap: 16, text: bookTitle, st: DISPLAY.half, w: 300, x: PAGE.w / 2 - 150 },
    ]);
    pages.push({ kind: "half", night: true, html: sky(97, 0, [70, 115]) + half.html });
    const title = column(46 * MM, [
      { text: bookTitle, st: DISPLAY.title },
      { gap: 14, text: book.edition, st: { ...DISPLAY.edition, cls: "d-gold-ink" } },
      { gap: 40, ...orn("break") },
      { gap: 40, text: meta.author, st: DISPLAY.author },
    ]);
    const place = column(187 * MM, [{ text: meta.site, st: { ...ST.small, cls: "t-small" } }]);
    pages.push({ kind: "title", html: title.html + place.html });

    // 4 imprint, 5 disclaimer
    const imprint = column(
      PAGE.top + 542,
      meta.imprint.map((t, i) => ({
        gap: i ? 7 : 0,
        text: t,
        st: ST.small,
        align: "left",
        balance: false,
      })),
    );
    pages.push({ kind: "imprint", html: imprint.html });
    if (meta.disclaimer.length) {
      const rows = flow(
        meta.disclaimer.flatMap((t) => [{ kind: "p", text: t }]),
        ctx,
      );
      const laid = layPage(rows, { last: true });
      pages.push({ kind: "notice", body: laid.html, over: laid.fill > 1 });
    }

    // contents on one spread: pages are numbered now, filled in at the end
    const contentsAt = pages.length;
    pages.push({ kind: "contents" }, { kind: "contents" });

    const text = (blocks, m) => textPages(blocks, ctx, m);
    if (book.front.length)
      pages.push(...text([{ kind: "star" }, ...book.front], { head: bookTitle, chapter: "front" }));

    const starts = new Map();
    let part = 0;
    for (const ch of book.chapters) {
      if (ch.part !== null && ch.part !== part) {
        part = ch.part;
        const p = book.parts[part - 1];
        const credit = p.intro && p.intro.length > 140;
        const small = { ...DISPLAY.plateText, size: 11.2, lh: 16, italic: true };
        const id = meta.partPictures?.[part];
        const pic = id && ctx.figure(id);
        // The author's own picture takes the place of the drawing, its credit stands under it.
        const w = pic ? Math.min(PAGE.body, (pic.w * 96) / 300) : 0;
        const h = pic ? (pic.h / pic.w) * w : 0;
        const top = 34 * MM;
        const shown = pic
          ? sky(part * 31337, 0, [0, 216]) +
            `<figure><img class="shown" src="${pic.src}" alt="${T.esc(pic.alt || "")}" style="left:${((PAGE.w - w) / 2).toFixed(1)}px;top:${top}px;width:${w.toFixed(1)}px;height:${h.toFixed(1)}px"></figure>`
          : art(plateOf(`part-${part}`).url, part * 31337, 11);
        const intro = p.intro
          ? [{ text: p.intro, st: credit ? small : DISPLAY.plateText, w: 330, x: PAGE.w / 2 - 165 }]
          : [];
        const under = pic ? column(top + h + 10, intro) : { html: "" };
        const block = column((pic ? 128 : 106) * MM, [
          { text: `Part ${WORDS[part]}`, st: DISPLAY.over },
          { gap: 8, text: p.title, st: DISPLAY.part, tag: "h1", attrs: ` id="part-${part}"` },
          ...(pic ? [] : intro.map((x) => ({ gap: 16, ...x }))),
        ]);
        starts.set(`part-${part}`, pages.length + 1);
        pages.push({ kind: "part", night: true, html: shown + under.html + block.html });
      }
      starts.set(ch.id, pages.length + 1);
      if (ch.plate) pages.push(...chapterPages(ch, plateOf(ch.plate)));
      const m = { head: ch.short || ch.title, chapter: ch.id, closes: true };
      // A chapter without a picture opens with its title on the text page.
      const opener = { kind: "opener", text: ch.title, tag: ch.part === null ? "h1" : "h2" };
      const own = text(ch.plate ? ch.blocks : [opener, ...ch.blocks], m);
      if (!ch.plate) {
        own[0].anchor = ch.id;
        own[0].display = true;
      }
      pages.push(...own);
    }
    pages.push(...text(book.back, { head: bookTitle, chapter: "back" }));

    // last page
    const end = column(88 * MM, [
      orn("end"),
      { gap: 18, text: meta.author, st: { ...DISPLAY.author, cls: "d-cream" } },
      { gap: 4, text: meta.site, st: DISPLAY.plateText },
    ]);
    pages.push({ kind: "end", night: true, html: sky(1234, 0, [82, 125]) + end.html });

    contents(book, pages, contentsAt, starts);

    const html = pages.map((p, i) => {
      const no = i + 1;
      p.no = no;
      const inside = p.html || `<div class="block">${p.body}</div>`;
      const running = p.kind === "text" && !p.display;
      const h = running ? (no % 2 ? p.head : bookTitle) : "";
      p.headText = h;
      const headHtml = h ? `<div class="head" aria-hidden="true">${T.esc(curly(h))}</div>` : "";
      const folio = ["text", "contents", "notice"].includes(p.kind)
        ? `<div class="folio" aria-hidden="true">${no}</div>`
        : "";
      const id = p.anchor ? ` id="${p.anchor}"` : "";
      return `<section class="page ${p.kind}${p.night ? " night" : ""}"${id}>${inside}${headHtml}${folio}</section>`;
    });
    document.querySelector("main").innerHTML = html.join("");
    alignRight();
    return {
      starts: Object.fromEntries(starts),
      missing,
      pages: pages.map(({ html: _h, body: _b, ...p }) => p),
    };
  }

  /** Justified lines meet the margin exactly: measured once more as Chrome really sets them. */
  function alignRight() {
    const lines = [...document.querySelectorAll(".ln[data-right]")];
    const now = lines.map((l) => {
      const range = document.createRange();
      range.selectNodeContents(l);
      const box = range.getBoundingClientRect();
      const block = l.closest(".block").getBoundingClientRect();
      const tail = / $/.test(l.textContent);
      const spaces = (l.textContent.trimEnd().match(/ /g) || []).length;
      return { right: box.right - block.left, tail, spaces };
    });
    lines.forEach((l, i) => {
      const { right, tail, spaces } = now[i];
      const ws = parseFloat(l.style.wordSpacing) || 0;
      const ls = parseFloat(l.style.letterSpacing) || 0;
      const end = tail
        ? T.textWidth(" ", { family: "Literata", size: parseFloat(getComputedStyle(l).fontSize) }) +
          ws +
          ls
        : 0;
      const miss = Number(l.dataset.right) - (right - end);
      if (spaces && Math.abs(miss) < 12)
        l.style.wordSpacing = `${(ws + miss / spaces).toFixed(3)}px`;
      l.removeAttribute("data-right");
    });
  }

  const curly = (s) =>
    T.parseInline(s.replace(/([*[\]\\])/g, "\\$1"))
      .map((c) => c.ch)
      .join("");

  /** Contents: part one left, part two right, one line height for both. */
  function contents(book, pages, at, starts) {
    const groups = book.parts.map((p, i) => ({
      part: i + 1,
      title: p.title,
      items: book.chapters.filter((c) => c.part === i + 1),
    }));
    const firstPart = book.chapters.findIndex((c) => c.part !== null);
    const before = book.chapters.filter((c, i) => c.part === null && i < firstPart);
    const after = book.chapters.filter((c, i) => c.part === null && i > firstPart);
    const sides = [groups[0] ? [groups[0]] : [], groups.slice(1)];
    const st = { family: "Literata", size: 13.6, lh: 19, cls: "t-body" };
    const most = Math.max(
      ...sides.map(
        (s, i) => s.reduce((n, g) => n + g.items.length, 0) + (i ? after.length : before.length),
      ),
    );
    const pitch = Math.min(42, Math.max(29, 505 / Math.max(most, 1)));
    sides.forEach((side, s) => {
      let y = 0;
      let html = "";
      const put = (t, style, x, w, yy, align = "left") => {
        const l = T.breakLines(t, style, { width: w, align });
        return l
          .map((line, i) => lineHtml(linePart(line, style, null, x, w), yy + i * style.lh))
          .join("");
      };
      if (s === 0) html += `<h1>${put("Contents", DISPLAY.contents, 0, PAGE.body, -8)}</h1>`;
      y = 62;
      // The whole line is the link: a box of its own, the type stands inside it.
      const linked = (id, top, height, inner) =>
        `<a class="row" href="#${id}" style="top:${top.toFixed(1)}px;height:${height}px">${inner}</a>`;
      const figure = (n, x, w, top) =>
        `<span class="ln t-num-small" style="left:${x}px;top:${top}px;width:${w}px;text-align:right">${n}</span>`;
      const entry = (c) => {
        const title = T.breakLines(c.title, st, { width: PAGE.body - 74, align: "left" });
        const n = c.number === null ? "" : `${figure(c.number, 0, 20, -1)} `;
        const name = title.map((l, i) => lineHtml(linePart(l, st, null, 34, 300), i * st.lh));
        const page = figure(starts.get(c.id), PAGE.body - 40, 40, -1);
        const high = title.length * st.lh;
        const h = high + pitch - st.lh;
        html += `<li>${linked(c.id, y, high, `${n}${name.join("")} ${page}`)}</li>`;
        const line = y + high + (h - high) / 2 + 0.5;
        html += `<span class="sig" aria-hidden="true" style="left:34px;top:${line.toFixed(1)}px"><i class="rule hair" style="width:${PAGE.body - 34}px"></i></span>`;
        y += h;
      };
      if (s === 0 && before.length) {
        html += "<ul>";
        before.forEach(entry);
        html += "</ul>";
        y += 14;
      }
      for (const g of side) {
        const label = put(`Part ${WORDS[g.part]}`, ST.label, 0, 200, 0);
        const name = put(g.title, ST.h3, 0, PAGE.body - 40, 22);
        const page = figure(starts.get(`part-${g.part}`), PAGE.body - 40, 40, 26);
        html += `<p>${linked(`part-${g.part}`, y, 50, `${label} ${name} ${page}`)}</p>`;
        y += 62;
        html += "<ul>";
        g.items.forEach(entry);
        html += "</ul>";
        y += 20;
      }
      if (s === 1 && after.length) {
        html += "<ul>";
        after.forEach(entry);
        html += "</ul>";
      }
      pages[at + s].body = html;
      pages[at + s].fill = y / PAGE.height;
      pages[at + s].over = y > PAGE.height + 14;
    });
  }

  window.BookPages = { build };
})();
