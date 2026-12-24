// Guards for blog content: every post complete in both languages, heading ids
// unique (they are anchor targets), images present on disk with real alt text,
// and no dash-heavy or hype wording sneaking back in.
import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { isVideoId } from "../lib/youtube";
import { POSTS, findPost } from "./posts";

describe("posts", () => {
  it("have unique slugs and ISO dates", () => {
    const slugs = POSTS.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const p of POSTS) expect(p.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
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

  it("findPost returns undefined for an unknown slug", () => {
    expect(findPost("nie-ma")).toBeUndefined();
    expect(findPost("claude-autoshutdown")?.repo).toContain("github.com/kamiljan11");
  });
});
