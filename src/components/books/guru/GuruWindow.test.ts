// The help numbers in every state of the window. The list of states is checked by the compiler: a new
// one without a line here does not build.
import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { shortHelp } from "../../../data/guru/help";
import type { Draft } from "../../../lib/guru/draft";
import type { Exchange, Outcome } from "../../../lib/guru/talk";
import type { Quota } from "../../../lib/guru/types";

const now = vi.hoisted(() => ({
  talk: [] as Exchange[],
  draft: { text: "", passage: null, held: null } as Draft,
  quota: null as Quota | null,
}));
vi.mock("@tanstack/react-router", () => ({
  Link: ({ children }: { children: ReactNode }) => createElement("a", { href: "#" }, children),
}));
vi.mock("../../../lib/guru/talk", async (original) => ({
  ...(await original<typeof import("../../../lib/guru/talk")>()),
  useTalk: () => now.talk,
}));
vi.mock("../../../lib/guru/draft", async (original) => ({
  ...(await original<typeof import("../../../lib/guru/draft")>()),
  useDraft: () => now.draft,
}));
vi.mock("../../../lib/guru/visitor", async (original) => ({
  ...(await original<typeof import("../../../lib/guru/visitor")>()),
  useQuota: () => now.quota,
}));
const { GuruWindow } = await import("./GuruWindow");
const { GURU_COPY } = await import("../../../lib/guru/copy");

const LANGS = ["pl", "en"] as const;
const again = Date.now() + 3_600_000;
const html = (lang: "pl" | "en") =>
  renderToStaticMarkup(createElement(GuruWindow, { open: true, onClose: () => {}, lang }));
const shows = (outcome: Outcome, question = "What is ego?") => {
  now.talk = [{ id: 1, question, outcome }];
};
const answer = {
  kind: "book" as const,
  paragraphs: ["Yes."],
  quotes: [],
  places: [],
  sources: [],
  cautions: [],
};

const OUTCOMES: Record<Outcome["state"], Outcome[]> = {
  waiting: [{ state: "waiting" }],
  answering: [{ state: "answering", paragraphs: ["Yes."] }],
  answered: [
    { state: "answered", answer },
    { state: "answered", answer: { ...answer, kind: "off" } },
    { state: "answered", answer: { ...answer, kind: "unknown" } },
  ],
  crisis: [{ state: "crisis" }],
  pause: (["talk", "answers", "visitor", "day"] as const).map((who) => ({
    state: "pause" as const,
    who,
    again,
  })),
  stopped: [{ state: "stopped" }],
  // offline, store down, model down, switched off meanwhile: all of them end here
  failed: [
    { state: "failed" },
    { state: "failed", soFar: ["Yes."] },
    { state: "failed", filtered: true },
  ],
};
const OTHER: Record<string, () => void> = {
  "nothing asked yet": () => {},
  "consent asked for": () => {
    now.draft = { ...now.draft, held: { asked: { question: "Q?" }, fromField: true } };
  },
  "none left, before typing": () => {
    now.quota = { left: 0, again, by: "reader" };
  },
  "none left in the network": () => {
    now.quota = { left: 0, again, by: "network" };
  },
};

beforeEach(() => {
  now.talk = [];
  now.draft = { text: "", passage: null, held: null };
  now.quota = null;
});

describe.each(LANGS)("the help numbers (%s)", (lang) => {
  const standThere = () => {
    const page = html(lang);
    const row = page.indexOf('class="guru-helpline"');
    expect(row).toBeGreaterThan(0);
    // outside of the talk that scrolls and of the form that hides
    expect(page.lastIndexOf("</div>", row)).toBeGreaterThan(page.indexOf('class="guru"'));
    expect(page.indexOf("<form")).toBeGreaterThan(row);
    const end = page.slice(row, page.indexOf("</p>", row));
    for (const { tel, href } of shortHelp(lang))
      expect(end).toContain(`href="${href ?? `tel:${tel}`}"`);
  };

  for (const [state, all] of Object.entries(OUTCOMES))
    it(`stand there: ${state}`, () => {
      for (const outcome of all) {
        shows(outcome);
        standThere();
      }
    });
  it.each(Object.keys(OTHER))("stand there: %s", (state) => {
    OTHER[state]();
    standThere();
  });
});

describe("words that may be a cry for help", () => {
  it("bring a sentence above the answer, and the answer", () => {
    shows({ state: "answered", answer }, "Nikt mnie nie rozumie i nie mam siły. Co na to książka?");
    expect(html("pl")).toContain(GURU_COPY.pl.maybe);
    expect(html("pl")).toContain("Yes.");
    shows({ state: "answered", answer });
    expect(html("pl")).not.toContain(GURU_COPY.pl.maybe);
  });
  it("are assumed when the provider's own filter refused", () => {
    shows({ state: "failed", filtered: true });
    expect(html("en")).toContain(GURU_COPY.en.maybe);
    expect(html("en")).not.toContain(GURU_COPY.en.again);
  });
});

describe("what a reader may ask today", () => {
  it("is said before the first question, and counted after it", () => {
    expect(html("pl")).toContain("Możesz zadać 5 pytań dziennie.");
    now.quota = { left: 2, again, by: "reader" };
    expect(html("pl")).toMatch(/Zostały 2 pytania na dziś, nowe (dziś|jutro) o \d\d:\d\d\./);
  });
  it("is said before typing when nothing is left", () => {
    OTHER["none left, before typing"]();
    expect(html("pl")).toContain("Na dziś to już wszystkie Twoje pytania");
    expect(html("pl")).toContain(GURU_COPY.pl.starters[0]);
  });
});
