// Guards for blog content: every post complete in both languages, heading ids
// unique (they are anchor targets), images present on disk with real alt text,
// and no dash-heavy or hype wording sneaking back in. Below them the gate of
// docs/BLOG.md: no post without a valid receipt, search lengths, links, pictures.
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { Lang } from "../i18n";
import { FREE_FILM_ID, FREE_FILM_PREMIERE } from "../lib/freeFilm";
import { coverSrc, shareImage } from "../lib/postPictures";
import { dayKey } from "../lib/slowniczek/logic";
import {
  MAX_COPIED,
  MAX_CORRECTED,
  changedShare,
  receiptMessage,
  receiptProblems,
} from "../lib/blogReceipt";
import {
  MAX_SEARCH_DESCRIPTION,
  MAX_SEARCH_TITLE,
  MIN_SEARCH_DESCRIPTION,
  internalLinks,
  postUrl,
  relatedPosts,
  searchTitle,
} from "../lib/blogSeo";
import { LANGS, copiedShare, editableText, links, plainText, rawParts } from "../lib/blogText";
import { sitemapXml } from "../lib/sitemap";
import { webpSize } from "../lib/webpSize";
import { isVideoId } from "../lib/youtube";
import { CASE_STUDIES } from "./caseStudies";
import { POSTS, findPost } from "./posts";
import { SITE_PAGES } from "./sitePages";

/** Width and height from the file itself (webp and jpeg, the two formats the blog uses). */
function pictureSize(src: string): [number, number] {
  const b = readFileSync(join(process.cwd(), "public", src));
  if (b.toString("ascii", 8, 12) === "WEBP") {
    const kind = b.toString("ascii", 12, 16);
    if (kind === "VP8 ") return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
    if (kind === "VP8X") return [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1];
    const bits = b.readUInt32LE(21); // VP8L
    return [(bits & 0x3fff) + 1, ((bits >> 14) & 0x3fff) + 1];
  }
  // jpeg: walk the segments to the start-of-frame marker
  for (let at = 2; at < b.length; at += 2 + b.readUInt16BE(at + 2)) {
    const marker = b[at + 1] ?? 0;
    if (marker >= 0xc0 && marker <= 0xc2) return [b.readUInt16BE(at + 7), b.readUInt16BE(at + 5)];
  }
  throw new Error(`no picture size in ${src}`);
}

