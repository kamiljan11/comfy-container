// Runs inside the page. Text -> lines: inline markup, typographic quotes,
// hyphenation (Liang) and best line breaks over a whole paragraph (Knuth and Plass).
(() => {
  // A `~` after the name: the sign is drawn and not spoken, because the words beside it say the same.
  const MARK_RE = /^\[\[(video|look|write|think)(~?)\]\]/;
  /** What a voice says for a sign (as src/lib/reader/marks.ts). */
  const SAID = { video: "Video", look: "Look closer", write: "Write", think: "Think" };

  /** Inline markup -> characters, each with its style. */
  function parseInline(src) {
    return curl(addressed(readInline(src)));
  }

  /** The author's own addresses in running text are links, also where the source had none. */
  const ADDRESSES = [
    [/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g, (t) => `mailto:${t}`],
    [/(?<![\w@.-])kamiljan\.com(?:\/[#\w/-]*)?/g, (t) => `https://${t}`],
  ];
  function addressed(chars) {
    const text = chars.map((c) => (c.mark || c.ch.length !== 1 ? "\uFFFC" : c.ch)).join("");
    for (const [pattern, href] of ADDRESSES)
      for (const m of text.matchAll(pattern))
        for (let i = m.index; i < m.index + m[0].length; i++)
          if (!chars[i].href) chars[i].href = href(m[0]);
    return chars;
  }

  function readInline(src) {
    const chars = [];
    let em = false;
    let strong = false;
    for (let i = 0; i < src.length;) {
      const mark = MARK_RE.exec(src.slice(i, i + 13));
      const link =
        src[i] === "[" && !mark && /^\[((?:\\.|[^\]\\])*)\]\(([^)]*)\)/.exec(src.slice(i));
      if (mark) {
        chars.push({ ch: "\uFFFC", mark: mark[1] + mark[2], em, strong, href: null });
        i += mark[0].length;
      } else if (link) {
        for (const c of readInline(link[1])) {
          chars.push({ ...c, em: c.em || em, strong: c.strong || strong, href: link[2] });
        }
        i += link[0].length;
      } else if (src[i] === "\\" && i + 1 < src.length) {
        chars.push({ ch: src[i + 1], em, strong, href: null });
        i += 2;
      } else if (src.startsWith("**", i)) {
        strong = !strong;
        i += 2;
      } else if (src[i] === "*") {
        em = !em;
        i += 1;
      } else {
        const ch = String.fromCodePoint(src.codePointAt(i));
        chars.push({ ch, em, strong, href: null });
        i += ch.length;
      }
    }
    return chars;
  }

  /** Straight quotes become typographic ones; no other character changes. */
  function curl(chars) {
    const opens = (i) => i === 0 || /[\s([{—–\-/“‘]/.test(chars[i - 1].ch);
    const wordAt = (i) => chars[i] && !/\s/.test(chars[i].ch);
    chars.forEach((c, i) => {
      if (c.ch === '"') c.ch = opens(i) && wordAt(i + 1) ? "“" : "”";
      else if (c.ch === "'") c.ch = opens(i) && wordAt(i + 1) ? "‘" : "’";
    });
    return chars;
  }

  let patterns = null;
  function loadPatterns(dic) {
    patterns = new Map();
    for (const line of dic.split("\n")) {
      const p = line.trim();
      if (!/^\.?[a-z0-9']+\.?$/.test(p) || !/\d/.test(p)) continue;
      const points = [];
      let k = 0;
      for (const c of p) {
        if (/\d/.test(c)) points[k] = Number(c);
        else k += 1;
      }
      patterns.set(p.replace(/\d/g, ""), points);
    }
  }

  /** Words the patterns of English do not know; they break between their two parts. */
  const KNOWN = { pratītyasamutpāda: [8] };

  /** Allowed break positions in a word, at least three letters on either side. */
  function hyphenate(word) {
    if (KNOWN[word.toLowerCase()]) return KNOWN[word.toLowerCase()];
    if (word.length < 6 || !/^[a-z]+$/i.test(word)) return [];
    const w = `.${word.toLowerCase()}.`;
    const score = new Array(w.length + 1).fill(0);
    for (let i = 0; i < w.length; i++) {
      for (let j = i + 1; j <= Math.min(w.length, i + 14); j++) {
        const pts = patterns.get(w.slice(i, j));
        if (pts) pts.forEach((v, k) => (score[i + k] = Math.max(score[i + k], v)));
      }
    }
    const out = [];
    for (let k = 3; k <= word.length - 3; k++) if (score[k + 1] % 2 === 1) out.push(k);
    return out;
  }

  const ctx = document.createElement("canvas").getContext("2d");
  const SCALE = 20;
  const cache = new Map();
  /**
   * The text face is set without ligatures. With any letter space Chrome sets "Th" and "fi"
   * as two letters instead of one sign, so a line with a hair of letter space came out up
   * to 5 px wider than measured, and the same word looked two ways on one page. The canvas
   * leaves the ligatures out as well when it is given a letter space; that is how the width
   * is taken here. The display face keeps its ligatures; it is never letter-spaced.
   */
  const PLAIN_FACE = "Literata";
  function textWidth(text, st, em, strong) {
    const italic = st.italic ? !em : em;
    const weight = strong ? st.bold || 600 : st.weight || 400;
    const font = `${italic ? "italic " : ""}${weight} ${st.size * SCALE}px "${st.family}"`;
    const key = `${font}|${text}`;
    let w = cache.get(key);
    if (w === undefined) {
      const apart = st.family === PLAIN_FACE;
      ctx.font = font;
      ctx.fontKerning = "normal";
      ctx.letterSpacing = apart ? `${SCALE}px` : "0px";
      w = ctx.measureText(text).width / SCALE - (apart ? [...text].length : 0);
      cache.set(key, w);
    }
    return w + (st.track || 0) * text.length;
  }

  const same = (a, b) =>
    a.em === b.em && a.strong === b.strong && a.href === b.href && !a.mark && !b.mark;
  /** Characters -> runs of one style. */
  function runs(chars) {
    const out = [];
    for (const c of chars) {
      const last = out[out.length - 1];
      if (last && same(last, c)) last.text += c.ch;
      else out.push({ text: c.ch, em: c.em, strong: c.strong, href: c.href, mark: c.mark });
    }
    return out;
  }
  const markWidth = (st) => st.size * 1.12;
  const width = (chars, st) =>
    runs(chars).reduce(
      (s, r) => s + (r.mark ? markWidth(st) : textWidth(r.text, st, r.em, r.strong)),
      0,
    );

  const isLetter = (c) => Boolean(c) && !c.mark && /\p{L}/u.test(c.ch);
  const isSpace = (c) => Boolean(c) && c.ch !== "\u00A0" && /\s/.test(c.ch);

  /** Characters -> boxes with the kind of break allowed after each. */
  function boxes(chars, st, mayHyphenate, whole = false) {
    const out = [];
    let cur = [];
    const flush = (after) => {
      if (cur.length) out.push({ chars: cur, w: width(cur, st), after });
      cur = [];
    };
    const letters = (a, b) => isLetter(chars[a]) && isLetter(chars[b]);
    let i = 0;
    while (i < chars.length) {
      if (isSpace(chars[i])) {
        while (isSpace(chars[i])) i++;
        // No line begins with a dash or an arrow: the space before it holds.
        const lone = chars[i] && /[–—→·-]/.test(chars[i].ch);
        // One of the author's signs stays with the word before it, or with the title it opens.
        const signed = chars[i]?.mark || cur.at(-1)?.mark;
        const kind =
          signed || (lone && (!chars[i + 1] || isSpace(chars[i + 1]))) ? "held" : "space";
        if (cur.length) flush(kind);
        else if (out.length) out[out.length - 1].after = kind;
        continue;
      }
      let j = i;
      while (isLetter(chars[j])) j++;
      if (j > i) {
        // Addresses (a@b.c, a.b/c) are never broken inside a word.
        let a = i;
        let b = j;
        while (chars[a - 1] && !isSpace(chars[a - 1])) a--;
        while (chars[b] && !isSpace(chars[b])) b++;
        const token = chars
          .slice(a, b)
          .map((c) => c.ch)
          .join("");
        const address = /@|:\/\/|\w\.\w/.test(token);
        const word = chars.slice(i, j);
        const points = mayHyphenate && !address ? hyphenate(word.map((c) => c.ch).join("")) : [];
        let from = 0;
        for (const p of points) {
          cur.push(...word.slice(from, p));
          flush("hyphen");
          from = p;
        }
        cur.push(...word.slice(from));
        i = j;
        continue;
      }
      const c = chars[i];
      cur.push(c);
      const next = chars[i + 1];
      // After a hyphen of the author: three letters before it, and three signs of the same
      // word after it ("fixed-|by-timing", never "by-|products").
      const more = chars[i + 3] && !isSpace(chars[i + 3]) && !chars[i + 3].mark;
      const around =
        letters(i - 1, i - 2) && isLetter(chars[i - 3]) && letters(i + 1, i + 2) && more;
      if (/[—–]/.test(c.ch) && next && !/[\s”’,.]/.test(next.ch)) flush("dash");
      else if (/[-/]/.test(c.ch) && around && !whole) flush("dash");
      i += 1;
    }
    flush("end");
    if (out.length) out[out.length - 1].after = "end";
    return out;
  }

  /**
   * How far a justified line may be pulled: `tight` = the most a word space shrinks, as a
   * share of itself; `calm` = how much it shrinks and grows before letters are touched;
   * `track` = the hair of letter space, in em; `loose` = the growth that costs as much as
   * the tightest line. A caller may pass other limits (the comparison with Typst's does).
   */
  const LIMITS = { tight: 0.2, calm: [-0.1, 0.3], track: [-0.006, 0.014], loose: 0.45 };

  /** How far a sign at the line end may hang into the margin, in em. */
  const HANG = { ".": 0.12, ",": 0.12, "-": 0.16, "’": 0.1, "”": 0.1 };

  /**
   * Best breaks. opts: width, indent (first line), align (justify, left, center),
   * balance (even lines), hyphenate (for text that is not justified).
   */
  function breakLines(src, st, opts) {
    const align = opts.align || "justify";
    const justify = align === "justify";
    const chars = typeof src === "string" ? parseInline(src) : src;
    // `whole`: display lines keep a hyphened word of the author in one piece.
    const list = boxes(chars, st, justify || opts.hyphenate, opts.whole);
    const n = list.length;
    if (!n) return [];
    const W = opts.width;
    const space = textWidth(" ", st, false, false);
    const hyphen = textWidth("-", st, false, false);
    const sumW = [0];
    const sumS = [0];
    const sumC = [0];
    list.forEach((b, i) => {
      sumW.push(sumW[i] + b.w);
      sumC.push(sumC[i] + b.chars.length);
      sumS.push(sumS[i] + (b.after === "space" || b.after === "held" ? 1 : 0));
    });
    const hang = (i) => {
      if (!justify) return 0;
      const b = list[i];
      const ch = b.after === "hyphen" ? "-" : b.chars[b.chars.length - 1].ch;
      return (HANG[ch] || 0) * st.size;
    };

    /**
     * Shares the free width of a line between its word spaces and, past what they take
     * calmly, a hair of letter space (at most 1.4 % of the type size, which no eye sees).
     */
    const lim = { ...LIMITS, ...opts.limits };
    const share = (free, spaces, count) => {
      const [least, most] = lim.calm.map((k) => k * space * spaces);
      let ls = 0;
      if (free < least) ls = Math.max(lim.track[0] * st.size, (free - least) / count);
      if (free > most) ls = Math.min(lim.track[1] * st.size, (free - most) / count);
      return { ls, ws: spaces ? (free - ls * count) / spaces : 0 };
    };

    const badness = (free, spaces, count, nat, room, last, slack) => {
      if (!justify) {
        if (free < -0.01) return null;
        return last ? (nat < room * 0.22 ? 80 : 0) : 400 * (free / room) ** 2;
      }
      if (last && free >= 0) return nat / room < 0.14 ? 70 : 0;
      if (!spaces) return Math.abs(free) < 0.5 ? 0 : slack > 50 && free > 0 ? 5000 : null;
      const adj = share(free, spaces, count).ws / space;
      // A word space never shrinks by more than a fifth: below that words run together.
      if (adj < -lim.tight || adj > slack) return null;
      return adj < 0 ? 40 * (-adj / lim.tight) ** 3 : 60 * (adj / lim.loose) ** 3;
    };

    const solve = (measure, slack) => {
      // best[i][run] = cheapest way to end a line before box i with `run` hyphens in a row
      const best = Array.from({ length: n + 1 }, () => [null, null, null]);
      best[0][0] = { cost: 0, from: null };
      for (let j = 1; j <= n; j++) {
        const end = list[j - 1];
        if (end.after === "held") continue;
        const last = j === n;
        const hyphened = end.after === "hyphen";
        for (let i = j - 1; i >= 0; i--) {
          const spaces = sumS[j - 1] - sumS[i];
          const nat = sumW[j] - sumW[i] + spaces * space + (hyphened ? hyphen : 0);
          const room = measure - (i === 0 ? opts.indent || 0 : 0);
          if (nat * 0.9 > room + 8) break;
          if (!best[i].some(Boolean)) continue;
          const bad = badness(
            room + hang(j - 1) - nat,
            spaces,
            sumC[j] - sumC[i] + spaces,
            nat,
            room,
            last,
            slack,
          );
          if (bad === null) continue;
          let pen = hyphened ? (justify ? 28 : 160) : end.after === "dash" ? 12 : 0;
          if (last && i > 0 && list[i - 1].after === "hyphen") pen += 250;
          for (let run = 0; run < 3; run++) {
            const prev = best[i][run];
            const next = hyphened ? run + 1 : 0;
            if (!prev || next > 2) continue;
            const cost = prev.cost + (4 + bad + pen + (next === 2 ? 45 : 0)) ** 2;
            if (!best[j][next] || cost < best[j][next].cost)
              best[j][next] = { cost, from: [i, run] };
          }
        }
      }
      let at = null;
      best[n].forEach((b, run) => {
        if (b && (!at || b.cost < best[n][at[1]].cost)) at = [n, run];
      });
      if (!at) return null;
      const cuts = [];
      for (; at; at = best[at[0]][at[1]].from) cuts.unshift(at[0]);
      return cuts;
    };

    let cuts = null;
    for (const slack of [0.75, 1.1, 1.8, 4, 12, 90]) if ((cuts = solve(W, slack))) break;
    if (!cuts) {
      throw new Error(
        `Cannot break: ${chars
          .map((c) => c.ch)
          .join("")
          .slice(0, 80)}`,
      );
    }
    if (opts.balance && cuts.length > 2) {
      // Narrow the measure while the number of lines stays: even lines for titles and verse.
      let lo = W * 0.4;
      let hi = W;
      while (hi - lo > 1) {
        const mid = (lo + hi) / 2;
        const c = solve(mid, 90);
        if (c && c.length <= cuts.length) hi = mid;
        else lo = mid;
      }
      cuts = solve(hi, 90);
    }

    const lines = [];
    for (let l = 1; l < cuts.length; l++) {
      const part = list.slice(cuts[l - 1], cuts[l]);
      const tail = part[part.length - 1].after;
      const lineChars = [];
      part.forEach((b, k) => {
        lineChars.push(...b.chars);
        const end = b.chars[b.chars.length - 1];
        if (k < part.length - 1 && (b.after === "space" || b.after === "held")) {
          const next = part[k + 1].chars[0];
          const inside = (key) => end[key] && end[key] === next[key];
          lineChars.push({
            ch: " ",
            em: Boolean(inside("em")),
            strong: Boolean(inside("strong")),
            href: inside("href") ? end.href : null,
          });
        }
      });
      let drawn = lineChars;
      if (tail === "hyphen") {
        const end = lineChars[lineChars.length - 1];
        // Drawn alike, but another sign than a hyphen of the author: tags.mjs makes it a soft
        // one, so that a voice, a search and a copy get the whole word.
        drawn = [...lineChars, { ...end, ch: "\u2010" }];
        lineChars.push({ ...end, ch: "-" });
      }
      const spaces = lineChars.filter((c) => c.ch === " ").length;
      const nat = width(lineChars, st);
      const lastLine = l === cuts.length - 1;
      const indent = l === 1 ? opts.indent || 0 : 0;
      const free = W - indent + hang(cuts[l] - 1) - nat;
      const fits = !justify || (lastLine && free >= 0);
      const { ws, ls } = fits ? { ws: 0, ls: 0 } : share(free, spaces, lineChars.length);
      lines.push({
        // A space where the author has one: not after a dash or a hyphen inside a word.
        html:
          html(drawn, st, opts.ring) +
          (lastLine || tail === "hyphen" || tail === "dash" ? "" : " "),
        text: lineChars.map((c) => c.ch).join(""),
        nat,
        ws,
        ls,
        gap: (space + ws) / st.size,
        indent,
        hyphen: tail === "hyphen",
        last: lastLine,
        starts: l === 1,
        hang: hang(cuts[l] - 1),
        align,
      });
    }
    return lines;
  }

  const esc = (s) =>
    s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

  function html(chars, st, ring = false) {
    return runs(chars)
      .map((r) => {
        if (r.mark) return markSvg(r.mark, st.size, ring && r.mark.startsWith("think"));
        let t = esc(r.text);
        if (r.strong) t = `<strong>${t}</strong>`;
        if (r.em) t = `<em>${t}</em>`;
        if (r.href) t = `<a href="${esc(r.href)}">${t}</a>`;
        return t;
      })
      .join("");
  }

  /** The author's four signs, drawn by the plates person (public/books/plates/signs). */
  const signs = {};
  const useSigns = (files) => Object.assign(signs, files);
  function markSvg(mark, size, ring = false) {
    const s = (size * 1.12).toFixed(2);
    const name = mark.replace("~", "");
    const said = mark === name ? `role="img" aria-label="${SAID[name]}"` : `aria-hidden="true"`;
    const label = `class="sign" ${said} width="${s}" height="${s}"`;
    if (!ring) return signs[name].trim().replace("<svg", `<svg ${label}`);
    // Inside a line of text the question sign stands in a ring: without it, it reads as a
    // stray question mark after a full stop.
    const inner = signs[name]
      .trim()
      .replace("<svg", '<svg style="color:inherit" x="5" y="4.2" width="14" height="14"');
    const circle = '<circle cx="12" cy="12" r="11" fill="none" stroke="currentColor"/>';
    return `<svg ${label} viewBox="0 0 24 24" stroke-width="1.1">${circle}${inner}</svg>`;
  }

  window.Typeset = {
    parseInline,
    loadPatterns,
    useSigns,
    hyphenate,
    breakLines,
    textWidth,
    markSvg,
    esc,
  };
})();
