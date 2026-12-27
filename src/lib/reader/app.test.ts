import { describe, expect, it } from "vitest";
import { iosBrowser } from "../pwa/install";
import { isInApp, linkWay } from "./app";

const HERE = "https://kamiljan.com";
const way = (href: string, ios = false, download = false) =>
  linkWay(new URL(href, HERE), HERE, ios, download);

describe("links of the installed books", () => {
  it("stay in the app as long as they lead to the books", () => {
    expect(way("/ksiazki")).toBe("stay");
    expect(way("/ksiazki/short/opening#b3")).toBe("stay");
    expect(isInApp("/ksiazki-inne")).toBe(false);
  });
  it("open in the browser when they lead to the rest of the site", () => {
    expect(way("/")).toBe("browser");
    expect(way("/slowniczek/rag")).toBe("browser");
  });
  it("leave other sites to the system, and files too, but for an iPhone", () => {
    expect(way("https://example.test/")).toBe("stay");
    expect(way("/books/a.pdf", false, true)).toBe("stay");
    expect(way("/books/a.pdf", true, true)).toBe("browser");
  });
});

it("the steps on an iPhone are those of the browser in the hand", () => {
  expect(iosBrowser("… Version/26.0 Mobile/15E148 Safari/604.1")).toBe("safari");
  expect(iosBrowser("… CriOS/143.0 Mobile/15E148 Safari/604.1")).toBe("chrome");
  expect(iosBrowser("… Mobile/15E148 Instagram 400.0")).toBe("none");
});
