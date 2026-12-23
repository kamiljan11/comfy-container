import { describe, expect, it } from "vitest";
import { CV_CONTENT } from "../data/cv";
import { CHAT_TEXTS } from "./chatTexts";
import { CONTACT } from "./social";

describe("the first ready answer offers the roles of the CV, all of them and nothing more", () => {
  /** "A · B & C · D." -> "a, b and c or d" */
  const sentence = (lang: "en" | "pl", or: string) => {
    const roles = CV_CONTENT[lang].openTo.replace(/\.$/, "").replace(/&/g, "and").split(" · ");
    return `${roles.slice(0, -1).join(", ")} ${or} ${roles.at(-1) ?? ""},`.toLowerCase();
  };

  it("in English and in Polish", () => {
    expect(CHAT_TEXTS.en.wizard[0].reply.toLowerCase()).toContain(
      `a full-time role in a team: ${sentence("en", "or")}`,
    );
    expect(CHAT_TEXTS.pl.wizard[0].reply.toLowerCase()).toContain(
      `etatu w zespole: ${sentence("pl", "albo")}`,
    );
  });

  it("and no text of the window brings back the old ones", () => {
    expect(JSON.stringify(CHAT_TEXTS)).not.toMatch(/Head of AI|co-founding|full-time or contract/i);
  });
});

describe("both languages", () => {
  it("have the same wizard, and an address in the message about a failure", () => {
    expect(CHAT_TEXTS.pl.wizard).toHaveLength(CHAT_TEXTS.en.wizard.length);
    for (const t of [CHAT_TEXTS.en, CHAT_TEXTS.pl]) {
      expect(t.fallback).toContain(CONTACT.email);
      expect(t.leadSent).toContain("{email}");
    }
  });
});
