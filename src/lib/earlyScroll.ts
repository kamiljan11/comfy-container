/** Only the language in the address changed: still the same page. */
const withoutLang = (href: string): string => {
  const url = new URL(href, "http://page");
  url.searchParams.delete("lang");
  return url.pathname + url.search;
};

/**
 * The router puts every page at its top once its script has started, also the first one, and again when
 * useLang writes ?lang= into the address. On a slow net a reader has scrolled by then and is thrown back (seen
 * on /blog and in the books, 2026-12-25). So while the first page stands, in any language, a window that is
 * already lower is left alone; from the first move to another address on, everything works as before. An
 * address with a #hash keeps the router's own scroll: the text may have changed its language and moved.
 */
export function restoresScroll(
  win: { scrollY: number } | undefined = typeof window === "undefined" ? undefined : window,
): (opts: { location: { href: string; hash: string } }) => boolean {
  let firstPage: string | undefined;
  let left = false;
  return ({ location }) => {
    const page = withoutLang(location.href);
    firstPage ??= page;
    left ||= page !== firstPage;
    return left || win === undefined || win.scrollY === 0 || location.hash !== "";
  };
}
