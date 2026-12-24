import { describe, expect, it } from "vitest";
import {
  FREE_FILM_ID,
  FREE_FILM_PREMIERE,
  FREE_FILM_URL,
  isFreeFilmLink,
  isFreeFilmOut,
  msToPremiere,
  premiereLabel,
} from "./freeFilm";

describe("the premiere of the free film", () => {
  it("is public from the very moment on, not a millisecond before", () => {
    const at = Date.UTC(2026, 11, 29, 10, 0, 0); // 11:00 in Poland (CET)
    expect(isFreeFilmOut(at - 1)).toBe(false);
    expect(isFreeFilmOut(at)).toBe(true);
    expect(isFreeFilmOut(at + 1)).toBe(true);
  });

  it("is named in Polish time wherever the reader or the server is", () => {
    expect(premiereLabel("pl")).toBe("29 grudnia o 11:00");
    expect(premiereLabel("en")).toBe("29 December at 11:00 Polish time");
  });

  it("makes an open page look again just after the moment", () => {
    expect(msToPremiere(FREE_FILM_PREMIERE - 60_000)).toBe(60_500);
    expect(msToPremiere(FREE_FILM_PREMIERE + 60_000)).toBe(500);
  });

  it("never asks for a wait a browser timer cannot hold (it would fire at once)", () => {
    expect(msToPremiere(0)).toBe(2_147_483_647);
  });

  it("knows links to this film and its chapters, and leaves other films alone", () => {
    expect(isFreeFilmLink(FREE_FILM_URL)).toBe(true);
    expect(isFreeFilmLink(`https://www.youtube.com/watch?v=${FREE_FILM_ID}&t=534s`)).toBe(true);
    expect(isFreeFilmLink("https://youtu.be/6sbutNsnNws")).toBe(false);
    expect(isFreeFilmLink(`/blog/${FREE_FILM_ID}`)).toBe(false);
  });
});
