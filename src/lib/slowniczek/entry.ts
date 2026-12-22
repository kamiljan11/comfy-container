import { z } from "zod";

/**
 * One entry of the /slowniczek dictionary (ADR 0013). Entries are DATA, one JSON file per word in
 * src/content/slowniczek/hasla/, because they grow with the video series; this schema is the
 * contract every file must meet. Field names are Polish on purpose: they are the words the editor
 * (Kamil) uses in the files (docs/GLOSSARY.md › slowniczek).
 */

export const CATEGORIES = {
  "rozmowa-z-ai": { label: "Rozmowa z AI", hint: "Słowa, które przydają się w każdym czacie." },
  "budowanie-z-ai": {
    label: "Budowanie z AI",
    hint: "Gdy prosisz AI o stronę, sklep albo program.",
  },
  "projekt-i-zespol": {
    label: "Projekt i zespół",
    hint: "Kto co robi i jak się umawia z software housem.",
  },
  "wdrozenie-i-utrzymanie": {
    label: "Wdrożenie i utrzymanie",
    hint: "Gdy program wychodzi do ludzi i ma działać dalej.",
  },
  architektura: { label: "Architektura", hint: "Z czego składa się większy system." },
  bezpieczenstwo: {
    label: "Bezpieczeństwo",
    hint: "Jak nie dać się oszukać i nie stracić danych ani dostępu.",
  },
  technologie: {
    label: "Technologie",
    hint: "Nazwy narzędzi i protokołów, które słyszysz od fachowców.",
  },
} as const;

export type CategoryId = keyof typeof CATEGORIES;
export const CATEGORY_IDS = Object.keys(CATEGORIES) as CategoryId[];

/** Lv1 = everyday chat, Lv2 = building with AI, Lv3 = larger systems (the series' ladder). */
export const LEVELS = { 1: "Lv1 · czat", 2: "Lv2 · budowanie", 3: "Lv3 · system" } as const;
export type Level = 1 | 2 | 3;

const text = (max: number) => z.string().trim().min(2).max(max);
const SLUG_RX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const entrySchema = z
  .object({
    slug: z.string().regex(SLUG_RX),
    haslo: text(60),
    en: text(80).optional(),
    /** How to say it, Polish respelling without slashes: "fju szot". Only for foreign words. */
    wymowa: text(60).optional(),
    /** Other names people use for the same thing ("okno kontekstowe" for kontekst): found by search. */
    inaczej: z.array(text(60)).min(1).max(6).optional(),
    czescMowy: z.enum(["rzecz.", "czas.", "przym.", "skrót"]),
    krotko: text(140),
    dluzej: text(600),
    poCo: text(300),
    /** Why the word matters when working with AI (Kamil 2026-12-22): every entry has one, also the
     * words further from AI. Optional in the schema, required by entries.test.ts. */
    przyAi: text(300).optional(),
    kategoria: z.enum(CATEGORY_IDS as [CategoryId, ...CategoryId[]]),
    poziom: z.union([z.literal(1), z.literal(2), z.literal(3)]),
    prompty: z
      .array(
        z.object({ slabo: text(300), lepiej: text(500), dlaczego: text(200).optional() }).strict(),
      )
      .min(2)
      .max(3),
    /** The same word at a higher level of the series (13 words in the catalogue have one). */
    glebiej: z.array(
      z.object({ poziom: z.union([z.literal(2), z.literal(3)]), tekst: text(300) }).strict(),
    ),
    powiazane: z.array(z.string().regex(SLUG_RX)).max(6),
    zrodla: z.array(z.object({ nazwa: text(120), url: z.url().nullable() }).strict()).min(1),
    /** Link to the episode; null until it is published. */
    film: z.url().nullable(),
    dodano: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  })
  .strict();

export type Entry = z.infer<typeof entrySchema>;

export type ParseProblem = { file: string; problem: string };

/**
 * Validates the raw JSON modules (path -> content) into entries. Pure. A bad file is reported and
 * skipped, never thrown: one typo must not take the whole dictionary down on production. The unit
 * test asserts zero problems, so a bad file fails CI before it ships.
 */
export function parseEntries(files: Record<string, unknown>): {
  entries: Entry[];
  problems: ParseProblem[];
} {
  const entries: Entry[] = [];
  const problems: ParseProblem[] = [];
  for (const [file, raw] of Object.entries(files)) {
    const r = entrySchema.safeParse(raw);
    if (!r.success) {
      problems.push({
        file,
        problem: r.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; "),
      });
      continue;
    }
    const base = file
      .split("/")
      .pop()
      ?.replace(/\.json$/, "");
    if (base !== r.data.slug) {
      problems.push({ file, problem: `slug "${r.data.slug}" != file name "${base}"` });
      continue;
    }
    entries.push(r.data);
  }
  const slugs = new Set<string>();
  for (const e of entries) {
    if (slugs.has(e.slug)) problems.push({ file: e.slug, problem: "duplicate slug" });
    slugs.add(e.slug);
  }
  for (const e of entries) {
    for (const rel of e.powiazane) {
      if (!slugs.has(rel))
        problems.push({ file: e.slug, problem: `related "${rel}" does not exist` });
      if (rel === e.slug) problems.push({ file: e.slug, problem: "related to itself" });
    }
  }
  return { entries, problems };
}
