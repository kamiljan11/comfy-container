// Share previews (LinkedIn, Facebook, X) read og:* from the server HTML. Before
// this test every page except blog posts sent the homepage's og:title.
import { test, expect } from "./fixtures";

// English pages keep the root en_US; everything else is Polish on the server
const EN = new Set(["/case-studies", "/claude", "/cv"]);

const PAGES = [
  "/case-studies",
  "/claude",
  "/cv",
  "/kontakt",
  "/ksiazki",
  "/o-mnie",
  "/obszary",
  "/obszary/obsluga-klienta",
  "/polityka-prywatnosci",
  "/uslugi",
  "/uslugi/integracje",
  "/blog",
  "/blog/claude-autoshutdown",
  "/blog/oszusci-moga-podrobic-glos-wnuczka",
  "/blog/czatbot-musi-powiedziec-ze-nie-jest-czlowiekiem",
  "/blog/lekarz-sprawdzal-diagnoze-w-chatgpt",
  "/blog/95-procent-firm-bez-zwrotu-z-ai",
  "/blog/anna-z-116-117-to-automat",
  "/blog/szkola-750-tys-na-cyberbezpieczenstwo",
  "/blog/ai-gotowe-bez-dowodu",
  "/blog/czat-ai-a-agent-ai",
  "/blog/orzeczenia-ktore-mowily-co-innego",
  "/blog/dane-klienta-w-czacie-ai",
  "/blog/ksef-bez-przepisywania",
  "/blog/aplikacje-rozbierajace-zakazane",
  "/blog/ksef-najmniejsze-firmy",
  "/blog/7-zachowan-ai-ktore-cie-zawodza",
  "/blog/ile-naprawde-kosztuje-ai-w-firmie",
  "/blog/deepfake-jak-sie-chronic",
  "/blog/claude-od-zera-darmowy-kurs",
];

// one literal pattern over all meta tags; a later tag with the same key wins,
// as it does for crawlers that keep the last value
const META_RE = /<meta[^>]+(?:property|name)="([^"]+)"[^>]+content="([^"]*)"/g;
const meta = (html: string, key: string): string | undefined => {
  let value: string | undefined;
  for (const m of html.matchAll(META_RE)) if (m[1] === key) value = m[2];
  return value;
};

test("every page has its own og:title, matching its <title>, and its own og:url", async ({
  request,
}) => {
  const home = await (await request.get("/")).text();
  const homeOg = meta(home, "og:title");
  const seen = new Map<string, string>();
  for (const path of PAGES) {
    const res = await request.get(path);
    expect(res.status(), path).toBe(200);
    const html = await res.text();
    const title = /<title>([^<]*)<\/title>/.exec(html)?.[1];
    const ogTitle = meta(html, "og:title");
    expect(ogTitle, path).toBeTruthy();
    // one tag, not the root default plus the page's: crawlers often read the first
    expect(html.match(/property="og:title"/g)?.length, path).toBe(1);
    expect(ogTitle, `${path} still shares the homepage title`).not.toBe(homeOg);
    expect(ogTitle, path).toBe(title);
    expect(meta(html, "twitter:title"), path).toBe(ogTitle);
    expect(meta(html, "og:description")?.length ?? 0, `${path} og:description`).toBeGreaterThan(40);
    expect(meta(html, "og:locale"), path).toBe(EN.has(path) ? "en_US" : "pl_PL");
    expect(meta(html, "og:url"), path).toBe(`https://kamiljan.com${path}`);
    expect(seen.get(ogTitle ?? ""), `${path} shares og:title with`).toBeUndefined();
    seen.set(ogTitle ?? "", path);
  }
});

test("pages shared on LinkedIn show a screenshot of themselves, served as a 1200x630 png", async ({
  request,
}) => {
  // public/og/ comes from scripts/share-images.mjs; the rest of the site shares the homepage's
  const own: Record<string, string> = {
    "/": "home",
    "/kurs": "kurs",
    "/claude": "claude",
    "/case-studies": "case-studies",
    "/blog": "home",
  };
  for (const [path, name] of Object.entries(own)) {
    const html = await (await request.get(path)).text();
    const url = `https://kamiljan.com/og/${name}.png`;
    // one picture, not the root's plus the page's: crawlers often read the first
    expect(html.match(/property="og:image"/g)?.length, path).toBe(1);
    expect(meta(html, "og:image"), path).toBe(url);
    expect(meta(html, "twitter:image"), path).toBe(url);
    const img = await request.get(`/og/${name}.png`);
    expect(img.status(), name).toBe(200);
    expect(img.headers()["content-type"], name).toBe("image/png");
    // PNG header: width and height are big-endian at bytes 16 and 20
    const png = await img.body();
    expect([png.readUInt32BE(16), png.readUInt32BE(20)], name).toEqual([1200, 630]);
  }
});

// JPEG: the frame size sits in the first SOF marker (FFC0-FFC2): height at +5, width at +7
const jpegSize = (b: Buffer): [number, number] => {
  for (let i = 2; i < b.length - 9;) {
    if (b[i] !== 0xff) return [0, 0];
    const marker = b[i + 1];
    if (marker >= 0xc0 && marker <= 0xc2) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)];
    i += 2 + b.readUInt16BE(i + 2);
  }
  return [0, 0];
};