describe("posts", () => {
  it("have unique slugs and dates that exist in the calendar", () => {
    const slugs = POSTS.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    // the date decides the day a post comes out: "2027-02-30" or "2027-1-4" would come out on a wrong one
    for (const p of POSTS) expect(new Date(p.date).toISOString().slice(0, 10), p.slug).toBe(p.date);
  });

  it("dates the post about the free film with the day of its premiere in Poland", () => {
    const about = POSTS.filter((p) =>
      p.body.pl.blocks.some((b) => b.t === "youtube" && b.id === FREE_FILM_ID),
    );
    expect(about).toHaveLength(1);
    expect(about[0]?.date).toBe(dayKey(new Date(FREE_FILM_PREMIERE)));
  });

  for (const post of POSTS) {
    for (const lang of ["pl", "en"] as const) {
      const b = post.body[lang];

      it(`${post.slug} (${lang}) has title, description and body`, () => {
        expect(b.title.length).toBeGreaterThan(10);
        expect(b.description.length).toBeGreaterThan(50);
        expect(b.description.length).toBeLessThanOrEqual(300);
        // a teaser for an article published elsewhere is short by design (ADR 0007)
        expect(b.blocks.length).toBeGreaterThan(post.external ? 1 : 5);
      });

      if (post.external) {
        it(`${post.slug} (${lang}) stays a teaser, not a copy of the article`, () => {
          // the portal's article is several thousand characters; a teaser that
          // grows past this has started copying it
          const chars = JSON.stringify(b.blocks).length;
          expect(chars).toBeLessThan(2500);
          expect(b.blocks.length).toBeLessThanOrEqual(8);
        });
      }

      it(`${post.slug} (${lang}) has unique heading ids`, () => {
        const ids = b.blocks.flatMap((x) => (x.t === "h2" ? [x.id] : []));
        expect(new Set(ids).size).toBe(ids.length);
      });

      it(`${post.slug} (${lang}) images exist and are described`, () => {
        for (const x of b.blocks) {
          if (x.t !== "img") continue;
          expect(existsSync(join(process.cwd(), "public", x.src)), x.src).toBe(true);
          expect(x.alt.length).toBeGreaterThan(20);
        }
      });

      it(`${post.slug} (${lang}) videos have a valid id, a title and a local poster`, () => {
        for (const x of b.blocks) {
          if (x.t !== "youtube") continue;
          expect(isVideoId(x.id), x.id).toBe(true);
          expect(x.title.length).toBeGreaterThan(10);
          // a local copy, so the page makes no request to YouTube before the click
          expect(x.poster.startsWith("/blog/"), x.poster).toBe(true);
          expect(existsSync(join(process.cwd(), "public", x.poster)), x.poster).toBe(true);
        }
      });

      it(`${post.slug} (${lang}) avoids hype words and dashes`, () => {
        const text = JSON.stringify(b);
        // humanizer rule: an em or en dash marks text as machine-written
        expect(text).not.toMatch(/[–—]/);
        expect(text).not.toMatch(
          /\b(revolutionary|game-chang|seamless|unlock|rewolucyjn|przełomow)/i,
        );
      });
    }
  }

  it("every post has a thumbnail on disk, described in both languages", () => {
    for (const p of POSTS) {
      expect(existsSync(join(process.cwd(), "public", p.cover.src)), p.cover.src).toBe(true);
      expect(p.cover.width).toBeGreaterThan(0);
      expect(p.cover.height).toBeGreaterThan(0);
      for (const lang of ["pl", "en"] as const) {
        expect(p.cover.alt[lang].length, `${p.slug} ${lang}`).toBeGreaterThan(20);
        expect(p.cover.alt[lang]).not.toMatch(/[–—]/);
      }
    }
  });

  it("card pictures are 16:9 in both languages, so no card cuts its words", () => {
    for (const p of POSTS) {
      for (const lang of ["pl", "en"] as const) {
        const [w, h] = pictureSize(coverSrc(p, lang));
        expect([w, h], `${p.slug} ${lang}`).toEqual([p.cover.width, p.cover.height]);
        expect(w / h, `${p.slug} ${lang}`).toBeCloseTo(16 / 9, 2);
        expect(w, `${p.slug} ${lang} sharp on a dense screen`).toBeGreaterThanOrEqual(1000);
      }
    }
  });

  it("every post has its own 1200x630 sharing picture", () => {
    for (const p of POSTS) expect(pictureSize(shareImage(p.slug)), p.slug).toEqual([1200, 630]);
  });

  it("pictures inside posts declare the size of the file, so the page does not jump", () => {
    for (const p of POSTS) {
      for (const lang of ["pl", "en"] as const) {
        for (const x of p.body[lang].blocks) {
          if (x.t === "img") expect([x.width, x.height], x.src).toEqual(pictureSize(x.src));
        }
      }
    }
  });

  it("a card drawn from a wordless photo names its source in both languages", () => {
    for (const p of POSTS.filter((x) => x.external)) {
      expect(p.cover.credit?.pl.length, p.slug).toBeGreaterThan(5);
      expect(p.cover.credit?.en.length, p.slug).toBeGreaterThan(5);
    }
  });

  it("external posts point to an https article and name the site", () => {
    const external = POSTS.filter((p) => p.external);
    expect(external.length).toBeGreaterThan(0);
    for (const p of external) {
      expect(p.external?.url).toMatch(/^https:\/\/[^\s]+$/);
      expect(p.external?.source.length).toBeGreaterThan(2);
      // the teaser must not hotlink the portal's images
      expect(JSON.stringify(p.body)).not.toMatch(/torzeszow\.pl\/[^"\s]*\.(jpe?g|png|webp)/i);
    }
    expect(findPost("oszusci-moga-podrobic-glos-wnuczka")?.external?.url).toBe(
      "https://torzeszow.pl/news/oszusci-moga-podrobic-glos-wnuczka",
    );
    expect(findPost("czatbot-musi-powiedziec-ze-nie-jest-czlowiekiem")?.external?.url).toBe(
      "https://torzeszow.pl/news/czatbot-musi-powiedziec-ze-nie-jest-czlowiekiem-od-28-pazdziernika-mozna-zlozyc-skarge",
    );
    expect(findPost("lekarz-sprawdzal-diagnoze-w-chatgpt")?.external?.url).toBe(
      "https://torzeszow.pl/news/lekarz-rodzinny-sprawdzal-diagnoze-w-chatgpt-przepisy-czy-tak-wolno",
    );
    expect(findPost("anna-z-116-117-to-automat")?.external?.url).toBe(
      "https://torzeszow.pl/news/przed-wizyta-u-kardiologa-dzwoni-anna-z-116-117-to-automat-ktory-nie-zapyta-o-pesel",
    );
    expect(findPost("szkola-750-tys-na-cyberbezpieczenstwo")?.external?.url).toBe(
      "https://torzeszow.pl/news/szkola-moze-dostac-do-750-tys-zl-na-lekcje-o-cyberbezpieczenstwie-wnioski-do-10-listopada",
    );
    expect(findPost("czat-ai-a-agent-ai")?.external?.url).toBe(
      "https://torzeszow.pl/news/czat-ai-odpowiada-agent-ai-wykonuje-prace-czym-sie-roznia-i-kiedy-ten-drugi-przyda-sie-firmie",
    );
    expect(findPost("orzeczenia-ktore-mowily-co-innego")?.external?.url).toBe(
      "https://torzeszow.pl/news/pelnomocnik-powolal-sie-w-sadzie-na-orzeczenia-ktore-mowily-co-innego-sad-to-slady-ai",
    );
    expect(findPost("dane-klienta-w-czacie-ai")?.external?.url).toBe(
      "https://torzeszow.pl/news/wklejasz-do-czatu-ai-maila-od-klienta-najpierw-usun-z-niego-nazwisko-adres-i-numery",
    );
    expect(findPost("ksef-najmniejsze-firmy")?.external?.url).toBe(
      "https://torzeszow.pl/news/od-1-stycznia-ksef-takze-dla-najmniejszych-firm-kary-odroczone-ale-obowiazek-zostaje",
    );
    expect(findPost("aplikacje-rozbierajace-zakazane")?.external?.url).toBe(
      "https://torzeszow.pl/news/aplikacje-ai-rozbierajace-ludzi-ze-zdjec-zakazane-od-2-grudnia-gdzie-zglosic-przerobke",
    );
    expect(findPost("ksef-bez-przepisywania")?.external?.url).toBe(
      "https://torzeszow.pl/news/faktura-z-ksef-nie-wymaga-przepisywania-od-stycznia-system-obejmie-tez-najmniejsze-firmy",
    );
    expect(findPost("deepfake-jak-sie-chronic")?.external?.url).toBe(
      "https://torzeszow.pl/news/deepfake-i-z-ministrami-i-falszywy-policjant-na-wideo-jak-chronic-sie-przed-atakami-ai",
    );
    expect(findPost("spis-narzedzi-ai-w-firmie")?.external?.url).toBe(
      "https://torzeszow.pl/news/pracownicy-uzywaja-ai-bez-wiedzy-szefa-rzad-radzi-to-sprawdzic-zrobisz-to-w-10-minut",
    );
  });

  it("the video post embeds its video in both languages", () => {
    const p = findPost("95-procent-firm-bez-zwrotu-z-ai");
    for (const lang of ["pl", "en"] as const) {
      const videos = p?.body[lang].blocks.filter((x) => x.t === "youtube") ?? [];
      expect(videos.map((v) => (v.t === "youtube" ? v.id : ""))).toEqual(["DogPvuwTPBI"]);
    }
  });

  it("a post that links one of his films also shows it in a player, public or not", () => {
    const linked = /(?:youtu\.be\/|youtube\.com\/(?:shorts\/|watch\?v=))([\w-]{11})/g;
    for (const p of POSTS)
      for (const lang of ["pl", "en"] as const) {
        const b = p.body[lang];
        const players = b.blocks.flatMap((x) => (x.t === "youtube" ? [x.id] : []));
        const links = [...JSON.stringify([b.lead, b.blocks]).matchAll(linked)].map((m) => m[1]);
        expect(
          links.filter((id) => id && !players.includes(id)),
          `${p.slug} ${lang}: a film with a link and without a player`,
        ).toEqual([]);
      }
  });

  it("a premiere in the data is a real moment", () => {
    for (const p of POSTS)
      for (const x of [...p.body.pl.blocks, ...p.body.en.blocks])
        if (x.t === "youtube" && x.premiere)
          expect(Date.parse(x.premiere), `${p.slug}: ${x.premiere}`).toBeGreaterThan(0);
  });

  it("a paragraph that waits for a film links that film, the same ones in both languages", () => {
    const films = POSTS.flatMap((p) => {
      const of = (lang: "pl" | "en") =>
        p.body[lang].blocks.flatMap((b) => {
          if (b.t !== "p" || !b.film) return [];
          expect(isVideoId(b.film), b.film).toBe(true);
          const links = ["www.youtube.com/shorts/", "www.youtube.com/watch?v=", "youtu.be/"].map(
            (at) => `](https://${at}${b.film ?? ""})`,
          );
          expect(
            links.some((l) => b.text.includes(l)),
            p.slug,
          ).toBe(true);
          return [b.film];
        });
      expect(of("en"), p.slug).toEqual(of("pl"));
      return of("pl");
    });
    expect(films).toContain("FLJ8HI8lKIk");
  });

  it("findPost returns undefined for an unknown slug", () => {
    expect(findPost("nie-ma")).toBeUndefined();
    expect(findPost("claude-autoshutdown")?.repo).toContain("github.com/kamiljan11");
  });
});

describe("card pictures and their credits", () => {
  it("coverSrc gives the English card where there is one, else the Polish one", () => {
    for (const p of POSTS) {
      expect(coverSrc(p, "pl"), p.slug).toBe(p.cover.src);
      expect(coverSrc(p, "en"), p.slug).toBe(p.cover.srcEn ?? p.cover.src);
    }
  });

  it("the cards with Polish words in them have an English picture of their own", () => {
    for (const slug of [
      "95-procent-firm-bez-zwrotu-z-ai",
      "nowosci-ze-swiata-ai-listopad-2026",
      "klon-ai-na-laptopie",
    ]) {
      const p = findPost(slug);
      expect(p && coverSrc(p, "en"), slug).toBe(`/blog/${slug}/thumb-en.webp`);
    }
  });

  it("a Creative Commons photo links its source and its licence", () => {
    const cc = POSTS.filter((p) => p.cover.credit?.pl.includes("CC "));
    expect(cc.length).toBeGreaterThan(0);
    for (const p of cc) {
      const links = p.cover.creditLinks;
      expect(links?.source, p.slug).toMatch(/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/);
      expect(links?.licence, p.slug).toMatch(/^https:\/\/creativecommons\.org\/licenses\//);
      for (const lang of ["pl", "en"] as const)
        expect(p.cover.credit?.[lang], p.slug).toContain(`, ${links?.licenceName}`);
    }
  });
});

const RECEIPTS = join(process.cwd(), "docs", "blog-receipts");
const readJson = (file: string): unknown => JSON.parse(readFileSync(join(RECEIPTS, file), "utf8"));

/**
 * The posts published before the gate existed (2026-12-24). They owe no receipt and no link inside
 * the text while their text stays: exempt.json holds the hashes of its parts, and this list the hash
 * of each entry there, so that the entries cannot be refreshed. The list is closed; a post that gets
 * a receipt leaves both places.
 */
const BEFORE_THE_GATE: Record<string, string> = {
  "claude-od-zera-darmowy-kurs": "4c7f46f20a23b612",
  "ile-naprawde-kosztuje-ai-w-firmie": "93beb35633c02ea1",
  "nowosci-ze-swiata-ai-listopad-2026": "bb486e926b78ad5c",
  "ksef-bez-przepisywania": "5c547d3b38cb2709",
  "7-zachowan-ai-ktore-cie-zawodza": "eda03eea5b5b4c71",
  "aplikacje-rozbierajace-zakazane": "7cd9131815d40f0f",
  "dane-klienta-w-czacie-ai": "ef3cb8829515cc40",
  "orzeczenia-ktore-mowily-co-innego": "e304066608c5241c",
  "czat-ai-a-agent-ai": "1ea03eaea963c5b3",
  "ai-gotowe-bez-dowodu": "81e2b69d9a22ce40",
  "ksef-najmniejsze-firmy": "2a7071e24f9f35c6",
  "95-procent-firm-bez-zwrotu-z-ai": "d4bab0b2871c6731",
  "szkola-750-tys-na-cyberbezpieczenstwo": "104e38087b15fa12",
  "anna-z-116-117-to-automat": "ec79c203ac55fc6c",
  "lekarz-sprawdzal-diagnoze-w-chatgpt": "70b2d1b39b3ce6c0",
  "czatbot-musi-powiedziec-ze-nie-jest-czlowiekiem": "c1fdcdcc37e942cf",
  "oszusci-moga-podrobic-glos-wnuczka": "6647fb59ac0984cf",
  "claude-autoshutdown": "c8b19a831e1406cb",
};
const exempt = readJson("exempt.json") as Record<string, Record<Lang, string>>;
const EXEMPT = Object.keys(exempt);
const entryHash = (slug: string): string =>
  createHash("sha256").update(JSON.stringify(exempt[slug])).digest("hex").slice(0, 16);

describe("blog receipts (docs/BLOG.md)", () => {
  it("the exemption list only shrinks and names posts that exist", () => {
    expect(Object.fromEntries(EXEMPT.map((s) => [s, entryHash(s)]))).toEqual(BEFORE_THE_GATE);
    expect(EXEMPT.filter((s) => !findPost(s))).toEqual([]);
  });

  for (const post of POSTS.filter((p) => EXEMPT.includes(p.slug))) {
    it(`${post.slug} is exempt and still the old text`, () => {
      for (const lang of LANGS)
        expect(
          changedShare(editableText(post, lang), exempt[post.slug][lang].split(" ")),
          `${lang}: more than a correction. Take it through docs/BLOG.md and off the exemption list`,
        ).toBeLessThanOrEqual(MAX_CORRECTED);
    });
  }

  it("every receipt belongs to a post that is not exempt", () => {
    const slugs = readdirSync(RECEIPTS)
      .filter((f) => f.endsWith(".json") && f !== "exempt.json")
      .map((f) => f.replace(/\.json$/, ""));
    expect(slugs.filter((s) => !findPost(s))).toEqual([]);
    expect(slugs.filter((s) => EXEMPT.includes(s))).toEqual([]);
  });

  for (const post of POSTS.filter((p) => !EXEMPT.includes(p.slug))) {
    it(`${post.slug} has a valid receipt`, () => {
      const file = `${post.slug}.json`;
      const problems = existsSync(join(RECEIPTS, file))
        ? receiptProblems(post, readJson(file))
        : ["there is no receipt"];
      if (problems.length) throw new Error(receiptMessage(post.slug, problems));
    });

    it(`${post.slug} links to another page of this site inside the text`, () => {
      for (const lang of LANGS)
        expect(
          internalLinks(links(post.body[lang]), post.slug).length,
          `${lang}: link a dictionary entry (/slowniczek/<slug>), a post or a case study`,
        ).toBeGreaterThan(0);
    });
  }
});

describe("search results", () => {
  const entries = new Set(
    readdirSync(join(process.cwd(), "src/content/slowniczek/hasla")).map(
      (f) => `/slowniczek/${f.replace(/\.json$/, "")}`,
    ),
  );
  const pages = new Set([
    ...SITE_PAGES.map((p) => p.path),
    "/blog",
    "/kurs",
    ...POSTS.map((p) => `/blog/${p.slug}`),
  ]);
  const studies = new Set(CASE_STUDIES.pl.map((s) => s.slug));
  const exists = (path: string): boolean => {
    const [page, hash] = path.split("#");
    if (page === "/case-studies" && hash) return studies.has(hash);
    return pages.has(page) || entries.has(page);
  };

  for (const post of POSTS) {
    it(`${post.slug}: title and description show whole`, () => {
      const title = searchTitle(post);
      expect(title.length, `add a shorter seoTitle: ${title}`).toBeLessThanOrEqual(
        MAX_SEARCH_TITLE,
      );
      const d = post.body.pl.description;
      expect(d.length, d).toBeLessThanOrEqual(MAX_SEARCH_DESCRIPTION);
      expect(d.length, d).toBeGreaterThanOrEqual(MIN_SEARCH_DESCRIPTION);
    });

    it(`${post.slug}: links inside this site lead somewhere`, () => {
      const inside = LANGS.flatMap((l) => internalLinks(links(post.body[l]), post.slug));
      expect(inside.filter((p) => !exists(p))).toEqual([]);
    });

    it(`${post.slug}: another post links to it and it links to another`, () => {
      expect(post.related.filter((s) => s === post.slug || !findPost(s))).toEqual([]);
      expect(new Set(post.related).size).toBe(post.related.length);
      expect(post.related.length, 'name a close post in "related"').toBeGreaterThan(0);
      const back = POSTS.filter((p) => p !== post && relatedPosts(p, POSTS).includes(post));
      expect(back.length).toBeGreaterThan(0);
    });

    it(`${post.slug}: headings are h2 blocks, not markdown in a paragraph`, () => {
      // the page has one h1, the title (e2e/blog.spec.ts checks the order on the page)
      for (const l of LANGS)
        expect(rawParts(post.body[l]).filter((t) => /^\s*(#{1,6}\s|<h\d)/i.test(t))).toEqual([]);
    });

    it(`${post.slug}: pictures have the declared size and are light`, () => {
      const pictures = [
        post.cover,
        ...LANGS.flatMap((l) => post.body[l].blocks.flatMap((b) => (b.t === "img" ? [b] : []))),
      ];
      for (const p of pictures) {
        const file = join(process.cwd(), "public", p.src);
        expect(webpSize(readFileSync(file)), p.src).toEqual([p.width, p.height]);
        expect(p.width, p.src).toBeLessThanOrEqual(1600);
        expect(statSync(file).size / 1024, `${p.src} in KB`).toBeLessThanOrEqual(200);
      }
      // Google asks for at least 50 000 pixels in the picture of an article
      expect(post.cover.width * post.cover.height).toBeGreaterThanOrEqual(50_000);
      expect(post.cover.width).toBeGreaterThanOrEqual(1000);
    });

    it(`${post.slug}: changed on or after the day it came out`, () => {
      for (const day of [post.date, post.updated ?? post.date])
        expect(new Date(day).toISOString().slice(0, 10)).toBe(day);
      expect((post.updated ?? post.date) >= post.date).toBe(true);
    });
  }

  it("no two posts share a search title or a description", () => {
    for (const of of [searchTitle, (p: (typeof POSTS)[number]) => p.body.pl.description]) {
      const all = POSTS.map((p) => of(p).toLowerCase());
      expect(all.filter((t, i) => all.indexOf(t) !== i)).toEqual([]);
    }
  });

  it("no post repeats another one", () => {
    const copies = POSTS.flatMap((a, i) =>
      POSTS.slice(i + 1).flatMap((b) =>
        LANGS.flatMap((l) => {
          const share = copiedShare(plainText(a.body[l]), plainText(b.body[l]));
          return share > MAX_COPIED
            ? [`${a.slug} = ${b.slug} (${l}): ${Math.round(share * 100)}%`]
            : [];
        }),
      ),
    );
    expect(copies).toEqual([]);
  });

  it("the sitemap names every post once", () => {
    const xml = sitemapXml(SITE_PAGES, POSTS, "2030-01-01");
    for (const p of POSTS) expect(xml.split(`<loc>${postUrl(p.slug)}</loc>`)).toHaveLength(2);
    // a static file would be served instead of the generated one
    expect(existsSync(join(process.cwd(), "public", "sitemap.xml"))).toBe(false);
  });
});
