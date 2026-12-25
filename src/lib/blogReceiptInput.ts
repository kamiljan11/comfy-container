/**
 * The two notes that people and agents write for a blog receipt, turned into data: the facts
 * ("quote | source | what it says") and a cold reader's answer. Pure: text in, rows and problems out.
 */

export type FactRow = { quote: string; source: string; says: string };
export type ReaderAnswer = {
  understood: string;
  takeaway: string;
  terms: { term: string; why: string; explained?: string; removed?: true }[];
  stops: { quote: string; why: string; answer: string }[];
  next: { phrase: string; answer: string }[];
};

const lines = (text: string): string[] =>
  text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith("#"));

export function parseFacts(text: string): { rows: FactRow[]; problems: string[] } {
  const rows: FactRow[] = [];
  const problems: string[] = [];
  for (const line of lines(text)) {
    const [quote, source, ...says] = line.split(" | ").map((x) => x.trim());
    const known = source === "own" || source === "example" || /^https?:\/\//.test(source ?? "");
    if (!quote || !known || says.join("").length < 10)
      problems.push(
        `"${line.slice(0, 80)}": want quote | address, own or example | what the source says (10 characters or more)`,
      );
    else rows.push({ quote, source, says: says.join(" | ") });
  }
  if (rows.length === 0 && problems.length === 0) problems.push("no facts in the file");
  return { rows, problems };
}

/**
 * UNDERSTOOD, ALONE, TERM, STOP and NEXT lines come from the reader; under every TERM, STOP and NEXT the
 * author adds an ANSWER line: what was changed, or why it stays. A term has two answers only,
 * "explained: <the words of the article that explain it>" or "removed".
 */
export function parseReader(text: string): { value: ReaderAnswer; problems: string[] } {
  const value: ReaderAnswer = { understood: "", takeaway: "", terms: [], stops: [], next: [] };
  const problems: string[] = [];
  const seen = new Set<string>();
  // the point that the next ANSWER line belongs to
  let open: { name: string; take: (answer: string) => void } | null = null;
  const closeOpen = () => {
    if (open) problems.push(`no ANSWER under ${open.name}`);
    open = null;
  };

  for (const line of lines(text)) {
    const m = /^(UNDERSTOOD|ALONE|TERM|STOP|NEXT|ANSWER):\s*(.+)$/.exec(line);
    if (!m) {
      problems.push(
        `"${line.slice(0, 80)}": want UNDERSTOOD:, ALONE:, TERM:, STOP:, NEXT: or ANSWER: in front`,
      );
      continue;
    }
    const [, kind, rest] = m;
    if (kind === "ANSWER") {
      if (open) open.take(rest);
      else problems.push(`"${line.slice(0, 80)}": no TERM, STOP or NEXT above it`);
      open = null;
      continue;
    }
    closeOpen();
    seen.add(kind);
    if (kind === "UNDERSTOOD") value.understood = rest;
    else if (kind === "ALONE") value.takeaway = rest;
    else if (kind === "NEXT") {
      const item = { phrase: rest, answer: "" };
      value.next.push(item);
      open = { name: `NEXT "${rest}"`, take: (answer) => (item.answer = answer) };
    } else if (!/^none\.?$/i.test(rest)) {
      const s = /^["„“](.+)["”“]\s*\|\s*(.+)$/.exec(rest);
      if (!s) {
        problems.push(`"${line.slice(0, 80)}": want ${kind}: "words of the article" | why`);
        continue;
      }
      const name = `${kind} "${s[1]}"`;
      if (kind === "STOP") {
        const item = { quote: s[1], why: s[2], answer: "" };
        value.stops.push(item);
        open = { name, take: (answer) => (item.answer = answer) };
      } else {
        const item: ReaderAnswer["terms"][number] = { term: s[1], why: s[2] };
        value.terms.push(item);
        open = {
          name,
          take: (answer) => {
            if (answer === "removed") item.removed = true;
            else if (answer.startsWith("explained: ")) item.explained = answer.slice(11).trim();
            else problems.push(`${name}: answer "removed" or "explained: <words of the article>"`);
          },
        };
      }
    }
  }
  closeOpen();
  if (/^nothing\b/i.test(value.takeaway))
    problems.push("the article gives this reader nothing without its film: rewrite it or drop it");
  for (const kind of ["UNDERSTOOD", "ALONE", "TERM", "STOP", "NEXT"])
    if (!seen.has(kind))
      problems.push(`no ${kind} line${/TERM|STOP/.test(kind) ? ` (write "${kind}: none")` : ""}`);
  return { value, problems };
}

/** The words of a web page, without markup. */
export function htmlText(html: string): string {
  return html
    .replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&");
}

/** The description in the HTML of a YouTube page; "" for a film that is not public. */
export function youtubeDescription(html: string): string {
  const m = /"shortDescription":("(?:[^"\\]|\\.)*")/.exec(html);
  return m ? String(JSON.parse(m[1])) : "";
}
