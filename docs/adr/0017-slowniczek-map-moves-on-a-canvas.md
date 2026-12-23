# 0017. The word map moves on a canvas; the SVG stays the picture at rest

Date: 2026-12-23
Status: accepted (changes points 3 and 4 of ADR 0015)

## Context

On production, right after the first release of the motion (PR #194), the map stood still in Kamil's
own browser. Three causes, all measured on 2026-12-23:

1. The browser had stopped drawing a covered window (6 frames in 6 s, timers normal). The check for
   slow devices took that for a slow device and switched the motion off until a reload.
2. The first swing started when the page loaded, with the map still below the window.
3. Moving 666 SVG circles is expensive. Headless, no graphics card, median time between frames with
   the points alone / the web of links alone: 33 / 17 ms, with a 4 times slower processor 100 / 33 ms.

Resting the mouse on a point also re-rendered and faded all 666 circles one by one.

Kamil's requirement: smooth, and usable on a weaker computer.

## Decision

1. While anything moves, `mapPaint.ts` draws the map on a canvas laid over the visible part of the
   frame, and the SVG under it is transparent (it still gets the mouse). At rest the SVG is back,
   untouched. So at rest there are still elements, titles and markup tests, as ADR 0015 wanted.
2. The drawing has two layers. The lower one (all links and points) does not depend on the focus and
   steps back as a whole, by one opacity. The top one holds the focus, its links and the names.
3. The first swing starts when the map reaches the middle half of the window, once.
4. A slow device loses things in steps: the web of links while the map moves (typical frame above
   34 ms), then the map's own motion (above 70 ms). It is measured during every motion. A gap of half
   a second or more is a window that is not being drawn and does not count.
5. Names are placed by `mapNames.ts` so that none covers another; one with no room is left out (the
   card lists all linked entries). They have one size on the screen, so zooming in names more entries.

## Measured after the change

Headless, no graphics card, on a loaded laptop; median time between frames in ms:

| processor      | swing | mouse over points | drag |
| -------------- | ----- | ----------------- | ---- |
| normal         | 17    | 17                | 17   |
| 4 times slower | 17    | 17                | 50   |
| 6 times slower | 17    | 117               | 50   |

Moving the mouse across points on a very slow processor is still rough. No real slow computer or
phone was measured.

## Alternatives

- **Canvas only.** One renderer, but the page as served would show no map, and points would stop
  being elements. Rejected for the reasons in ADR 0015.
- **Raise the slow-device limit and keep SVG.** Fixes cause 1 only.
- **WebGL.** Faster still, but a dependency or a few hundred lines of shaders for 666 points.

## Consequences

- The picture is described twice: `slowniczek.css` (SVG) and `mapPaint.ts` (canvas). A change of a
  colour, width or opacity goes into both.
- The width of a name is estimated from its number of letters (`LETTER`), so placement works on the
  server too; an end-to-end test compares the real boxes.
- Recurring cost: none (no service, no dependency).
