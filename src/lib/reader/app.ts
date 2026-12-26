import { TEXT_ID } from "./textId";

/** What makes a page of /ksiazki a page of the app of the books (ADR 0027). Only the routes of the books have it;
 *  the dictionary has an app and a manifest of its own. */
export const bookAppHead = {
  meta: [
    { name: "apple-mobile-web-app-title", content: "Spirituality" },
    { name: "apple-mobile-web-app-capable", content: "yes" },
    { name: "mobile-web-app-capable", content: "yes" },
    { name: "books-text", content: `books-text ${TEXT_ID}` },
  ],
  links: [
    { rel: "manifest", href: "/ksiazki.webmanifest" },
    { rel: "apple-touch-icon", sizes: "180x180", href: "/ksiazki-icons/apple-touch-icon.png" },
  ],
};

/** Whether an address belongs to the books; the rest of the site has no way back into the app. Pure. */
export const isInApp = (path: string): boolean => /^\/ksiazki(\/|$)/.test(path);

export type LinkWay = "stay" | "browser";

/** Where a link of the app opens. The rest of the site and, on an iPhone, the PDF would take the place of the
 *  app, which has no "back" button; a window of the browser has a way to close it. Pure. */
export function linkWay(url: URL, origin: string, ios: boolean, download: boolean): LinkWay {
  if (url.origin !== origin) return "stay"; // the system opens other sites in the browser already
  if (download || /\.(pdf|epub)$/.test(url.pathname)) return ios ? "browser" : "stay";
  return isInApp(url.pathname) ? "stay" : "browser";
}
