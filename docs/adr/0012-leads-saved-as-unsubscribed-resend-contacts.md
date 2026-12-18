# ADR 0012: Leads saved as unsubscribed Resend contacts

- Status: accepted
- Date: 2026-12-18

## Context

Leads from the chat and the consultation form were only emailed to Kamil. The inbox was the
only record: nothing to filter, count or export, and a lost or deleted email lost the lead.
The course waitlist already keeps its people in Resend Contacts (ADR 0011). Kamil asked
(2026-12-18) for the leads to be collected too.

## Decision

- Every accepted lead is also written to Resend Contacts, in parallel with the email, with
  properties `lead_zrodlo` (`czat` / `formularz`), `lead_strona` (the page path of the form,
  only a plain site path), `lead_imie` and `lead_data` (YYYY-MM-DD of the latest lead).
- A NEW lead contact is created `unsubscribed: true`. Writing to Kamil is consent to an answer,
  not to a newsletter, so a broadcast to the list never reaches a lead.
- An existing contact is updated without touching its subscription: a waitlist member who later
  writes stays on the list. The lead's name goes to `lead_imie`, never `first_name`, so a lead
  cannot rename a waitlist member or put text into a broadcast greeting.
- The visitor's result is the email's. A failed contact write is logged and does not fail the lead.
- One module writes contacts for both flows: `src/server/resendContacts.server.ts`
  (`upsertContact`). The waitlist resubscribes only on its confirmation click (`resubscribe`).
- The message text is NOT stored in the contact; it stays in the email.

## Alternatives considered

- A database (Supabase / KV): a new service and a privacy entry for a few rows a week.
- A Google Sheet via API: another credential to manage, and no link to the waitlist list.
- Subscribed lead contacts: simpler, but would mail people who never asked for it.

## Consequences

- Resend Contacts holds both lists; filter by `kurs_zrodlo` (waitlist) or `lead_zrodlo` (leads).
  A broadcast must target subscribed contacts or the waitlist segment, which excludes leads.
- `lead_data` holds only the latest lead per address; the full history stays in the inbox.
- Retention follows the privacy policy (2 years after the last contact); deleting a contact in
  Resend is the manual erase step.
