# ADR-0018: one real day of work on the home page, counted from logs

Date: 2026-12-24 | Status: proposed (accepted when the pull request is merged)

**Context:** The home page said what Kamil does but showed no work: seven text rows with logos. A visitor had
nothing to remember and no way to check a claim.

**Decision:** A section that plays one real day: each conversation with Claude is a line across 24 hours, with a
ridge as high as the number of its agents. The figures are counted from the logs Claude Code writes by itself
(`scripts/workday.mjs`) and shipped as a small file with the date on the page. Only counts leave the laptop.

**Alternatives:** Live figures: a service that sends data from the laptop to the site all day, with a new way for
private text to leak. Screenshots of panels: client names on them, and a picture proves less than a count. The
visitor's own process drawn as a graph: `/obszary` pages already do this.

**Consequences:** No dependency, no request, no cookie. A new day is a pull request (`docs/WORKDAY.md`). The
hours of Kamil's messages are left out, and a conversation is shown by the whole hour: at ten minutes a short
answer after a silence mostly gave away the message before it (28 of 39 on the first day).

**Traps:** The log of the checks is kept for about two days. Lane names are written by hand: they are the one
place where a client's name could get in.
