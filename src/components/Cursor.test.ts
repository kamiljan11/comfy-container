import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Cursor } from "./Cursor";

describe("Cursor", () => {
  it("renders the arrow and the dictionary nib, hidden from screen readers", () => {
    const html = renderToStaticMarkup(createElement(Cursor));
    expect(html).toContain('class="cursor-ptr"');
    expect(html).toContain('aria-hidden="true"');
    expect(html).toContain('class="cursor-arrow"');
    expect(html).toContain('class="cursor-nib"');
  });
});
