# The "one day" section on the home page

One real working day, counted from the logs of Claude Code, drawn as a chart a visitor can play. The decision
and its alternatives: `docs/adr/0018-one-day-of-work-counted-from-logs.md`.

| what                        | where                                                                    |
| --------------------------- | ------------------------------------------------------------------------ |
| figures                     | `src/data/workday.json` (written by the script, not by hand)             |
| words, Polish and English   | `src/content/workday.ts`, hero line `dayTeaser` in `src/i18n.ts`         |
| drawing, clock, playing     | `src/components/WorkDay.tsx`, styles `.day-*` in `src/site.css`          |
| reading and drawing figures | `src/lib/workday.ts`                                                     |
| counting                    | `scripts/workday.mjs` (files), `scripts/workday-core.ts` (rules, tested) |

## What each figure means

Time is UTC, which is also the time in Iceland. A step is ten minutes.

- **Conversation:** one Claude Code session of the owner that answered in at least 30 different minutes that
  day. Shorter ones are only counted (`totals.shorter`). When it worked is shown by the whole hour.
- **Agent:** one helper started by such a conversation that answered at least once that day. "Agents at work"
  is the number of different agents that answered in a step; one agent counts once in a step, however busy.
- **My messages:** the total only. The hours stay out of the file, because this repository is public; the script
  writes them only with `--owner-hours`, and the chart then draws a row for them by itself. They are messages the app marks as written by a person, in the drawn conversations. Notes the app
  adds by itself are cut off first.
- **Stopped by checks:** `blocked` events in the log of the automatic checks for those conversations. A block
  is not always a real mistake (the page says so): it also holds false alarms and small style faults the agent then repairs.
- **Published:** commits on `main` of this repository that day, by commit time.

## A new day

The records live only on the owner's laptop and the log of the checks reaches back about two days, so count the
day on the next one.

1. Write `lanes.json` outside the repository: conversation id -> lane id. A lane name says what sort of work it
   was; no client, no person, no file name.
2. `node scripts/workday.mjs --day YYYY-MM-DD --lanes <file> --checks <folder with gates*.jsonl> <projects folder>...`
   A long conversation without a lane stops the script and names it.
3. In `src/content/workday.ts` update both languages: date, number of conversations in the title, lanes, results.
4. `npm test`: `workday.test.ts` fails when a lane or a result has no words, or when the totals do not add up.
   It also holds the date and the number eight, because the texts say them in words; change them there too.

The section names its date, so an old day stays true; nothing updates it by itself.
