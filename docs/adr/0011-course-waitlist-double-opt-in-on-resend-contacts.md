# 0011 - Course waitlist: double opt-in on Resend contacts

- Status: accepted
- Date: 2026-12-18

## Context

`/kurs` collects emails for the paid course, with two categories (goal, experience) so Kamil
can write to each group differently. The site has no database. The first version saved the
contact straight from the form, which let anyone put someone else's address on the list
and send that person a mail from Kamil's name (review run `pg-review-20261218-103458`,
security-3).

## Decision

- The list lives in Resend Contacts: properties `kurs_cel`, `kurs_poziom`, `kurs_zrodlo`,
  optional segment `KURS_SEGMENT_ID`. Missing properties are created once, on demand.
- Double opt-in. The form only sends the person a Polish thank-you with a link to
  `/kurs/potwierdz?t=<token>`. The token is the signup data signed with HMAC-SHA256
  (`src/server/waitlistToken.ts`, key derived from `RESEND_API_KEY`), valid 7 days.
  Nothing is stored until the click.
- The confirm page acts only on a button (POST). A GET that confirmed would be triggered
  by mail scanners that open every link.
- The first name goes into the email only when it is plain letters, so it cannot carry a link.

## Alternatives considered

- Single opt-in (save on submit): simplest, but abusable as above and weaker consent.
- Pending signups in a store (KV / Supabase) with a random id: a new service for one form.
- A newsletter tool (MailerLite, Brevo): another provider and another privacy entry; Resend
  is already configured for this site.

## Consequences

- Rotating `RESEND_API_KEY` invalidates links already sent (people sign up again).
- A Vercel preview sends links to production unless `KURS_SITE_URL` is set there.
- The person needs two steps; some will not click. That is the cost of a clean list.
