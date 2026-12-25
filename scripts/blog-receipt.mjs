#!/usr/bin/env node
// Writes and checks the receipt of a blog post, docs/blog-receipts/<slug>.json, without which the
// tests refuse the post (src/data/posts.test.ts). The procedure, step by step: docs/BLOG.md.
//
//   npm run blog:receipt -- start <slug> --phrase "..." --intent "..." --by "..."
//   npm run blog:receipt -- facts <slug> [file] [--by-hand <address>]... [--read-again]   quote | source | what it says
//   npm run blog:receipt -- language <slug> [--keep pl:kind="why it stays"]...
//   npm run blog:receipt -- prompt <slug> pl|en <file>     writes what a cold reader gets, nothing more
//   npm run blog:receipt -- reader <slug> pl|en <answer> --read <prompt file> --by "..."
//   npm run blog:receipt -- overlap <slug> [--text <name>=<file>]...
//   npm run blog:receipt -- seal <slug> --by "..."
//   npm run blog:receipt -- verify <slug>
//
// Exit 0 = done, 1 = the post is not ready (the reasons are printed), 2 = wrong call or a tool failed.
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { parseArgs } from "node:util";
/** A module of this repository. Not a static import: that would end with 1, "fix the post", when a tool is missing. */
const load = (path) =>
  import(path).catch((error) => {
    console.error(
      `cannot load ${path}: ${error.message}\nIt needs npm ci and Node 22.18 or newer.`,
    );
    process.exit(2);
  });
const { POSTS, findPost } = await load("../src/data/posts.ts");
const {
  MAX_COPIED,
  MIN_PAGE_WORDS,
  MIN_SOURCE_WORDS,
  looseNumbers,
  partHashes,
  postHash,
  phraseProblems,
  receiptMessage,
  receiptProblems,
  sourceProblem,
  termProblems,
} = await load("../src/lib/blogReceipt.ts");
const { LANGS, copiedShare, copySources, plainText, readerText, words } =
  await load("../src/lib/blogText.ts");
const { lengthNotes } = await load("../src/lib/blogSeo.ts");
const { htmlText, parseFacts, parseReader, youtubeDescription } = await load(
  "../src/lib/blogReceiptInput.ts",
);

const CHECKER =
  process.env.HUMANIZER_CHECK ??
  join(homedir(), ".claude/skills/humanizer/scripts/humanizer_check.py");
const LANGUAGE_TOOL = process.env.LANGUAGE_TOOL_CHECK ?? "";
const FETCH_MS = 20_000;
const CHECKER_MS = 120_000;

class Stop extends Error {}
/** The post is not ready: the caller has something to fix in the text or the notes. */
class NotReady extends Error {}

// tests write their receipts elsewhere
const RECEIPTS = process.env.BLOG_RECEIPTS_DIR
  ? pathToFileURL(`${process.env.BLOG_RECEIPTS_DIR}/`)
  : new URL("../docs/blog-receipts/", import.meta.url);

const today = () => new Date().toISOString().slice(0, 10);
const fileOf = (slug) => new URL(`${slug}.json`, RECEIPTS);

function readReceipt(slug) {
  if (!existsSync(fileOf(slug))) throw new Stop(`no receipt yet: run the step "start" for ${slug}`);
  return JSON.parse(readFileSync(fileOf(slug), "utf8"));
}

function save(slug, receipt) {
  writeFileSync(fileOf(slug), `${JSON.stringify(receipt, null, 2)}\n`);
}

function need(value, name) {
  if (!value?.trim()) throw new Stop(`${name} is missing`);
  return value.trim();
}

function langOf(value) {
  if (!LANGS.includes(value)) throw new Stop(`language "${value ?? ""}": want pl or en`);
  return value;
}

async function open(url) {
  try {
    return await fetch(url, {
      redirect: "follow",
      signal: AbortSignal.timeout(FETCH_MS),
      headers: { "User-Agent": "Mozilla/5.0 (compatible; blog-receipt)" },
    });
  } catch (error) {
    throw new NotReady(`${url} did not open (${error.cause?.code ?? error.message})`);
  }
}

function start(post, _args, opts) {
  const phrase = need(opts.phrase, "--phrase");
  const problems = phraseProblems(phrase, post.body.pl);
  if (problems.length) throw new NotReady(problems.join("\n"));
  // on a post that has a receipt this changes the phrase and the intent, the other steps stay
  const before = existsSync(fileOf(post.slug)) ? readReceipt(post.slug) : { started: today() };
  save(post.slug, {
    ...before,
    slug: post.slug,
    phrase,
    intent: need(opts.intent, "--intent"),
    by: need(opts.by, "--by"),
  });
  return ["started; next: facts", ...lengthNotes(post)].join("\n");
}

