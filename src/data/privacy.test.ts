// The privacy policy has to match what the site does. These checks pin the
// facts it states to the code, so a change on one side fails the build.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { GURU_COPY } from "../lib/guru/copy";
import { GURU } from "../lib/guru/settings";
import { NUDGE_KEYS } from "../lib/chatStore";
import { VISITOR_KEY } from "../lib/guru/visitor";
import { BOT_VISITOR_WINDOW_MS } from "../server/bot.server";
import { GURU_VISITOR_WINDOW_MS } from "../server/guru.server";
import { LEAD_CLIENT_WINDOW_MS } from "../server/lead.server";
import { PRIVACY, PRIVACY_UPDATED } from "./privacy";
import { SERVICE_FORMS } from "./serviceForms";

const src = (p: string) => readFileSync(new URL(p, import.meta.url), "utf8");
const text = (lang: "pl" | "en") => JSON.stringify(PRIVACY[lang]);

describe("privacy policy", () => {
  it("keeps its date in one ISO constant", () => {
    // claude-review on PR #57: the date was typed three times, per language
    expect(PRIVACY_UPDATED).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(JSON.stringify(PRIVACY)).not.toMatch(/\d{4}/);
  });

  it("has the same sections in both languages", () => {
    expect(PRIVACY.pl.sections).toHaveLength(PRIVACY.en.sections.length);
  });

  for (const lang of ["pl", "en"] as const) {
    it(`${lang}: names the controller and a contact address`, () => {
      expect(text(lang)).toContain("Kamil Jan Włodarczyk");
      expect(text(lang)).toContain("hello@kamiljan.com");
    });

    it(`${lang}: names every processor the code calls`, () => {
      for (const name of ["Vercel", "Resend", "Anthropic", "Google"]) {
        expect(text(lang)).toContain(name);
      }
    });

    it(`${lang}: has no em or en dash`, () => {
      expect(text(lang)).not.toMatch(/[\u2013\u2014]/);
    });
  }

  it("states the IP window the rate limiter really uses", () => {
    // the constant, not the source text: Stryker rewrites the source of a mutated file (PR #139)
    expect(LEAD_CLIENT_WINDOW_MS).toBe(10 * 60_000);
    expect(BOT_VISITOR_WINDOW_MS).toBe(LEAD_CLIENT_WINDOW_MS);
    expect(GURU_VISITOR_WINDOW_MS).toBe(LEAD_CLIENT_WINDOW_MS);
    expect(text("pl")).toContain(
      "Żeby chronić formularz i czat przed automatycznym zalewaniem, serwer pamięta adres IP przez 10 minut, tylko w pamięci",
    );
    expect(text("en")).toContain(
      "To protect the form and the chat from automated floods, the server remembers the IP address for 10 minutes, in memory only",
    );
  });

  it("names what the forms of the AI services ask for", () => {
    // a new kind of question in serviceForms.ts has to be named in the policy, then added here
    expect(SERVICE_FORMS.flatMap((f) => f.fields.map((q) => q.id)).sort()).toEqual(
      [
        ...["place", "town", "people", "today", "goal"],
        ...["tools", "people", "stop", "auto"],
        ...["job", "data", "leave", "hardware", "task"],
        ...["output", "weekly", "approver", "example", "pattern"],
      ].sort(),
    );
    for (const word of [
      "liczbę osób",
      "miejscowość",
      "programy",
      "rodzaj danych",
      "sprzęt",
      "link",
    ])
      expect(text("pl")).toContain(word);
    for (const word of ["number of people", "town", "programs", "kind of data", "hardware", "link"])
      expect(text("en")).toContain(word);
  });

  it("says the chat history lives in sessionStorage, as the chat does", () => {
    expect(src("../lib/chatStore.ts")).toContain("sessionStorage.setItem");
    expect(text("pl")).toContain("sessionStorage");
  });

  it("says the guru's talk is stored nowhere, and no file of the guru stores one", () => {
    expect(text("pl")).toContain("Strona nie zapisuje rozmowy, także w przeglądarce");
    expect(text("en")).toContain("does not store the talk, not even in your browser");
    for (const file of ["../lib/guru/talk.ts", "../components/books/guru/useGuru.ts"])
      expect(src(file)).not.toMatch(/(local|session)Storage\.|indexedDB|document\.cookie/);
    expect(src("../lib/guru/consent.ts")).toContain("localStorage.setItem(CONSENT_KEY");
    for (const lang of ["pl", "en"] as const)
      expect(text(lang)).toContain(GURU_COPY[lang].consent.takeBack);
    expect(GURU.memory.hours).toBe(24);
    expect(text("pl")).toContain(`dostawała ${GURU.visitor.day} odpowiedzi dziennie`);
    expect(text("en")).toContain(`one person gets ${GURU.visitor.day} answers a day`);
    for (const lang of ["pl", "en"] as const) {
      expect(text(lang)).toContain(VISITOR_KEY);
      for (const key of Object.values(NUDGE_KEYS)) expect(text(lang)).toContain(key);
      // {token, until, quota: {left, again, by}} is all that visitor.ts keeps
      expect(text(lang)).toMatch(
        lang === "pl"
          ? /ile odpowiedzi zostało na dziś, o której wrócą i czy skończyły się Tobie, czy całej sieci/
          : /how many answers are left today, when they come back, and whether it is you or your network/,
      );
      expect(text(lang)).toContain(` ${GURU.network.answers} `);
    }
    expect(text("pl")).toContain("w pamięci do 24 godzin");
  });

  it("says what the reader of the books keeps in the browser, as it does", () => {
    expect(src("../lib/reader/storage.ts")).toContain("localStorage.setItem");
    expect(src("../lib/reader/notes.ts")).toContain("localStorage.setItem");
    expect(src("../lib/reader/readPages.ts")).toContain("localStorage.setItem");
    expect(src("../lib/reader/held.ts")).toContain("caches.open");
    expect(text("pl")).toContain(
      "miejsce, w którym kończysz, przeczytane rozdziały, wybrany wygląd tekstu, Twoje zakładki, zaznaczenia i notatki oraz kopię książki",
    );
    expect(text("en")).toContain(
      "the place where you stop, the chapters you have read, the look of the text you chose, your bookmarks, marked words and notes, and a copy",
    );
  });

  it("says there is no analytics, and the root layout loads none", () => {
    expect(src("../routes/__root.tsx")).not.toMatch(
      /googletagmanager|gtag\(|clarity\.ms|plausible/,
    );
    expect(text("en")).toContain("no analytics");
  });
});
