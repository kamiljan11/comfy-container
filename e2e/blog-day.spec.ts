// A post dated ahead waits on the site and comes out by itself (ADR 0021). The server decides by its
// own clock at every request, so these tests start servers of their own from the same build, with the
// clock set close to a midnight in Poland (e2e/server-clock.mjs). The post is always the newest one,
// so the tests go on working when today's newest is long out.
import { spawn, type ChildProcess } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { createServer, type AddressInfo } from "node:net";
import { POSTS, type Post } from "../src/data/posts";
import { dayKey } from "../src/lib/slowniczek/logic";
import { postsOut, today } from "../src/server/blog.server";
import { expect, test } from "./fixtures";

const [NEXT] = POSTS.filter((p) => !p.early).sort((a, b) => b.date.localeCompare(a.date));
const PAGE = `/blog/${NEXT.slug}`;
const HOUR = 3_600_000;

/** The moment this day begins in Poland. */
function midnightInPoland(day: string): number {
  const utc = Date.parse(`${day}T00:00:00Z`);
  const found = [1, 2]
    .map((h) => utc - h * HOUR)
    .find((t) => dayKey(new Date(t)) === day && dayKey(new Date(t - 1)) !== day);
  if (found === undefined) throw new Error(`no midnight found for ${day}`);
  return found;
}

const started: ChildProcess[] = [];
test.afterEach(() => {
  for (const s of started.splice(0)) s.kill();
});

const freePort = () =>
  new Promise<number>((resolve, reject) => {
    const probe = createServer().once("error", reject);
    probe.listen(0, "127.0.0.1", () => {
      const { port } = probe.address() as AddressInfo;
      probe.close(() => resolve(port));
    });
  });

/** The built site, living at another moment. `films`: what YouTube shows then. */
async function siteAt(moment: number, films: string[] = []): Promise<string> {
  expect(existsSync(".output/server/index.mjs"), "run the build first (playwright.config.ts)").toBe(
    true,
  );
  const port = await freePort();
  const server = spawn(
    process.execPath,
    ["--import", "./e2e/server-clock.mjs", ".output/server/index.mjs"],
    {
      env: {
        ...process.env,
        HOST: "127.0.0.1",
        PORT: String(port),
        ANTHROPIC_API_KEY: "",
        SERVER_TIME: new Date(moment).toISOString(),
        PUBLIC_FILMS: films.join(","),
      },
      stdio: ["ignore", "ignore", "inherit"],
    },
  );
  started.push(server);
  const base = `http://127.0.0.1:${String(port)}`;
  await expect
    .poll(
      () =>
        fetch(`${base}/robots.txt`).then(
          (r) => r.status,
          () => 0,
        ),
      { timeout: 15_000 },
    )
    .toBe(200);
  return base;
}

const get = async (url: string) => {
  const res = await fetch(url);
  return { status: res.status, html: await res.text(), headers: res.headers };
};
/** Where the links of a page lead. */
const hrefs = (html: string) => [...html.matchAll(/<a[^>]*\shref="([^"]+)"/g)].map((m) => m[1]);

/** Words that would give a post away: its address and its titles. */
const traces = (p: Post) => [p.slug, ...[p.body.pl, p.body.en].map((b) => b.title.slice(0, 40))];
const names = (html: string, p: Post) => traces(p).filter((t) => html.includes(t));

test("before its day a post has no address, no card and no line in the sitemap", async () => {
  const base = await siteAt(midnightInPoland(NEXT.date) - HOUR);
  // the same answer as for an address that never existed, so nobody can tell that something waits
  const waiting = await get(base + PAGE);
  const never = await get(`${base}/blog/nie-ma-takiego-wpisu`);
  expect([waiting.status, never.status]).toEqual([404, 404]);
  // what the page carries for the browser has the time of the answer in it
  const alike = (html: string, slug: string) =>
    html.replaceAll(slug, "SLUG").replace(/\d{13}/g, "TIME");
  expect(alike(waiting.html, NEXT.slug)).toBe(alike(never.html, "nie-ma-takiego-wpisu"));

  for (const path of ["/blog", "/sitemap.xml"]) {
    const { status, html } = await get(base + path);
    expect(status, path).toBe(200);
    expect(names(html, NEXT), path).toEqual([]);
  }
});

const WAITING = POSTS.filter((p) => !postsOut(today()).includes(p));

