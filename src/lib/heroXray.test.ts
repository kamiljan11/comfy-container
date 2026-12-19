import { describe, expect, it } from "vitest";
import { intro } from "../content/kurs/pl";
import { LENS_R, heroCommands, lensRadius, xrLabel, xxd } from "./heroXray";

describe("heroCommands", () => {
  it("maps each hero part to the command that built it, from the page's own terminal lines", () => {
    const c = heroCommands(intro.heroLines);
    expect(c.title).toBe("napisz nagłówek");
    expect(c.stairs).toBe("narysuj drogę od zera");
    expect(Object.keys(c).sort()).toEqual(["actions", "facts", "stairs", "title"]);
  });
  it("the first command for a part wins; lines that build nothing are left out", () => {
    expect(
      heroCommands([
        { cmd: "a", out: "", builds: "title" },
        { cmd: "b", out: "", builds: "title" },
        { cmd: "c", out: "" },
      ]),
    ).toEqual({ title: "a" });
  });
});

describe("xxd", () => {
  it("prints offset, hex bytes and printable characters, 16 a row", () => {
    expect(xxd("abc")).toEqual([`0000: ${"61 62 63".padEnd(47)}  abc`]);
    const rows = xxd("x".repeat(20));
    expect(rows).toHaveLength(2);
    expect(rows[1].startsWith("0010: 78 78 78 78")).toBe(true);
  });
  it("shows Polish letters as their UTF-8 bytes, dots in the text column", () => {
    expect(xxd("ę")[0]).toContain("c4 99");
    expect(xxd("ę")[0].endsWith("  ..")).toBe(true);
  });
  it("nothing to dump, no rows", () => {
    expect(xxd("")).toEqual([]);
  });
});

describe("xrLabel", () => {
  const base = {
    tag: "H1",
    className: "kurs-h1 kurs-typed",
    font: '"Syne", sans-serif',
    fontSize: "52.4px",
    width: 600.4,
    height: 119.6,
  };
  it("selector, font, size on screen", () => {
    expect(xrLabel(base)).toBe("h1.kurs-h1 · Syne 52px · 600×120");
  });
  it("and the command that built it, when there is one", () => {
    expect(xrLabel({ ...base, cmd: "napisz nagłówek" })).toBe(
      "h1.kurs-h1 · Syne 52px · 600×120 · > napisz nagłówek",
    );
  });
  it("an element without a class is just its tag", () => {
    expect(xrLabel({ ...base, className: "" })).toBe("h1 · Syne 52px · 600×120");
  });
});

describe("lensRadius", () => {
  const area = { width: 1200, height: 800, overControl: false };
  it("is full size with room around it", () => {
    expect(lensRadius({ ...area, x: 600, y: 400 })).toBe(LENS_R);
  });
  it("shrinks as the lens nears an edge, so it never sticks out of the area", () => {
    expect(lensRadius({ ...area, x: 600, y: 60 })).toBe(60);
    expect(lensRadius({ ...area, x: 1150, y: 400 })).toBe(50);
    expect(lensRadius({ ...area, x: 600, y: 0 })).toBe(0);
  });
  it("is gone outside the area", () => {
    expect(lensRadius({ ...area, x: 600, y: -40 })).toBe(0);
  });
  it("is gone over a link or a button", () => {
    expect(lensRadius({ ...area, x: 600, y: 400, overControl: true })).toBe(0);
  });
});
