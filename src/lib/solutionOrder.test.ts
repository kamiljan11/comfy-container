import { describe, expect, it } from "vitest";
import { scrollToShow, solutionOrder } from "./solutionOrder";

describe("solutionOrder", () => {
  const { tabs, panel } = solutionOrder([6, 4]);

  it("keeps the services in their order, with a free number before every part", () => {
    expect(tabs).toEqual([...tabs].sort((a, b) => a - b));
    expect(new Set([...tabs, tabs[0] - 1, tabs[6] - 1]).size).toBe(12);
    expect(tabs[6] - 1).toBeGreaterThan(Math.max(...panel.slice(0, 6)));
  });

  it("opens the text after the second name of the row, for both names of it", () => {
    for (let i = 0; i < tabs.length; i++) {
      const second = i % 2 ? i : i + 1;
      expect(panel[i]).toBeGreaterThan(tabs[second]);
      expect(panel[i]).toBeLessThan(tabs[second + 1] ?? Infinity);
    }
  });

  it("a last name alone in its row has the text right under it", () => {
    const odd = solutionOrder([3]);
    expect(odd.panel[2]).toBe(odd.tabs[2] + 1);
  });
});

describe("scrollToShow", () => {
  it("does nothing when the text is in sight", () => {
    expect(scrollToShow({ top: 200, bottom: 600, from: 70, to: 690 })).toBe(0);
  });
  it("brings the end of the text into sight", () => {
    expect(scrollToShow({ top: 400, bottom: 800, from: 70, to: 690 })).toBe(122);
  });
  it("stops while the tapped name is still under the header", () => {
    expect(scrollToShow({ top: 100, bottom: 1200, from: 70, to: 690 })).toBe(18);
  });
});
