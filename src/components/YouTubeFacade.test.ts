// The facade before the click: our poster and a labelled button, no player and
// nothing pointing at the YouTube embed (ADR 0009); after the click, the player
// markup. Focus and the network (no request before the click) are checked in
// e2e/blog.spec.ts once a post with a video exists.
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { opensMeanwhile } from "../lib/youtube";
import { YouTubeFacade, YouTubePlayer } from "./YouTubeFacade";

const props = {
  id: "DogPvuwTPBI",
  title: "95% firm nie widzi zysku z AI",
  poster: "/blog/95-procent-firm-bez-zwrotu-z-ai/cover.webp",
};

function html(lang: "pl" | "en") {
  return renderToString(createElement(YouTubeFacade, { ...props, lang }));
}

describe("YouTubeFacade", () => {
  it("renders the local poster in a button, without the player", () => {
    const out = html("pl");
    expect(out).toContain("<button");
    expect(out).toContain(`src="${props.poster}"`);
    expect(out).not.toContain("<iframe");
    expect(out).not.toContain("youtube-nocookie");
  });

  it("labels the button with the video title in the page language", () => {
    expect(html("pl")).toContain(`aria-label="Odtwórz film: ${props.title}"`);
    expect(html("en")).toContain(`aria-label="Play the video: ${props.title}"`);
  });

  it("says where the video loads from and links the watch page", () => {
    const pl = html("pl");
    expect(pl).toContain("Po kliknięciu film ładuje się z YouTube (Google).");
    expect(pl).toContain('href="https://www.youtube.com/watch?v=DogPvuwTPBI"');
    expect(html("en")).toContain("Open on YouTube");
  });

  it("a film that is not public yet: the same picture and play button, the date, no way to YouTube", () => {
    const soon = "Film wychodzi na YouTube 29 grudnia o 11:00.";
    const out = renderToString(createElement(YouTubeFacade, { ...props, lang: "pl", soon }));
    expect(out).toContain(`src="${props.poster}"`);
    expect(out).toContain(soon);
    expect(out).toContain("post-video-icon");
    expect(out).toContain(`aria-label="Odtwórz film: ${props.title}. ${soon}"`);
    expect(out).not.toMatch(/<a |<iframe/);
  });

  it("plays a film that came out while the page stood open, not one whose premiere has moved", () => {
    expect(opensMeanwhile(100, 50, 99)).toBe(false);
    expect(opensMeanwhile(100, 50, 100)).toBe(true);
    expect(opensMeanwhile(100, 150, 200)).toBe(false);
    expect(opensMeanwhile(undefined, 50, 200)).toBe(false);
  });

  it("a short gets a tall frame", () => {
    const out = renderToString(createElement(YouTubeFacade, { ...props, lang: "pl", tall: true }));
    expect(out).toContain("post-video-tall");
    expect(out).toContain('height="1280"');
  });

  it("after the click: the privacy-enhanced player, titled, autoplaying, fullscreen-capable", () => {
    const out = renderToString(createElement(YouTubePlayer, { id: props.id, title: props.title }));
    expect(out).toContain(
      'src="https://www.youtube-nocookie.com/embed/DogPvuwTPBI?autoplay=1&amp;rel=0"',
    );
    expect(out).toContain(`title="${props.title}"`);
    expect(out).toMatch(/allowfullscreen=""/i);
    expect(out).toContain('referrerPolicy="strict-origin-when-cross-origin"');
    expect(out).not.toContain("www.youtube.com/embed");
  });

  it("never builds a player from an invalid id", () => {
    expect(() =>
      renderToString(
        createElement(YouTubePlayer, { id: "https://youtu.be/x", title: props.title }),
      ),
    ).toThrow(/not a YouTube video id/);
  });
});
