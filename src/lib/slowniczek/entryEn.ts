import { z } from "zod";
import type { Entry } from "./entry";

/**
 * The English text of one /slowniczek entry: a file in src/content/slowniczek/hasla-en/ with the
 * same name as the Polish one. Only what a reader reads is translated; category, level, links,
 * sources and dates stay in the Polish file, so there is one place to change them. Field names are
 * the same as in the Polish file (docs/GLOSSARY.md › slowniczek).
 */

const text = (max: number) => z.string().trim().min(2).max(max);
const level = z.union([z.literal(2), z.literal(3)]);

export const entryEnSchema = z
  .object({
    slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    haslo: text(60),
    inaczej: z.array(text(60)).min(1).max(6).optional(),
    krotko: text(140),
    dluzej: text(600),
    poCo: text(300),
    przyAi: text(300),
    prompty: z
      .array(
        z.object({ slabo: text(300), lepiej: text(500), dlaczego: text(200).optional() }).strict(),
      )
      .min(2)
      .max(3),
    glebiej: z.array(z.object({ poziom: level, tekst: text(300) }).strict()),
  })
  .strict();

export type EntryEn = z.infer<typeof entryEnSchema>;

/** An entry as shown to the reader. `original` is the Polish headword, set in the English version
 *  when it differs from the English one. */
export type ShownEntry = Entry & { original?: string };

const POLISH_LETTER = /[ąćęłńóśźż]/i;

/** Every text of a translation, for checks that run over all of it. Pure. */
export function textsOf(en: EntryEn): string[] {
  return [
    en.haslo,
    ...(en.inaczej ?? []),
    en.krotko,
    en.dluzej,
    en.poCo,
    en.przyAi,
    ...en.prompty.flatMap((p) => [p.slabo, p.lepiej, ...(p.dlaczego ? [p.dlaczego] : [])]),
    ...en.glebiej.map((g) => g.tekst),
  ];
}

/**
 * Why a translation does not fit its Polish entry, or null when it does: the same number of
 * prompts, an explanation where the Polish prompt has one, the same deeper levels, no Polish
 * letters left in the text. Pure.
 */
export function mismatch(pl: Entry, en: EntryEn): string | null {
  if (en.prompty.length !== pl.prompty.length)
    return `prompts: ${en.prompty.length}, Polish has ${pl.prompty.length}`;
  for (const [i, p] of pl.prompty.entries()) {
    if (!!p.dlaczego !== !!en.prompty[i].dlaczego) return `prompt ${i + 1}: "dlaczego" differs`;
  }
  const levels = (list: readonly { poziom: number }[]) => list.map((g) => g.poziom).join(",");
  if (levels(en.glebiej) !== levels(pl.glebiej)) return "deeper levels differ from Polish";
  const polish = textsOf(en).find((t) => POLISH_LETTER.test(t));
  if (polish) return `Polish letters in: "${polish.slice(0, 60)}"`;
  return null;
}

/** The Polish entry with its texts replaced by the English ones. The Polish respelling (`wymowa`)
 *  and the "ang." name go: they are notes for a Polish reader. Pure. */
export function localize(pl: Entry, en: EntryEn): ShownEntry {
  return {
    slug: pl.slug,
    haslo: en.haslo,
    ...(en.inaczej ? { inaczej: en.inaczej } : {}),
    czescMowy: pl.czescMowy,
    krotko: en.krotko,
    dluzej: en.dluzej,
    poCo: en.poCo,
    przyAi: en.przyAi,
    kategoria: pl.kategoria,
    poziom: pl.poziom,
    prompty: en.prompty,
    glebiej: en.glebiej,
    powiazane: pl.powiazane,
    zrodla: pl.zrodla,
    film: pl.film,
    dodano: pl.dodano,
    ...(en.haslo.toLowerCase() === pl.haslo.toLowerCase() ? {} : { original: pl.haslo }),
  };
}

export type EnProblem = { file: string; problem: string };

/**
 * Pairs the English files (path -> content) with the Polish entries. Pure. An entry without a
 * usable translation stays Polish in the English list and is reported: one bad file must not take
 * a page down. The unit test asserts zero problems, so a missing translation fails CI.
 */
export function localizeAll(
  pl: readonly Entry[],
  files: Record<string, unknown>,
): { entries: ShownEntry[]; problems: EnProblem[] } {
  const problems: EnProblem[] = [];
  const bySlug = new Map<string, EntryEn>();
  const known = new Set(pl.map((e) => e.slug));
  for (const [file, raw] of Object.entries(files)) {
    const r = entryEnSchema.safeParse(raw);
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
    } else if (!known.has(r.data.slug)) {
      problems.push({ file, problem: "no Polish entry with this slug" });
    } else {
      bySlug.set(r.data.slug, r.data);
    }
  }
  const entries = pl.map((e) => {
    const en = bySlug.get(e.slug);
    if (!en) {
      problems.push({ file: e.slug, problem: "no English translation" });
      return e;
    }
    const why = mismatch(e, en);
    if (why) {
      problems.push({ file: e.slug, problem: why });
      return e;
    }
    return localize(e, en);
  });
  return { entries, problems };
}
