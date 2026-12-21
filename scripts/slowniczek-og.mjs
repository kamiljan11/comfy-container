// Share pictures (og:image) for /slowniczek: one card for the index and one per entry (Kamil
// 2026-12-21: a pasted link shows the dictionary, not the generic homepage picture). Same tool as
// scripts/share-images.mjs (Playwright, no new dependency), but drawn from the entry JSON instead
// of a screenshot: 300 screenshots of the live site would take long and repeat one layout.
// Re-run after adding or editing entries, then commit public/og/slowniczek/:
//   node scripts/slowniczek-og.mjs            (all)   node scripts/slowniczek-og.mjs index rag   (some)
// 1200x630 JPEG (flat paper colours compress to ~40 KB; PNG was several times larger).
import { chromium } from "@playwright/test";
import { mkdir, readdir, readFile } from "node:fs/promises";

const root = new URL("../", import.meta.url);
const dir = new URL("src/content/slowniczek/hasla/", root);
const out = new URL("public/og/slowniczek/", root);

const esc = (s) =>
  String(s).replace(
    /[&<>"]/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c],
  );

const FONTS =
  "https://fonts.googleapis.com/css2?family=Inter:wght@400;600&family=Newsreader:ital,opsz,wght@0,6..72,500;0,6..72,600;1,6..72,500&display=block";

// the dictionary's own palette (src/slowniczek.css: paper, ink, rule, red)
const page = (body) => `<!doctype html><html lang="pl"><head><meta charset="utf-8">
<link rel="stylesheet" href="${FONTS}">
<style>
  * { box-sizing: border-box; margin: 0; }
  html, body { width: 1200px; height: 630px; }
  body { background: #f3ead3; color: #2a2018; font-family: Inter, sans-serif;
    padding: 56px 72px; display: flex; flex-direction: column; }
  .frame { position: absolute; inset: 20px; border: 2px solid #8d7b5f; }
  .frame::after { content: ""; position: absolute; inset: 6px; border: 1px solid #8d7b5f; }
  .top { display: flex; justify-content: space-between; font-size: 24px; letter-spacing: .14em;
    text-transform: uppercase; color: #5c4f3d; border-bottom: 2px solid #2a2018; padding-bottom: 14px; }
  .top b { color: #8e2a1e; font-weight: 600; }
  h1 { font-family: Newsreader, serif; font-weight: 600; line-height: 1.02; margin-top: 40px; }
  .en { font-family: Newsreader, serif; font-style: italic; font-size: 34px; color: #5c4f3d; margin-top: 12px; }
  .short { font-size: 34px; line-height: 1.35; margin-top: 26px; max-width: 1000px; }
  .foot { margin-top: auto; display: flex; justify-content: space-between; font-size: 24px; color: #5c4f3d; }
  .foot b { color: #2a2018; font-weight: 600; }
</style></head><body><div class="frame"></div>${body}</body></html>`;

// Polish plural: 1 hasło, 2-4 / 22-24 hasła, else haseł (304 hasła, 305 haseł)
const hasla = (n) =>
  n === 1
    ? "hasło"
    : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14)
      ? "hasła"
      : "haseł";

const headSize = (t) => (t.length <= 12 ? 120 : t.length <= 22 ? 96 : t.length <= 34 ? 76 : 60);

const indexCard = (count) =>
  page(`<div class="top"><span>Tom I</span><b>Słowniczek EJ AJ</b></div>
<h1 style="font-size:128px">Słowniczek EJ AJ</h1>
<p class="short">Trudne słowa z AI i IT po ludzku: ${count} ${hasla(count)}, przykład złego i dobrego promptu przy każdym.</p>
<div class="foot"><span>Kamil Jan</span><b>kamiljan.com/slowniczek</b></div>`);

const entryCard = (e) => {
  // the entry JSON is checked by the schema test; here only what the card prints must be present
  if (!e.haslo || !e.krotko || ![1, 2, 3].includes(e.poziom))
    throw new Error(`${e.slug}: haslo, krotko or poziom missing`);
  return cardHtml(e);
};
const cardHtml = (e) =>
  page(`<div class="top"><span>Słowniczek EJ AJ · Tom I</span><b>Lv${e.poziom}</b></div>
<h1 style="font-size:${headSize(e.haslo)}px">${esc(e.haslo)}</h1>
${e.en ? `<p class="en">${esc(e.en)}</p>` : ""}
<p class="short">${esc(e.krotko)}</p>
<div class="foot"><span>Kamil Jan</span><b>kamiljan.com/slowniczek</b></div>`);

const only = new Set(process.argv.slice(2));
const files = (await readdir(dir)).filter((f) => f.endsWith(".json")).sort();
const entries = await Promise.all(
  files.map(async (f) => ({
    slug: f.slice(0, -5),
    ...JSON.parse(await readFile(new URL(f, dir))),
  })),
);
await mkdir(out, { recursive: true });
const browser = await chromium.launch();
try {
  const tab = await browser.newPage({
    viewport: { width: 1200, height: 630 },
    deviceScaleFactor: 1,
  });
  const shoot = async (html, file) => {
    await tab.setContent(html, { waitUntil: "networkidle" });
    // no network or no Google Fonts = fallback fonts on 305 committed cards: stop instead
    const fontsOk = await tab.evaluate(async () => {
      await document.fonts.ready;
      const loaded = new Set(
        [...document.fonts]
          .filter((f) => f.status === "loaded")
          .map((f) => f.family.replace(/"/g, "")),
      );
      return loaded.has("Newsreader") && loaded.has("Inter");
    });
    if (!fontsOk) throw new Error(`${file}: Newsreader/Inter did not load (offline?)`);
    // a long headline must not push the footer off the card
    const overflow = await tab.evaluate(() => document.body.scrollHeight > 630);
    if (overflow) throw new Error(`${file}: text does not fit 1200x630`);
    await tab.screenshot({ path: new URL(file, out).pathname, type: "jpeg", quality: 80 });
  };
  if (only.size === 0 || only.has("index")) await shoot(indexCard(entries.length), "index.jpg");
  let n = 0;
  for (const e of entries) {
    if (only.size && !only.has(e.slug)) continue;
    await shoot(entryCard(e), `${e.slug}.jpg`);
    n += 1;
  }
  console.log(`public/og/slowniczek/: ${n} entries${only.size ? "" : " + index"}`);
} finally {
  await browser.close();
}
