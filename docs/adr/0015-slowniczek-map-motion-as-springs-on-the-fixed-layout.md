# 0015. Word map motion: springs on the fixed layout, written to the SVG outside React

Date: 2026-12-23
Status: accepted; how the motion is drawn and the slow-device rule are changed by ADR 0017

## Context

Kamil asked for the word map (`/slowniczek/mapa`) to move "like the Obsidian graph". That graph is
a force simulation: the forces decide where every note ends up. Our map is the opposite on purpose
(`graph.ts`): the ring of a point is its number of steps from the core and the wedge is its
category, and the page states a rule from it (further than four steps = out of scope). A force
layout would trade that meaning for a prettier cloud, and it would move the points on every build.

The drawing is one SVG with 666 points and 2560 links (2026-12-23), rendered by React and
tested as markup (`MapView.test.ts`).

## Decision

1. The rest places stay those from `layout()`. Motion is a shift around them: every point hangs on
   a spring at its own place and on softer springs towards the average shift of the points it is
   linked with (`src/lib/slowniczek/motion.ts`). A held point also pulls its own links directly.
   The pull along links is an average, not a sum, so a hub with 40 links is as stable as a leaf.
2. Four motions, all ending exactly at rest: a swing when the page takes over (a push, not a jump,
   so the server-rendered picture never flashes), a pull of the neighbours when an entry is picked,
   dragging a point with the mouse, and a fade of the links and names of the point in focus.
3. While anything moves, `useMapMotion` writes `cx`/`cy`, the link paths and the name positions
   straight into the SVG, once per frame, outside React. When the map comes to rest it writes the
   rest values back, so the DOM again equals what React rendered. React keeps owning classes,
   which points are named, and the card.
4. No motion when the reader asked for reduced motion. On a device where frames typically come
   more than 34 ms apart (median of the first 12 measured; the gap includes the browser's painting,
   not only our script), the map stops moving by itself (no swing, no pull); a point can still be
   dragged, without the web of all links being redrawn each frame (`motionLoop.ts`).
5. Only a mouse drags. A finger scrolls the map inside its frame and a tap picks; a pen hovers but
   does not drag, because that was not tried on a device.
6. A click and the hover find the point by the places as drawn at that moment, so both mean the
   same point while the map swings.

## Alternatives

- **d3-force with a radial force towards the ring.** Closest to Obsidian, but the wedges blur, the
  picture is no longer the same on every build, and it adds a dependency for one page.
- **Canvas instead of SVG.** Cheaper per frame, but the points stop being elements: the markup
  tests, the `<title>` of each point and the e2e checks would have to be rebuilt. Kept as the next
  step if the dictionary grows past what SVG animates smoothly (see Consequences).
- **Positions in React state.** 666 points re-rendered 60 times a second; measured need not, the
  count alone rules it out.
- **CSS-only (transitions on hover and pick).** Cheap, but nothing follows the pointer and links
  do not carry motion, which is the thing asked for.

## Consequences

- The map keeps its meaning and its tests; the motion lives in one hook (`useMapMotion`); `MapView` reads from it the point
  under the mouse, the point a click means and whether a click ended a drag.
- Cost per frame grows with entries and links (one path string with every link is rebuilt each
  frame). The `tooSlow` switch ends the map's own motion on devices where frames come too slowly; if
  ordinary laptops start falling under it as the dictionary grows, move the link layer to canvas.
- During motion the DOM differs from React's props. Any new attribute that depends on a point's
  place has to be written in `useMapMotion.draw` too (today: points, names, both link paths).
- Hover has no effect on touch screens; the pick does the same job there.
- Recurring cost: no new service and no new dependency. The cost is attention: the note above about
  new attributes, and a look at the map on a phone when the dictionary grows by a few hundred
  entries (the limit was measured on no real phone yet, see docs/quality/BACKLOG.md).
