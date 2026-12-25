import { createFileRoute, redirect } from "@tanstack/react-router";
import { HomePage } from "../components/HomePage";
import { BOOKS_ANCHOR, BOOKS_ANCHOR_SCRIPT } from "../lib/reader/anchor";

export const Route = createFileRoute("/")({
  // kamiljan.com/#beyond stands in the books, on cards and in profiles, and means the books: a link inside
  // the site goes there at once, a cold visit by the script below, before anything is drawn
  beforeLoad: ({ location }) => {
    if (location.hash === BOOKS_ANCHOR) throw redirect({ to: "/ksiazki", replace: true });
  },
  // The canonical used to live in __root, which meant every other route
  // emitted a second one pointing here. It belongs to the page it names.
  head: () => ({
    links: [{ rel: "canonical", href: "https://kamiljan.com/" }],
    scripts: [{ children: BOOKS_ANCHOR_SCRIPT }],
  }),
  component: OfferHome,
});

function OfferHome() {
  return <HomePage variant="offer" />;
}
