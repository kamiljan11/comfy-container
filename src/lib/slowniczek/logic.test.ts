import { describe, expect, it } from "vitest";
import { plural } from "../../content/slowniczek/pl";
import type { Entry } from "./entry";
import {
  countByCategory,
  dayKey,
  fold,
  groupAZ,
  linkMentions,
  listFilter,
  pickRandom,
  searchEntries,
  sortPl,
  wordOfDay,
} from "./logic";

const e = (slug: string, haslo: string, extra: Partial<Entry> = {}): Entry => ({
  slug,
  haslo,
  czescMowy: "rzecz.",
  krotko: "krótko",
  dluzej: "dłużej",
  poCo: "po co",
  kategoria: "rozmowa-z-ai",
  poziom: 1,
  prompty: [
    { slabo: "a", lepiej: "b" },
    { slabo: "c", lepiej: "d" },
  ],
  glebiej: [],
  powiazane: [],
  zrodla: [{ nazwa: "x", url: null }],
  film: null,
  dodano: "2026-12-21",
  ...extra,
});

const L = [
  e("lama", "lama"),
  e("lodz", "łódź"),
  e("zrodlo", "źródło", { krotko: "skąd to wiesz" }),
  e("zebra", "zebra"),
  e("api", "API", {
    en: "Application Programming Interface",
    kategoria: "budowanie-z-ai",
    poziom: 2,
  }),
  e("cache", "cache", { dluzej: "kopia blisko, jak kartka na lodówce", poziom: 3 }),
];

describe("fold", () => {
  it("drops Polish marks, including ł", () => {
    expect(fold("Dług Źródło Łódź")).toBe("dlug zrodlo lodz");
  });
});

describe("sortPl / groupAZ", () => {
  it("puts ł after l and ź after z (Polish order)", () => {
    expect(sortPl(L).map((x) => x.slug)).toEqual([
      "api",
      "cache",
      "lama",
      "lodz",
      "zebra",
      "zrodlo",
    ]);
  });
  it("keeps Ł and Ź as their own letters, in Polish order", () => {
    expect(groupAZ(L).map((g) => g.letter)).toEqual(["A", "C", "L", "Ł", "Z", "Ź"]);
  });
});

describe("searchEntries", () => {
  const all = { q: "", category: "all" as const, level: "all" as const };
  it("finds a word typed without Polish marks", () => {
    expect(searchEntries(L, { ...all, q: "zrodlo" }).map((x) => x.slug)).toEqual(["zrodlo"]);
    expect(searchEntries(L, { ...all, q: "lodz" }).map((x) => x.slug)).toEqual(["lodz"]);
  });
  it("ranks headword matches before definition matches", () => {
    const r = searchEntries([...L, e("karta", "kartka", { krotko: "inne" })], {
      ...all,
      q: "kart",
    });
    expect(r.map((x) => x.slug)).toEqual(["karta", "cache"]);
  });
  it("matches the English name", () => {
    expect(searchEntries(L, { ...all, q: "programming" }).map((x) => x.slug)).toEqual(["api"]);
  });
  it("finds an entry by its other name, ranked like a headword", () => {
    const k = e("kontekst", "kontekst", { inaczej: ["okno kontekstowe"] });
    const other = e("inne", "inne", { krotko: "mieści się w oknie kontekstowym" });
    const r = searchEntries([other, k], { ...all, q: "okno kontekstowe" });
    expect(r.map((x) => x.slug)).toEqual(["kontekst"]);
    expect(searchEntries([other, k], { ...all, q: "okn" }).map((x) => x.slug)).toEqual([
      "kontekst",
      "inne",
    ]);
  });
  it("filters by category and level", () => {
    expect(searchEntries(L, { ...all, category: "budowanie-z-ai" }).map((x) => x.slug)).toEqual([
      "api",
    ]);
    expect(searchEntries(L, { ...all, level: 3 }).map((x) => x.slug)).toEqual(["cache"]);
  });
  it("returns nothing for a word that is not there", () => {
    expect(searchEntries(L, { ...all, q: "kwantowy" })).toEqual([]);
  });
});

