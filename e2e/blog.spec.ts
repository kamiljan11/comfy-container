// The blog: a list at /blog and one page per post from src/data/posts.ts.
import { test, expect } from "./fixtures";
import { postUrl, searchTitle } from "../src/lib/blogSeo";
import { FREE_FILM_PREMIERE } from "../src/lib/freeFilm";
import { postsOut, today } from "../src/server/blog.server";

const EXTERNAL = "https://torzeszow.pl/news/oszusci-moga-podrobic-glos-wnuczka";
// a post dated ahead is not on the site yet (e2e/blog-day.spec.ts)
const POSTS = postsOut(today());

test("/blog lists the posts newest first and links to them", async ({ page }) => {
  await page.goto("/blog?lang=pl");
  await page.waitForLoadState("networkidle");
  const first = page.locator(".blog-item h2 a").first();
  // the newest by date (a hard-coded slug broke on every new post)
  await expect(first).toHaveAttribute("href", `/blog/${POSTS[0].slug}`);
  // it was noindex while empty; with a post it must be indexable
  await expect(page.locator('meta[name="robots"][content*="noindex"]')).toHaveCount(0);
  // every card opens with a thumbnail that actually loaded
  const cards = page.locator(".blog-item");
  const thumbs = page.locator(".blog-item .blog-thumb img");
  await expect(thumbs).toHaveCount(await cards.count());
  for (const img of await thumbs.all()) {
    await img.scrollIntoViewIfNeeded();
    await expect(img).toBeVisible();
    await expect
      .poll(() => img.evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth))
      .toBeGreaterThan(0);
  }
  const link = page.locator('.blog-item h2 a[href="/blog/claude-autoshutdown"]');
  await link.click();
  await expect(page).toHaveURL(/\/blog\/claude-autoshutdown/);
  await expect(page.locator("h1.post-h1")).toContainText("Claude Code");
});

test("a post published elsewhere is labelled on the list and opens out in a new tab", async ({
  page,
}) => {
  await page.goto("/blog?lang=pl");
  await page.waitForLoadState("networkidle");
  const card = page.locator(".blog-item", {
    has: page.locator('a[href="/blog/oszusci-moga-podrobic-glos-wnuczka"]'),
  });
  await expect(card.locator(".blog-source")).toContainText("toRzeszów.pl");
  // only the external posts carry the label
  await expect(page.locator(".blog-source")).toHaveCount(POSTS.filter((p) => p.external).length);

  await card.locator("h2 a").click();
  await expect(page).toHaveURL(/\/blog\/oszusci-moga-podrobic-glos-wnuczka/);
  const out = page.locator(".post-external a").first();
  await expect(out).toContainText("Czytaj cały artykuł na toRzeszów.pl");
  await expect(out).toHaveAttribute("href", EXTERNAL);
  await expect(out).toHaveAttribute("target", "_blank");
  await expect(out).toHaveAttribute("rel", /noopener/);
  await expect(page.locator(".post-body strong").first()).toBeVisible();
  const ld = await page.locator('script[type="application/ld+json"]').first().textContent();
  expect(ld).toContain(EXTERNAL);
});

