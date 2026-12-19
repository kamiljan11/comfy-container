// Share pictures (og:image) are real screenshots of the pages they stand for, so a link posted on
// LinkedIn, Facebook or X shows what the reader will find (Kamil 2026-12-19). Re-run after a visible
// change to a page's top, then commit public/og/:
//   node scripts/share-images.mjs [base-url]   (default https://kamiljan.com; a local build works too)
// 1200x630 is the size LinkedIn and Facebook show without cropping. Reduced motion: every page shows
// its finished state (the /kurs intro and thread draw at once), so the picture is the page at rest.
// The only thing hidden is the site's drawn pointer (.cursor-ptr), which has no mouse to follow here.
import { chromium } from "@playwright/test";
import { mkdir } from "node:fs/promises";

export const SHARE_PAGES = [
  { file: "home.png", path: "/?lang=en" },
  { file: "kurs.png", path: "/kurs?lang=pl" },
  { file: "claude.png", path: "/claude?lang=en" },
  { file: "case-studies.png", path: "/case-studies?lang=en" },
];

const base = (process.argv[2] ?? "https://kamiljan.com").replace(/\/$/, "");
const out = new URL("../public/og/", import.meta.url);
await mkdir(out, { recursive: true });
const browser = await chromium.launch();
try {
  const context = await browser.newContext({
    viewport: { width: 1200, height: 630 },
    deviceScaleFactor: 1,
    reducedMotion: "reduce",
  });
  for (const { file, path } of SHARE_PAGES) {
    const page = await context.newPage();
    const res = await page.goto(base + path, { waitUntil: "networkidle" });
    if (!res?.ok()) throw new Error(`${path}: HTTP ${res?.status()}`);
    await page.evaluate(() => document.fonts.ready);
    await page.keyboard.press("Escape");
    // the site's drawn pointer waits at the top-left corner for a mouse that a screenshot never moves
    await page.addStyleTag({ content: ".cursor-ptr { display: none !important; }" });
    await page.waitForTimeout(800);
    await page.screenshot({ path: new URL(file, out).pathname });
    console.log(`public/og/${file} <- ${base}${path}`);
    await page.close();
  }
} finally {
  await browser.close();
}
