import { describe, expect, it } from "vitest";
import { resolveLang, ssrLangFor } from "./useLang";

describe("resolveLang", () => {
  it("takes ?lang= over everything else", () => {
    expect(resolveLang("?lang=pl", "en", "en-US")).toBe("pl");
    expect(resolveLang("?x=1&lang=en", "pl", "pl-PL")).toBe("en");
  });

  it("falls back to the saved choice when the URL has none or an unknown value", () => {
    expect(resolveLang("", "pl", "en-US")).toBe("pl");
    expect(resolveLang("?lang=de", "en", "pl-PL")).toBe("en");
  });

  it("uses the browser language last, Polish only for pl*", () => {
    expect(resolveLang("", null, "pl-PL")).toBe("pl");
    expect(resolveLang("", null, "PL")).toBe("pl");
    expect(resolveLang("", "garbage", "en-GB")).toBe("en");
    expect(resolveLang("", null, "")).toBe("en");
  });
});

describe("ssrLangFor", () => {
  it("renders the Polish-slug pages in Polish on the server", () => {
    for (const p of [
      "/uslugi",
      "/uslugi/integracje",
      "/kontakt",
      "/blog",
      "/blog/",
      "/o-mnie",
      "/ksiazki",
      "/obszary",
      "/obszary/hr-i-rekrutacja",
      "/kurs",
      "/slowniczek",
      "/slowniczek/rag",
    ]) {
      expect(ssrLangFor(p)).toBe("pl");
    }
  });

  it("renders everything else in English, including look-alike paths", () => {
    for (const p of [
      "/",
      "/cv",
      "/claude",
      "/case-studies",
      "/uslugix",
      "/blogroll",
      "/kontakty",
      "/o-mniej",
      "/kursy",
    ]) {
      expect(ssrLangFor(p)).toBe("en");
    }
  });

  it("takes the language in the address, so a shared English link has an English title", () => {
    for (const p of [
      "/uslugi",
      "/uslugi/integracje",
      "/obszary",
      "/kontakt",
      "/o-mnie",
      "/blog",
      "/blog/claude-autoshutdown",
      "/polityka-prywatnosci",
    ]) {
      expect(ssrLangFor(p, { lang: "en" }), p).toBe("en");
      expect(ssrLangFor(p, { lang: "de" }), p).toBe("pl");
    }
    // the course exists only in Polish, the dictionary switches in the browser (ADR 0014)
    expect(ssrLangFor("/kurs", { lang: "en" })).toBe("pl");
    expect(ssrLangFor("/slowniczek/rag", { lang: "en" })).toBe("pl");
  });

  it("gives a Polish link to the case studies in Polish at once; without one they stay English", () => {
    expect(ssrLangFor("/case-studies", { lang: "pl" })).toBe("pl");
    expect(ssrLangFor("/case-studies", { lang: "de" })).toBe("en");
    expect(ssrLangFor("/case-studies")).toBe("en");
  });

  it("gives a Polish link to the home page in Polish at once, so a quick click stays in Polish", () => {
    expect(ssrLangFor("/", { lang: "pl" })).toBe("pl");
    expect(ssrLangFor("/", { lang: "de" })).toBe("en");
    expect(ssrLangFor("/")).toBe("en");
  });

  it("does so on the pages of the books, where a chapter without a language is English", () => {
    expect(ssrLangFor("/ksiazki", { lang: "en" })).toBe("en");
    expect(ssrLangFor("/ksiazki", { lang: "de" })).toBe("pl");
    expect(ssrLangFor("/ksiazki/short/x", { lang: "pl" })).toBe("pl");
    expect(ssrLangFor("/ksiazki/short/x", {})).toBe("en");
    expect(ssrLangFor("/ksiazki/")).toBe("pl");
  });
});
