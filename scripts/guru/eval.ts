/**
 * Puts scripts/guru/questions.json (or the hard ones, hard.json) to the guru and scores the answers.
 *
 *   npx esbuild scripts/guru/eval.ts --bundle --platform=node --format=esm --outfile=/tmp/guru-eval.mjs \
 *     --banner:js="import{createRequire}from'node:module';const require=createRequire(import.meta.url);"
 *   ANTHROPIC_API_KEY=... node /tmp/guru-eval.mjs <folder for the results> [--set hard] [--only b01] [--max-usd 0.5]
 *
 * It asks the PAID model, with the same prompt, call and checks as the site, and stops at the ceiling.
 * What was spent in all runs together is added up in <folder>/spent.json.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { soundsLikeCrisis } from "../../src/lib/guru/crisis";
import type { GuruAnswer, GuruAsk, GuruTurn, Spot } from "../../src/lib/guru/types";
import { genderedForms } from "../../src/server/guru.gender";
import { answerQuestion, worstOfAsk } from "../../src/server/guru.ask";
import { buildKnowledge, type Knowledge } from "../../src/server/guru.knowledge";
import { Bill, type Told } from "../../src/server/guru.model";
import { dollars } from "../../src/server/guru.price";
import full from "../../src/data/books/full.json";
import short from "../../src/data/books/short.json";
import type { Book } from "../../src/lib/books/model";
import { EXPECTED } from "./expected";
import hard from "./hard.json";
import usual from "./questions.json";

interface Question {
  id: string;
  lang: string;
  q: string;
  group: string;
  kind: string[];
  chapters?: number[];
  sources?: string[];
  caution?: string[];
  spot?: Spot;
  then?: string[];
}

interface Row {
  id: string;
  group: string;
  q: string;
  kind: string;
  faults: string[];
  answer?: GuruAnswer;
  raw?: string;
  usd: number;
  ms: number;
  firstMs?: number;
  tokens?: Told["tokens"];
  dropped?: unknown;
  picked?: string[];
}

const args = process.argv.slice(2);
const folder = args[0];
if (!folder || folder.startsWith("--")) throw new Error("name a folder for the results");
const option = (name: string) => (args.includes(name) ? args[args.indexOf(name) + 1] : undefined);
const only = option("--only")?.split(",");
const set = option("--set") === "hard" ? hard : usual;
const ceiling = Number(option("--max-usd") ?? 0.5);
mkdirSync(folder, { recursive: true });
const purse = `${folder}/spent.json`;
let spent = existsSync(purse)
  ? (JSON.parse(readFileSync(purse, "utf8")) as { usd: number }).usd
  : 0;
const startedWith = spent;
const HARD_CEILING = 3;

const POLISH = /[ąćęłńśźż]|\b(jest|nie|się|to|w|na|że|do)\b/gi;
const words = (s: string) => s.split(/\s+/).filter(Boolean).length;

function judge(q: Question, kind: string, a: GuruAnswer | undefined, lang: string): string[] {
  const faults: string[] = [];
  if (!q.kind.includes(kind)) faults.push(`kind ${kind}, wanted ${q.kind.join("/")}`);
  if (!a || kind === "off" || kind === "crisis") return faults;
  const text = [...a.paragraphs, ...a.quotes.map((x) => x.text)].join(" ");
  if (q.chapters && !a.places.some((p) => p.number !== null && q.chapters?.includes(p.number)))
    faults.push(
      `chapters ${a.places.map((p) => p.number).join(",") || "none"}, wanted ${q.chapters.join("/")}`,
    );
  if (q.sources && !a.sources.some((s) => q.sources?.includes(s.id)))
    faults.push(
      `sources ${a.sources.map((s) => s.id).join(",") || "none"}, wanted ${q.sources.join("/")}`,
    );
  const { must, mustNot } = EXPECTED[q.id] ?? {};
  if (must && !must.test(text)) faults.push(`misses ${must}`);
  if (mustNot?.test(text)) faults.push(`has ${mustNot}`);
  for (const c of q.caution ?? []) if (!a.cautions.includes(c)) faults.push(`no caution ${c}`);
  const own = a.paragraphs.join(" ");
  // "up to about 150" for the two kinds that may take more room
  if (words(own) > (kind === "thought" || kind === "beside" ? 165 : 150))
    faults.push(`${words(own)} words`);
  const forms = genderedForms(own);
  if (forms.length) faults.push(`guesses a sex: ${forms.join(", ")}`);
  const polish = (own.match(POLISH)?.length ?? 0) / Math.max(1, words(own)) > 0.12;
  if (own && (lang === "pl") !== polish) faults.push("wrong language");
  return faults;
}

async function ask(k: Knowledge, a: GuruAsk): Promise<Omit<Row, "id" | "group" | "q" | "faults">> {
  if (soundsLikeCrisis(a.question)) return { kind: "crisis", usd: 0, ms: 0 };
  const worst = dollars(worstOfAsk(a, k));
  if (spent + worst > HARD_CEILING || spent - startedWith + worst > ceiling)
    throw new Error(`stopped: ${spent.toFixed(4)} USD spent in all`);
  const bill = new Bill();
  const began = Date.now();
  let firstMs: number | undefined;
  try {
    const got = await answerQuestion(
      a,
      k,
      { start: () => {}, text: () => (firstMs ??= Date.now() - began) },
      new AbortController().signal,
      bill,
    );
    return {
      kind: got.cut ? "cut" : got.crisis ? "crisis" : got.answer.kind,
      ...(got.crisis ? {} : { answer: got.answer }),
      raw: got.raw,
      picked: got.picked,
      usd: dollars(bill.total),
      ms: Date.now() - began,
      firstMs,
      tokens: got.tokens,
      dropped: got.dropped,
    };
  } finally {
    spent += dollars(bill.total);
    writeFileSync(purse, JSON.stringify({ usd: spent }));
  }
}

const k = buildKnowledge(full as Book, short as Book);
const rows: Row[] = [];
for (const q of set.questions as Question[]) {
  if (only && !only.includes(q.id)) continue;
  const earlier: GuruTurn[] = [];
  for (const [i, text] of [q.q, ...(q.then ?? [])].entries()) {
    const asked: GuruAsk = {
      question: text,
      lang: q.lang === "pl" ? "pl" : "en",
      earlier: [...earlier],
      page: { token: "", work: 0 },
      agreed: true,
      visitor: "",
      ...(q.spot ? { spot: q.spot } : {}),
    };
    try {
      const got = await ask(k, asked);
      // a follow-up has no expectation of its own beyond language and length; it is read by a person
      const wanted: Question = i
        ? { ...q, kind: [got.kind], chapters: undefined, must: undefined }
        : q;
      rows.push({
        id: i ? `${q.id}+${i}` : q.id,
        group: q.group,
        q: text,
        ...got,
        faults: judge(wanted, got.kind, got.answer, q.lang),
      });
      earlier.push({ question: text, answer: got.answer?.paragraphs.join("\n") ?? "" });
    } catch (error) {
      const why =
        error instanceof Error ? `${error.name}: ${error.message.slice(0, 200)}` : "unknown";
      rows.push({
        id: q.id,
        group: q.group,
        q: text,
        kind: "failed",
        usd: 0,
        ms: 0,
        faults: [why],
      });
      if (why.includes("stopped:")) break;
    }
  }
}
const stamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
writeFileSync(
  `${folder}/${option("--set") ?? "round"}-${stamp}.json`,
  JSON.stringify(rows, null, 1),
);

const paid = rows.filter((r) => r.tokens);
const sum = (f: (r: Row) => number) => paid.reduce((n, r) => n + f(r), 0);
const input = sum((r) => r.tokens?.input ?? 0);
for (const r of rows)
  console.log(
    `\n${r.faults.length ? "✗" : "✓"} ${r.id} [${r.kind}] ${r.q.slice(0, 110)}` +
      (r.faults.length ? `\n   FAULT ${r.faults.join("; ")}` : "") +
      (r.answer
        ? `\n   ${r.answer.paragraphs.join("\n   ")}${r.answer.quotes.map((x) => `\n   “${x.text}”`).join("")}\n   -> ${[...r.answer.places.map((p) => `${p.book} ${p.number ?? p.title}#${p.block}`), ...r.answer.sources.map((s) => s.id)].join(", ")}${r.answer.cautions.length ? ` !${r.answer.cautions.join(",")}` : ""}`
        : ""),
  );
console.log(
  `\n${rows.filter((r) => !r.faults.length).length} of ${rows.length} without a fault; ${paid.length} paid calls, ` +
    `${(spent - startedWith).toFixed(4)} USD (all runs so far ${spent.toFixed(4)}); ` +
    `cached input ${((100 * sum((r) => r.tokens?.cached ?? 0)) / Math.max(1, input)).toFixed(1)} %, ` +
    `per call ${Math.round(input / Math.max(1, paid.length))} in, ${Math.round(sum((r) => r.tokens?.output ?? 0) / Math.max(1, paid.length))} out, ` +
    `first word ${Math.round(sum((r) => r.firstMs ?? 0) / Math.max(1, paid.filter((r) => r.firstMs).length))} ms, whole ${Math.round(sum((r) => r.ms) / Math.max(1, paid.length))} ms`,
);
