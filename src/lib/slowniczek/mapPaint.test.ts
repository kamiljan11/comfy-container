import { describe, expect, it } from "vitest";
import { hold, createMotion } from "./motion";
import { paintMap, STEP_BACK, type Pen, type Scene, type View } from "./mapPaint";

const INK = { ink: "ink", red: "red", panel: "panel", font: "Inter" };
const VIEW: View = { width: 500, height: 500, scale: 0.5, left: 0, top: 0 };

/** A 2D context that writes down what was drawn, with the settings of that moment. */
function recorder() {
  const log: { op: string; at: unknown[]; alpha: number; stroke: unknown; width: number }[] = [];
  const state = { globalAlpha: 1, strokeStyle: "", fillStyle: "", lineWidth: 0, font: "" };
  const pen = new Proxy(state, {
    get: (s, key: string) =>
      key in s
        ? s[key as keyof typeof s]
        : (...at: unknown[]) =>
            log.push({
              op: key,
              at,
              alpha: s.globalAlpha,
              stroke: s.strokeStyle,
              width: s.lineWidth,
            }),
  }) as unknown as Pen;
  return { pen, state, ops: (op: string) => log.filter((l) => l.op === op) };
}
const motion = () =>
  createMotion(
    [
      { x: 100, y: 100 },
      { x: 200, y: 100 },
      { x: 900, y: 900 },
    ],
    [[1], [0], []],
  );
const scene = (more: Partial<Scene> = {}): Scene => ({
  dots: [
    { r: 4, fill: "a", hidden: false },
    { r: 6, fill: "b", hidden: false },
    { r: 4, fill: "c", hidden: true },
  ],
  edges: [[0, 1]],
  focus: null,
  names: [],
  ...more,
});

describe("paintMap", () => {
  it("clears the canvas, draws every link and every point in screen pixels", () => {
    const r = recorder();
    paintMap(r.pen, motion(), scene(), VIEW, INK, true);
    expect(r.ops("clearRect")[0].at).toEqual([0, 0, 500, 500]);
    expect(r.ops("moveTo").map((o) => o.at)).toEqual([[50, 50]]);
    expect(r.ops("lineTo").map((o) => o.at)).toEqual([[100, 50]]);
    expect(r.ops("stroke")[0]).toMatchObject({ alpha: 0.06, stroke: "ink", width: 1 });
    expect(r.ops("arc").map((o) => o.at.slice(0, 3))).toEqual([
      [50, 50, 2],
      [100, 50, 3],
      [450, 450, 2],
    ]);
    // a point of a hidden category is faint
    expect(r.ops("arc").map((o) => o.alpha)).toEqual([1, 1, 0.2]);
  });

  it("follows the points where they are now and the scroll of a zoomed map", () => {
    const r = recorder();
    const m = motion();
    hold(m, 0, 140, 120);
    paintMap(r.pen, m, scene(), { ...VIEW, scale: 2, left: 100, top: 50 }, INK, true);
    expect(r.ops("moveTo")[0].at).toEqual([180, 190]);
    // the third point is far outside the visible part, so it is not drawn
    expect(r.ops("arc")).toHaveLength(2);
  });

  it("leaves out the web of links when asked to, but not the links of the focus", () => {
    const r = recorder();
    paintMap(r.pen, motion(), scene(), VIEW, INK, false);
    expect(r.ops("lineTo")).toHaveLength(0);
    const f = recorder();
    const focus = { i: 0, picked: true, near: [1] };
    paintMap(f.pen, motion(), scene({ focus }), VIEW, INK, false);
    expect(f.ops("lineTo")).toHaveLength(1);
    expect(f.ops("stroke").some((o) => o.stroke === "red" && o.alpha === 0.75)).toBe(true);
  });

  it("steps the map back behind a focus and draws the focus and its links on top", () => {
    for (const [picked, radius, edge] of [
      [true, 3.5, 1.25],
      [false, 3, 0.75],
    ] as const) {
      const r = recorder();
      const focus = { i: 0, picked, near: [1, 2] };
      paintMap(r.pen, motion(), scene({ focus }), VIEW, INK, true);
      const arcs = r.ops("arc");
      expect(arcs.slice(0, 3).map((o) => o.alpha)).toEqual([STEP_BACK, STEP_BACK, STEP_BACK * 0.2]);
      // point 2 is linked too, but its category is hidden
      expect(arcs.slice(3).map((o) => [o.at[0], o.at[2], o.alpha])).toEqual([
        [100, 3, 1],
        [50, radius, 1],
      ]);
      expect(r.ops("stroke").at(-1)).toMatchObject({ stroke: "ink", width: edge });
    }
  });

  it("writes names next to their points, outlined first, and skips those off the screen", () => {
    const r = recorder();
    const name = { text: "RAG", size: 24, must: false, dx: 10, dy: -20 };
    const names = [
      { ...name, i: 0 },
      { ...name, i: 2 },
    ];
    paintMap(r.pen, motion(), scene({ names }), { ...VIEW, width: 200, height: 200 }, INK, true);
    expect(r.ops("strokeText").map((o) => o.at)).toEqual([["RAG", 55, 40]]);
    expect(r.ops("fillText").map((o) => o.at)).toEqual([["RAG", 55, 40]]);
    expect(r.state.font).toBe("600 12px Inter");
    expect(r.ops("strokeText")[0]).toMatchObject({ alpha: 1, stroke: "panel" });
    expect(r.ops("strokeText")[0].width).toBeCloseTo(3.6, 9);
  });
});
