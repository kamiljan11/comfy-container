import type { PlacedName } from "./mapNames";
import { xOf, yOf, type Motion } from "./motion";

/**
 * The word map drawn on a canvas, used only while it moves. Moving 666 SVG circles costs the
 * browser about ten times more than drawing them here (measured, ADR 0016), and at rest the SVG is
 * back. The picture has to look the same in both, so the numbers below match src/slowniczek.css.
 */

export type Dot = { r: number; fill: string; hidden: boolean };
export type Focus = {
  i: number;
  /** picked, or only under the mouse */
  picked: boolean;
  near: readonly number[];
};
export type Scene = {
  dots: readonly Dot[];
  edges: readonly (readonly [number, number])[];
  focus: Focus | null;
  names: readonly PlacedName[];
};
/** What part of the map is on the screen: `scale` = pixels per map unit, then the scroll. */
export type View = { width: number; height: number; scale: number; left: number; top: number };
export type Ink = { ink: string; red: string; panel: string; font: string };

/** The part of the 2D context that is used, so a test can hand in a recorder. */
export type Pen = Pick<
  CanvasRenderingContext2D,
  | "clearRect"
  | "beginPath"
  | "moveTo"
  | "lineTo"
  | "arc"
  | "stroke"
  | "fill"
  | "fillText"
  | "strokeText"
  | "globalAlpha"
  | "strokeStyle"
  | "fillStyle"
  | "lineWidth"
  | "lineJoin"
  | "font"
  | "textAlign"
>;

/** How much of the map is left when a point is in focus (`.slw-map-svg.has-focus`). */
export const STEP_BACK = 0.25;
const WEB_ALPHA = 0.06;
const HIDDEN_ALPHA = 0.2;
/** A point grows by this when picked or under the mouse, map units. */
export const GROWS = { on: 3, hover: 2 };

export function paintMap(
  pen: Pen,
  m: Motion,
  scene: Scene,
  view: View,
  ink: Ink,
  withWeb: boolean,
): void {
  const { scale, width, height } = view;
  const sx = (i: number) => xOf(m, i) * scale - view.left;
  const sy = (i: number) => yOf(m, i) * scale - view.top;
  const { focus } = scene;
  const base = focus ? STEP_BACK : 1;
  pen.clearRect(0, 0, width, height);

  const lines = (pairs: Iterable<readonly [number, number]>) => {
    pen.beginPath();
    for (const [a, b] of pairs) {
      pen.moveTo(sx(a), sy(a));
      pen.lineTo(sx(b), sy(b));
    }
    pen.stroke();
  };
  if (withWeb) {
    pen.globalAlpha = WEB_ALPHA * base;
    pen.strokeStyle = ink.ink;
    pen.lineWidth = 1;
    lines(scene.edges);
  }

  const dot = (i: number, grow: number, edge: string, edgeWidth: number) => {
    const x = sx(i);
    const y = sy(i);
    const r = (scene.dots[i].r + grow) * scale;
    // off the visible part of a zoomed map: nothing to draw
    if (x < -r || y < -r || x > width + r || y > height + r) return;
    pen.beginPath();
    pen.arc(x, y, r, 0, 2 * Math.PI);
    pen.fillStyle = scene.dots[i].fill;
    pen.fill();
    pen.strokeStyle = edge;
    pen.lineWidth = edgeWidth * scale;
    pen.stroke();
  };
  scene.dots.forEach((d, i) => {
    pen.globalAlpha = d.hidden ? base * HIDDEN_ALPHA : base;
    dot(i, 0, ink.panel, 1);
  });

  if (focus) {
    pen.globalAlpha = 0.75;
    pen.strokeStyle = ink.red;
    pen.lineWidth = 1.5;
    lines(focus.near.map((j) => [focus.i, j] as const));
    pen.globalAlpha = 1;
    for (const j of focus.near) if (!scene.dots[j].hidden) dot(j, 0, ink.panel, 1);
    if (focus.picked) dot(focus.i, GROWS.on, ink.ink, 2.5);
    else dot(focus.i, GROWS.hover, ink.ink, 1.5);
  }

  paintNames(pen, m, scene.names, view, ink);
}

function paintNames(pen: Pen, m: Motion, names: Scene["names"], view: View, ink: Ink): void {
  const { scale, width, height } = view;
  pen.globalAlpha = 1;
  pen.textAlign = "center";
  pen.lineJoin = "round";
  pen.strokeStyle = ink.panel;
  pen.fillStyle = ink.ink;
  for (const n of names) {
    const x = (xOf(m, n.i) + n.dx) * scale - view.left;
    const y = (yOf(m, n.i) + n.dy) * scale - view.top;
    const size = n.size * scale;
    const half = n.text.length * size;
    if (x < -half || x > width + half || y < -size || y > height + size) continue;
    pen.font = `600 ${size}px ${ink.font}`;
    pen.lineWidth = size * 0.3;
    pen.strokeText(n.text, x, y);
    pen.fillText(n.text, x, y);
  }
}
