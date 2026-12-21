import { createFileRoute } from "@tanstack/react-router";
import slwCss from "../slowniczek.css?url";
import { approve } from "../content/slowniczek/pl";
import { approveSlowniczekContact } from "../lib/slowniczek.functions";
import { SignedLinkPage } from "../components/slowniczek/SignedLinkPage";

/**
 * /slowniczek/dodaj?t=<token>: Kamil's page behind "Dodaj do listy" in the approval mail. Only his
 * click on the button saves the contact in Resend. Not indexed.
 */
export const Route = createFileRoute("/slowniczek/dodaj")({
  validateSearch: (s: Record<string, unknown>) => ({ t: typeof s.t === "string" ? s.t : "" }),
  head: () => ({
    meta: [
      { title: approve.metaTitle },
      { name: "robots", content: "noindex, nofollow" },
      { name: "referrer", content: "no-referrer" },
    ],
    links: [{ rel: "stylesheet", href: slwCss }],
  }),
  component: ApprovePage,
});

const send = (t: string) => approveSlowniczekContact({ data: { t } });

function ApprovePage() {
  const { t } = Route.useSearch();
  return <SignedLinkPage t={t} texts={approve} action={send} />;
}
