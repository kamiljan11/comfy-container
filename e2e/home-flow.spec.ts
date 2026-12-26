import { expect, test } from "./fixtures";

/** The homepage as one line of sections: their order, the needle in their heads, and where the projects lead. */

const ORDER = ["problems", "solutions", "work", "day", "difference", "contact"];

for (const [name, viewport] of [
  ["1280 px", { width: 1280, height: 800 }],
  ["390 px", { width: 390, height: 844 }],
] as const) {
  test.describe(name, () => {
    test.use({ viewport });

    test("the sections come in the buyer's order and nothing scrolls sideways", async ({
      page,
    }) => {
      await page.goto("/?lang=pl");
      const ids = await page
        .locator("section[id]")
        .evaluateAll((els) => els.map((el) => el.id).filter(Boolean));
      expect(ids).toEqual(ORDER);
      const over = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(over).toBeLessThanOrEqual(0);
      // what lies outside the window but is hidden by the page itself: a phone may still zoom out to it
      const cdp = await page.context().newCDPSession(page);
      const { cssContentSize } = await cdp.send("Page.getLayoutMetrics");
      expect(cssContentSize.width).toBe(viewport.width);
    });

    test("the needle stands one tick further in every section", async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto("/?lang=en");
      const share = async (id: string) => {
        const axis = page.locator(`#${id} .axis`);
        await axis.scrollIntoViewIfNeeded();
        await expect(axis).toHaveClass(/label-in/);
        return axis.evaluate((el) => {
          const needle = el.querySelector("i");
          if (!needle) throw new Error("no needle");
          const line = el.getBoundingClientRect();
          return (needle.getBoundingClientRect().left - line.left) / line.width;
        });
      };
      for (const [i, id] of ORDER.entries())
        await expect.poll(() => share(id)).toBeCloseTo((i + 1) / ORDER.length, 2);
    });

    test("every project picture loads and every link is big enough for a finger", async ({
      page,
    }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto("/?lang=pl");
      const shots = page.locator(".tool-shot");
      await expect(shots).toHaveCount(4);
      for (const shot of await shots.all()) {
        await shot.scrollIntoViewIfNeeded();
        await expect
          .poll(() => shot.evaluate((el) => (el as HTMLImageElement).naturalWidth))
          .toBe(960);
      }
      const heights = await page
        .locator("#work a, .contact-ways a")
        .evaluateAll((els) => els.map((el) => el.getBoundingClientRect().height));
      expect(heights.length).toBeGreaterThan(15);
      for (const h of heights) expect(h).toBeGreaterThanOrEqual(44);
    });
  });
}

for (const width of [1280, 390]) {
  test(`the keyboard shows a whole ring on every system and tool at ${String(width)} px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 1000 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/?lang=pl");
    await page.locator("#work .work-kind a").focus();
    const cards = new Set<string>();
    for (;;) {
      await page.keyboard.press("Tab");
      const ring = await page.evaluate(async () => {
        // reduced motion gives every change 0.01 ms, so the first frame still holds the width from before
        for (let i = 0; i < 2; i++) await new Promise((done) => requestAnimationFrame(done));
        const el = document.activeElement;
        const card = el?.closest(".work-row, .tool");
        if (!el || !card) return null;
        const r = el.getBoundingClientRect();
        // a row draws its ring inside, a link of a tool 5 px outside itself
        const isRow = el === card;
        const out = isRow ? 0 : 5;
        const box = card.getBoundingClientRect();
        return {
          name: card.querySelector(".work-name")?.textContent ?? "",
          inCard: isRow || (r.left - out >= box.left && r.right + out <= box.right),
          inWindow: r.left - out >= 0 && r.right + out <= document.documentElement.clientWidth,
          drawn: isRow
            ? getComputedStyle(el, "::after").borderTopWidth
            : getComputedStyle(el).outlineWidth,
        };
      });
      if (!ring) break;
      cards.add(ring.name);
      expect(ring).toEqual({ name: ring.name, inCard: true, inWindow: true, drawn: "2px" });
    }
    expect(cards.size).toBe(8);
  });
}

test("the year of a system never runs into its name", async ({ page }) => {
  for (const lang of ["pl", "en"]) {
    await page.goto(`/?lang=${lang}`);
    for (const width of [320, 769, 850, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      const gaps = await page.locator(".work-head").evaluateAll((heads) =>
        heads.map((head) => {
          const name = document.createRange();
          name.selectNodeContents(head.querySelector(".work-name") as Node);
          const year = (head.querySelector(".work-year") as Element).getBoundingClientRect();
          return year.left - name.getBoundingClientRect().right;
        }),
      );
      expect(gaps).toHaveLength(4);
      for (const gap of gaps) expect(gap).toBeGreaterThanOrEqual(8);
    }
  }
});

test("with motion switched off no row slides in from the side", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/?lang=pl");
  const moved = await page.locator(".work-row").evaluateAll((rows) =>
    rows.map((row) => {
      row.classList.remove("visible"); // as it stands before one has scrolled to it
      return getComputedStyle(row).transform;
    }),
  );
  expect(moved).toHaveLength(4);
  expect(new Set(moved)).toEqual(new Set(["none"]));
});

test("a system opens its own case study, in the language of the page", async ({ page }) => {
  await page.goto("/?lang=pl");
  await page.getByRole("link", { name: /Ekomoc CRM/ }).click();
  await expect(page).toHaveURL(/\/case-studies\?lang=pl#energy-audit-field-crm$/);
  await expect(page.locator("details#energy-audit-field-crm")).toHaveAttribute("open", "");
  await expect(page.getByRole("heading", { level: 1, name: "Realizacje" })).toBeVisible();
});

test("the hero leads to the projects, and a tool leads to the thing itself", async ({ page }) => {
  await page.goto("/?lang=en");
  await page.getByRole("link", { name: "See systems and tools" }).click();
  await expect(page.locator("#work h2")).toBeInViewport();
  await page.getByRole("link", { name: "Open the dictionary: AI dictionary" }).click();
  await expect(page).toHaveURL(/\/slowniczek\/?\?lang=en$/);
});

test("the page closes with three ways on, one for each kind of visitor", async ({ page }) => {
  await page.goto("/?lang=en");
  const ways = page.locator(".contact-ways a");
  expect(await ways.evaluateAll((els) => els.map((el) => el.getAttribute("href")))).toEqual([
    "/kontakt?lang=en",
    "/cv?lang=en",
    "/kurs?lang=en",
  ]);
  // the chart no longer closes with calls of its own
  await expect(page.locator("#day a[href^='/kontakt']")).toHaveCount(0);
});
