# ADR-0024: service forms as data, written out on the server

Date: 2026-12-25 | Status: proposed (accepted when merged)

**Context:** Four new services need a form each, with their own questions. The one form of the site asks for "one process"
and folds its fields into a free text in the browser, which the server cannot check beyond its length.

**Decision:** The questions are data (`src/data/serviceForms.ts`: kind, options, limits, both languages). One pure module
(`src/lib/serviceForm.ts`) says which fields are asked, whether the answers hold, and what the mail says. The browser
uses it to show what is missing; the request carries only the slug and the answers, and `sendLead()` runs the same check
and writes the text itself. The rest of the lead path (honeypot, limits, AI brief, mail, contact) is the same for all.

**Alternatives:** A component per service: four copies of the same states and errors. Text made in the browser, as in the
consultation form: a script could send anything under the name of a service. `react-hook-form` and zod: more code in the
script of every page for five fields.

**Consequences:** A question is changed in one file. The policy names what is collected, so its test fails when a
question is added. The consultation form stays as it was and shares its parts (`LeadFormParts.tsx`, `useLeadSend.ts`).

**Koszt cykliczny:** none.

**Traps:** The ids of options are the contract between an open page and a new deploy: rename one and forms open at that
moment are refused. All fields together have to fit into the 4000 characters of a lead (tested).
