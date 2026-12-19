import { describe, expect, it } from "vitest";
import {
  groupStops,
  onPage,
  routeThread,
  SECTION_BAND,
  type Stop,
  type ThreadLayout,
} from "./threadRoute";

const card = (left: number, top: number, section: number, kind: Stop["kind"] = "cross"): Stop => ({
  kind,
  section,
  left,
  top,
  width: 100,
  height: 80,
});

const base = { left: 10, right: 500, height: 2000 };

/** the line must never go up, and every step is straight down or straight across */
function expectOrthogonalDown(points: { x: number; y: number }[]) {
  for (let i = 1; i < points.length; i++) {
    const [a, b] = [points[i - 1], points[i]];
    expect(b.y).toBeGreaterThanOrEqual(a.y);
    expect(a.x === b.x || a.y === b.y).toBe(true);
  }
}

describe("groupStops", () => {
  it("puts cards side by side in one row and stacked cards in separate rows", () => {
    const stops = [card(50, 100, 0), card(200, 105, 0), card(50, 300, 0)];
    expect(groupStops(stops)).toEqual([
      { kind: "cross", stops: [0, 1] },
      { kind: "cross", stops: [2] },
    ]);
  });

  it("starts a new row in a new section, and chains markers one above the other", () => {
    const stops = [
      card(50, 100, 0),
      card(200, 100, 1),
      { ...card(40, 400, 1, "pass"), width: 40, height: 40 },
      { ...card(40, 800, 1, "pass"), width: 40, height: 40 },
      { ...card(300, 900, 1, "pass"), width: 40, height: 40 },
    ];
    expect(groupStops(stops).map((g) => g.stops)).toEqual([[0], [1], [2, 3], [4]]);
  });
});