describe("listFilter / countByCategory", () => {
  const none = { q: "", category: "all", level: "all" } as const;
  it("shows the category tiles until a query is typed or a category is opened", () => {
    expect(listFilter(none)).toBeNull();
    expect(listFilter({ ...none, level: 2 })).toBeNull();
    expect(listFilter({ ...none, q: "   " })).toBeNull();
  });
  it("an open category lists only that category, with the level kept", () => {
    expect(listFilter({ ...none, category: "architektura", level: 3 })).toEqual({
      q: "",
      category: "architektura",
      level: 3,
    });
  });
  it("a typed query searches every category, even with one open", () => {
    const f = listFilter({ ...none, q: "api", category: "architektura" });
    expect(f).toEqual({ q: "api", category: "all", level: "all" });
    expect(searchEntries(L, f!).map((x) => x.slug)).toEqual(["api"]);
  });
  it("counts entries per category, at the chosen level, with empty categories at 0", () => {
    const all = countByCategory(L, "all");
    expect(all["rozmowa-z-ai"]).toBe(5);
    expect(all["budowanie-z-ai"]).toBe(1);
    expect(all.technologie).toBe(0);
    expect(countByCategory(L, 3)["rozmowa-z-ai"]).toBe(1);
    expect(Object.values(all).reduce((a, b) => a + b, 0)).toBe(L.length);
  });
});

describe("dayKey", () => {
  it("uses the Polish date, not UTC", () => {
    // 23:30 UTC on 21 Dec is already 22 Dec in Warsaw (UTC+1)
    expect(dayKey(new Date("2026-12-21T23:30:00Z"))).toBe("2026-12-22");
    expect(dayKey(new Date("2026-12-21T10:00:00Z"))).toBe("2026-12-21");
  });
});

describe("wordOfDay", () => {
  it("is the same for the same day, whatever the input order", () => {
    const a = wordOfDay(L, "2026-12-21");
    const b = wordOfDay([...L].reverse(), "2026-12-21");
    expect(a?.slug).toBe(b?.slug);
  });
  it("changes from day to day and covers every entry over n days", () => {
    const seen = new Set<string>();
    for (let d = 1; d <= L.length; d++) {
      seen.add(wordOfDay(L, `2027-01-${String(d).padStart(2, "0")}`)!.slug);
    }
    expect(seen.size).toBe(L.length);
  });
  it("covers every entry when the count is a multiple of 7", () => {
    const seven = Array.from({ length: 7 }, (_, i) => e(`s${i}`, `s${i}`));
    const seen = new Set<string>();
    for (let d = 1; d <= 7; d++) seen.add(wordOfDay(seven, `2027-01-0${d}`)!.slug);
    expect(seen.size).toBe(7);
  });
  it("returns undefined for an empty list", () => {
    expect(wordOfDay([], "2026-12-21")).toBeUndefined();
  });
});

describe("pickRandom", () => {
  it("never returns the current word when there is another", () => {
    for (const r of [0, 0.2, 0.5, 0.99999]) {
      expect(pickRandom(L, "api", r)?.slug).not.toBe("api");
    }
  });
  it("returns the only word when it is the only one", () => {
    expect(pickRandom([L[0]], "lama", 0.5)?.slug).toBe("lama");
  });
});

