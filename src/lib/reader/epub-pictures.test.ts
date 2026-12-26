import { spawnSync } from "node:child_process";
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import sharp from "sharp";
import { afterAll, describe, expect, it } from "vitest";
import { contrast, entries, greyFaults, pictures } from "../../../scripts/books/epub/grey.mjs";
import { forGrey, photo, SIGN_GREY, signPicture } from "../../../scripts/books/epub/pictures.mjs";
import { zip } from "../../../scripts/books/epub/zip.mjs";

/** The built files are looked at, too: they are what people download. */
const ROOT = new URL("../../../", import.meta.url).pathname;
const BOOKS = join(ROOT, "public/books");
const SHORT = join(BOOKS, "Simplified-Practical-Spirituality-Short.epub");
const FULL = join(BOOKS, "Simplified-Practical-Spirituality.epub");
const NIGHT = "#07151d";
const DEEP = "#0d3239";
const dir = mkdtempSync(join(tmpdir(), "epub-pictures-"));
afterAll(() => rmSync(dir, { recursive: true, force: true }));

const plain = (grey: number, width = 400, height = 400) =>
  sharp({ create: { width, height, channels: 3, background: { r: grey, g: grey, b: grey } } });
const svg = (body: string) =>
  Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="400" height="500">${body}</svg>`);

describe("pictures without colour", () => {
  it.each([SHORT, FULL])("can all be read in 16 greys: %s", { timeout: 60_000 }, async (file) => {
    const all = pictures(file);
    expect(all.length).toBeGreaterThan(20);
    for (const { name, data } of all) expect(await greyFaults(data, name), name).toEqual([]);
  });
  it("finds mud, a flat grey, a pale line and a sign that needs a white page", async () => {
    expect(await greyFaults(await plain(20).jpeg().toBuffer(), "a.jpg")).toHaveLength(2);
    expect((await greyFaults(await plain(150).jpeg().toBuffer(), "a.jpg"))[0]).toMatch(/^flat/);
    const pale = svg(
      `<path fill="${NIGHT}" d="M0 0h400v500H0z"/><path stroke="#2a2e27" stroke-width="9" d="M0 250h400"/>`,
    );
    expect((await greyFaults(await sharp(pale).png().toBuffer(), "a.png"))[0]).toMatch(/^lines/);
    const black = await sharp(svg('<path d="M99 99h200v200H99z"/>')).png().toBuffer();
    expect((await greyFaults(black, "sign-x.png"))[0]).toContain("black page");
  });
});

describe("a drawing for a small grey screen", () => {
  it("has no line that sinks into its ground or is thinner than a dot", () => {
    for (const f of readdirSync(join(BOOKS, "plates")).filter((n) => n.endsWith("-phone.svg"))) {
      const made = forGrey(readFileSync(join(BOOKS, "plates", f), "utf8"));
      const lines = [...made.matchAll(/stroke="(#[0-9a-f]{6})" stroke-width="(\d+)"/g)];
      expect(lines.length, f).toBeGreaterThan(0);
      for (const [, color, width] of lines) {
        if (color === DEEP) continue; // no line, but the ground of the labyrinth
        expect(contrast(color, NIGHT), `${f} ${color}`).toBeGreaterThanOrEqual(2.95);
        expect(Number(width), f).toBeGreaterThanOrEqual(38);
      }
    }
  });
  it("changes only lines, and leaves the clear ones alone", () => {
    const clear =
      '<path fill="#0d3239" d="M0 0"/><path stroke="#e2b25b" stroke-width="60" d="M0 0"/>';
    expect(forGrey(clear)).toBe(clear);
  });
  it("draws a sign that stands out on white and on black", async () => {
    for (const page of ["#ffffff", "#000000"])
      expect(contrast(SIGN_GREY, page)).toBeGreaterThanOrEqual(4.5);
    const think = readFileSync(join(BOOKS, "plates/signs/think.svg"), "utf8");
    expect(await greyFaults(await signPicture(think), "sign-think.png")).toEqual([]);
  });
});

/** The short book with one of its files changed, through the check of the repo. */
function checked(change?: { name: string; data: Buffer | string }) {
  const file = join(dir, "book.epub");
  const all = entries(SHORT);
  if (change) expect(all.map((e) => e.name)).toContain(change.name);
  writeFileSync(file, zip(all.map((e) => (e.name === change?.name ? change : e))));
  const run = spawnSync("python3", ["-I", join(ROOT, "scripts/books/epub/check.py"), file], {
    encoding: "utf8",
  });
  return { status: run.status, said: run.stdout + run.stderr };
}

describe("the check of the EPUB files", () => {
  const photoName = "EPUB/images/rishikesh.jpg";
  const plateName = "EPUB/images/peak.png";
  const big = () => plain(120, 1700, 900);
  it("takes the book as it is built", () => {
    expect(checked().said).not.toContain("FAULT");
    expect(checked().status).toBe(0);
  });
  it.each([
    ["a progressive JPEG", photoName, () => plain(90).jpeg({ progressive: true }), "not baseline"],
    ["CMYK", photoName, () => plain(90).toColourspace("cmyk").jpeg(), "not 8-bit RGB or grey"],
    ["a picture over 1600", photoName, () => big().jpeg(), "over 1600"],
    ["WebP under the name of a JPEG", photoName, () => plain(90).webp(), "not what the manifest"],
    ["a see-through drawing", plateName, () => plain(90).ensureAlpha(0.5).png(), "transparent"],
    ["a tall picture", plateName, () => plain(90, 300, 600).png(), "higher than the page"],
  ])("refuses %s", async (_, name, make, fault) => {
    const { status, said } = checked({ name, data: await make().toBuffer() });
    expect(said).toContain(fault);
    expect(status).toBe(1);
  });
  it("refuses SVG in the text", () => {
    const name = "EPUB/text/disclaimer.xhtml";
    const text =
      entries(SHORT)
        .find((e) => e.name === name)
        ?.data.toString() ?? "";
    const data = text.replace("</h1>", '</h1><svg xmlns="http://www.w3.org/2000/svg"></svg>');
    expect(checked({ name, data }).said).toContain("SVG, which old readers do not draw");
  });
});

it("makes a baseline JPEG of the size a weak reader can hold", async () => {
  const made = await sharp(
    await photo(await plain(90, 2000, 3000).png().toBuffer(), "x"),
  ).metadata();
  expect(made).toMatchObject({ format: "jpeg", isProgressive: false, space: "srgb" });
  expect(Math.max(made.width, made.height)).toBeLessThanOrEqual(1600);
});
