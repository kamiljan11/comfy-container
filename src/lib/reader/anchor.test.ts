import { expect, it, vi } from "vitest";
import { BOOKS_ANCHOR_SCRIPT } from "./anchor";

/** Runs the text of the script against a small page, as the browser would. */
function visit(address: string, { saved = null as string | null, browser = "en-US" } = {}) {
  const url = new URL(address, "https://kamiljan.com");
  const replace = vi.fn();
  const location = { pathname: url.pathname, search: url.search, hash: url.hash, replace };
  const run = new Function(
    "location",
    "localStorage",
    "navigator",
    "addEventListener",
    BOOKS_ANCHOR_SCRIPT,
  );
  run(location, { getItem: () => saved }, { language: browser }, () => {});
  return replace.mock.calls[0]?.[0] as string | undefined;
}

it("leads the printed address to the books, in the reader's language", () => {
  expect(visit("/#beyond")).toBe("/ksiazki?lang=en");
  expect(visit("/#beyond", { browser: "pl-PL" })).toBe("/ksiazki?lang=pl");
  expect(visit("/#beyond", { saved: "pl" })).toBe("/ksiazki?lang=pl");
  expect(visit("/?lang=pl&utm_source=card#beyond")).toBe("/ksiazki?lang=pl&utm_source=card");
});

it("leaves every other address alone", () => {
  for (const address of ["/", "/?lang=pl", "/#contact", "/#beyond-x", "/o-mnie#beyond"])
    expect(visit(address), address).toBeUndefined();
});