describe("routeThread", () => {
  it("crosses a row of cards from its lane to the other, reaching each card at its near edge", () => {
    const layout: ThreadLayout = {
      ...base,
      sectionTops: [0],
      stops: [card(200, 100, 0), card(50, 100, 0)],
    };
    const { points, arrivals } = routeThread(layout);
    expect(points).toEqual([
      { x: 10, y: 0 },
      { x: 10, y: 140 },
      { x: 50, y: 140 },
      { x: 200, y: 140 },
      { x: 500, y: 140 },
      { x: 500, y: 2000 },
    ]);
    // stop 1 (the left card) is reached first, at its left edge
    expect(points[arrivals[1]]).toEqual({ x: 50, y: 140 });
    expect(points[arrivals[0]]).toEqual({ x: 200, y: 140 });
  });

  it("zigzags through stacked cards, crossing back from the right lane", () => {
    const { points, arrivals } = routeThread({
      ...base,
      sectionTops: [0],
      stops: [card(50, 100, 0), card(50, 300, 0)],
    });
    // the second card is entered from the right, at its right edge
    expect(points[arrivals[1]]).toEqual({ x: 150, y: 340 });
    expect(points.at(-1)).toEqual({ x: 10, y: 2000 });
    expectOrthogonalDown(points);
  });

  it("switches lanes in the next section's top band when an element needs the other lane", () => {
    const photo: Stop = { ...card(30, 600, 1, "tap"), width: 60, height: 60 };
    const { points, arrivals } = routeThread({
      ...base,
      sectionTops: [0, 500],
      stops: [card(50, 100, 0), photo],
    });
    // after the row the line is in the right lane; the photo is near the left one
    expect(points).toContainEqual({ x: 500, y: 500 + SECTION_BAND });
    expect(points).toContainEqual({ x: 10, y: 500 + SECTION_BAND });
    // the branch goes into the photo's middle and back to its lane
    const i = arrivals[0 + 1];
    expect(points[i]).toEqual({ x: 60, y: 630 });
    expect(points[i + 1]).toEqual({ x: 10, y: 630 });
    expectOrthogonalDown(points);
  });

  it("runs down through a column of markers to the column's end, then out to a lane", () => {
    const marker = (top: number): Stop => ({
      ...card(40, top, 0, "pass"),
      width: 40,
      height: 40,
      columnBottom: 1200,
    });
    const { points, arrivals } = routeThread({
      ...base,
      sectionTops: [0],
      stops: [marker(100), marker(500), marker(900)],
    });
    expect(arrivals.map((i) => points[i])).toEqual([
      { x: 60, y: 120 },
      { x: 60, y: 520 },
      { x: 60, y: 920 },
    ]);
    expect(points).toContainEqual({ x: 60, y: 1200 });
    expect(points.at(-1)).toEqual({ x: 10, y: 2000 });
    expectOrthogonalDown(points);
  });

  it("leaves a column through the gap before the next row", () => {
    const { points } = routeThread({
      ...base,
      sectionTops: [0],
      stops: [
        { ...card(40, 100, 0, "pass"), width: 40, height: 40, columnBottom: 400 },
        card(300, 600, 0),
      ],
    });
    // out of the column at the column's end... then across in the gap between 400 and 600
    expect(points).toContainEqual({ x: 60, y: 500 });
    expect(points).toContainEqual({ x: 10, y: 500 });
    expectOrthogonalDown(points);
  });

  it("ends inside the last element and goes nowhere after it", () => {
    const button: Stop = { ...card(40, 1500, 1, "end"), width: 200, height: 50 };
    const { points, arrivals } = routeThread({
      ...base,
      sectionTops: [0, 1400],
      stops: [button, card(40, 1800, 1)],
    });
    expect(points.at(-1)).toEqual({ x: 140, y: 1525 });
    expect(arrivals[0]).toBe(points.length - 1);
    expect(arrivals[1]).toBe(0);
  });

  it("comes out of a source above the thread, down its gutter, into the first row", () => {
    const { points, arrivals } = routeThread({
      ...base,
      sectionTops: [0],
      stops: [card(200, 100, 0)],
      source: { x: 400, y: -300, gutter: 350 },
    });
    expect(points.slice(0, 4)).toEqual([
      { x: 400, y: -300 },
      { x: 350, y: -300 },
      // down the gutter to the section's band, then to the lane nearer the gutter
      { x: 350, y: SECTION_BAND },
      { x: 500, y: SECTION_BAND },
    ]);
    // crossing from the right lane: the card is reached at its right edge
    expect(points[arrivals[0]]).toEqual({ x: 300, y: 140 });
    expectOrthogonalDown(points);
  });

  it("goes down through the drawing under the source before the gutter", () => {
    const { points } = routeThread({
      ...base,
      sectionTops: [0],
      stops: [card(200, 100, 0)],
      source: { x: 400, y: -300, gutter: 350, through: -60 },
    });
    expect(points.slice(0, 3)).toEqual([
      { x: 400, y: -300 },
      { x: 400, y: -60 },
      { x: 350, y: -60 },
    ]);
    expectOrthogonalDown(points);
  });

  it("from a source with nothing to go through, still ends down a lane", () => {
    const { points } = routeThread({
      ...base,
      sectionTops: [],
      stops: [],
      source: { x: 30, y: -50, gutter: 10 },
    });
    expect(points).toEqual([
      { x: 30, y: -50 },
      { x: 10, y: -50 },
      { x: 10, y: 2000 },
    ]);
  });

  it("with no stops runs straight down the left lane", () => {
    expect(routeThread({ ...base, sectionTops: [], stops: [] }).points).toEqual([
      { x: 10, y: 0 },
      { x: 10, y: 2000 },
    ]);
  });
});

describe("onPage", () => {
  it("keeps an element whose middle is on the page", () => {
    expect(onPage({ left: 18, width: 300 }, 375)).toBe(true);
  });
  it("leaves out a card waiting to the right in a swiped row", () => {
    expect(onPage({ left: 345, width: 300 }, 375)).toBe(false);
  });
  it("leaves out an element off the left edge", () => {
    expect(onPage({ left: -320, width: 300 }, 375)).toBe(false);
  });
});