async function facts(post, [file], opts) {
  const receipt = readReceipt(post.slug);
  // without a file: the saved facts again, only to see that their addresses still answer
  const { rows, problems } = file
    ? parseFacts(readFileSync(file, "utf8"))
    : { rows: receipt.facts ?? [], problems: receipt.facts ? [] : ["file with facts is missing"] };
  const whole = LANGS.map((l) => plainText(post.body[l])).join("\n");
  for (const r of rows)
    if (!whole.includes(r.quote)) problems.push(`"${r.quote}" is not in the article word for word`);
  if (!rows.some((r) => r.source.startsWith("http")))
    problems.push("at least one fact needs a source with an address");
  const urls = [...new Set(rows.map((r) => r.source).filter((s) => s.startsWith("http")))];
  const status = new Map();
  await Promise.all(
    urls.map(async (url) => {
      try {
        const res = await open(url);
        await res.body?.cancel();
        status.set(url, res.status);
      } catch (error) {
        problems.push(error.message);
      }
    }),
  );
  // a line that did not change keeps its day, however old: only --read-again says somebody read it anew
  const readBefore = (row) =>
    opts["read-again"]
      ? undefined
      : receipt.facts?.find(
          (f) => f.quote === row.quote && f.source === row.source && f.says === row.says,
        )?.read;
  const found = rows.map(({ quote, source, says, byHand }) => ({
    quote,
    source,
    says,
    read: readBefore({ quote, source, says }) ?? today(),
    ...(status.has(source) ? { status: status.get(source) } : {}),
    ...(byHand || opts["by-hand"]?.includes(source) ? { byHand: true } : {}),
  }));
  // an address that did not open at all is named above already
  const opened = found.filter((f) => !f.source.startsWith("http") || f.status);
  problems.push(...new Set(opened.map(sourceProblem).filter(Boolean)));
  for (const l of LANGS)
    for (const n of looseNumbers(post.body[l], found)) problems.push(`${l}: no source for ${n}`);
  if (problems.length) throw new NotReady(problems.join("\n"));
  save(post.slug, { ...receipt, facts: found });
  return `${found.length} facts, ${urls.length} addresses opened; next: language`;
}

/** Mistakes that LanguageTool finds in a Polish text, by rule. It runs on this computer, nothing is sent out. */
function mistakes(file) {
  if (!existsSync(LANGUAGE_TOOL))
    throw new Stop(
      `set LANGUAGE_TOOL_CHECK to the LanguageTool script (docs/BLOG.md); "${LANGUAGE_TOOL}" is not a file`,
    );
  const out = JSON.parse(
    execFileSync("python3", [LANGUAGE_TOOL, file], {
      encoding: "utf8",
      timeout: CHECKER_MS,
    }),
  );
  if (!Array.isArray(out.uwagi)) throw new Stop(`${LANGUAGE_TOOL} gave no list of remarks`);
  const hard = {};
  const examples = {};
  for (const m of out.uwagi) {
    // foreign names: they do not decline ("dla Claude") and have capitals inside ("GitHub")
    if (m.regula === "NIETYPOWA_KOMBINACJA_DUZYCH_I_MALYCH_LITER") continue;
    if (m.regula === "PREP_CASUS" && /^\p{Lu}/u.test(m.blad)) continue;
    const kind = `lt_${m.regula.startsWith("MORFOLOGIK") ? "spelling" : m.regula.toLowerCase()}`;
    hard[kind] = (hard[kind] ?? 0) + 1;
    examples[kind] ??= [];
    // names once each; for a rule of grammar the words around it
    const shown = kind === "lt_spelling" ? m.blad : m.kontekst;
    if (!examples[kind].includes(shown)) examples[kind].push(shown);
  }
  return { hard, examples };
}

/** Hard tells of one text, from the checker of the humanizer skill, and for Polish its mistakes. */
function tells(text, lang) {
  if (!existsSync(CHECKER)) throw new Stop(`language checker not found: ${CHECKER}`);
  const dir = mkdtempSync(join(tmpdir(), "blog-receipt-"));
  try {
    const file = join(dir, "text.txt");
    writeFileSync(file, text);
    const out = JSON.parse(
      execFileSync("python3", [CHECKER, file], {
        encoding: "utf8",
        timeout: CHECKER_MS,
      }),
    );
    if (typeof out.hard_tells !== "object" || !out.hard_tells)
      throw new Stop(`${CHECKER} gave no hard_tells: it changed, so its answer means nothing here`);
    const hard = { ...out.hard_tells };
    // the checker takes any text with a Polish letter for Polish, also English with a Polish name
    if (lang === "en") {
      delete hard.straight_quotes_in_polish;
      return { hard, examples: out.review_candidates };
    }
    // an empty line between paragraphs, or a heading reads as the start of the next sentence
    writeFileSync(file, text.replace(/\n/g, "\n\n"));
    const lt = mistakes(file);
    return {
      hard: { ...hard, ...lt.hard },
      examples: { ...out.review_candidates, ...lt.examples },
    };
  } finally {
    rmSync(dir, { recursive: true });
  }
}

