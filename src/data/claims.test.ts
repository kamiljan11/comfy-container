import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { AREA_USES } from "./areaUses";

/** Every spelling: neither a page nor the chat may send visitors there. */
const UNUSED_DOMAIN = /masgroup\.is/i;

/*
 * Claims the case studies do not back, found by the audits of 2026-09-13/15
 * and taken off the site. The site is also the grounding source for the chat
 * bot and a future email agent, so a phrase like this coming back is a
 * factual regression, not a wording choice. Add to the list; never remove
 * from it without a source in src/data/caseStudies.ts.
 */
const FORBIDDEN: { phrase: RegExp; why: string }[] = [
  {
    phrase:
      /33 (scheduled agents|agenty na harmonogramie|zdefiniowanych)|(about|około|ok\.) 18 (active|aktywnych)/i,
    why: "counted 2026-09-21: 41 scheduled tasks (35 Cowork + 6 Claude Code); '18 active daily' unverifiable",
  },
  {
    phrase: /second deal mid-close|drugi kontrakt jest w trakcie zamykania/i,
    why: "dated, unverifiable sales claim removed from the Reykjawwwik case study (2026-09-21)",
  },
  {
    phrase: /28 (tables|tabel), 7 (edge functions|funkcji brzegowych)/i,
    why: "stale MAS Warsztat inventory; repo on 2026-09-21 had ~86 tables, 30 edge functions, 177 migrations",
  },
  {
    phrase: /(blisko|close to|około|about) 40 (developer|programist)/i,
    why: "CetusPro headcount not confirmed for publication (2026-09-21)",
  },
  { phrase: UNUSED_DOMAIN, why: "the owner no longer uses this domain (2026-12-23)" },
  { phrase: /top-rated/i, why: "Sleipnir: the case study says well-reviewed" },
  { phrase: /najwyżej ocenian/i, why: "Sleipnir: the case study says well-reviewed" },
  { phrase: /hand-built/i, why: "AI coding agents write the code; Kamil owns spec/review/deploy" },
  { phrase: /RAG over a knowledge base/i, why: "no case study uses RAG for this" },
  { phrase: /WhatsApp bots?[^.]{0,120}in production/i, why: "no WhatsApp bot is in production" },
  { phrase: /production[^.]{0,80}WhatsApp bots?/i, why: "no WhatsApp bot is in production" },
  { phrase: /boty WhatsApp[^.]{0,120}na produkcj/i, why: "no WhatsApp bot is in production" },
  { phrase: /produkcj[^.]{0,80}boty WhatsApp/i, why: "no WhatsApp bot is in production" },
  { phrase: /AI champion/i, why: "no case study describes trained AI champions" },
  { phrase: /nextcar\.is/i, why: "no case study covers it" },
  // Held against logs, services and repositories on 2026-12-24:
  {
    phrase:
      /(n8n|status calls|automatyczne telefony)[^.]{0,120}(in production|in daily use|na produkcji)|in daily use: n8n/i,
    why: "n8n is switched off since 2026-12-24; the phone agent was a prototype of May 2026",
  },
  {
    phrase: /running at a client right now|działa dziś u któregoś klienta/i,
    why: "not true of every kind of work he offers",
  },
  {
    phrase: /audits itself daily|audytuje się codziennie/i,
    why: "the rules are measured once a week since November 2026",
  },
  {
    phrase: /automatic receptionist|automatyczna sekretarka/i,
    why: "no call was ever answered by a machine, and the number was given back in June 2026",
  },
  {
    phrase: /before go-live and found 32|przed uruchomieniem: wykrycie 32/i,
    why: "the audit of the rental's data is dated 2026-07-04, three days after go-live",
  },
  {
    phrase: /tenders daily from Polish and EU|oraz prowadzenie lejka ofert/i,
    why: "the tender radar got as far as a test site, its daily collection was switched off in December 2026",
  },
  {
    phrase: /skills I use every day|skille, których używam na co dzień/i,
    why: "of the 19 published skills Claude loaded 12 in the 30 days before 2026-12-24, three of them often",
  },
  {
    phrase: /(AI|model|Claude) never sees|(AI|model|Claude) (go )?nigdy nie widzi/i,
    why: "a design aim, not a fact anybody can promise",
  },
  // Pages that said the opposite of each other until 2026-12-25:
  {
    phrase: /Nie obiecuję, że odpiszę szybko|cannot promise a fast reply/i,
    why: "the form and the chat promise a reply within one working day",
  },
  {
    phrase: /narzędzia, które sam napisałem|Napisałem narzędzie, które|I wrote a tool/i,
    why: "AI coding agents write the code",
  },
  {
    phrase: /"Wdrożenia robię|[.] Wdrożenia robię|I do (these )?rollouts/,
    why: "he does some of them with Arkadiusz Dworak, not all (Kamil, 2026-12-25)",
  },
  {
    phrase: /Sam buduję automatyczne telefony/i,
    why: "one prototype in May 2026, the number was given back in June",
  },
  {
    phrase: /układa zgłoszenia według kryteriów|orders applications by criteria/i,
    why: "the page about HR says that AI neither scores nor ranks candidates",
  },
  {
    phrase: /(zespół handlowy korzysta|handlowcy pracują)|sales team (runs|works on) it/i,
    why: "he handed MAS Group over in 2026 and does not know how it works there today",
  },
  {
    phrase: /Nie trenuję modeli|I don't train models/i,
    why: "he has tuned one model, of his own voice; say which models he does not train",
  },
  // The four AI services (2026-12-25) are offers; he runs their tools himself, no company has bought one:
  {
    phrase:
      /(przeszkoliłem|przeszkoliliśmy|wyszkoliłem)[^.]{0,40}(firm|zespoł|osób|pracownik)|\b(I|we)('ve| have)? trained (over |more than )?\d+/i,
    why: "there is no record of an AI training held at a company",
  },
  {
    phrase:
      /(wytrenował|dostroił)(em|iśmy)[^.]{0,40}dla (firmy|firm|klient)|\b(trained|tuned|fine-tuned) [^.]{0,30}models? for (a |our |my )?(client|compan)/i,
    why: "the only model he tuned is one of his own voice",
  },
  {
    phrase: /\b(nasi|naszych|naszym) klien|\bour (clients|customers)\b/i,
    why: "he works in his own name, and the AI services have no clients yet",
  },
  {
    phrase: /Kod i dane zostają po Waszej stronie|The code and the data stay on your side/i,
    why: "with AI in the system its provider receives what it needs to answer",
  },
];

// Every source file the site renders or the bot grounds on — including the
// case studies themselves. Tests are skipped: this file has to name the phrases.
const FILES = readdirSync("src", { recursive: true, encoding: "utf8" })
  .filter((f) => /\.(ts|tsx)$/.test(f) && !/\.test\.tsx?$/.test(f))
  .map((f) => join("src", f));

// Copy is often split across lines as "a" + "b"; join the seams so a phrase
// cut in two is still caught as one sentence.
const seamless = (text: string) => text.replace(/["'`]\s*\+\s*["'`]/g, "");

describe("claims the site must not make", () => {
  it("scans the whole source tree", () => {
    expect(FILES.length).toBeGreaterThan(20);
    expect(FILES).toContain(join("src", "data", "caseStudies.ts"));
  });

  for (const file of FILES) {
    it(`${file} carries none of the retracted claims`, () => {
      const text = seamless(readFileSync(file, "utf-8"));
      const hits = FORBIDDEN.filter((f) => f.phrase.test(text)).map(
        (f) => `${String(f.phrase)} — ${f.why}`,
      );
      expect(hits).toEqual([]);
    });
  }

  // Dictionary entries (JSON), long texts (Markdown) and public/ reach visitors
  // too, but are not code, so the scan above does not see them.
  it("no content or public file names the unused domain", () => {
    const files = ["src", "public"].flatMap((dir) =>
      readdirSync(dir, { recursive: true, encoding: "utf8" })
        .filter((f) => /\.(json|md|html|js|txt|xml|svg|webmanifest)$/.test(f))
        .map((f) => join(dir, f)),
    );
    expect(files.some((f) => f.includes(join("slowniczek", "hasla")))).toBe(true);
    expect(files.filter((f) => UNUSED_DOMAIN.test(readFileSync(f, "utf8")))).toEqual([]);
  });

  it.each(["pl", "en"] as const)("offers the voice agent as the prototype it is (%s)", (lang) => {
    const uses = Object.values(AREA_USES[lang]).flat();
    const voice = uses.filter((u) => /agent głosowy|voice agent/i.test(u.title));
    expect(voice.length).toBeGreaterThan(0);
    for (const u of voice) expect(u.body, u.title).toMatch(/prototyp/i);
  });

  it("catches a phrase split across a string concatenation", () => {
    const split = seamless('"Helped grow it into a top-" + "rated tour"');
    expect(FORBIDDEN.some((f) => f.phrase.test(split))).toBe(true);
  });
});
