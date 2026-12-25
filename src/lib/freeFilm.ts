/**
 * The free course film on YouTube: its address and the moment it becomes public. The only place that
 * knows the moment: /kurs, the waitlist email, the guide on the blog and the chat all ask here, so a
 * moved premiere is one changed line. Until then YouTube answers 403 to everybody but Kamil.
 */
export const FREE_FILM_ID = "LaEbM3B53w4";
export const FREE_FILM_URL = `https://youtu.be/${FREE_FILM_ID}`;

/** 29 December 2026, 11:00 in Poland. */
export const FREE_FILM_PREMIERE = Date.parse("2026-12-29T10:00:00Z");

export function isFreeFilmOut(now: number): boolean {
  return now >= FREE_FILM_PREMIERE;
}

/** "29 grudnia o 11:00" / "29 December at 11:00 Polish time"; of the free film when no other moment is given */
export function premiereLabel(lang: "pl" | "en", moment = FREE_FILM_PREMIERE): string {
  const at = (locale: string, o: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(locale, { ...o, timeZone: "Europe/Warsaw" }).format(moment);
  const time = at("pl-PL", { hour: "2-digit", minute: "2-digit" });
  return lang === "pl"
    ? `${at("pl-PL", { day: "numeric", month: "long" })} o ${time}`
    : `${at("en-GB", { day: "numeric", month: "long" })} at ${time} Polish time`;
}

/** The longest wait a browser timer takes; a longer one would fire at once. */
const MAX_TIMER_MS = 2 ** 31 - 1;

/** How long a page opened at `now` waits before it looks again; half a second late, as a timer may fire early. */
export function msToPremiere(now: number): number {
  return Math.min(Math.max(0, FREE_FILM_PREMIERE - now) + 500, MAX_TIMER_MS);
}

/** True for a link to this film, in any of YouTube's two address forms, also to one of its chapters. */
export function isFreeFilmLink(href: string): boolean {
  return [FREE_FILM_URL, `https://www.youtube.com/watch?v=${FREE_FILM_ID}`].some((u) =>
    href.startsWith(u),
  );
}