test("a post renders headings, screenshot and the repo link", async ({ page }) => {
  await page.goto("/blog/claude-autoshutdown?lang=pl");
  await page.waitForLoadState("networkidle");
  await expect(page.locator(".post-h2")).not.toHaveCount(0);
  const img = page.locator(".post-fig img");
  await expect(img).toBeVisible();
  expect(await img.evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(0);
  await expect(page.locator(".post-repo")).toHaveAttribute(
    "href",
    "https://github.com/kamiljan11/claude-autoshutdown",
  );
  await expect(page.locator(".post-external")).toHaveCount(0);
  const ld = await page.locator('script[type="application/ld+json"]').first().textContent();
  expect(ld).toContain("BlogPosting");
  // the body never runs wider than the phone or the reading column
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(1);
});

test("a post shows a box with text to copy", async ({ page }) => {
  await page.goto("/blog/claude-od-zera-darmowy-kurs?lang=pl");
  const boxes = page.locator(".post-code");
  await expect(boxes).not.toHaveCount(0);
  await expect(boxes.first()).toBeVisible();
  await expect(boxes.first()).not.toBeEmpty();
});

test("an unknown post is a 404, not an empty page", async ({ page }) => {
  const res = await page.goto("/blog/nie-ma-takiego-wpisu");
  expect(res?.status()).toBe(404);
});

// The first post made from a film (video-pipeline adds a `youtube` block after the
// first paragraph); skipped until one is published.
const FILM = POSTS.find((p) => p.body.pl.blocks.some((x) => x.t === "youtube"));

test("a video post contacts YouTube only after the reader clicks play", async ({ page }) => {
  test.skip(!FILM, "no post with a youtube block yet");
  const youtube: string[] = [];
  page.on("request", (r) => {
    if (/youtube|ytimg|googlevideo/.test(r.url())) youtube.push(r.url());
  });
  // its film may still wait for its premiere (e2e/free-film.spec.ts); here it is out
  await page.clock.install({ time: FREE_FILM_PREMIERE });
  await page.goto(`/blog/${FILM?.slug}?lang=pl`);
  await page.waitForLoadState("networkidle");
  const play = page.getByRole("button", { name: /Odtwórz film/ });
  await play.scrollIntoViewIfNeeded();
  await expect(play.locator("img")).toBeVisible();
  expect(youtube).toEqual([]);
  await play.click();
  const frame = page.locator(".post-video iframe");
  // keyboard and screen reader users land in the player, not back at the top
  await expect(frame).toBeFocused();
  await expect(frame).toHaveAttribute(
    "src",
    /^https:\/\/www\.youtube-nocookie\.com\/embed\/[\w-]{11}\?autoplay=1&rel=0$/,
  );
  await expect(frame).toHaveAttribute("allowfullscreen", "");
  // 16:9 box that never runs wider than the page
  const box = await frame.boundingBox();
  expect(box && Math.abs(box.width / box.height - 16 / 9)).toBeLessThan(0.02);
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(1);
});

test("a post lead renders its film link as a link, not as markdown text", async ({ page }) => {
  // 2026-12-16: the lead of ile-naprawde-kosztuje-ai-w-firmie showed "[Watch the film on YouTube](https://youtu.be/...)" raw
  await page.goto("/blog/ile-naprawde-kosztuje-ai-w-firmie?lang=en");
  const lead = page.locator(".post-lead");
  await expect(lead.locator('a[href="https://youtu.be/6sbutNsnNws"]')).toHaveText(
    "Watch the film on YouTube",
  );
  await expect(lead).not.toContainText("](");
  // pg-review 16.12 ux-1: a link in the lead looks like a link (the global "a" has no underline)
  await expect(lead.locator("a").first()).toHaveCSS("text-decoration-line", "underline");
});

test("a picture in an article opens at full size, and an upright one stays whole", async ({
  page,
}) => {
  await page.goto("/blog/ile-naprawde-kosztuje-ai-w-firmie?lang=en");
  await page.waitForLoadState("networkidle");
  const links = page.locator(".post-fig a");
  await expect(links).not.toHaveCount(0);
  for (const link of await links.all()) {
    const src = await link.locator("img").getAttribute("src");
    await expect(link).toHaveAttribute("href", src ?? "no src");
    await expect(link).toHaveAttribute("target", "_blank");
    // the label a screen reader hears after the picture's own description
    await expect(link).toHaveAccessibleName(/Open the picture at full size/);
  }
  // no sign where the cursor already says it
  await expect(page.locator(".post-zoom").first()).toBeHidden();
  const tall = page.locator(".post-fig-tall img").first();
  await tall.scrollIntoViewIfNeeded();
  await expect
    .poll(() => tall.evaluate((i: HTMLImageElement) => i.naturalWidth))
    .toBeGreaterThan(0);
  const shape = await tall.evaluate((i: HTMLImageElement) => ({
    shown: i.clientWidth / i.clientHeight,
    own: i.naturalWidth / i.naturalHeight,
    width: i.clientWidth,
  }));
  expect(Math.abs(shape.shown - shape.own)).toBeLessThan(0.01);
  expect(shape.width).toBeLessThanOrEqual(540);
});

test("the English list shows the English card and the CC photo links its licence", async ({
  page,
}) => {
  await page.goto("/blog?lang=en");
  await page.waitForLoadState("networkidle");
  await expect(
    page.locator('img[src="/blog/95-procent-firm-bez-zwrotu-z-ai/thumb-en.webp"]'),
  ).toHaveCount(1);
  await expect(
    page.locator('.blog-credit a[href="https://creativecommons.org/licenses/by-sa/3.0/pl/"]'),
  ).toHaveCount(1);
});

test.describe("on a touch screen", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });

  test("a picture in an article says it can be tapped, under its corner", async ({ page }) => {
    await page.goto("/blog/ile-naprawde-kosztuje-ai-w-firmie?lang=pl");
    await page.waitForLoadState("networkidle");
    const link = page.locator(".post-fig a").first();
    const sign = link.locator(".post-zoom");
    await sign.scrollIntoViewIfNeeded();
    await expect(sign).toBeVisible();
    const img = await link.locator("img").boundingBox();
    const box = await sign.boundingBox();
    expect(box && img && box.y >= img.y + img.height - 1).toBe(true);
  });
});

