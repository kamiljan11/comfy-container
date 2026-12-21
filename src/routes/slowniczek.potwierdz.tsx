import { createFileRoute } from "@tanstack/react-router";
import slwCss from "../slowniczek.css?url";
import { confirm } from "../content/slowniczek/pl";
import { confirmSlowniczekContact } from "../lib/slowniczek.functions";
import { SignedLinkPage } from "../components/slowniczek/SignedLinkPage";

/**
 * /slowniczek/potwierdz?t=<token>: the page behind the link in the thank-you mail. The person's
 * click confirms the address and sends Kamil the "add to the list" mail. Not indexed.
 */
export const Route = createFileRoute("/slowniczek/potwierdz")({
  validateSearch: (s: Record<string, unknown>) => ({ t: typeof s.t === "string" ? s.t : "" }),
  head: () => ({
    meta: [
      { title: confirm.metaTitle },
      { name: "robots", content: "noindex, nofollow" },
      { name: "referrer", content: "no-referrer" },
    ],
    links: [{ rel: "stylesheet", href: slwCss }],
  }),
  component: ConfirmPage,
});

const send = (t: string) => confirmSlowniczekContact({ data: { t } });

function ConfirmPage() {
  const { t } = Route.useSearch();
  return <SignedLinkPage t={t} texts={confirm} action={send} />;
}
