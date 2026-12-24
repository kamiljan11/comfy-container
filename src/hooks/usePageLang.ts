import { useRouterState } from "@tanstack/react-router";
import { ssrLangFor, useLang } from "./useLang";

/** The language in the address when the document came. useLang writes ?lang= into the address while the
 *  page is still taking over the server's HTML, and what it takes over has to be what the server made. */
const LOADED_WITH =
  typeof window === "undefined"
    ? undefined
    : { lang: new URLSearchParams(window.location.search).get("lang") };

/** useLang for what stands on every page and for the books: the server renders the language of the page,
 *  on the books the one in the address, so an English reader never sees Polish buttons first. */
export function usePageLang() {
  const ssr = useRouterState({
    select: (s) => ssrLangFor(s.location.pathname, LOADED_WITH ?? s.location.search),
  });
  return useLang(ssr);
}
