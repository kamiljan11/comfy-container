# 0028. The finger first: when something on the page may move by itself

- Status: accepted
- Date: 2026-12-27
- Changes: 0015 and 0017 (the word map no longer moves on a touch screen), 0006 (when the net over the portrait is drawn)

## Context

Kamil, 27.12.2026, on his phone: the pages are hard to scroll, "something in the background" stops the finger. Measured on the emulated phone
(CPU six times slower): the word map answered a finger after up to 664 ms, `/kurs` kept its thread busy 79 % of the time while nobody
touched it, the top of the home page 97 %. Each effect was fine alone; together, and under a finger, they were not.

## Decision

1. **A loop runs only while it is seen, the tab is open and, on a touch screen, nobody moves the page** (200 ms after the last touch or
   scroll). One module knows that: `src/lib/atRest.ts` (`whileSeen`, `framesWhileSeen`). No component asks `requestAnimationFrame` for an endless
   loop, or `setInterval` for something to look at, by itself.
2. **A CSS animation without an end stops off the screen by itself** (`src/lib/unseenMotion.ts`, mounted once in `__root.tsx`). It moves
   `transform` and `opacity` only. One that is hidden in another way (under the lens of `/kurs`) is paused in its own CSS.
3. **Listeners for touch and wheel are passive.** One that has to stop a scroll is added only while it is needed: with the second finger on the
   map, with the finger held on the x-ray.
4. **What follows the scroll measures first and writes after, and moves layers instead of drawing.** A value written on every frame is not
   inherited (`@property --p`).
5. **No `:has()` with an attribute, `:not()` or a state in it, in the CSS that every page loads.** Next to rules like `html:has(.page)` one of
   those makes the browser work out the style of the whole page anew whenever an element comes or goes (measured: 885 elements at each new
   word in the title of the home page, 1065 at each line of the robot on `/kurs`, up to 150 ms on a slow phone). A script marks the page
   instead. What runs in a loop changes a text or an attribute, not elements.
6. **On a touch screen (`pointer: coarse`) what costs more than it gives is a still picture**: the net and the glow behind the title of the
   home page, the glass of the header, the grain, the lines in the drawings, the breath of the word map. On a computer nothing changes.

`e2e/finger.mobile.spec.ts` holds this on every page of the sitemap: no listener that may stop a scroll, no endless animation off the
screen, no loop once the page rests, and a swipe from every kind of element moves the page without the browser asking the page first.

## Consequences

- A new effect that breaks a rule fails the test with its name. A listener that must stop a scroll goes on the list in the test, with a reason.
- A phone does not load three.js (700 KB).
- The numbers come from an emulated phone in Chromium. A real phone, its graphics card and Safari are not measured by it.