describe("linkMentions", () => {
  it("links a mention of another name to its entry", () => {
    const k = e("kontekst", "kontekst", { inaczej: ["okno kontekstowe"] });
    const out = linkMentions("Zmieści się w okno kontekstowe modelu.", [k], "x");
    expect(out).toContainEqual({ slug: "kontekst", text: "okno kontekstowe" });
  });
  const all = [
    e("kolejka", "kolejka", { en: "queue" }),
    e("model-ai", "model AI"),
    e("api", "API"),
    e("rag", "RAG"),
  ];
  it("links the first mention of another entry, also in a Polish case ending", () => {
    expect(linkMentions("Zadania czekają do kolejki. Kolejka rośnie.", all, "rag")).toEqual([
      "Zadania czekają do ",
      { slug: "kolejka", text: "kolejki" },
      ". Kolejka rośnie.",
    ]);
  });
  it("never links the entry to itself and prefers the longer term", () => {
    expect(linkMentions("Model AI przez API.", all, "api")).toEqual([
      { slug: "model-ai", text: "Model AI" },
      " przez API.",
    ]);
  });
  it("does not match inside a longer word", () => {
    expect(linkMentions("Fragmentaryczne RAGi", all, "x")).toEqual(["Fragmentaryczne RAGi"]);
  });
  it("matches terms with punctuation as written: Next.js, CI/CD", () => {
    const more = [e("next-js", "Next.js"), e("ci-cd", "CI/CD")];
    expect(linkMentions("Strona w Next.js, wdrażana przez CI/CD.", more, "x")).toEqual([
      "Strona w ",
      { slug: "next-js", text: "Next.js" },
      ", wdrażana przez ",
      { slug: "ci-cd", text: "CI/CD" },
      ".",
    ]);
  });
  it("returns plain text when nothing is mentioned", () => {
    expect(linkMentions("Nic tu nie ma.", all, "x")).toEqual(["Nic tu nie ma."]);
  });
});

describe("plural (Polish)", () => {
  it("picks the form by the last digits, with 12-14 as the exception", () => {
    const f = (n: number) => plural(n, "krok", "kroki", "kroków");
    expect([1, 2, 4, 5, 11, 12, 14, 21, 22, 24, 25, 112, 122].map(f)).toEqual([
      "krok",
      "kroki",
      "kroki",
      "kroków",
      "kroków",
      "kroków",
      "kroków",
      "kroków",
      "kroki",
      "kroki",
      "kroków",
      "kroków",
      "kroki",
    ]);
  });
});

describe("linkMentions, English rule", () => {
  const token = e("token", "token");
  const model = e("model-ai", "AI model");
  const batch = e("batch", "batch");
  const rag = e("rag", "RAG");
  const all = [token, model, batch, rag];
  const link = (text: string, self = "x") => linkMentions(text, all, self, "en");

  it("links a plural in -s and in -es", () => {
    expect(link("Count the tokens first.")).toEqual([
      "Count the ",
      { slug: "token", text: "tokens" },
      " first.",
    ]);
    expect(link("Two batches a day.")).toEqual([
      "Two ",
      { slug: "batch", text: "batches" },
      " a day.",
    ]);
  });
  it("does not link a longer word that only starts the same", () => {
    expect(link("A tokenizer is a batcher.")).toEqual(["A tokenizer is a batcher."]);
  });
  it("does not cut the last letter off, as the Polish rule does", () => {
    // Polish "token" would match "toke" + up to 3 letters; English needs the whole word
    expect(link("He toked.")).toEqual(["He toked."]);
    expect(linkMentions("He toked.", [e("token", "token")], "x", "pl")).toEqual([
      "He ",
      { slug: "token", text: "toked" },
      ".",
    ]);
  });
  it("matches abbreviations and short words only as written", () => {
    expect(link("RAGs are not RAG.")).toEqual(["RAGs are not ", { slug: "rag", text: "RAG" }, "."]);
  });
  it("links a two-word term with a plural last word", () => {
    expect(link("Most AI models guess.")).toEqual([
      "Most ",
      { slug: "model-ai", text: "AI models" },
      " guess.",
    ]);
  });
  it("keeps the two rules apart for the same list", () => {
    const list = [e("token", "token")];
    expect(linkMentions("He toked.", list, "x", "pl")).toHaveLength(3);
    expect(linkMentions("He toked.", list, "x", "en")).toEqual(["He toked."]);
    expect(linkMentions("He toked.", list, "x", "pl")).toHaveLength(3);
  });
});