test("service, area and contact pages share a 1200x630 picture of themselves", async ({
  request,
}) => {
  for (const path of ["/uslugi", "/uslugi/integracje", "/obszary/hr-i-rekrutacja", "/cv"]) {
    const name = path.slice(1).replace("/", "-");
    const html = await (await request.get(path)).text();
    expect(html.match(/property="og:image"/g)?.length, path).toBe(1);
    expect(meta(html, "og:image"), path).toBe(`https://kamiljan.com/og/${name}.jpg`);
    const img = await request.get(`/og/${name}.jpg`);
    expect(img.headers()["content-type"], name).toBe("image/jpeg");
    expect(jpegSize(await img.body()), name).toEqual([1200, 630]);
  }
});

test("the dictionary and each entry share their own 1200x630 card", async ({ request }) => {
  // public/og/slowniczek/ comes from scripts/slowniczek-og.mjs
  for (const [path, name] of [
    ["/slowniczek", "index"],
    ["/slowniczek/rag", "rag"],
  ]) {
    const html = await (await request.get(path)).text();
    const url = `https://kamiljan.com/og/slowniczek/${name}.jpg`;
    expect(html.match(/property="og:image"/g)?.length, path).toBe(1);
    expect(meta(html, "og:image"), path).toBe(url);
    expect(meta(html, "twitter:image"), path).toBe(url);
    expect(meta(html, "og:image:alt"), path).not.toMatch(/^Screenshot/);
    const img = await request.get(`/og/slowniczek/${name}.jpg`);
    expect(img.status(), name).toBe(200);
    expect(img.headers()["content-type"], name).toBe("image/jpeg");
    expect(jpegSize(await img.body()), name).toEqual([1200, 630]);
  }
});

test("a blog post shares its own 1200x630 picture, in both languages", async ({ request }) => {
  for (const slug of [
    "claude-autoshutdown",
    "95-procent-firm-bez-zwrotu-z-ai",
    "orzeczenia-ktore-mowily-co-innego",
  ]) {
    const url = `https://kamiljan.com/blog/${slug}/og.jpg`;
    for (const path of [`/blog/${slug}?lang=pl`, `/blog/${slug}?lang=en`]) {
      const html = await (await request.get(path)).text();
      expect(html.match(/property="og:image"/g)?.length, path).toBe(1);
      expect(meta(html, "og:image"), path).toBe(url);
      expect(meta(html, "twitter:image"), path).toBe(url);
    }
    const img = await request.get(`/blog/${slug}/og.jpg`);
    expect(img.status(), slug).toBe(200);
    expect(img.headers()["content-type"], slug).toBe("image/jpeg");
    expect(jpegSize(await img.body()), slug).toEqual([1200, 630]);
  }
});