function language(post, _args, opts) {
  const receipt = readReceipt(post.slug);
  const kept = { pl: {}, en: {} };
  // a reason given before stays, so a small edit does not ask for it again, unless there are more now
  const before = (l, kind, n) =>
    n <= (receipt.language?.[l].tells[kind] ?? 0) ? receipt.language[l].kept[kind] : undefined;
  for (const k of opts.keep ?? []) {
    const m = /^(pl|en):(\w+)=(.{10,})$/s.exec(k);
    if (!m) throw new Stop(`--keep ${k}: want pl:kind="a reason of 10 characters or more"`);
    kept[m[1]][m[2]] = m[3];
  }
  const result = { hash: postHash(post), date: today() };
  const left = [];
  for (const l of LANGS) {
    const { hard, examples } = tells(plainText(post.body[l]), l);
    for (const [kind, n] of Object.entries(hard)) kept[l][kind] ??= before(l, kind, n);
    result[l] = {
      tells: hard,
      kept: Object.fromEntries(
        Object.entries(kept[l]).filter(([kind, reason]) => hard[kind] && reason),
      ),
    };
    for (const [kind, n] of Object.entries(hard))
      if (!result[l].kept[kind])
        left.push(`${l}: ${n} x ${kind}: ${JSON.stringify(examples[kind])}`);
  }
  if (left.length) throw new NotReady(`${left.join("\n")}\nFix the text, or --keep with a reason.`);
  save(post.slug, { ...receipt, language: result });
  return "language checked; next: a cold reader for pl and for en";
}

const ARTICLE = "\nARTICLE\n";

function prompt(post, [lang, file]) {
  const l = langOf(lang);
  const ask = `You read one blog article. You are an adult with an ordinary job and no background at all in its subject, in computers or in AI; you came from a search engine, on a phone. You know nothing about the author, his other texts or this task beyond what is here. Do not open files, search, use what you know from elsewhere or guess what he meant.

Answer in English, in exactly this form, one item per line, nothing else:
UNDERSTOOD: what the article says and what you can do after it, 2 to 4 sentences
TERM: "the word, abbreviation, name or number as it stands in the text" | what you could not tell
STOP: "words copied exactly from one line of the article" | why you stopped, doubted or got lost there
ALONE: one sentence: what somebody who never saw a film by this author takes away from this text alone; "nothing" if it only makes sense with the film
NEXT: what you would type into a search engine after reading

TERM: one line for EVERY word, abbreviation, product name or number that the text does not explain in the paragraph where it first stands, and for every picture whose short text is not explained in the paragraph before or after it (then copy a few words of its description). Do not be polite and do not skip a word because you have heard it. The question is "what is this?", not "where do I click?" or "tell me more": a word the paragraph says enough about to follow the sentence is explained. A title and the summary under it have no room to explain: judge their words by the first paragraph that uses them. Everyday words and names that explain themselves (Google, Excel, e-mail) are fine. "TERM: none" only if there was nothing.
STOP: one line for every other place, the worst first, 8 at most: a sentence that does not follow from the one before, two statements that contradict each other, "this" or "then" with nothing to point at, a claim you doubt. "STOP: none" only if there was no such place.
NEXT: 1 to 3 lines.
`;
  writeFileSync(need(file, "file to write"), `${ask}${ARTICLE}${readerText(post.body[l])}\n`);
  return `give this file, and nothing else, to a fresh reader: ${file}`;
}

function reader(post, [lang, file], opts) {
  const l = langOf(lang);
  const receipt = readReceipt(post.slug);
  const { value, problems } = parseReader(readFileSync(need(file, "file with the answer"), "utf8"));
  // the text as it was read: the author may have fixed the article since
  const text = readFileSync(need(opts.read, "--read (the prompt file)"), "utf8").split(ARTICLE)[1];
  if (!text) throw new Stop(`${opts.read}: not a file written by the step "prompt"`);
  for (const s of value.stops)
    if (!text.includes(s.quote)) problems.push(`the reader's "${s.quote}" is not in the article`);
  for (const t of value.terms)
    if (!text.toLowerCase().includes(t.term.toLowerCase()))
      problems.push(`the reader's "${t.term}" is not in the article`);
  problems.push(...termProblems(post.body[l], value.terms));
  if (problems.length) throw new NotReady(problems.join("\n"));
  const by = need(opts.by, "--by");
  const entry = { by, date: today(), parts: partHashes(text), ...value };
  save(post.slug, { ...receipt, readers: { ...receipt.readers, [l]: entry } });
  return `reader (${l}) saved: ${value.terms.length} terms, ${value.stops.length} stops, ${value.next.length} next searches`;
}

