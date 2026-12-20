import { describe, expect, it } from "vitest";
import * as content from "./pl";
import {
  author,
  freeStart,
  CTA,
  compare,
  faq,
  hero,
  intro,
  later,
  lessonAnatomy,
  lessonRef,
  levels,
  metaDescription,
  myths,
  programNote,
  problem,
  programTotals,
  sectionLabels,
  sectionNumber,
  signup,
  topicsLabel,
} from "./pl";

describe("/kurs program data", () => {
  it("matches the course plan: 18 lessons, 61 topics", () => {
    expect(programTotals()).toEqual({ lessons: 18, films: 61 });
  });

  it("teaches the browser in lesson 16 and leaves whole-computer work to edition 2 (decision 2026-12-20)", () => {
    const lessons = levels.flatMap((l) => l.lessons);
    expect(lessons.find((l) => l.n === 16)?.title).toBe("Claude w przeglądarce");
    expect(lessons.some((l) => /Desktop Commander/.test(l.title))).toBe(false);
    expect(later[0].summary).toMatch(/całym komputerze/);
  });

  // 2026-12-19: price and plan choice are what people ask most (materialy/pytania-ludzi), so
  // lesson 2 has its own film on it and the FAQ answers it before anything else
  it("answers the most asked questions: plan price, Polish, ChatGPT", () => {
    expect(levels[0]?.lessons[1]?.films).toContain("Ile to kosztuje i który plan");
    expect(faq).toHaveLength(11);
    // the hero counts the films the program lists
    expect(hero.facts).toContain(`${programTotals().films} krótkich nagrań`);
    // the page-building intro prints the same facts as the hero
    expect(intro.heroLines.find((l) => l.builds === "facts")?.out).toBe(hero.facts.join(" · "));
    // the top worry in the research (price and plans) is one of the problems the page names
    expect(problem.items.map((i) => i.title)).toContain("Darmowy plan czy płatny?");
    const qs = faq.map((f) => f.q);
    expect(qs.slice(0, 2)).toEqual(["Ile to będzie kosztować?", "Czy potrzebuję płatnego Claude?"]);
    expect(qs).toContain("Pro czy Max?");
    expect(qs).toContain("Czy wszystko jest po polsku?");
    expect(qs).toContain("Używam ChatGPT albo Gemini. Czy ten kurs jest dla mnie?");
    // "what is Claude" and "where does it run" are in the top 15 of the ranking
    expect(qs).toContain("Co to jest Claude?");
    expect(qs).toContain("Na jakim urządzeniu działa Claude?");
  });

  // Kamil 2026-12-19: editions 2 and 3 are not planned in detail, so the page says each in one short
  // line instead of a list of topics and a lesson count
  it("says each later edition in one short line, without a lesson count", () => {
    expect(later.map((e) => e.name)).toEqual(["Edycja 2", "Edycja 3"]);
    for (const e of later) {
      expect(e.summary.length).toBeLessThanOrEqual(130);
      expect(e.summary).not.toMatch(/\d+ lekcj/);
    }
    expect(later[0]?.summary).toContain("bez programowania");
  });

  // Kamil 2026-12-19: the coding system is hard to follow for a beginner; the course page does not
  // send people to it
  it("does not link or point to the coding system (/claude)", () => {
    expect(freeStart.links.map((l) => l.href)).not.toContain("/claude");
    expect(JSON.stringify({ author, freeStart })).not.toMatch(/kamiljan\.com\/claude|\/claude"/);
  });

  // the program has no "paid plan" marker per lesson, so the page must not say it has one
  it("does not promise a paid-plan marker the program does not have", () => {
    expect(JSON.stringify({ myths, faq, programNote })).not.toMatch(/oznacz\w+/i);
    // the page myths are the ones people actually ask about (pytania-ludzi ranking 2026-12-19):
    // programming (G01), paying (A01-A03), data leaks (D02), Claude vs ChatGPT (B01)
    expect(myths.items.map((m) => m.myth)).toEqual([
      "trzeba umieć programować",
      "najpierw trzeba kupić plan",
      "to, co wkleję, gdzieś wycieknie",
      "ChatGPT i Claude to jedno i to samo",
    ]);
  });

  it("splits the program into the four parts lesson 1 draws on its board", () => {
    // lesson 1, block 10: "Kurs ma cztery części" (1-9 start, 10-12 apps, 13-16 Claude alone, 17-18 next)
    expect(levels.map((l) => l.step)).toEqual([1, 2, 3, 4]);
    expect(levels.map((l) => l.lessons.map((x) => x.n).join(","))).toEqual([
      "1,2,3,4,5,6,7,8,9",
      "10,11,12",
      "13,14,15,16",
      "17,18",
    ]);
  });

  it("numbers lessons 1..18 in order across the levels", () => {
    expect(levels.flatMap((l) => l.lessons.map((x) => x.n))).toEqual(
      Array.from({ length: 18 }, (_, i) => i + 1),
    );
  });

  it("states the totals in the hero the way the data counts them", () => {
    const t = programTotals();
    expect(hero.facts).toContain(`${t.lessons} lekcji`);
  });

  // Kamil 2026-12-18: recordings are not finished, so no film count or length is promised
  it("promises no number of films and no film length", () => {
    const page = JSON.stringify({ hero, lessonAnatomy, intro });
    expect(page).not.toMatch(/filmik|minut/i);
  });

  it("names a lesson's topics in correct Polish", () => {
    expect([1, 2, 3, 4, 5, 12, 22, 25].map(topicsLabel)).toEqual([
      "1 temat",
      "2 tematy",
      "3 tematy",
      "4 tematy",
      "5 tematów",
      "12 tematów",
      "22 tematy",
      "25 tematów",
    ]);
  });

  it("uses one CTA text for the form button too", () => {
    expect(signup.title).toBe(CTA);
  });

  it("never puts a price or a start date on the page", () => {
    const text = JSON.stringify({ hero, faq });
    // currency on either side of the number, the same list in both directions
    const symbols = "zł|PLN|€|\\$";
    const names = `${symbols}|dolar|USD|euro`;
    expect(text).not.toMatch(new RegExp(`\\d+\\s?(${symbols})|(${symbols})\\s?\\d`, "i"));
    // the one amount allowed is Anthropic's own Pro plan, in the answer about the paid plan,
    // and that answer says it is paid apart from the course
    const money = new RegExp(`\\d+\\s?(${names})|(${names})\\s?\\d`, "i");
    // every string the page data exports, not only the hero and the FAQ
    const strings: string[] = [];
    const walk = (v: unknown): void => {
      if (typeof v === "string") strings.push(v);
      else if (Array.isArray(v)) v.forEach(walk);
      else if (v && typeof v === "object") Object.values(v).forEach(walk);
    };
    walk(Object.values(content));
    const withMoney = strings.filter((s) => money.test(s));
    expect(withMoney).toEqual([faq.find((f) => f.q === "Czy potrzebuję płatnego Claude?")?.a]);
    expect(withMoney[0]).toMatch(/osobno od kursu/);
    // the free part is named by lesson numbers, the same in the FAQ and in the myths
    expect(withMoney[0]).toMatch(/Lekcje od 1 do 12/);
    expect(myths.items[1]?.truth).toMatch(/lekcje od 1 do 12/);
    expect(text).not.toMatch(
      /\b(stycz|lut|mar|kwie|maj|czerw|lip|sierp|wrze|paźdz|listop|grud)\p{L}*\s20\d\d/iu,
    );
  });

  // Kamil 2026-12-19: the page names the edition and version it describes
  it("names the edition and version in the hero", () => {
    expect(hero.edition).toMatch(/^Edycja 1 · wersja \d+\.\d+$/);
  });

  // Kamil 2026-12-19: edition 1 already teaches making Excel, Word and PowerPoint files (lesson 6);
  // edition 2 teaches Claude built into those apps, so the page must not promise the files again
  it("names Office in a later edition only as Claude inside the app", () => {
    const text = later.map((e) => e.summary.toLowerCase()).join(" ");
    expect(text).toMatch(/claude w excelu/);
    expect(text).not.toMatch(/pliki|dokumenty/);
  });
});

describe("/kurs section labels", () => {
  it("numbers the sections 01..10 in the order they are listed", () => {
    const keys = Object.keys(sectionLabels) as (keyof typeof sectionLabels)[];
    expect(keys.map(sectionNumber)).toEqual(
      Array.from({ length: keys.length }, (_, i) => String(i + 1).padStart(2, "0")),
    );
    expect(keys).toHaveLength(10);
  });

  it("gives every section a short label of its own", () => {
    const labels = Object.values(sectionLabels);
    expect(new Set(labels).size).toBe(labels.length);
    for (const l of labels) expect(l.length).toBeLessThanOrEqual(24);
  });
});

// Research 2026-12-19 (wzorce narracji, B/C): trust and proof before the mechanics, objections after
// the program, so a reader is not asked to believe the program before knowing who teaches it
describe("/kurs narrative order", () => {
  it("puts the author and the free film before the lesson anatomy and the program", () => {
    const keys = Object.keys(sectionLabels);
    const at = (k: string) => keys.indexOf(k);
    expect(at("author")).toBeLessThan(at("anatomy"));
    expect(at("free")).toBeLessThan(at("anatomy"));
    expect(at("anatomy")).toBeLessThan(at("program"));
    expect(at("program")).toBeLessThan(at("myths"));
    expect(keys[0]).toBe("problem");
    expect(keys.at(-1)).toBe("signup");
  });

  it("titles the objections as objections, not as a list of things the reader believes", () => {
    expect(myths.title).toBe("Zanim się zapiszesz");
    // the FAQ eyebrow said the same before: two sections must not share one name
    expect(sectionLabels.faq).not.toBe(myths.title);
  });
});

describe("/kurs plain chat vs set-up comparison", () => {
  const lessons = levels.flatMap((l) => l.lessons);

  it("points every row at lessons that exist in the program", () => {
    expect(compare.rows).toHaveLength(4);
    for (const r of compare.rows) {
      expect(r.lessons.length).toBeGreaterThan(0);
      for (const n of r.lessons) expect(lessons.some((l) => l.n === n)).toBe(true);
    }
  });

  it("writes the lesson tag in Polish from the numbers", () => {
    expect(lessonRef({ lessons: [2] })).toBe("lekcja 2");
    expect(lessonRef({ lessons: [12, 15] })).toBe("lekcje 12 i 15");
    expect(lessonRef({ lessons: [3, 4, 5] })).toBe("lekcje 3, 4 i 5");
    expect(lessonRef({ lessons: [14], paid: true })).toBe("lekcja 14, plan płatny");
    // no lesson, no tag (never "lekcje  i undefined")
    expect(lessonRef({ lessons: [] })).toBe("");
  });

  it("only claims what the named lessons teach", () => {
    const title = (n: number) => lessons.find((l) => l.n === n)?.title ?? "";
    const outcome = (n: number) => lessons.find((l) => l.n === n)?.outcome ?? "";
    expect(outcome(2)).toContain("opis siebie");
    expect(title(8)).toContain("Projekty");
    expect(title(12)).toContain("stylem");
    expect(title(15)).toContain("Skill");
    expect(outcome(14)).toContain("o stałej porze");
  });

  it("says the scheduled task needs a paid plan and that checking stays with the reader", () => {
    const scheduled = compare.rows.find((r) => r.lessons.includes(14));
    expect(scheduled && lessonRef(scheduled)).toBe("lekcja 14, plan płatny");
    expect(compare.note).toContain("sprawdzanie zostaje po twojej stronie");
  });

  // Kamil 2026-12-19: section 06 did not say what it compares
  it("says above the table what each row compares", () => {
    expect(compare.lead).toMatch(/zwykłym czacie/);
    expect(compare.lead).toMatch(/ustawisz Claude'a/);
    // on a phone the rows stack, so there is no left or right
    expect(compare.lead).not.toMatch(/lewej|prawej/i);
  });
});

describe("/kurs meta description", () => {
  it("states the lesson and recording counts the program has", () => {
    const t = programTotals();
    expect(metaDescription()).toContain(`${t.lessons} lekcji, ${t.films} krótkich nagrań`);
  });

  it("follows the program when it changes", () => {
    const one = levels.slice(0, 1);
    const t = programTotals(one);
    expect(metaDescription(one)).toContain(`${t.lessons} lekcji, ${t.films} krótkich nagrań`);
  });
});
