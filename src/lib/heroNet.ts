/**
 * The net behind the title of the home page as one still drawing, for touch screens. The moving one (Hero3D.tsx) needs
 * 700 KB of three.js and took the whole thread of a phone while nobody touched it. Same space, colours and sizes,
 * seen by the same camera; the drawing as a whole is swayed by CSS, which costs that thread nothing.
 */
import { NET_COLOURS, rng } from "./portraitNet";

/** As in Hero3D.tsx: the box the nodes live in, the camera 30 in front of it, its angle, the reach of a link. */
const SPACE = { x: 46, y: 28, z: 20 };
const CAMERA_Z = 30;
const HALF_ANGLE = (52 / 2) * (Math.PI / 180);
const LINK = 9;
const NODES = 44;
const HUBS = new Set([3, 8, 14, 21, 29, 38, 47, 55]);
/** Picked by eye: a net that is spread over a tall narrow screen. */
const SEED = 7;

export type HeroDot = { x: number; y: number; r: number; hub: boolean };
export type HeroNet = { dots: HeroDot[]; lines: [HeroDot, HeroDot][] };

/** Dots and lines in pixels of a screen `w` x `h`, its middle at 0, 0. */
export function heroNet(h: number, seed = SEED): HeroNet {
  const rand = rng(seed);
  const around = (size: number) => (rand() - 0.5) * size;
  const scale = h / 2 / Math.tan(HALF_ANGLE);
  const nodes = Array.from({ length: NODES }, (_, i) => {
    const at = { x: around(SPACE.x), y: around(SPACE.y), z: around(SPACE.z) };
    const near = scale / (CAMERA_Z - at.z);
    const hub = HUBS.has(i);
    return { at, dot: { x: at.x * near, y: -at.y * near, r: (hub ? 0.24 : 0.1) * near, hub } };
  });
  const lines: HeroNet["lines"] = [];
  nodes.forEach((a, i) => {
    for (const b of nodes.slice(i + 1))
      if (Math.hypot(a.at.x - b.at.x, a.at.y - b.at.y, a.at.z - b.at.z) < LINK)
        lines.push([a.dot, b.dot]);
  });
  return { dots: nodes.map((n) => n.dot), lines };
}

/** Draws the net on the canvas, and again only when its size changes. Returns the end of it. */
export function drawHeroNet(canvas: HTMLCanvasElement): () => void {
  const draw = () => {
    const pen = canvas.getContext("2d");
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!pen || !w || !h) return;
    const density = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * density);
    canvas.height = Math.round(h * density);
    pen.setTransform(density, 0, 0, density, canvas.width / 2, canvas.height / 2);
    const net = heroNet(h);
    pen.lineWidth = 1;
    pen.strokeStyle = NET_COLOURS.link;
    pen.globalAlpha = 0.13;
    for (const [a, b] of net.lines) {
      pen.beginPath();
      pen.moveTo(a.x, a.y);
      pen.lineTo(b.x, b.y);
      pen.stroke();
    }
    for (const dot of net.dots) {
      pen.fillStyle = dot.hub ? NET_COLOURS.hub : NET_COLOURS.node;
      pen.globalAlpha = dot.hub ? 0.75 : 0.5;
      pen.beginPath();
      pen.arc(dot.x, dot.y, dot.r, 0, Math.PI * 2);
      pen.fill();
    }
  };
  const sized = new ResizeObserver(draw);
  sized.observe(canvas);
  return () => {
    sized.disconnect();
  };
}