async function sourceText(name) {
  if (!name.startsWith("youtube:")) {
    const res = await open(name);
    if (!res.ok) throw new NotReady(`${name} answers ${res.status}; save its text and use --text`);
    const text = htmlText(await res.text());
    const count = words(text).length;
    if (count < MIN_PAGE_WORDS)
      throw new NotReady(
        `${name}: ${count} words on the page, the article is not among them; save its text and use --text`,
      );
    return text;
  }
  const res = await open(`https://www.youtube.com/watch?v=${name.slice("youtube:".length)}`);
  if (!res.ok) throw new NotReady(`YouTube answers ${res.status} for ${name}; try again later`);
  const text = youtubeDescription(await res.text());
  if (!text)
    throw new NotReady(
      `${name}: no description to read (a film that is not public yet?). Give its text: --text ${name}=<file>`,
    );
  return text;
}

async function overlap(post, _args, opts) {
  const receipt = readReceipt(post.slug);
  const given = new Map();
  for (const t of opts.text ?? []) {
    const at = t.lastIndexOf("=");
    if (at < 1) throw new Stop(`--text ${t}: want <name>=<file>`);
    given.set(t.slice(0, at), readFileSync(t.slice(at + 1), "utf8"));
  }
  const against = [];
  for (const name of copySources(post)) {
    const other = given.get(name) ?? (await sourceText(name));
    const count = words(other).length;
    if (count < MIN_SOURCE_WORDS)
      throw new NotReady(
        `${name}: only ${count} words to compare with, so nothing was compared. Give its text: --text ${name}=<file>`,
      );
    const shares = LANGS.map((l) => copiedShare(plainText(post.body[l]), other));
    against.push({
      name,
      words: count,
      share: Math.round(Math.max(...shares) * 1000) / 1000,
      ...(given.has(name) ? { fromFile: true } : {}),
    });
  }
  const copied = against.filter((a) => a.share > MAX_COPIED);
  if (copied.length)
    throw new NotReady(
      copied.map((a) => `${Math.round(a.share * 100)}% copied from ${a.name}`).join("\n"),
    );
  save(post.slug, { ...receipt, overlap: { hash: postHash(post), date: today(), against } });
  return `compared with ${against.length}: ${against.map((a) => `${a.name} ${a.share}`).join(", ") || "nothing to compare with"}`;
}

function seal(post, _args, opts) {
  const receipt = readReceipt(post.slug);
  const sealed = {
    ...receipt,
    seal: { hash: postHash(post), by: need(opts.by, "--by"), date: today() },
  };
  const problems = receiptProblems(post, sealed);
  if (problems.length) throw new NotReady(receiptMessage(post.slug, problems));
  save(post.slug, sealed);
  return "sealed; run npm test";
}

function verify(post) {
  const problems = existsSync(fileOf(post.slug))
    ? receiptProblems(post, readReceipt(post.slug))
    : ["there is no receipt"];
  if (problems.length) throw new NotReady(receiptMessage(post.slug, problems));
  return [`the receipt of ${post.slug} is valid`, ...lengthNotes(post)].join("\n");
}

const STEPS = { start, facts, language, prompt, reader, overlap, seal, verify };

try {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      phrase: { type: "string" },
      intent: { type: "string" },
      by: { type: "string" },
      read: { type: "string" },
      "read-again": { type: "boolean" },
      "by-hand": { type: "string", multiple: true },
      keep: { type: "string", multiple: true },
      text: { type: "string", multiple: true },
    },
  });
  const [step, slug, ...rest] = positionals;
  if (!Object.hasOwn(STEPS, step ?? ""))
    throw new Stop(`step "${step ?? ""}": want one of ${Object.keys(STEPS).join(", ")}`);
  const post = findPost(slug ?? "");
  if (!post) throw new Stop(`no post "${slug ?? ""}" in src/data/posts.ts (${POSTS.length} posts)`);
  console.log(await STEPS[step](post, rest, values));
} catch (error) {
  console.error(error.message);
  process.exitCode = error instanceof NotReady ? 1 : 2;
}