test("every post tells search engines its address, title, picture and dates", async ({
  request,
}) => {
  for (const p of POSTS) {
    const html = await (await request.get(`/blog/${p.slug}`)).text();
    const canonical = [...html.matchAll(/<link[^>]+rel="canonical"[^>]*>/g)].map((m) => m[0]);
    expect(canonical, p.slug).toHaveLength(1);
    expect(canonical[0], p.slug).toContain(`href="${postUrl(p.slug)}"`);
    expect(/<title>([^<]*)<\/title>/.exec(html)?.[1], p.slug).toBe(searchTitle(p));

    const ld = /<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/.exec(html)?.[1];
    const data = JSON.parse(ld ?? "null");
    expect(data, p.slug).toMatchObject({
      "@type": "BlogPosting",
      headline: p.body.pl.title,
      datePublished: p.date,
      dateModified: p.updated ?? p.date,
      mainEntityOfPage: postUrl(p.slug),
    });
    const picture = await request.get(new URL(data.image.url).pathname);
    expect(picture.status(), data.image.url).toBe(200);
    expect(picture.headers()["content-type"], data.image.url).toBe("image/webp");

    // one h1, and no heading level skipped on the way down
    const article = /<article[\s\S]*<\/article>/.exec(html)?.[0] ?? "";
    const levels = [...article.matchAll(/<h([1-6])[\s>]/g)].map((m) => Number(m[1]));
    expect(html.match(/<h1[\s>]/g), p.slug).toHaveLength(1);
    expect(levels[0], p.slug).toBe(1);
    levels.forEach((level, i) => expect(level - (levels[i - 1] ?? 0), p.slug).toBeLessThan(2));
  }
});

test("/sitemap.xml is built from the posts and served as XML", async ({ request }) => {
  const res = await request.get("/sitemap.xml");
  expect(res.status()).toBe(200);
  expect(res.headers()["content-type"]).toContain("xml");
  const xml = await res.text();
  for (const p of POSTS) expect(xml).toContain(`<loc>${postUrl(p.slug)}</loc>`);
  expect(xml).toContain("<loc>https://kamiljan.com/slowniczek</loc>");
});

test("a post links to the posts on a close subject, in the reader's language", async ({ page }) => {
  await page.goto("/blog/ksef-najmniejsze-firmy?lang=pl");
  const nav = page.getByRole("navigation", { name: "Czytaj też" });
  const link = nav.locator('a[href="/blog/ksef-bez-przepisywania"]');
  await expect(link).toContainText("Faktura z KSeF");
  await link.click();
  await expect(page).toHaveURL(/\/blog\/ksef-bez-przepisywania/);
  // and back: the link shows on both pages
  await expect(nav.locator('a[href="/blog/ksef-najmniejsze-firmy"]')).toBeVisible();
});

test("a film started in one post does not start in the next one", async ({ page }) => {
  // "Read also" goes from post to post without a new page: the player's state must not come along
  const [from, to] = ["ai-gotowe-bez-dowodu", "claude-od-zera-darmowy-kurs"];
  await page.clock.install({ time: FREE_FILM_PREMIERE });
  await page.goto(`/blog/${from}?lang=pl`);
  await page.waitForLoadState("networkidle");
  await page.getByRole("button", { name: /Odtwórz film/ }).click();
  await expect(page.locator(".post-video iframe")).toHaveCount(1);
  await page.locator(`.post-related a[href="/blog/${to}"]`).click();
  await expect(page).toHaveURL(new RegExp(`/blog/${to}`));
  await expect(page.getByRole("button", { name: /Odtwórz film/ })).toBeVisible();
  await expect(page.locator(".post-video iframe")).toHaveCount(0);
});
