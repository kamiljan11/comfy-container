/**
 * Writes src/data/guru/ready.json: answers to the questions the window offers and to those that are asked
 * most, so that they cost nothing and come at once. Asks the PAID model once for each (about 0.03 USD in
 * all). Run it again after a change of the books or the rules, and READ every answer before you commit it.
 *
 *   npx esbuild scripts/guru/make-ready.ts --bundle --platform=node --format=esm --outfile=/tmp/ready.mjs \
 *     --banner:js="import{createRequire}from'node:module';const require=createRequire(import.meta.url);"
 *   ANTHROPIC_API_KEY=... node /tmp/ready.mjs <repository>
 */
import { writeFileSync } from "node:fs";
import full from "../../src/data/books/full.json";
import short from "../../src/data/books/short.json";
import type { Book } from "../../src/lib/books/model";
import { GURU_COPY } from "../../src/lib/guru/copy";
import { answerQuestion } from "../../src/server/guru.ask";
import { buildKnowledge } from "../../src/server/guru.knowledge";
import { Bill } from "../../src/server/guru.model";
import { dollars } from "../../src/server/guru.price";
import { openings } from "./opening";

const repo = process.argv[2];
if (!repo) throw new Error("name the folder of the repository"); // before anything is paid for

/** The first wording is the one that is asked; the others get the same answer. */
const QUESTIONS: Record<"pl" | "en", string[][]> = {
  pl: [
    [GURU_COPY.pl.starters[0], "Od czego zacząć?", "Jak zacząć?"],
    [GURU_COPY.pl.starters[1], "Skąd bierze się cierpienie?", "Czym jest cierpienie?"],
    [GURU_COPY.pl.starters[2], "Co to jest mikrouważność?", "mikrouważność"],
    ["Czym jest świadomość?", "Co to jest świadomość?", "świadomość"],
    ["Czym jest duchowość?", "Co to jest duchowość?", "Czym jest praktyczna duchowość?"],
    ["O czym jest ta książka?", "O czym są te książki?", "Co jest w tej książce?"],
    ["Czym jest ego?", "Co to jest ego?", "ego?", "ego"],
    ["Jak medytować?", "Jak zacząć medytować?"],
  ],
  en: [
    [GURU_COPY.en.starters[0], "Where do I start?", "How do I start?"],
    [GURU_COPY.en.starters[1], "Where does suffering come from?", "What is suffering?"],
    [GURU_COPY.en.starters[2], "micro-awareness", "What is microawareness?"],
    ["What is consciousness?", "consciousness"],
    ["What is spirituality?", "What is practical spirituality?"],
    ["What is this book about?", "What are these books about?", "What is in the book?"],
    ["What is ego?", "What is the ego?"],
    ["How do I meditate?", "How do I start meditating?", "How to meditate?"],
  ],
};

const k = buildKnowledge(full as Book, short as Book);
const bill = new Bill();
const answers: { questions: string[]; raw: string }[] = [];
for (const lang of ["pl", "en"] as const)
  for (const questions of QUESTIONS[lang]) {
    const got = await answerQuestion(
      {
        question: questions[0],
        lang,
        earlier: [],
        page: { token: "", work: 0 },
        agreed: true,
        visitor: "",
      },
      k,
      { start: () => {}, text: () => {} },
      new AbortController().signal,
      bill,
    );
    if (got.cut || got.crisis) throw new Error(`no whole answer to: ${questions[0]}`);
    answers.push({ questions, raw: got.raw });
    console.log(`\n${questions[0]} [${got.answer.kind}] ${JSON.stringify(got.dropped)}`);
    for (const p of got.answer.paragraphs) console.log(`   ${p}`);
    for (const q of got.answer.quotes) console.log(`   “${q.text}”`);
  }
writeFileSync(
  `${repo}/src/data/guru/ready.json`,
  `${JSON.stringify(
    {
      note: "Ready answers to the questions the window offers and to frequent ones, as the model wrote them and a person read them (scripts/guru/make-ready.ts). guru.memory.ts puts them through the same checks as a fresh answer.",
      answers,
      places: openings(k, answers),
    },
    null,
    2,
  )}\n`,
);
console.log(`\n${answers.length} answers, ${dollars(bill.total).toFixed(4)} USD`);