test("no page of the site names a post that is waiting today", async ({ request }) => {
  test.skip(!WAITING.length, "no post is waiting");
  test.setTimeout(120_000);
  const sitemap = await (await request.get("/sitemap.xml")).text();
  const pages = [...sitemap.matchAll(/<loc>https:\/\/kamiljan\.com([^<]*)<\/loc>/g)].map(
    (m) => m[1],
  );
  expect(pages.length).toBeGreaterThan(40);
  for (const path of ["/sitemap.xml", "/robots.txt", ...pages.filter((x) => !x.endsWith(".pdf"))]) {
    const res = await request.get(path);
    expect(res.status(), path).toBe(200);
    const html = await res.text();
    expect(
      WAITING.flatMap((p) => names(html, p)),
      path,
    ).toEqual([]);
  }
});

test("at midnight in Poland it stands there, on the same server that did not know it a moment ago", async () => {
  const base = await siteAt(midnightInPoland(NEXT.date) - 4_000);
  expect((await get(base + PAGE)).status).toBe(404);

  await expect.poll(async () => (await get(base + PAGE)).status, { timeout: 15_000 }).toBe(200);

  const { html, headers } = await get(base + PAGE);
  expect(html).toContain(`https://kamiljan.com/blog/${NEXT.slug}/og.jpg`);
  expect(html).toContain('"@type":"BlogPosting"');
  // nobody between the server and the reader may keep yesterday's answer
  for (const path of ["/blog", "/sitemap.xml", PAGE, "/blog/nie-ma-takiego-wpisu"]) {
    expect((await get(base + path)).headers.get("cache-control") ?? "", path).not.toMatch(
      /s-maxage|immutable/,
    );
  }
  expect(headers.get("cache-control") ?? "").not.toMatch(/s-maxage/);
  expect(hrefs((await get(`${base}/blog`)).html)).toContain(PAGE);
  expect((await get(`${base}/sitemap.xml`)).html).toContain(
    `<loc>https://kamiljan.com${PAGE}</loc>`,
  );
});

test("a visitor whose computer is a year ahead does not see it earlier", async ({ page }) => {
  const midnight = midnightInPoland(NEXT.date);
  const base = await siteAt(midnight - HOUR);
  await page.clock.install({ time: midnight + 365 * 24 * HOUR });
  await page.goto(`${base}/blog?lang=pl`);
  await page.waitForLoadState("networkidle");
  await expect(page.locator(`a[href="${PAGE}"]`)).toHaveCount(0);
  // from page to page the browser asks the server too, it does not decide by itself
  await page.locator(".blog-item h2 a").first().click();
  await expect(page.locator("h1.post-h1")).toBeVisible();
  await page.goBack();
  await expect(page.locator(".blog-item").first()).toBeVisible();
  await expect(page.locator(`a[href="${PAGE}"]`)).toHaveCount(0);
});

test("the files every browser downloads carry the text of no post", () => {
  const files = (dir: string, ext: string) =>
    readdirSync(dir, { recursive: true, encoding: "utf8" })
      .filter((f) => f.endsWith(ext))
      .map((f) => readFileSync(`${dir}/${f}`, "utf8"))
      .join("\n");
  const browser = files(".output/public", ".js");
  const server = files(".output/server/_ssr", ".mjs");
  for (const p of POSTS) {
    // plain letters only: a build may write "ż" or a quote in another way
    const [words] = p.body.en.lead.match(/[A-Za-z ,]{30,}/) ?? [];
    expect(words, `${p.slug}: no plain words in the lead`).toBeTruthy();
    expect(server.includes(words ?? ""), `${p.slug}: the search finds it on the server`).toBe(true);
    expect(browser.includes(words ?? ""), `${p.slug} is in a file for browsers`).toBe(false);
  }
});

const WITH_FILM = POSTS.flatMap((p) =>
  p.body.pl.blocks.flatMap((b) => (b.t === "p" && b.film ? [{ post: p, id: b.film }] : [])),
).at(0);

test("before YouTube shows a film its player says when it opens, and nothing links it", async () => {
  test.skip(!WITH_FILM, "no post waits for a film");
  if (!WITH_FILM) return;
  const { post, id } = WITH_FILM;
  const noon = midnightInPoland(post.date) + 12 * HOUR;
  const closed = await get(`${await siteAt(noon)}/blog/${post.slug}`);
  expect(closed.status).toBe(200);
  // the player stands there with its date (posts.test.ts makes every linked film have one), no link does
  expect(hrefs(closed.html).filter((h) => h.includes(id))).toEqual([]);
  expect(closed.html).toContain("Film wychodzi na YouTube");
  const open = await get(`${await siteAt(noon, [id])}/blog/${post.slug}`);
  expect(hrefs(open.html).filter((h) => h.startsWith("https://") && h.includes(id))).not.toEqual(
    [],
  );
});
