import { r as reactExports, j as jsxRuntimeExports } from "../_libs/react.mjs";
import { L as Link } from "../_libs/tanstack__react-router.mjs";
import { u as useLang, s as shouldSkipIntro, a as startsAtTop } from "./router-CqAZIbAQ.mjs";
import { p as programTotals, t as threadBotChangedMind, a as threadBotRewind, b as threadBotSurprise, c as threadBot, i as intro, d as polishOnly, h as hero, e as problem, s as swipeLabel, g as author, j as freeStart, l as lessonAnatomy, k as programNote, n as levels, o as threadBotLevel, q as topicsLabel, r as isStartLesson, u as later, v as compare, w as lessonRef, x as myths, y as threadBotMyth, z as subscription, A as faqTitle, f as faq, B as signup, C as CTA, D as sectionLabels, E as sectionNumber } from "./pl-C9l1_hg0.mjs";
import { j as joinCourseWaitlist, w as waitlistErrorText } from "./waitlistErrors-BpB7JE9-.mjs";
import { G as GOALS, L as LEVELS } from "./waitlistOptions-BwuVehTW.mjs";
import { r as reactDomExports } from "../_libs/react-dom.mjs";
import "./index.mjs";
import "../_libs/tanstack__router-core.mjs";
import "../_libs/tanstack__history.mjs";
import "../_libs/seroval.mjs";
import "../_libs/cookie-es.mjs";
import "../_libs/seroval-plugins.mjs";
import "node:stream";
import "../_libs/isbot.mjs";
import "../_libs/radix-ui__react-dialog.mjs";
import "../_libs/radix-ui__primitive.mjs";
import "../_libs/radix-ui__react-compose-refs.mjs";
import "../_libs/radix-ui__react-context.mjs";
import "../_libs/radix-ui__react-id.mjs";
import "../_libs/@radix-ui/react-use-layout-effect+[...].mjs";
import "../_libs/@radix-ui/react-use-controllable-state+[...].mjs";
import "../_libs/@radix-ui/react-dismissable-layer+[...].mjs";
import "../_libs/radix-ui__react-primitive.mjs";
import "../_libs/radix-ui__react-slot.mjs";
import "../_libs/@radix-ui/react-use-callback-ref+[...].mjs";
import "../_libs/@radix-ui/react-use-escape-keydown+[...].mjs";
import "../_libs/radix-ui__react-focus-scope.mjs";
import "../_libs/radix-ui__react-portal.mjs";
import "../_libs/radix-ui__react-presence.mjs";
import "../_libs/radix-ui__react-focus-guards.mjs";
import "../_libs/react-remove-scroll.mjs";
import "tslib";
import "../_libs/react-remove-scroll-bar.mjs";
import "../_libs/react-style-singleton.mjs";
import "../_libs/get-nonce.mjs";
import "../_libs/use-sidecar.mjs";
import "../_libs/use-callback-ref.mjs";
import "../_libs/aria-hidden.mjs";
import "../_libs/clsx.mjs";
import "../_libs/tailwind-merge.mjs";
import "../_libs/cmdk.mjs";
import "./pl-CnXJZMxx.mjs";
import "../_libs/lucide-react.mjs";
import "../_libs/zod.mjs";
import "util";
import "crypto";
import "async_hooks";
import "stream";
import "./createSsrRpc-CHXKE3FY.mjs";
import "./waitlistInput-D865ftYs.mjs";
import "node:async_hooks";
import "../_libs/h3-v2.mjs";
import "../_libs/rou3.mjs";
import "../_libs/srvx.mjs";
const TIMING = {
  bootMs: 350,
  // window on screen before the first character
  perCharMs: 45,
  afterPromptMs: 300,
  // pause before the plan line
  agentsDelayMs: 250,
  // plan line -> first agent starts
  agentStaggerMs: 90,
  toolTickMs: 140,
  // one tool call
  verbMs: 600,
  // status verb changes this often
  doneDelayMs: 200,
  // last agent done -> "Gotowe" line
  doneHoldMs: 650,
  // "Gotowe" stays before the dock
  dockMs: 700,
  tokensPerTool: 1180,
  tokensPerChar: 12
};
const whole = (n) => Math.max(0, Math.floor(n));
function introPlan(s) {
  const typeEndMs = TIMING.bootMs + s.prompt.length * TIMING.perCharMs;
  const planAtMs = typeEndMs + TIMING.afterPromptMs;
  const first = planAtMs + TIMING.agentsDelayMs;
  const agentStartMs = s.agents.map((_, i) => first + i * TIMING.agentStaggerMs);
  const agentEndMs = s.agents.map((a, i) => agentStartMs[i] + whole(a.tools) * TIMING.toolTickMs);
  const lastAgentMs = Math.max(planAtMs, ...agentEndMs);
  const doneAtMs = lastAgentMs + TIMING.doneDelayMs;
  const dockAtMs = doneAtMs + TIMING.doneHoldMs;
  return {
    typeEndMs,
    planAtMs,
    agentStartMs,
    agentEndMs,
    doneAtMs,
    dockAtMs,
    endMs: dockAtMs + TIMING.dockMs
  };
}
function introFrame(s, t, plan = introPlan(s)) {
  const typed = Math.min(s.prompt.length, whole((t - TIMING.bootMs) / TIMING.perCharMs));
  const agents = s.agents.map((a, i) => {
    const tools = Math.min(whole(a.tools), whole((t - plan.agentStartMs[i]) / TIMING.toolTickMs));
    return { started: t >= plan.agentStartMs[i], tools, done: t >= plan.agentEndMs[i] };
  });
  const usedTools = agents.reduce((sum, a) => sum + a.tools, 0);
  const sinceAgents = t - (plan.agentStartMs[0] ?? plan.planAtMs);
  const verbIndex = s.verbs.length ? whole(sinceAgents / TIMING.verbMs) % s.verbs.length : 0;
  const phase = t >= plan.endMs ? "end" : t >= plan.dockAtMs ? "dock" : t >= plan.doneAtMs ? "done" : t >= plan.planAtMs ? "agents" : "type";
  return {
    phase,
    typed,
    showPlan: t >= plan.planAtMs,
    agents,
    verb: s.verbs[verbIndex] ?? "",
    tokens: usedTools * TIMING.tokensPerTool + typed * TIMING.tokensPerChar,
    seconds: whole(sinceAgents / 1e3)
  };
}
const HERO = {
  startMs: 600,
  // the terminal fades in, then starts typing; each line builds a part of the hero
  perCharMs: 55,
  outAfterMs: 250,
  // command typed -> its output appears
  lineGapMs: 700
  // output -> next command
};
const PHONE_MAX_WIDTH = 720;
function builtParts(lines, finished) {
  return lines.slice(0, finished).flatMap((l) => l.builds ? [l.builds] : []);
}
function heroTerminalFrame(lines, t) {
  const out = [];
  let at = HERO.startMs;
  let finished = 0;
  let typing = false;
  for (const line of lines) {
    if (t < at) break;
    const typedEnd = at + line.cmd.length * HERO.perCharMs;
    const chars = Math.min(line.cmd.length, whole((t - at) / HERO.perCharMs));
    const printed = t >= typedEnd + HERO.outAfterMs;
    out.push({ cmd: line.cmd.slice(0, chars), out: printed ? line.out : null });
    if (!printed) {
      typing = true;
      break;
    }
    finished += 1;
    at = typedEnd + HERO.outAfterMs + HERO.lineGapMs;
  }
  return { lines: out, typing, finished };
}
function heroTerminalEndMs(lines) {
  let at = HERO.startMs;
  for (const [i, line] of lines.entries()) {
    at += line.cmd.length * HERO.perCharMs + HERO.outAfterMs;
    if (i < lines.length - 1) at += HERO.lineGapMs;
  }
  return at;
}
function heroCommands(lines) {
  const out = {};
  for (const l of lines) if (l.builds && !(l.builds in out)) out[l.builds] = l.cmd;
  return out;
}
function xxd(text, width = 16) {
  const bytes = new TextEncoder().encode(text);
  const rows = [];
  for (let at = 0; at < bytes.length; at += width) {
    const row = bytes.slice(at, at + width);
    const hex = [...row].map((b) => b.toString(16).padStart(2, "0")).join(" ");
    const chars = [...row].map((b) => b >= 32 && b < 127 ? String.fromCharCode(b) : ".").join("");
    rows.push(`${at.toString(16).padStart(4, "0")}: ${hex.padEnd(width * 3 - 1)}  ${chars}`);
  }
  return rows;
}
function xrLabel(el) {
  const cls = el.className.trim().split(/\s+/)[0];
  const family = el.font.split(",")[0].replace(/["']/g, "").trim();
  const parts = [
    `${el.tag.toLowerCase()}${cls ? `.${cls}` : ""}`,
    `${family} ${Math.round(parseFloat(el.fontSize))}px`,
    `${Math.round(el.width)}×${Math.round(el.height)}`
  ];
  if (el.cmd) parts.push(`> ${el.cmd}`);
  return parts.join(" · ");
}
const LENS_R = 130;
function lensRadius(p) {
  if (p.overControl) return 0;
  const edge = Math.min(p.x, p.width - p.x, p.y, p.height - p.y);
  return Math.round(Math.max(0, Math.min(LENS_R, edge)));
}
const BUGS = [
  { x: 0.12, y: 0.3 },
  { x: 0.44, y: 0.5 },
  { x: 0.63, y: 0.18 },
  { x: 0.86, y: 0.44 },
  { x: 0.2, y: 0.55 }
];
function bugAt(bugs, caught, px, py, w, h, radius) {
  let best = -1;
  let bestD = radius;
  bugs.forEach((b, i) => {
    if (caught.has(i)) return;
    const d = Math.hypot(b.x * w - px, b.y * h - py);
    if (d <= bestD) {
      best = i;
      bestD = d;
    }
  });
  return best;
}
function scoreLine(caught, total, text) {
  const fill = (s) => s.replace("{n}", String(caught)).replace("{total}", String(total));
  if (caught <= 0) return fill(text.start);
  if (caught >= total) return fill(text.win);
  return fill(text.count);
}
function liveSpots(boxes, area) {
  return boxes.map((b) => ({
    x: area.width > 0 ? (b.left + b.width / 2 - area.left) / area.width : 0,
    y: area.height > 0 ? (b.top + b.height / 2 - area.top) / area.height : 0
  }));
}
function catchBug(caught, i, total) {
  if (!Number.isInteger(i) || i < 0 || i >= total || caught.has(i)) return caught;
  return new Set(caught).add(i);
}
const PORTAL_MS = 1400;
function dancerMode(sinceWin) {
  return sinceWin < PORTAL_MS ? "portal" : "home";
}
function danceSpot(hero2, phone, hint = null) {
  if (hint && hint.width > 0) return { x: hint.left + hint.width / 2, y: Math.max(0, hint.top) };
  return { x: hero2.width * (phone ? 0.5 : 0.25), y: Math.max(0, hero2.height - 24) };
}
const FANFARE_TONES = 4;
const FANFARE_FLIGHT_MS = 1e3;
function fanfare(count) {
  const out = [];
  for (let i = 0; i < count; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const t = i * 0.618034 % 1;
    const angle = (20 + 55 * t) * Math.PI / 180;
    const reach = 70 + 60 * (i * 0.381966 % 1);
    out.push({
      side,
      x: Math.round(side * Math.cos(angle) * reach),
      y: Math.round(-Math.sin(angle) * reach),
      turn: Math.round(side * (180 + 360 * t)),
      delay: Math.round(180 + 120 * (i * 0.7548777 % 1)),
      tone: i % FANFARE_TONES
    });
  }
  return out;
}
const CONTROLS = "a, button, input, label, summary, select, textarea";
const HOLD_MS = 250;
const HOLD_SLOP_PX = 10;
const BUG_LOOKS = ["ladybug", "beetle", "ant", "spider", "caterpillar"];
function BugShape({ look }) {
  switch (look) {
    case "ladybug":
      return /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { className: "kurs-bug-shape", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: "12", cy: "14", r: "7", className: "is-shell" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M12 7v14M9 11h.01M15 11h.01M8.5 16h.01M15.5 16h.01", className: "is-dots" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: "12", cy: "6", r: "2.5" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M10 4 8 2M14 4l2-2" })
      ] });
    case "beetle":
      return /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { className: "kurs-bug-shape", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("ellipse", { cx: "12", cy: "14", rx: "6", ry: "8", className: "is-shell" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M12 6v16M6 10 2 8M18 10l4-2M6 14H2M18 14h4M6 18l-4 2M18 18l4 2M10 5 8 2M14 5l2-3" })
      ] });
    case "ant":
      return /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { className: "kurs-bug-shape", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: "12", cy: "5", r: "2.5", className: "is-shell" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: "12", cy: "11", r: "2.5", className: "is-shell" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("ellipse", { cx: "12", cy: "18", rx: "3.5", ry: "4", className: "is-shell" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M10 11 5 8M14 11l5-3M10 12l-5 3M14 12l5 3M11 3 9 1M13 3l2-2" })
      ] });
    case "spider":
      return /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { className: "kurs-bug-shape", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: "12", cy: "13", r: "5", className: "is-shell" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M8 11 3 6 1 9M16 11l5-5 2 3M8 13H2M16 13h6M8 15l-5 4M16 15l5 4M9 17l-3 5M15 17l3 5" })
      ] });
    default:
      return /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { className: "kurs-bug-shape", children: [
        [5, 9, 13, 17].map((x) => /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: x, cy: x === 5 ? 11 : 13, r: "3", className: "is-shell" }, x)),
        /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M5 8 4 5M5 8l2-3M9 16v3M13 16v3M17 16v3" })
      ] });
  }
}
function HeroXray({
  area,
  commands,
  enabled,
  onCatch,
  portal = false,
  secret,
  touch = false
}) {
  const layer = reactExports.useRef(null);
  const [caught, setCaught] = reactExports.useState(() => /* @__PURE__ */ new Set());
  const caughtRef = reactExports.useRef(caught);
  const onCatchRef = reactExports.useRef(onCatch);
  reactExports.useEffect(() => {
    onCatchRef.current = onCatch;
  }, [onCatch]);
  reactExports.useEffect(() => {
    const el = area.current;
    const lens = layer.current;
    if (!el || !lens || !enabled) return;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (!fine && !touch) return;
    const place = (box, x, y, overControl) => {
      lens.style.setProperty("--x", `${x}px`);
      lens.style.setProperty("--y", `${y}px`);
      const radius = lensRadius({ x, y, width: box.width, height: box.height, overControl });
      lens.style.setProperty("--r", `${radius}px`);
      el.toggleAttribute("data-lens-shut", radius === 0);
    };
    if (touch) {
      const r = el.getBoundingClientRect();
      const seen = el.querySelector(":scope > .kurs-hero-grid .kurs-xray-hint")?.getBoundingClientRect();
      const badge = seen && seen.width > 0 && seen.height > 0 ? seen : void 0;
      const x = badge ? badge.left + badge.width / 2 - r.left : r.width / 2;
      const y = badge ? badge.top + badge.height / 2 - r.top : window.innerHeight / 2 - r.top;
      place(r, x, Math.max(0, y), false);
      el.setAttribute("data-xray", "");
      el.setAttribute("data-xray-touch", "");
    }
    const move = (e) => {
      if (e.pointerType === "touch") return;
      const r = el.getBoundingClientRect();
      const overControl = !!e.target?.closest(CONTROLS);
      place(r, e.clientX - r.left, e.clientY - r.top, overControl);
      el.setAttribute("data-xray", "");
    };
    const leave = () => {
      if (!touch) el.removeAttribute("data-xray");
    };
    const click = (e) => {
      if (!el.hasAttribute("data-xray")) return;
      if ("pointerType" in e && e.pointerType === "touch" && !touch) return;
      if (window.getSelection()?.toString()) return;
      const take = (i2) => {
        const next = catchBug(caughtRef.current, i2, BUGS.length);
        if (next === caughtRef.current) return;
        caughtRef.current = next;
        setCaught(next);
        onCatchRef.current?.(next.size, { x: e.clientX, y: e.clientY });
      };
      const onBug = e.target?.closest(".kurs-xray-bug");
      if (onBug) {
        e.preventDefault();
        take(Number(onBug.dataset.bug));
        return;
      }
      const onControl = e.target?.closest(CONTROLS);
      if (onControl && (!touch || onControl.closest(".kurs-xray-hint"))) return;
      if (touch) {
        const box = el.getBoundingClientRect();
        place(box, e.clientX - box.left, e.clientY - box.top, false);
      }
      const r = el.getBoundingClientRect();
      const now = liveSpots(
        [...lens.querySelectorAll(".kurs-xray-bug")].map(
          (b) => b.getBoundingClientRect()
        ),
        r
      );
      const i = bugAt(
        now.length === BUGS.length ? now : BUGS,
        caughtRef.current,
        e.clientX - r.left,
        e.clientY - r.top,
        r.width,
        r.height,
        touch ? 44 : 28
      );
      if (i >= 0) {
        if (onControl) e.preventDefault();
        take(i);
      }
    };
    let hold = 0;
    let holding = false;
    let start = null;
    const follow = (t) => {
      const box = el.getBoundingClientRect();
      place(box, t.clientX - box.left, t.clientY - box.top, false);
    };
    let last = null;
    const touchStart = (e) => {
      window.clearTimeout(hold);
      start = null;
      if (e.touches.length !== 1) return;
      if (e.target?.closest(CONTROLS)) return;
      const t = e.touches[0];
      start = { x: t.clientX, y: t.clientY };
      last = t;
      hold = window.setTimeout(() => {
        holding = true;
        el.setAttribute("data-xray-hold", "");
        if (last) follow(last);
      }, HOLD_MS);
    };
    const touchMove = (e) => {
      const t = e.touches[0];
      if (!t) return;
      last = t;
      if (holding) {
        if (e.cancelable) e.preventDefault();
        follow(t);
        return;
      }
      if (start && Math.hypot(t.clientX - start.x, t.clientY - start.y) > HOLD_SLOP_PX) {
        window.clearTimeout(hold);
        start = null;
      }
    };
    const touchEnd = () => {
      window.clearTimeout(hold);
      start = null;
      if (!holding) return;
      holding = false;
      el.removeAttribute("data-xray-hold");
    };
    const menu = (e) => {
      if (holding || start) e.preventDefault();
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    el.addEventListener("click", click);
    if (touch) {
      el.addEventListener("touchstart", touchStart, { passive: true });
      el.addEventListener("touchmove", touchMove, { passive: false });
      el.addEventListener("touchend", touchEnd);
      el.addEventListener("touchcancel", touchEnd);
      el.addEventListener("contextmenu", menu);
    }
    return () => {
      window.clearTimeout(hold);
      el.removeEventListener("touchstart", touchStart);
      el.removeEventListener("touchmove", touchMove);
      el.removeEventListener("touchend", touchEnd);
      el.removeEventListener("touchcancel", touchEnd);
      el.removeEventListener("contextmenu", menu);
      el.removeAttribute("data-xray-hold");
      el.removeEventListener("click", click);
      el.removeEventListener("pointermove", move);
      el.removeAttribute("data-xray-touch");
      if (touch) el.removeAttribute("data-xray");
      el.removeEventListener("pointerleave", leave);
      leave();
    };
  }, [area, enabled, touch]);
  const blueprint = reactExports.useRef(null);
  reactExports.useEffect(() => {
    const el = area.current;
    const bp = blueprint.current;
    if (!el || !bp || !enabled && !portal) return;
    const TAGGED = "h1, .kurs-edition, .kurs-lead, .kurs-facts, .kurs-hero-actions .kurs-btn, .kurs-link, .kurs-status, .kurs-term";
    const build = () => {
      const grid = el.querySelector(".kurs-hero-grid");
      if (!grid) return;
      const copy = grid.cloneNode(true);
      copy.querySelectorAll("[id]").forEach((n) => n.removeAttribute("id"));
      const badge = grid.querySelector(".kurs-xray-hint");
      copy.querySelectorAll(".kurs-xray-hint").forEach((n) => {
        n.style.boxSizing = "border-box";
        n.style.height = `${badge?.offsetHeight ?? 0}px`;
        const note = document.createElement("span");
        note.className = "kurs-xray-secret";
        note.textContent = secret ? `// ${secret}` : "";
        n.replaceChildren(note);
      });
      const hb = el.getBoundingClientRect();
      const gb = grid.getBoundingClientRect();
      copy.style.cssText = `position:absolute;margin:0;left:${gb.left - hb.left}px;top:${gb.top - hb.top}px;width:${gb.width}px`;
      const real = [...grid.querySelectorAll(TAGGED)];
      const copies = [...copy.querySelectorAll(TAGGED)];
      real.forEach((o, i) => {
        const c = copies[i];
        if (!c) return;
        const cs = getComputedStyle(o);
        const r = o.getBoundingClientRect();
        const part = o.tagName === "H1" ? "title" : o.closest("[data-part]")?.dataset.part;
        c.classList.add("kurs-xr-box");
        c.style.boxSizing = "border-box";
        c.style.width = `${o.offsetWidth}px`;
        c.style.height = `${o.offsetHeight}px`;
        c.setAttribute(
          "data-xr-label",
          xrLabel({
            tag: o.tagName,
            className: typeof o.className === "string" ? o.className : "",
            font: cs.fontFamily,
            fontSize: cs.fontSize,
            width: r.width,
            height: r.height,
            cmd: part ? commands[part] : void 0
          })
        );
      });
      const body = copy.querySelector(".kurs-term-body");
      const realBody = grid.querySelector(".kurs-term-body");
      const text = realBody?.textContent ?? "";
      if (body) {
        const pre = document.createElement("pre");
        pre.className = "kurs-xr-hex";
        if (realBody) {
          const pad = getComputedStyle(realBody);
          const inner = realBody.clientHeight - parseFloat(pad.paddingTop) - parseFloat(pad.paddingBottom);
          pre.style.height = `${Math.max(0, inner)}px`;
        }
        pre.textContent = xxd(text.replace(/\s+/g, " ").trim()).slice(0, 14).join("\n");
        body.replaceChildren(pre);
      }
      copy.querySelectorAll("a, button").forEach((n) => {
        const twin = document.createElement("span");
        for (const at of n.attributes) {
          if (at.name !== "href" && at.name !== "type" && !at.name.startsWith("on")) {
            twin.setAttribute(at.name, at.value);
          }
        }
        twin.append(...n.childNodes);
        n.replaceWith(twin);
      });
      bp.replaceChildren(copy);
    };
    let t = 0;
    const sync = () => {
      window.clearTimeout(t);
      const open = el.hasAttribute("data-xray") || el.hasAttribute("data-portal");
      if (open) {
        if (!bp.firstChild) build();
      } else {
        t = window.setTimeout(() => {
          if (!el.hasAttribute("data-xray") && !el.hasAttribute("data-portal"))
            bp.replaceChildren();
        }, 400);
      }
    };
    const mo = new MutationObserver(sync);
    mo.observe(el, { attributes: true, attributeFilter: ["data-xray", "data-portal"] });
    sync();
    const rebuild = () => {
      if (el.hasAttribute("data-xray")) build();
    };
    window.addEventListener("resize", rebuild);
    return () => {
      mo.disconnect();
      window.clearTimeout(t);
      window.removeEventListener("resize", rebuild);
      bp.replaceChildren();
    };
  }, [area, enabled, portal, commands, secret]);
  reactExports.useEffect(() => {
    const el = area.current;
    if (!portal || !el) return;
    el.setAttribute("data-portal", "");
    const t = window.setTimeout(() => {
      el.removeAttribute("data-portal");
      el.removeAttribute("data-xray");
    }, PORTAL_MS);
    return () => window.clearTimeout(t);
  }, [area, portal]);
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "kurs-xray", ref: layer, "aria-hidden": "true", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "kurs-xr-bp", ref: blueprint }),
    BUGS.map((b, i) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "svg",
      {
        className: `kurs-xray-bug is-${BUG_LOOKS[i % BUG_LOOKS.length]}`,
        "data-bug": i,
        viewBox: "0 0 24 24",
        style: { left: `${b.x * 100}%`, top: `${b.y * 100}%` },
        "data-caught": caught.has(i) ? "" : void 0,
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(BugShape, { look: BUG_LOOKS[i % BUG_LOOKS.length] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "path",
            {
              className: "kurs-xray-splat",
              d: "M12 6c2 2 5 0 6 3s-1 4 1 6-2 4-5 3-3 3-6 1-4-2-3-5-3-4 0-6 4-2 7-2z"
            }
          )
        ]
      },
      i
    )),
    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "kurs-xray-ring" })
  ] });
}
const PATHS = {
  chat: [
    "M6 9c0-2.6 2-4.4 4.6-4.5l18.6-.4c2.7 0 4.6 1.8 4.7 4.4l.3 11.3c0 2.6-1.9 4.5-4.5 4.6l-11.6.2-7.4 6.3.8-6.2-1.2.1C7.7 25.9 6 24.1 6 21.6z",
    "M13 13.4h13.6M13 18.2h8.8"
  ],
  check: [
    "M20 4.6c8.6-.4 15.2 6.4 15 15-.2 8.4-7 15-15.4 14.8C11.4 34.2 4.8 27.6 5 19.4 5.2 11.2 11.8 5 20 4.6z",
    "M12.6 20.4l5 5.2 10.4-11.4"
  ],
  gauge: [
    "M6.4 27.6C5 18.4 11.6 9.4 20.6 9c9.2-.4 15 8.8 13.4 18.4",
    "M20.4 27.2l7.2-10.6",
    "M9.6 31.4h21.6"
  ],
  film: [
    "M5.4 9.2l29.4-.6.4 21.8-29.6.4z",
    "M5.6 14.4h29.4M5.8 25.4l29.4-.2",
    "M17.4 17.4l6.6 2.6-6.4 3z"
  ],
  cursor: ["M9 5.4l.6 23.6 6.2-6 4.8 10.6 4.6-2.2-4.8-10.2 8.6-.4z"],
  task: [
    "M9.4 6l21.8-.4.4 28.4-22.4.4z",
    "M14 13.2l2.6 2.8 4.6-5M14 22.4l2.6 2.8 4.6-5",
    "M24 14.4h3.4M24 23.6h3.4"
  ],
  question: [
    "M20 4.8c8.4-.2 15 6.6 15 14.8 0 8.4-6.8 15-15.2 15C11.6 34.6 5 28 5 19.8S11.6 5 20 4.8z",
    "M15.6 15.4c.4-3 2.8-4.8 5.4-4.6 2.8.2 4.6 2.4 4.2 5-.4 2.4-2.6 3.2-4.2 4.4-1 .8-1.2 1.8-1.2 3",
    "M19.8 28.2v.6"
  ],
  person: [
    "M20.2 5.6c3.6 0 6.2 2.8 6.2 6.2s-2.8 6.2-6.4 6.2c-3.4 0-6-2.8-6-6.2s2.8-6.2 6.2-6.2z",
    "M8.4 34.4c.4-7.6 5.2-12 11.8-12 6.8 0 11.4 4.6 11.6 12"
  ],
  plug: [
    "M14.6 5.4v7.4M25.4 5.2v7.6",
    "M10.6 12.8l18.8-.2c.2 7.6-3.4 12.4-9.4 12.6-6 .2-9.4-4.6-9.4-12.4z",
    "M20 25.2v4.8c0 2.4 1.6 4 4 4h6"
  ],
  robot: [
    "M8.6 13.4l22.8-.4.4 17.4-23 .4z",
    "M15.2 20.2v.8M24.8 20v.8M15.4 25.8c2.8 1.2 6.2 1.2 9.2 0",
    "M20 13V7.6M18 6.4h4"
  ],
  people: [
    "M14 7.4c2.8 0 4.8 2.2 4.8 4.8 0 2.8-2.2 5-4.8 5-2.8 0-4.8-2.2-4.8-5 0-2.6 2-4.8 4.8-4.8z",
    "M27.2 10.4c2.2 0 3.8 1.8 3.8 4s-1.6 4-3.8 4-3.8-1.8-3.8-4 1.6-4 3.8-4z",
    "M4.6 33c.4-6.4 4-10.2 9.4-10.2 5.6 0 9 3.8 9.4 10.2M22.4 24.4c1.4-1 3-1.6 4.8-1.6 4.6 0 7.4 3.4 7.8 8.8"
  ],
  book: [
    "M20 9.6C16 6.8 10.8 6.4 5.4 7.4l.4 22.2c5.2-1 10.2-.6 14.2 2.2 4-2.8 9.2-3.2 14.6-2.4l-.2-22.2c-5.6-.8-10.6-.2-14.4 2.4z",
    "M20 9.6v22"
  ]
};
function Sketch({ name, className }) {
  return /* @__PURE__ */ jsxRuntimeExports.jsx(
    "svg",
    {
      className: className ? `kurs-sketch ${className}` : "kurs-sketch",
      viewBox: "0 0 40 40",
      "aria-hidden": "true",
      focusable: "false",
      children: PATHS[name].map((d) => /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d }, d))
    }
  );
}
function MarkerUnderline() {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("svg", { className: "kurs-marker", viewBox: "0 0 300 24", preserveAspectRatio: "none", "aria-hidden": "true", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M4 15c40-7 92-9.6 146-8.8 54 .8 104 3.4 146 7.6", pathLength: 1 }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M22 20c52-4.6 118-6.2 196-3.2", pathLength: 1 })
  ] });
}
function ArrowDoodle({ className }) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "svg",
    {
      className: className ? `kurs-arrow ${className}` : "kurs-arrow",
      viewBox: "0 0 80 60",
      "aria-hidden": "true",
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M6 8c14 2 30 10 38 22 6 9 8 16 9 22", pathLength: 1 }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M44 44l9 9 7-12", pathLength: 1 })
      ]
    }
  );
}
function HeroTerminal({
  id,
  ref,
  title,
  lines,
  running,
  onProgress
}) {
  const [t, setT] = reactExports.useState(null);
  reactExports.useEffect(() => {
    if (!running) return;
    const end = heroTerminalEndMs(lines);
    let raf = 0;
    const t0 = performance.now();
    const tick = (now) => {
      const elapsed = now - t0;
      setT(elapsed);
      if (elapsed < end) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [running, lines]);
  const live = running && t !== null ? heroTerminalFrame(lines, t) : null;
  const frame = live ?? (running ? { lines: [], typing: false } : { lines: lines.map((l) => ({ cmd: l.cmd, out: l.out })), typing: false });
  const finished = live?.finished ?? 0;
  reactExports.useEffect(() => {
    if (running) onProgress(finished);
  }, [running, finished, onProgress]);
  return (
    // decorative: the same facts are in the hero copy, so screen readers skip the typing
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "kurs-term", id, ref, "aria-hidden": "true", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "kurs-intro-bar", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "kurs-intro-dot" }),
        title
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "kurs-term-body", "aria-live": "off", children: [
        frame.lines.map((l, i) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "kurs-term-cmd", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "kurs-intro-gt", children: ">" }),
            " ",
            l.cmd,
            frame.typing && i === frame.lines.length - 1 && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "kurs-intro-caret" })
          ] }),
          l.out !== null && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "kurs-term-out", children: l.out })
        ] }, lines[i].cmd)),
        !frame.typing && /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "kurs-term-cmd", "data-thread-out": "", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "kurs-intro-gt", children: ">" }),
          " ",
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "kurs-intro-caret" })
        ] })
      ] })
    ] })
  );
}
function KursIntro({
  targetId,
  onDone,
  onSkip
}) {
  const plan = reactExports.useMemo(() => introPlan(intro), []);
  const [elapsedMs, setElapsedMs] = reactExports.useState(0);
  const win = reactExports.useRef(null);
  const docked = reactExports.useRef(false);
  const frame = introFrame(intro, elapsedMs, plan);
  reactExports.useEffect(() => {
    let raf = 0;
    const t0 = performance.now();
    const tick = (now) => {
      const elapsed = now - t0;
      setElapsedMs(elapsed);
      if (elapsed < plan.endMs) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [plan.endMs]);
  reactExports.useEffect(() => {
    if (frame.phase === "end") {
      onDone();
      return;
    }
    if (frame.phase !== "dock" || docked.current) return;
    docked.current = true;
    const from = win.current?.getBoundingClientRect();
    const to = document.getElementById(targetId)?.getBoundingClientRect();
    if (!win.current || !from || !to || !from.width || !from.height) return;
    if (to.top >= window.innerHeight || to.bottom <= 0) {
      win.current.animate([{ opacity: 1 }, { opacity: 0, transform: "scale(0.96)" }], {
        duration: TIMING.dockMs,
        easing: "ease-in",
        fill: "forwards"
      });
      return;
    }
    win.current.animate(
      [
        { transform: "none", opacity: 1 },
        {
          transform: `translate(${to.left - from.left}px, ${to.top - from.top}px) scale(${to.width / from.width}, ${to.height / from.height})`,
          opacity: 0.9
        }
      ],
      { duration: TIMING.dockMs, easing: "cubic-bezier(0.65, 0, 0.35, 1)", fill: "forwards" }
    );
  }, [frame.phase, onDone, targetId]);
  const busy = frame.phase === "agents";
  const allDone = frame.phase !== "type" && frame.phase !== "agents";
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: `kurs-intro is-${frame.phase}`, children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "kurs-intro-stage", "aria-hidden": "true", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "kurs-intro-win", ref: win, children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "kurs-intro-bar", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "kurs-intro-dot" }),
        intro.bar
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "kurs-intro-body", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "kurs-intro-welcome", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("b", { children: [
            "✻ ",
            intro.welcome
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
            "cwd: ",
            intro.cwd
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "kurs-intro-prompt", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "kurs-intro-gt", children: ">" }),
          " ",
          intro.prompt.slice(0, frame.typed),
          frame.phase === "type" && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "kurs-intro-caret" })
        ] }),
        frame.showPlan && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "kurs-intro-line", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "kurs-intro-bullet" }),
            " ",
            intro.plan
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("ul", { className: "kurs-intro-agents", children: intro.agents.map((a, i) => {
            const st = frame.agents[i];
            return /* @__PURE__ */ jsxRuntimeExports.jsxs("li", { className: st.done ? "is-done" : st.started ? "is-run" : "", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "kurs-intro-tree", children: i === intro.agents.length - 1 ? "└─" : "├─" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("b", { children: a.name }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "kurs-intro-note", children: a.note }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "kurs-intro-count", children: st.done ? intro.agentDone : st.started ? `${st.tools} ${intro.toolsUnit}` : intro.agentWaiting })
            ] }, a.name);
          }) }),
          busy && /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "kurs-intro-status", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "kurs-intro-spin", children: "✻" }),
            " ",
            frame.verb,
            "… · ",
            frame.seconds,
            "s · ↓",
            " ",
            frame.tokens.toLocaleString(intro.locale),
            " ",
            intro.tokensUnit
          ] }),
          frame.phase === "dock" && /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "kurs-intro-status", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "kurs-intro-spin", children: "✻" }),
            " ",
            intro.docking
          ] }),
          allDone && /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "kurs-intro-line is-done", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "kurs-intro-bullet" }),
            " ",
            intro.agents.length,
            " ",
            intro.agentsDone,
            ".",
            " ",
            intro.done
          ] })
        ] })
      ] })
    ] }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("button", { type: "button", className: "kurs-intro-skip", onClick: onSkip, children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "kurs-intro-skip-star", "aria-hidden": "true", children: "✻" }),
      " ",
      /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "kurs-intro-skip-fine", children: [
        intro.skip,
        " ",
        /* @__PURE__ */ jsxRuntimeExports.jsx("kbd", { children: "esc" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "kurs-intro-skip-touch", children: intro.skipTouch })
    ] })
  ] });
}
function RobotFigure({ className, arms = false }) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("svg", { className, viewBox: "0 0 64 64", focusable: "false", "aria-hidden": "true", children: [
    arms && /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { className: "kurs-bot-arms", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("path", { className: "kurs-bot-arm is-left", d: "M8 36c-6-2-9-8-8-15" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("path", { className: "kurs-bot-arm is-right", d: "M56 36c6-2 9-8 8-15" })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("line", { className: "kurs-bot-antenna", x1: "32", y1: "4", x2: "32", y2: "13" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { className: "kurs-bot-light", cx: "32", cy: "4", r: "3.5" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { className: "kurs-bot-head", x: "7", y: "13", width: "50", height: "40", rx: "9" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { className: "kurs-bot-dot", cx: "15", cy: "20", r: "2" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { className: "kurs-bot-screen", x: "13", y: "25", width: "38", height: "22", rx: "5" }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { className: "kurs-bot-eyes", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { x: "21", y: "29", width: "6", height: "7", rx: "2" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { x: "37", y: "29", width: "6", height: "7", rx: "2" })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("path", { className: "kurs-bot-brows", d: "M19 26l9 3M45 26l-9 3" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("path", { className: "kurs-bot-smile", d: "M25 40q7 6 14 0" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { className: "kurs-bot-mouth", x: "26", y: "39.5", width: "12", height: "3", rx: "1.5" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("path", { className: "kurs-bot-feet", d: "M20 53v6M44 53v6" })
  ] });
}
const focusOnMount = (el) => el?.focus();
function WaitlistForm({ id }) {
  const [status, setStatus] = reactExports.useState("idle");
  const [error, setError] = reactExports.useState("");
  const [errorCode, setErrorCode] = reactExports.useState("");
  const errId = `${id}-error`;
  async function onSubmit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    setStatus("sending");
    setError("");
    setErrorCode("");
    try {
      const r = await joinCourseWaitlist({
        data: {
          email: String(data.get("email") || ""),
          name: String(data.get("name") || ""),
          goal: String(data.get("goal") || ""),
          level: String(data.get("level") || ""),
          hp: String(data.get("website") || "")
        }
      });
      if (r.ok) {
        setStatus("sent");
        form.reset();
      } else {
        setStatus("error");
        setError(waitlistErrorText(r.error));
        setErrorCode(r.error);
      }
    } catch (err) {
      console.error("[kurs] waitlist submit failed", err);
      setStatus("error");
      setError(signup.errors.other);
    }
  }
  if (status === "sent") {
    return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "kurs-form-done", role: "status", tabIndex: -1, ref: focusOnMount, children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "kurs-form-done-title", children: signup.done }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { children: signup.doneNext }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("ul", { children: freeStart.links.map((l) => /* @__PURE__ */ jsxRuntimeExports.jsx("li", { children: /* @__PURE__ */ jsxRuntimeExports.jsx("a", { href: l.href, children: l.label }) }, l.href)) })
    ] });
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("form", { className: "kurs-form", onSubmit, "aria-describedby": `${id}-note`, children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "kurs-form-row", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "kurs-field", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: signup.nameLabel }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("input", { name: "name", type: "text", autoComplete: "given-name", maxLength: 80 })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "kurs-field", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: signup.emailLabel }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "input",
          {
            name: "email",
            type: "email",
            autoComplete: "email",
            required: true,
            maxLength: 254,
            "aria-invalid": errorCode === "bad-email" || void 0,
            "aria-describedby": errorCode === "bad-email" ? errId : void 0
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "fieldset",
      {
        className: "kurs-choice",
        "aria-invalid": errorCode === "bad-goal" || void 0,
        "aria-describedby": errorCode === "bad-goal" ? errId : void 0,
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("legend", { children: signup.goalLabel }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "kurs-choice-grid", children: Object.entries(GOALS).map(([value, label]) => /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "kurs-chip", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("input", { type: "radio", name: "goal", value, required: true }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: label })
          ] }, value)) })
        ]
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("fieldset", { className: "kurs-choice", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("legend", { children: signup.levelLabel }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "kurs-choice-grid", children: Object.entries(LEVELS).map(([value, label]) => /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "kurs-chip", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("input", { type: "radio", name: "level", value }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: label })
      ] }, value)) })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "kurs-hp", "aria-hidden": "true", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { children: [
      "Strona www",
      /* @__PURE__ */ jsxRuntimeExports.jsx("input", { name: "website", type: "text", tabIndex: -1, autoComplete: "off" })
    ] }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "kurs-dance", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "button",
        {
          className: "kurs-btn",
          type: "submit",
          disabled: status === "sending",
          "data-thread": "end",
          children: status === "sending" ? signup.sending : CTA
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "kurs-dancer", "aria-hidden": "true", children: /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "kurs-dancer-y", children: /* @__PURE__ */ jsxRuntimeExports.jsx(RobotFigure, { className: "kurs-dancer-body", arms: true }) }) })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { id: `${id}-note`, className: "kurs-form-note", children: [
      signup.text,
      " ",
      /* @__PURE__ */ jsxRuntimeExports.jsx(Link, { to: "/polityka-prywatnosci", children: signup.privacy })
    ] }),
    status === "error" && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { id: errId, className: "kurs-form-error", role: "alert", children: error })
  ] });
}
function pathProgress(top, height, viewportH, anchor = 0.6) {
  if (height <= 0) return 1;
  const p = (viewportH * anchor - top) / height;
  return Math.min(1, Math.max(0, p));
}
function trackProgress(block, steps, env, anchor = 0.6, onProgress) {
  const set = (progress) => {
    block.style.setProperty("--p", progress.toFixed(4));
    onProgress?.(progress);
    const line = progress * block.offsetHeight;
    for (const step of steps) step.toggleAttribute("data-reached", step.offsetTop <= line + 1);
  };
  if (env.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    set(1);
    return () => {
    };
  }
  let frame = 0;
  const update = () => {
    frame = 0;
    const rect = block.getBoundingClientRect();
    set(pathProgress(rect.top, rect.height, env.innerHeight, anchor));
  };
  const schedule = () => {
    if (!frame) frame = env.requestAnimationFrame(update);
  };
  update();
  env.addEventListener("scroll", schedule, { passive: true });
  env.addEventListener("resize", schedule);
  block.addEventListener("transitionend", schedule);
  const observer = new env.ResizeObserver(schedule);
  observer.observe(block);
  return () => {
    observer.disconnect();
    env.cancelAnimationFrame(frame);
    env.removeEventListener("scroll", schedule);
    env.removeEventListener("resize", schedule);
    block.removeEventListener("transitionend", schedule);
  };
}
function useScrollProgress(ref, stepSelector, anchor = 0.6) {
  reactExports.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    return trackProgress(el, [...el.querySelectorAll(stepSelector)], window, anchor);
  }, [ref, stepSelector, anchor]);
}
function sectionAt(tops, y) {
  let at = -1;
  for (let i = 0; i < tops.length; i++) {
    if (tops[i] <= y) at = i;
    else break;
  }
  return at;
}
function typedLength(text, elapsedMs, msPerChar) {
  if (msPerChar <= 0) return text.length;
  return Math.min(text.length, Math.max(0, Math.floor(elapsedMs / msPerChar)));
}
const BOT_MS_PER_CHAR = 20;
function revealDelay(line, msPerChar) {
  if (!line || msPerChar <= 0) return 0;
  return line.length * msPerChar + 150;
}
function sectionsToReveal(order, current) {
  const i = order.indexOf(current);
  return i < 0 ? [] : order.slice(0, i + 1);
}
function aheadOfThread(order, tipIndex, readerIndex) {
  if (readerIndex < tipIndex + 2 || readerIndex < 0) return [];
  return order.slice(0, Math.min(readerIndex, order.length - 1) + 1);
}
const BOT_OUT_AT = 0.3;
const BOT_IN_AT = 0.45;
const PHONE_BOT_IN_PX = 40;
function botOut(s) {
  if (s.phone && s.termBottom > s.viewHeight - (s.wasOut ? PHONE_BOT_IN_PX : 0)) return true;
  if (s.termBottom < s.viewHeight * (s.wasOut ? BOT_IN_AT : BOT_OUT_AT)) return true;
  if (s.termBottom <= s.viewHeight) return false;
  return s.rewinding && s.tipY !== null && s.tipY > s.termBottom + 24;
}
const FLICK_SPEED = 2.5;
const FLICK_WINDOW = 250;
function isFlick(dy, dt) {
  if (dt <= 0) return Math.abs(dy) > 0;
  return Math.abs(dy) / dt > FLICK_SPEED;
}
const FOLLOW_EASE_MS = 260;
const FOLLOW_MAX_SPEED = 1;
const FOLLOW_MAX_DT = 32;
function followStep(cur, target, dtMs) {
  const dt = Math.min(Math.max(dtMs, 0), FOLLOW_MAX_DT);
  const k = 1 - Math.exp(-dt / FOLLOW_EASE_MS);
  let dx = (target.x - cur.x) * k;
  let dy = (target.y - cur.y) * k;
  const len = Math.hypot(dx, dy);
  const max = FOLLOW_MAX_SPEED * dt;
  if (len > max) {
    dx *= max / len;
    dy *= max / len;
  }
  return { x: cur.x + dx, y: cur.y + dy };
}
const SAY_LEFT_AT = 0.6;
const SAY_RIGHT_AT = 0.4;
function bubbleOnLeft(wasLeft, centerX, viewWidth) {
  if (wasLeft) return centerX > viewWidth * SAY_RIGHT_AT;
  return centerX > viewWidth * SAY_LEFT_AT;
}
const REWIND_PX = 40;
const FORWARD_PX = 8;
function nextDirection(d, length) {
  if (!d.rewinding) {
    if (length < d.extreme - REWIND_PX) return { rewinding: true, extreme: length };
    return { rewinding: false, extreme: Math.max(d.extreme, length) };
  }
  if (length > d.extreme + FORWARD_PX) return { rewinding: false, extreme: length };
  return { rewinding: true, extreme: Math.min(d.extreme, length) };
}
function stopState(prev, at, length, rewinding) {
  const lit = at <= length + 0.5;
  if (lit) return { lit, eaten: false };
  return { lit, eaten: prev.eaten || rewinding && prev.lit };
}
function bitePoint(at, box) {
  const pct = (v, size) => size > 0 ? Math.round(Math.min(92, Math.max(8, v / size * 100))) : 50;
  return { x: pct(at.x - box.left, box.width), y: pct(at.y - box.top, box.height) };
}
const EAT_ABOVE_BOTTOM_PX = 48;
function aimLength(s) {
  if (s.prev === null) return s.rewinding ? s.eating : s.reading;
  return s.rewinding ? Math.min(s.prev, s.eating) : Math.max(s.prev, s.reading);
}
function createFlow(env, paint, { speed, instant, catchUp = 4 }) {
  let target = 0;
  let drawn = 0;
  let frame = 0;
  let last = 0;
  const step = (now) => {
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1e3));
    last = now;
    const gap = target - drawn;
    const max = Math.max(speed, Math.abs(gap) * catchUp) * dt;
    drawn = instant || Math.abs(gap) <= max ? target : drawn + Math.sign(gap) * max;
    paint(drawn);
    frame = drawn === target ? 0 : env.requestAnimationFrame(step);
  };
  return {
    aim(length) {
      target = length;
      if (frame || drawn === target) return;
      last = env.now();
      frame = env.requestAnimationFrame(step);
    },
    drawn: () => drawn,
    reset(length) {
      drawn = length;
      paint(drawn);
    },
    stop() {
      env.cancelAnimationFrame(frame);
      frame = 0;
    }
  };
}
const dist = (a, b) => Math.hypot(b.x - a.x, b.y - a.y);
const dir = (a, b) => {
  const l = dist(a, b) || 1;
  return { x: (b.x - a.x) / l, y: (b.y - a.y) / l };
};
const r1 = (n) => Math.round(n * 10) / 10;
function buildThreadPath(points, radius = 16) {
  const pieces = [];
  const vertexLengths = [];
  if (points.length === 0) return { d: "", total: 0, pieces, vertexLengths };
  let d = `M${r1(points[0].x)} ${r1(points[0].y)}`;
  let cursor = points[0];
  let total = 0;
  vertexLengths.push(0);
  const line = (to) => {
    const length = dist(cursor, to);
    if (length > 0) {
      pieces.push({ kind: "line", from: cursor, to, start: total, length });
      d += ` L${r1(to.x)} ${r1(to.y)}`;
      total += length;
    }
    cursor = to;
  };
  for (let i = 1; i < points.length; i++) {
    const p = points[i];
    const next = points[i + 1];
    if (!next) {
      line(p);
      vertexLengths.push(total);
      break;
    }
    const u = dir(points[i - 1], p);
    const v = dir(p, next);
    const turn = u.x * v.y - u.y * v.x;
    const same = (q) => q !== void 0 && q.x === p.x && q.y === p.y;
    const junction = same(points[i + 2]) || same(points[i - 2]);
    if (Math.abs(turn) < 0.5 || junction) {
      line(p);
      vertexLengths.push(total);
      continue;
    }
    const r = Math.min(radius, dist(points[i - 1], p) / 2, dist(p, next) / 2);
    const a = { x: p.x - u.x * r, y: p.y - u.y * r };
    const b = { x: p.x + v.x * r, y: p.y + v.y * r };
    line(a);
    const center = { x: a.x + v.x * r, y: a.y + v.y * r };
    const a0 = Math.atan2(a.y - center.y, a.x - center.x);
    const a1 = a0 + (turn > 0 ? Math.PI / 2 : -Math.PI / 2);
    const length = Math.PI / 2 * r;
    pieces.push({ kind: "arc", center, radius: r, a0, a1, from: a, to: b, start: total, length });
    d += ` A${r1(r)} ${r1(r)} 0 0 ${turn > 0 ? 1 : 0} ${r1(b.x)} ${r1(b.y)}`;
    vertexLengths.push(total + length / 2);
    total += length;
    cursor = b;
  }
  return { d, total, pieces, vertexLengths };
}
function pointOn(piece, t) {
  if (piece.kind === "line") {
    return {
      x: piece.from.x + (piece.to.x - piece.from.x) * t,
      y: piece.from.y + (piece.to.y - piece.from.y) * t
    };
  }
  const a = piece.a0 + (piece.a1 - piece.a0) * t;
  return {
    x: piece.center.x + piece.radius * Math.cos(a),
    y: piece.center.y + piece.radius * Math.sin(a)
  };
}
function pointAtLength(path, length) {
  const { pieces } = path;
  if (pieces.length === 0) return { x: 0, y: 0 };
  const l = Math.min(Math.max(length, 0), path.total);
  const piece = pieces.find((p) => l <= p.start + p.length) ?? pieces[pieces.length - 1];
  return pointOn(piece, piece.length ? (l - piece.start) / piece.length : 0);
}
function lengthAtY(path, y) {
  let reached = 0;
  for (const p of path.pieces) {
    const endY = p.to.y;
    if (endY <= y) {
      reached = p.start + p.length;
      continue;
    }
    if (p.from.y >= y) break;
    if (p.kind === "line") return p.start + p.length * ((y - p.from.y) / (endY - p.from.y));
    let lo = 0;
    let hi = 1;
    for (let i = 0; i < 20; i++) {
      const mid = (lo + hi) / 2;
      if (pointOn(p, mid).y < y) lo = mid;
      else hi = mid;
    }
    return p.start + p.length * hi;
  }
  return reached;
}
const SECTION_BAND = 30;
const cx = (b) => b.left + b.width / 2;
const cy = (b) => b.top + b.height / 2;
function groupStops(stops) {
  const groups = [];
  stops.forEach((s, i) => {
    const last = groups.at(-1);
    const prev = last ? stops[last.stops[last.stops.length - 1]] : void 0;
    const sameSection = prev !== void 0 && prev.section === s.section;
    if (last?.kind === "cross" && s.kind === "cross" && sameSection) {
      const rowY = cy(stops[last.stops[0]]);
      if (Math.abs(cy(s) - rowY) < Math.min(s.height, stops[last.stops[0]].height) / 2) {
        last.stops.push(i);
        return;
      }
    }
    if (last?.kind === "pass" && s.kind === "pass" && sameSection && Math.abs(cx(s) - cx(prev)) < 3) {
      last.stops.push(i);
      return;
    }
    groups.push({ kind: s.kind, stops: [i] });
  });
  return groups;
}
class Router {
  constructor(layout) {
    this.layout = layout;
    this.points = [{ x: layout.left, y: 0 }];
    this.arrivals = new Array(layout.stops.length).fill(0);
    const src = layout.source;
    if (src) {
      this.points[0] = { x: src.x, y: Math.min(src.y, 0) };
      this.across(src.gutter);
      this.side = null;
    }
  }
  layout;
  points;
  arrivals;
  /** null = in a column of markers, not in a lane */
  side = "L";
  /** bottom of what the line last went through in the current section; -1 = nothing yet */
  lastBottom = -1;
  lastSection = -1;
  lane(side) {
    return side === "L" ? this.layout.left : this.layout.right;
  }
  nearest(x) {
    return Math.abs(x - this.layout.left) <= Math.abs(x - this.layout.right) ? "L" : "R";
  }
  here() {
    return this.points[this.points.length - 1];
  }
  inLane() {
    return this.side !== null && this.here().x === this.lane(this.side);
  }
  to(x, y) {
    const p = this.here();
    if (p.x !== x || p.y !== y) this.points.push({ x, y });
  }
  down(y) {
    this.to(this.here().x, Math.max(this.here().y, y));
  }
  across(x) {
    this.to(x, this.here().y);
  }
  arrive(stop, x, y) {
    this.to(x, y);
    this.arrivals[stop] = this.points.length - 1;
  }
  /** onto a lane, switching at height `band` (never up, never below `max`) */
  toLane(want, band, max) {
    if (this.side === want && this.here().x === this.lane(want)) return;
    this.down(Math.min(Math.max(band, this.here().y), max));
    this.across(this.lane(want));
    this.side = want;
  }
  /** the empty band before a group: the section's top padding, or the gap after the last element */
  bandBefore(stops) {
    const first = stops[0];
    const top = Math.min(...stops.map((s) => s.top));
    if (first.section !== this.lastSection || this.lastBottom < 0) {
      return (this.layout.sectionTops[first.section] ?? top) + SECTION_BAND;
    }
    return (this.lastBottom + top) / 2;
  }
  /** through a row of cards, from the current lane (or the lane nearer the line) to the other one */
  crossRow(ids) {
    const stops = this.layout.stops;
    const row = ids.map((i) => stops[i]);
    const rowY = row.reduce((sum, s) => sum + cy(s), 0) / row.length;
    const from = this.inLane() ? this.side : this.nearest(this.here().x);
    this.toLane(from, this.bandBefore(row), rowY);
    this.down(rowY);
    const order = [...ids].sort(
      (a, b) => from === "L" ? stops[a].left - stops[b].left : stops[b].left - stops[a].left
    );
    for (const i of order) {
      const s = stops[i];
      this.arrive(i, from === "L" ? s.left : s.left + s.width, rowY);
    }
    this.side = from === "L" ? "R" : "L";
    this.across(this.lane(this.side));
    this.lastBottom = Math.max(...row.map((s) => s.top + s.height));
  }
  /** down through a column of markers, to the end of the column */
  passColumn(ids) {
    const stops = this.layout.stops;
    const first = stops[ids[0]];
    const x = cx(first);
    this.toLane(this.nearest(x), this.bandBefore([first]), cy(first));
    this.down(cy(first));
    for (const i of ids) this.arrive(i, x, cy(stops[i]));
    const last = stops[ids[ids.length - 1]];
    this.down(first.columnBottom ?? last.top + last.height);
    this.lastBottom = this.here().y;
    this.side = null;
  }
  /** into one element's middle; back to the lane unless the line ends there */
  branch(id, ends) {
    const s = this.layout.stops[id];
    const want = this.nearest(cx(s));
    this.toLane(want, this.bandBefore([s]), cy(s));
    this.down(cy(s));
    this.arrive(id, cx(s), cy(s));
    if (ends) return;
    this.across(this.lane(want));
    this.lastBottom = s.top + s.height;
  }
  /** after the last element: out of a column if in one, then down to the bottom */
  finish() {
    if (this.side === null) {
      this.side = this.nearest(this.here().x);
      this.across(this.lane(this.side));
    }
    this.down(this.layout.height);
  }
}
function routeThread(layout) {
  const r = new Router(layout);
  for (const g of groupStops(layout.stops)) {
    if (g.kind === "cross") r.crossRow(g.stops);
    else if (g.kind === "pass") r.passColumn(g.stops);
    else r.branch(g.stops[0], g.kind === "end");
    r.lastSection = layout.stops[g.stops[0]].section;
    if (g.kind === "end") return { points: r.points, arrivals: r.arrivals };
  }
  r.finish();
  return { points: r.points, arrivals: r.arrivals };
}
function onPage(box, pageWidth) {
  const middle = box.left + box.width / 2;
  return middle > 0 && middle < pageWidth;
}
function pageOffset(el) {
  let left = 0;
  let top = 0;
  let node = el;
  while (node) {
    left += node.offsetLeft;
    top += node.offsetTop;
    node = node.offsetParent;
  }
  return { left, top };
}
const ANCHOR = 0.8;
const LANE_GAP = 24;
const FLOW_SPEED = 2600;
const SECTION = ":scope > .kurs-section";
const KINDS = ["cross", "pass", "tap", "end"];
function measureSource(source, host, leftLane) {
  const h = pageOffset(host);
  const s = pageOffset(source);
  const out = source.querySelector("[data-thread-out]");
  const outTop = out ? pageOffset(out).top + out.offsetHeight / 2 : s.top + source.offsetHeight - 24;
  const left = s.left - h.left;
  return {
    x: left + Math.min(40, source.offsetWidth / 4),
    y: outTop - h.top,
    gutter: Math.max(leftLane, left - LANE_GAP)
  };
}
function boxWithin(el, host) {
  let left = 0;
  let top = 0;
  let node = el;
  while (node && node !== host) {
    left += node.offsetLeft;
    top += node.offsetTop;
    node = node.offsetParent;
  }
  left -= el.closest("[data-swipe]")?.scrollLeft ?? 0;
  return { left, top, width: el.offsetWidth, height: el.offsetHeight };
}
function measure(host, source) {
  const sections = [...host.querySelectorAll(SECTION)];
  const width = host.offsetWidth;
  const height = host.offsetHeight;
  const wrap = sections[0]?.querySelector(".kurs-wrap");
  let left = 8;
  let right = width - 8;
  if (wrap) {
    const cs = getComputedStyle(wrap);
    const box = boxWithin(wrap, host);
    left = Math.max(8, box.left + parseFloat(cs.paddingLeft) - LANE_GAP);
    right = Math.min(width - 8, box.left + box.width - parseFloat(cs.paddingRight) + LANE_GAP);
  }
  const els = [...host.querySelectorAll("[data-thread]")].filter(
    // displayed, and on the page across (not a card waiting off screen in a swiped row)
    (el) => el.offsetParent !== null && onPage(boxWithin(el, host), width)
  );
  const stops = els.map((el) => {
    const kind = el.dataset.thread;
    const column = el.closest("[data-thread-column]");
    const colBox = column ? boxWithin(column, host) : null;
    return {
      ...boxWithin(el, host),
      kind: KINDS.includes(kind) ? kind : "tap",
      section: sections.findIndex((s) => s.contains(el)),
      columnBottom: colBox ? colBox.top + colBox.height : void 0
    };
  });
  const route = routeThread({
    left,
    right,
    height,
    sectionTops: sections.map((s) => s.offsetTop),
    stops,
    source: source ? measureSource(source, host, left) : void 0
  });
  const path = buildThreadPath(route.points);
  els.forEach((el, i) => {
    const bite = bitePoint(route.points[route.arrivals[i]] ?? { x: 0, y: 0 }, stops[i]);
    el.style.setProperty("--bite-x", `${bite.x}%`);
    el.style.setProperty("--bite-y", `${bite.y}%`);
  });
  return {
    path,
    width,
    height,
    stops: els.map((el, i) => ({ el, at: path.vertexLengths[route.arrivals[i]] ?? 0 })),
    sectionTops: sections.map((s) => s.offsetTop),
    sectionIds: sections.map((s) => s.getAttribute("aria-labelledby"))
  };
}
function PageThread({
  host,
  source,
  ready = true,
  onSection,
  onRewind,
  onLight
}) {
  const [geo, setGeo] = reactExports.useState(null);
  const fill = reactExports.useRef(null);
  const tip = reactExports.useRef(null);
  const geoRef = reactExports.useRef(null);
  const reshape = reactExports.useRef(null);
  const readyRef = reactExports.useRef(ready);
  const onSectionRef = reactExports.useRef(onSection);
  const onRewindRef = reactExports.useRef(onRewind);
  const onLightRef = reactExports.useRef(onLight);
  reactExports.useEffect(() => {
    const el = host.current;
    if (!el) return;
    let drawing = null;
    let dir2 = { rewinding: false, extreme: 0 };
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let rewinding = false;
    let reader = { rewinding: false, extreme: 0 };
    let turnedBack = false;
    let target = null;
    const syncEating = () => {
      const back = dir2.rewinding && reader.rewinding;
      if (back === rewinding) return;
      rewinding = back;
      el.toggleAttribute("data-rewind", back);
    };
    const bot = el.closest(".kurs-page")?.querySelector(".kurs-bot") ?? null;
    const paint = (len) => {
      const g = geoRef.current;
      if (!g) return;
      if (fill.current) fill.current.style.strokeDashoffset = `${g.path.total - len}`;
      const at = pointAtLength(g.path, len);
      tip.current?.setAttribute("transform", `translate(${at.x.toFixed(1)} ${at.y.toFixed(1)})`);
      const box = el.getBoundingClientRect();
      bot?.style.setProperty("--tip-x", `${Math.round(box.left + at.x)}px`);
      bot?.style.setProperty("--tip-y", `${Math.round(box.top + at.y)}px`);
      dir2 = still ? { rewinding: false, extreme: len } : nextDirection(dir2, len);
      syncEating();
      for (const s of g.stops) {
        const prev = { lit: s.el.hasAttribute("data-lit"), eaten: s.el.hasAttribute("data-eaten") };
        const next = stopState(prev, s.at, rewinding ? len : dir2.extreme, rewinding);
        if (prev.lit !== next.lit) s.el.toggleAttribute("data-lit", next.lit);
        if (next.lit && !prev.lit && !prev.eaten && !rewinding) onLightRef.current?.(s.el);
        if (prev.eaten !== next.eaten) s.el.toggleAttribute("data-eaten", next.eaten);
      }
      const i = sectionAt(g.sectionTops, at.y);
      const id = len > 0 && i >= 0 ? g.sectionIds[i] : null;
      if (id !== drawing) {
        drawing = id;
        onSectionRef.current?.(id);
      }
    };
    const flow = createFlow(
      {
        requestAnimationFrame: (cb) => window.requestAnimationFrame(cb),
        cancelAnimationFrame: (id) => window.cancelAnimationFrame(id),
        now: () => performance.now()
      },
      paint,
      {
        speed: FLOW_SPEED,
        instant: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
        // far behind (a fast scroll) it catches up quickly, so the reader is not left waiting
        catchUp: 8
      }
    );
    let progress = 0;
    const aim = () => {
      const g = geoRef.current;
      if (!g) return;
      if (!readyRef.current) {
        target = null;
        flow.aim(0);
        return;
      }
      const reading = lengthAtY(g.path, progress * g.height);
      const bottom = window.innerHeight - EAT_ABOVE_BOTTOM_PX - el.getBoundingClientRect().top;
      const eating = lengthAtY(g.path, Math.min(g.height, Math.max(0, bottom)));
      reader = still ? reader : nextDirection(reader, window.scrollY);
      if (reader.rewinding !== turnedBack) {
        turnedBack = reader.rewinding;
        onRewindRef.current?.(turnedBack);
      }
      syncEating();
      target = still ? reading : aimLength({ reading, eating, prev: target, rewinding: reader.rewinding });
      flow.aim(target);
    };
    reshape.current = () => {
      const g = geoRef.current;
      if (!g) return;
      flow.reset(Math.min(flow.drawn(), g.path.total));
      target = null;
      aim();
    };
    let measureFrame = 0;
    const remeasure = () => {
      cancelAnimationFrame(measureFrame);
      measureFrame = requestAnimationFrame(() => setGeo(measure(el, source?.current ?? null)));
    };
    remeasure();
    const ro = new ResizeObserver(remeasure);
    ro.observe(el);
    if (source?.current) ro.observe(source.current);
    const rows = [...el.querySelectorAll("[data-swipe]")];
    rows.forEach((row) => row.addEventListener("scrollend", remeasure));
    const stop = trackProgress(
      el,
      [...el.querySelectorAll(SECTION)],
      window,
      ANCHOR,
      (p) => {
        progress = p;
        aim();
      }
    );
    const unbite = (e) => {
      e.target?.closest("[data-eaten]")?.removeAttribute("data-eaten");
    };
    el.addEventListener("click", unbite);
    return () => {
      el.removeEventListener("click", unbite);
      stop();
      ro.disconnect();
      rows.forEach((row) => row.removeEventListener("scrollend", remeasure));
      flow.stop();
      cancelAnimationFrame(measureFrame);
      reshape.current = null;
    };
  }, [host, source]);
  reactExports.useEffect(() => {
    onSectionRef.current = onSection;
    onRewindRef.current = onRewind;
    onLightRef.current = onLight;
  }, [onSection, onRewind, onLight]);
  reactExports.useEffect(() => {
    readyRef.current = ready;
    reshape.current?.();
  }, [ready]);
  reactExports.useEffect(() => {
    geoRef.current = geo;
    host.current?.toggleAttribute("data-drawn", geo !== null);
    reshape.current?.();
  }, [geo, host]);
  if (!geo) return null;
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "svg",
    {
      className: "kurs-thread-svg",
      "aria-hidden": "true",
      focusable: "false",
      width: geo.width,
      height: geo.height,
      viewBox: `0 0 ${geo.width} ${geo.height}`,
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("path", { className: "kurs-thread-track", d: geo.path.d }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "path",
          {
            className: "kurs-thread-fill",
            d: geo.path.d,
            ref: fill,
            style: { strokeDasharray: `${geo.path.total}`, strokeDashoffset: `${geo.path.total}` }
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { className: "kurs-thread-tip", ref: tip, r: 6 })
      ]
    }
  );
}
function swipeIndex(row, count) {
  if (count <= 1) return 0;
  const room = row.scrollWidth - row.clientWidth;
  if (room <= 0) return 0;
  const share = Math.min(Math.max(row.scrollLeft / room, 0), 1);
  return Math.round(share * (count - 1));
}
function SwipeDots({ label }) {
  const host = reactExports.useRef(null);
  const [state, setState] = reactExports.useState({ count: 0, at: 0 });
  reactExports.useEffect(() => {
    const row = host.current?.previousElementSibling;
    if (!(row instanceof HTMLElement) || !row.hasAttribute("data-swipe")) {
      console.warn("SwipeDots: no [data-swipe] row right before it", host.current);
      return;
    }
    let frame = 0;
    const read = () => {
      frame = 0;
      const scrolls = row.scrollWidth > row.clientWidth + 1;
      const count2 = scrolls ? row.children.length : 0;
      setState({ count: count2, at: swipeIndex(row, count2) });
    };
    const soon = () => {
      if (!frame) frame = requestAnimationFrame(read);
    };
    read();
    row.addEventListener("scroll", soon, { passive: true });
    window.addEventListener("resize", soon);
    return () => {
      row.removeEventListener("scroll", soon);
      window.removeEventListener("resize", soon);
      cancelAnimationFrame(frame);
    };
  }, []);
  const { count, at } = state;
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "div",
    {
      ref: host,
      className: "kurs-swipe-dots",
      "aria-hidden": "true",
      "data-at-end": count > 0 && at === count - 1 ? "" : void 0,
      children: [
        Array.from({ length: count }, (_, i) => /* @__PURE__ */ jsxRuntimeExports.jsx("i", { "data-on": i === at ? "" : void 0 }, i)),
        count > 0 && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "kurs-swipe-label", children: label })
      ]
    }
  );
}
function layoutBox(el) {
  const { left, top } = pageOffset(el);
  const y = top - window.scrollY;
  return {
    top: y,
    left: left - window.scrollX,
    width: el.offsetWidth,
    height: el.offsetHeight,
    bottom: y + el.offsetHeight
  };
}
const LINGER_MS = 3200;
function ThreadBot({
  line,
  terminalId,
  mood = null
}) {
  const [terminalGone, setTerminalGone] = reactExports.useState(false);
  const [typed, setTyped] = reactExports.useState(0);
  const [quiet, setQuiet] = reactExports.useState(false);
  const bot = reactExports.useRef(null);
  reactExports.useEffect(() => {
    const term = document.getElementById(terminalId);
    if (!term) return;
    let frame = 0;
    let out = false;
    const phone = window.matchMedia(`(max-width: ${PHONE_MAX_WIDTH}px)`);
    const check = () => {
      frame = 0;
      const r = layoutBox(term);
      const thread = document.querySelector(".kurs-thread");
      const tip = parseFloat(bot.current?.style.getPropertyValue("--tip-y") ?? "");
      out = botOut({
        termBottom: r.bottom,
        phone: phone.matches,
        viewHeight: window.innerHeight,
        rewinding: thread?.hasAttribute("data-rewind") ?? false,
        tipY: Number.isFinite(tip) ? tip : null,
        wasOut: out
      });
      term.toggleAttribute("data-bot-out", out);
      setTerminalGone(out);
      const el = bot.current;
      if (el) {
        const cx2 = r.left + r.width / 2;
        const cy2 = Math.min(Math.max(r.top + r.height / 2, -40), window.innerHeight);
        el.style.setProperty("--jump-x", `${Math.round(cx2 - (window.innerWidth - 52))}px`);
        el.style.setProperty("--jump-y", `${Math.round(cy2 - (window.innerHeight - 52))}px`);
      }
    };
    const soon = () => {
      if (document.hidden) return;
      if (!frame) frame = requestAnimationFrame(check);
    };
    check();
    const tick = window.setInterval(soon, 300);
    window.addEventListener("scroll", soon, { passive: true });
    window.addEventListener("resize", soon);
    return () => {
      window.clearInterval(tick);
      window.removeEventListener("scroll", soon);
      window.removeEventListener("resize", soon);
      cancelAnimationFrame(frame);
    };
  }, [terminalId]);
  reactExports.useEffect(() => {
    const el = bot.current;
    if (!el) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let last = 0;
    let cur = { x: 0, y: 0 };
    let sayLeft = false;
    const step = (now) => {
      frame = 0;
      const dt = last ? now - last : 16;
      last = now;
      const thread = document.querySelector(".kurs-thread");
      const eating = !still.matches && el.hasAttribute("data-shown") && thread?.hasAttribute("data-rewind") === true;
      const half = el.offsetWidth / 2;
      const cx2 = el.offsetLeft + half;
      const cy2 = el.offsetTop + el.offsetHeight / 2;
      const viewW = document.documentElement.clientWidth;
      let target = { x: 0, y: 0 };
      if (eating) {
        const tx = parseFloat(el.style.getPropertyValue("--tip-x"));
        const ty = parseFloat(el.style.getPropertyValue("--tip-y"));
        if (Number.isFinite(tx) && Number.isFinite(ty)) {
          const x = Math.min(Math.max(tx, 8 + half), viewW - 8 - half);
          const y = Math.min(Math.max(ty, 46), window.innerHeight - 46);
          target = { x: x - cx2, y: y - cy2 };
        }
      }
      cur = followStep(cur, target, dt);
      el.style.translate = `${cur.x.toFixed(1)}px ${cur.y.toFixed(1)}px`;
      const at = cx2 + cur.x;
      sayLeft = eating && bubbleOnLeft(sayLeft, at, viewW);
      if (el.hasAttribute("data-say-left") !== sayLeft)
        el.toggleAttribute("data-say-left", sayLeft);
      const room = sayLeft ? at - half - 22 : viewW - at - half - 22;
      el.style.setProperty("--say-room", `${Math.max(Math.round(room), 120)}px`);
      const settled = Math.hypot(target.x - cur.x, target.y - cur.y) < 0.5;
      if (eating || !settled) frame = requestAnimationFrame(step);
      else last = 0;
    };
    const kick = () => {
      if (!frame) frame = requestAnimationFrame(step);
    };
    kick();
    const tick = window.setInterval(kick, 300);
    window.addEventListener("scroll", kick, { passive: true });
    return () => {
      window.clearInterval(tick);
      window.removeEventListener("scroll", kick);
      cancelAnimationFrame(frame);
    };
  }, []);
  reactExports.useEffect(() => {
    if (!line) return;
    const step = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : BOT_MS_PER_CHAR;
    const start = performance.now();
    let frame = 0;
    let linger = 0;
    setQuiet(false);
    const tick = () => {
      const n = typedLength(line, performance.now() - start, step);
      setTyped(n);
      if (n < line.length) frame = requestAnimationFrame(tick);
      else linger = window.setTimeout(() => setQuiet(true), LINGER_MS);
    };
    tick();
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(linger);
    };
  }, [line]);
  const shown = terminalGone && line !== null;
  const text = line ?? "";
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "div",
    {
      ref: bot,
      className: "kurs-bot",
      "data-shown": shown ? "" : void 0,
      "data-typing": shown && typed < text.length ? "" : void 0,
      "data-quiet": quiet ? "" : void 0,
      "data-mood": mood ?? void 0,
      "aria-hidden": "true",
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "kurs-bot-say", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "kurs-intro-gt", children: ">" }),
          " ",
          text.slice(0, typed),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "kurs-intro-caret" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(RobotFigure, { className: "kurs-bot-body" })
      ]
    }
  );
}
const CRAB_ROWS = [" ▐▛███▜▌", "▝▜█████▛▘", "  ▘▘ ▝▝"];
const QUADS = {
  " ": [false, false, false, false],
  "█": [true, true, true, true],
  "▐": [false, true, false, true],
  "▌": [true, false, true, false],
  "▛": [true, true, true, false],
  "▜": [true, true, false, true],
  "▝": [false, true, false, false],
  "▘": [true, false, false, false]
};
function crabPixels(rows = CRAB_ROWS) {
  const pixels = [];
  let width = 0;
  rows.forEach((row, r) => {
    [...row].forEach((ch, c) => {
      const q = QUADS[ch] ?? QUADS[" "];
      q.forEach((on, i) => {
        if (on) pixels.push({ x: c * 2 + i % 2, y: r * 2 + Math.floor(i / 2) });
      });
    });
    width = Math.max(width, [...row].length * 2);
  });
  return { pixels, width, height: rows.length * 2 };
}
function crabEyes(rows = CRAB_ROWS) {
  const eyes = [];
  [...rows[0] ?? ""].forEach((ch, c) => {
    if (ch === "▛") eyes.push({ x: c * 2 + 1, y: 1 });
    if (ch === "▜") eyes.push({ x: c * 2, y: 1 });
  });
  return eyes;
}
const CRAB_OUTFIT = {
  hat: [
    ...range(6, 11).flatMap((x) => [-4, -3].map((y) => ({ x, y }))),
    ...range(4, 13).map((x) => ({ x, y: -1 }))
  ],
  band: range(6, 11).map((x) => ({ x, y: -2 })),
  glasses: [...range(4, 7), ...range(10, 13), 8, 9].map((x) => ({ x, y: 1 })),
  shine: [
    { x: 4, y: 1 },
    { x: 10, y: 1 }
  ],
  // the bow: two wings on the chest, the knot between them
  tie: [6, 7, 10, 11].map((x) => ({ x, y: 3 })),
  knot: [8, 9].map((x) => ({ x, y: 3 }))
};
function range(from, to) {
  return Array.from({ length: to - from + 1 }, (_, i) => from + i);
}
const CELL_H = 2;
const HAT_ROWS = -Math.min(0, ...Object.values(CRAB_OUTFIT).flatMap((px) => px.map((p) => p.y)));
const CRAB = crabPixels();
const FANFARE = fanfare(24);
const CRAB_EYES = crabEyes();
const CRAB_PARTS = {
  claws: CRAB.pixels.filter((p) => p.y < 4 && (p.x <= 1 || p.x >= CRAB.width - 2)),
  legs: CRAB.pixels.filter((p) => p.y >= 4),
  body: CRAB.pixels.filter((p) => p.y < 4 && p.x > 1 && p.x < CRAB.width - 2)
};
function Pixels({ of, className }) {
  return /* @__PURE__ */ jsxRuntimeExports.jsx(jsxRuntimeExports.Fragment, { children: of.map((p) => /* @__PURE__ */ jsxRuntimeExports.jsx(
    "rect",
    {
      className,
      x: p.x,
      y: p.y * CELL_H,
      width: "1",
      height: CELL_H
    },
    `${className ?? ""}${p.x}-${p.y}`
  )) });
}
function ClaudeDancer({ origin }) {
  const [hero2, setHero] = reactExports.useState(null);
  const [mode, setMode] = reactExports.useState("portal");
  const [at, setAt] = reactExports.useState(null);
  reactExports.useEffect(() => {
    if (!origin) return;
    const el = document.querySelector(".kurs-hero");
    if (!el) return;
    setHero(el);
    const box = el.getBoundingClientRect();
    setMode(dancerMode(0));
    setAt({ x: origin.x - box.left, y: origin.y - box.top });
    let settled = false;
    const home = () => {
      if (!settled) return;
      const r = el.getBoundingClientRect();
      const badge = el.querySelector(":scope > .kurs-hero-grid .kurs-xray-hint");
      const b = badge?.getBoundingClientRect();
      const hint = b ? { left: b.left - r.left, top: b.top - r.top, width: b.width } : null;
      setAt(danceSpot({ width: r.width, height: r.height }, window.innerWidth <= 640, hint));
    };
    const settle = window.setTimeout(() => {
      settled = true;
      setMode(dancerMode(PORTAL_MS));
      home();
    }, PORTAL_MS);
    window.addEventListener("resize", home);
    return () => {
      window.clearTimeout(settle);
      window.removeEventListener("resize", home);
    };
  }, [origin]);
  if (!origin || !hero2 || !at) return null;
  return reactDomExports.createPortal(
    /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "div",
      {
        className: "kurs-dancer-crab",
        "aria-hidden": "true",
        "data-mode": mode,
        style: { transform: `translate(${Math.round(at.x)}px, ${Math.round(at.y)}px)` },
        children: [
          mode === "portal" && /* @__PURE__ */ jsxRuntimeExports.jsx(
            "div",
            {
              className: "kurs-fanfare",
              style: { "--flight": `${FANFARE_FLIGHT_MS}ms` },
              children: FANFARE.map((s, i) => /* @__PURE__ */ jsxRuntimeExports.jsx(
                "i",
                {
                  "data-tone": s.tone,
                  style: {
                    "--side": s.side,
                    "--x": `${s.x}px`,
                    "--y": `${s.y}px`,
                    "--turn": `${s.turn}deg`,
                    "--delay": `${s.delay}ms`
                  }
                },
                i
              ))
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "kurs-claude", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "svg",
            {
              viewBox: `0 ${-HAT_ROWS * CELL_H} ${CRAB.width} ${(CRAB.height + HAT_ROWS) * CELL_H}`,
              className: "kurs-claude-body",
              shapeRendering: "crispEdges",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("g", { className: "kurs-crab-claws", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Pixels, { of: CRAB_PARTS.claws }) }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { className: "kurs-crab-shell", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Pixels, { of: CRAB_PARTS.body }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Pixels, { of: CRAB_EYES, className: "kurs-crab-eye" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Pixels, { of: CRAB_OUTFIT.glasses, className: "kurs-crab-glasses" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Pixels, { of: CRAB_OUTFIT.shine, className: "kurs-crab-shine" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Pixels, { of: CRAB_OUTFIT.tie, className: "kurs-crab-tie" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Pixels, { of: CRAB_OUTFIT.knot, className: "kurs-crab-knot" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { className: "kurs-crab-hat", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(Pixels, { of: CRAB_OUTFIT.hat }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx(Pixels, { of: CRAB_OUTFIT.band, className: "kurs-crab-band" })
                  ] })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("g", { className: "kurs-claude-leg", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Pixels, { of: CRAB_PARTS.legs }) })
              ]
            }
          ) })
        ]
      }
    ),
    hero2
  );
}
const FORM_ID = "zapis";
const HERO_CTA_ID = "kurs-hero-cta";
const TERM_ID = "kurs-term";
function Typed({
  text,
  from
}) {
  return /* @__PURE__ */ jsxRuntimeExports.jsx("span", { "aria-hidden": "true", children: [...text].map((ch, i) => /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "kurs-ch", style: {
    "--c": from + i
  }, children: ch }, i)) });
}
const rise = (i) => ({
  "--rise": i
});
function SectionLabel({
  id
}) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "kurs-eyebrow", "aria-hidden": "true", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "kurs-eyebrow-n", children: sectionNumber(id) }),
    " ",
    sectionLabels[id]
  ] });
}
function Cta({
  id
}) {
  return /* @__PURE__ */ jsxRuntimeExports.jsx("a", { className: "kurs-btn", href: `#${FORM_ID}`, id, children: CTA });
}
const SKIP_KEYS = /* @__PURE__ */ new Set(["Escape", " ", "Enter", "Tab", "PageDown", "PageUp", "ArrowDown", "ArrowUp", "End", "Home"]);
let mountedBefore = false;
function KursPage() {
  const levelsRef = reactExports.useRef(null);
  useScrollProgress(levelsRef, ".kurs-level");
  const threadRef = reactExports.useRef(null);
  const termRef = reactExports.useRef(null);
  const totals = programTotals();
  const [lang] = useLang("pl");
  const [stage, setStage] = reactExports.useState("intro");
  const [live, setLive] = reactExports.useState(false);
  const [botLine, setBotLine] = reactExports.useState(null);
  const tipSection = reactExports.useRef(-1);
  const typedIds = reactExports.useRef(/* @__PURE__ */ new Set());
  const rewinding = reactExports.useRef(false);
  const surpriseTimer = reactExports.useRef(0);
  reactExports.useEffect(() => () => window.clearTimeout(surpriseTimer.current), []);
  const [botMood, setBotMood] = reactExports.useState(null);
  const moodTimer = reactExports.useRef(0);
  reactExports.useEffect(() => () => window.clearTimeout(moodTimer.current), []);
  const busyUntil = reactExports.useRef(0);
  const sayTimers = reactExports.useRef([]);
  reactExports.useEffect(() => () => sayTimers.current.forEach((t) => window.clearTimeout(t)), []);
  const onThreadRewind = reactExports.useCallback((back) => {
    const wasBack = rewinding.current;
    rewinding.current = back;
    window.clearTimeout(surpriseTimer.current);
    window.clearTimeout(moodTimer.current);
    sayTimers.current.forEach((t) => window.clearTimeout(t));
    sayTimers.current = [];
    busyUntil.current = 0;
    if (!back) {
      if (!wasBack) return;
      setBotMood("happy");
      setBotLine(threadBotChangedMind);
      busyUntil.current = performance.now() + revealDelay(threadBotChangedMind, BOT_MS_PER_CHAR) + 1500;
      moodTimer.current = window.setTimeout(() => setBotMood(null), 4e3);
      return;
    }
    setBotMood("eater");
    const fromEnd = threadRef.current?.querySelector('[data-thread="end"][data-lit]') != null;
    if (!fromEnd) {
      setBotLine(threadBotRewind);
      return;
    }
    setBotLine(threadBotSurprise);
    const still2 = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    surpriseTimer.current = window.setTimeout(() => {
      if (rewinding.current) setBotLine(threadBotRewind);
    }, revealDelay(threadBotSurprise, still2 ? 0 : BOT_MS_PER_CHAR) + 900);
  }, []);
  const onThreadSection = reactExports.useCallback((id) => {
    const host = threadRef.current;
    if (!id) setBotLine(null);
    if (!id || !host) return;
    if (!typedIds.current.has(id) && !rewinding.current) {
      typedIds.current.add(id);
      setBotLine((last) => threadBot[id] ?? last);
      sayTimers.current.forEach((t) => window.clearTimeout(t));
      sayTimers.current = [];
      busyUntil.current = performance.now() + revealDelay(threadBot[id], BOT_MS_PER_CHAR) + 700;
    }
    const sections = [...host.querySelectorAll(":scope > .kurs-section")];
    const byId = (h) => sections.find((el) => el.getAttribute("aria-labelledby") === h);
    const order = sections.map((el) => el.getAttribute("aria-labelledby") ?? "");
    tipSection.current = order.indexOf(id);
    for (const h of order.slice(0, Math.max(0, order.indexOf(id)))) typedIds.current.add(h);
    if (rewinding.current) typedIds.current.add(id);
    for (const h of sectionsToReveal(order, id)) byId(h)?.setAttribute("data-said", "");
  }, []);
  const onThreadLight = reactExports.useCallback((el) => {
    const say = el.dataset.say;
    if (!say || rewinding.current) return;
    const key = `say:${say}`;
    if (typedIds.current.has(key)) return;
    const now = performance.now();
    const at = Math.max(now, busyUntil.current);
    busyUntil.current = at + revealDelay(say, BOT_MS_PER_CHAR) + 700;
    sayTimers.current.push(window.setTimeout(() => {
      if (rewinding.current) return;
      typedIds.current.add(key);
      setBotLine(say);
    }, at - now));
  }, []);
  const [printed, setPrinted] = reactExports.useState(0);
  const heroTop = reactExports.useRef(null);
  const [bugsCaught, setBugsCaught] = reactExports.useState(0);
  const [portalAt, setPortalAt] = reactExports.useState(null);
  const onCatch = reactExports.useCallback((n, at) => {
    setBugsCaught(n);
    if (n >= BUGS.length) setPortalAt(at);
  }, []);
  const [lensTouch, setLensTouch] = reactExports.useState(false);
  const [phone, setPhone] = reactExports.useState(false);
  const heroLines = intro.heroLines;
  const swipeTab = phone ? 0 : void 0;
  const xrayCommands = reactExports.useMemo(() => heroCommands(heroLines), [heroLines]);
  const parts = builtParts(heroLines, printed);
  const heroBotLine = phone && stage === "built" && printed < heroLines.length ? heroLines[printed].cmd : null;
  const threadReady = stage === "still" || stage === "built" && printed >= heroLines.length;
  reactExports.useEffect(() => {
    const host = threadRef.current;
    if (!host || !threadReady) return;
    let frame = 0;
    let samples = [];
    const check = () => {
      frame = 0;
      const sections = [...host.querySelectorAll(":scope > .kurs-section")];
      const eye = window.innerHeight * 0.8;
      let reader = -1;
      sections.forEach((el, i) => {
        if (el.getBoundingClientRect().top < eye) reader = i;
      });
      const order = sections.map((el) => el.getAttribute("aria-labelledby") ?? "");
      for (const id of aheadOfThread(order, tipSection.current, reader)) {
        sections[order.indexOf(id)]?.setAttribute("data-said", "");
      }
      const now = performance.now();
      samples = [...samples.filter((p) => now - p.t <= FLICK_WINDOW), {
        y: window.scrollY,
        t: now
      }];
      const first = samples[0];
      if (now - first.t >= FLICK_WINDOW / 2 && isFlick(window.scrollY - first.y, now - first.t)) {
        sections.forEach((el) => {
          if (el.getBoundingClientRect().top < window.innerHeight) el.setAttribute("data-said", "");
        });
      }
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(check);
    };
    window.addEventListener("scroll", onScroll, {
      passive: true
    });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, [threadReady]);
  reactExports.useLayoutEffect(() => {
    const query = window.matchMedia(`(max-width: ${PHONE_MAX_WIDTH}px)`);
    const follow = () => setPhone(query.matches);
    follow();
    query.addEventListener("change", follow);
    return () => query.removeEventListener("change", follow);
  }, []);
  reactExports.useLayoutEffect(() => {
    const skip = shouldSkipIntro({
      reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
      hash: window.location.hash
    });
    setLive(true);
    if (skip) setStage("still");
  }, []);
  reactExports.useEffect(() => {
    const firstMount = !mountedBefore;
    mountedBefore = true;
    if (!startsAtTop({
      hash: window.location.hash,
      firstMount
    })) return;
    const top = () => {
      if (window.scrollY !== 0) window.scrollTo(0, 0);
    };
    top();
    let f2 = 0;
    const f1 = requestAnimationFrame(() => {
      top();
      f2 = requestAnimationFrame(top);
    });
    return () => {
      cancelAnimationFrame(f1);
      cancelAnimationFrame(f2);
    };
  }, []);
  const built = reactExports.useCallback(() => setStage("built"), []);
  const still = reactExports.useCallback(() => setStage("still"), []);
  const buildDone = printed >= heroLines.length;
  const animating = stage === "intro" || stage === "built" && !buildDone;
  reactExports.useEffect(() => {
    if (!animating) return;
    const onKey = (e) => {
      if (SKIP_KEYS.has(e.key)) still();
    };
    const opts = {
      passive: true
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("click", still, opts);
    window.addEventListener("wheel", still, opts);
    window.addEventListener("touchmove", still, opts);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("click", still);
      window.removeEventListener("wheel", still);
      window.removeEventListener("touchmove", still);
    };
  }, [animating, still]);
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("main", { className: "kurs-page", lang: "pl", "data-stage": stage, "data-live": live ? "" : void 0, "data-built": stage === "built" ? parts.join(" ") : void 0, "data-done": stage === "still" || buildDone ? "" : void 0, children: [
    stage === "intro" && /* @__PURE__ */ jsxRuntimeExports.jsx(KursIntro, { targetId: TERM_ID, onDone: built, onSkip: still }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "kurs-hero", ref: heroTop, children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(HeroXray, { area: heroTop, commands: xrayCommands, enabled: !animating && portalAt === null, onCatch, portal: portalAt !== null, touch: lensTouch, secret: scoreLine(0, BUGS.length, intro.lensGame) }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "kurs-guides", "aria-hidden": "true", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "is-h", style: {
          top: "22%"
        } }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "is-h", style: {
          top: "78%"
        } }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "is-v", style: {
          left: "8%"
        } }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "is-v", style: {
          left: "52%"
        } }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "is-v", style: {
          left: "92%"
        } })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "kurs-wrap kurs-hero-grid", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "kurs-hero-copy", children: [
          lang === "en" && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "kurs-lang-note", lang: "en", role: "note", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "kurs-flag", "aria-hidden": "true" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { children: polishOnly.en.title }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: polishOnly.en.text })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "kurs-edition kurs-rise", "data-part": "facts", style: rise(0), children: hero.edition }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("h1", { className: "kurs-h1 kurs-typed", "aria-label": `${hero.title} ${hero.titleMarked}`, children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Typed, { text: `${hero.title} `, from: 0 }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "kurs-mark", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Typed, { text: hero.titleMarked, from: hero.title.length + 1 }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(MarkerUnderline, {})
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "kurs-lead kurs-rise", "data-part": "facts", style: rise(0), children: hero.lead }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("ul", { className: "kurs-facts kurs-rise", "data-part": "facts", style: rise(1), "aria-label": "Kurs w liczbach", children: hero.facts.map((f) => /* @__PURE__ */ jsxRuntimeExports.jsx("li", { children: f }, f)) }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "kurs-hero-actions kurs-rise", "data-part": "actions", style: rise(0), children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Cta, { id: HERO_CTA_ID }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("a", { className: "kurs-link", href: "#program", children: hero.secondary }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(ArrowDoodle, { className: "kurs-hero-arrow" })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "kurs-hero-side", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(HeroTerminal, { id: TERM_ID, ref: termRef, title: intro.bar, lines: heroLines, running: stage === "built", onProgress: setPrinted }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "kurs-status kurs-rise", "data-part": "actions", style: rise(1), children: hero.status }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "kurs-xray-hint", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("svg", { className: "kurs-xray-hint-icon", viewBox: "0 0 24 24", "aria-hidden": "true", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: "10", cy: "10", r: "6.5" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M15 15l6 6" })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "kurs-xray-hint-fine", "aria-hidden": "true", children: intro.xrayHint }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", className: "kurs-xray-hint-touch", onClick: () => setLensTouch((on) => !on), children: lensTouch ? intro.xrayTouchOff : intro.xrayTouchOn }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { role: "status", className: "kurs-xray-score", "data-won": bugsCaught >= BUGS.length ? "" : void 0, children: bugsCaught > 0 ? scoreLine(bugsCaught, BUGS.length, intro.lensGame) : "" })
          ] })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "kurs-thread", ref: threadRef, "data-sync": threadReady ? "" : void 0, children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(PageThread, { host: threadRef, source: termRef, ready: threadReady, onSection: onThreadSection, onRewind: onThreadRewind, onLight: onThreadLight }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("section", { className: "kurs-section", "aria-labelledby": "kurs-problem", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "kurs-wrap", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(SectionLabel, { id: "problem" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { id: "kurs-problem", className: "kurs-h2", children: problem.title }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "kurs-cards3", tabIndex: swipeTab, "data-swipe": "", "aria-labelledby": "kurs-problem", children: problem.items.map((p) => /* @__PURE__ */ jsxRuntimeExports.jsxs("article", { className: "kurs-card", "data-thread": "cross", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Sketch, { name: p.icon, className: "kurs-card-icon" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { children: p.title }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { children: p.text })
        ] }, p.title)) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(SwipeDots, { label: swipeLabel })
      ] }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("section", { className: "kurs-section", "aria-labelledby": "kurs-author-h", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "kurs-wrap kurs-author", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(SectionLabel, { id: "author" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { id: "kurs-author-h", className: "kurs-h2", children: author.title }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "kurs-author-head", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("img", { className: "kurs-author-photo", "data-thread": "tap", src: author.photo, alt: author.photoAlt, width: 96, height: 96, loading: "lazy", decoding: "async" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "kurs-author-name", children: author.name })
          ] }),
          author.paragraphs.map((p) => /* @__PURE__ */ jsxRuntimeExports.jsx("p", { children: p }, p))
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("aside", { className: "kurs-voice", "aria-labelledby": "kurs-voice-h", "data-thread": "tap", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Sketch, { name: "robot", className: "kurs-card-icon" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { id: "kurs-voice-h", children: author.voice.title }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { children: author.voice.text })
        ] })
      ] }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("section", { className: "kurs-section kurs-free", "aria-labelledby": "kurs-free-h", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "kurs-wrap kurs-free-box", "data-thread": "cross", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Sketch, { name: "book", className: "kurs-free-icon" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(SectionLabel, { id: "free" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { id: "kurs-free-h", className: "kurs-h2", children: freeStart.title }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { children: freeStart.text }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "kurs-free-links", children: freeStart.links.map((l) => l.href.startsWith("/") ? /* @__PURE__ */ jsxRuntimeExports.jsx(Link, { to: l.href, className: "kurs-link", children: l.label }, l.href) : /* @__PURE__ */ jsxRuntimeExports.jsx("a", { href: l.href, className: "kurs-link", rel: "noopener", children: l.label }, l.href)) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "kurs-free-cta", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Cta, {}) })
        ] })
      ] }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("section", { className: "kurs-section kurs-anatomy", "aria-labelledby": "kurs-anatomy-h", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "kurs-wrap", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(SectionLabel, { id: "anatomy" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { id: "kurs-anatomy-h", className: "kurs-h2", children: lessonAnatomy.title }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("ol", { className: "kurs-steps", tabIndex: swipeTab, "data-swipe": "", "aria-labelledby": "kurs-anatomy-h", children: lessonAnatomy.steps.map((s, i) => /* @__PURE__ */ jsxRuntimeExports.jsxs("li", { className: "kurs-step-card", "data-thread": "cross", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Sketch, { name: ["film", "cursor", "task", "question"][i] ?? "film", className: "kurs-card-icon" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { children: s.title }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { children: s.text })
        ] }, s.title)) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(SwipeDots, { label: swipeLabel })
      ] }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("section", { id: "program", className: "kurs-section kurs-program", "aria-labelledby": "kurs-program-h", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "kurs-wrap", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(SectionLabel, { id: "program" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("h2", { id: "kurs-program-h", className: "kurs-h2", children: [
          "Program: ",
          totals.lessons,
          " lekcji w czterech częściach, potem kolejne"
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "kurs-note", children: programNote }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "kurs-levels", ref: levelsRef, "data-thread-column": "", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "kurs-path-dot", "aria-hidden": "true" }),
          levels.map((lv) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "kurs-level", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "kurs-level-head", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "kurs-level-step", "aria-hidden": "true", "data-thread": "pass", "data-say": `${threadBotLevel} ${lv.step}: ${lv.name}`, children: lv.step }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("h3", { children: [
                  "Część ",
                  lv.step,
                  ": ",
                  lv.name
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("p", { children: lv.summary })
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("ol", { className: "kurs-lessons", children: lv.lessons.map((l) => /* @__PURE__ */ jsxRuntimeExports.jsx("li", { className: "kurs-lesson", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("details", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("summary", { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "kurs-lesson-n", children: l.n }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "kurs-lesson-title", children: l.title }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "kurs-lesson-meta", children: [
                  topicsLabel(l.films.length),
                  isStartLesson(l.n) && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "kurs-lesson-start", children: "na start" })
                ] })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "kurs-lesson-body", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "kurs-outcome", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { children: "Po lekcji umiesz:" }),
                  " ",
                  l.outcome,
                  "."
                ] }),
                l.myth && /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "kurs-myth-chip", children: [
                  "Obalamy mit: ",
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("em", { children: [
                    "„",
                    l.myth,
                    "”"
                  ] })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("ol", { className: "kurs-films", role: "list", "aria-label": "Filmiki w lekcji", children: l.films.map((f, i) => /* @__PURE__ */ jsxRuntimeExports.jsxs("li", { children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "kurs-film-n", children: [
                    l.n,
                    ".",
                    i + 1
                  ] }),
                  f
                ] }, f)) })
              ] })
            ] }) }, l.n)) })
          ] }, lv.step))
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "kurs-later", children: later.map((e) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "kurs-later-card", "data-thread": "cross", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("h3", { children: [
            e.name,
            " ",
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "· dogrywane po jednej" })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { children: e.summary }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("ol", { className: "kurs-later-list", children: e.lessons.map((x) => /* @__PURE__ */ jsxRuntimeExports.jsxs("li", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "kurs-film-n", children: x.n }),
            x.title
          ] }, x.n)) })
        ] }, e.name)) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "kurs-mid-cta", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Cta, {}) })
      ] }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("section", { className: "kurs-section", "aria-labelledby": "kurs-compare-h", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "kurs-wrap", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(SectionLabel, { id: "compare" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { id: "kurs-compare-h", className: "kurs-h2", children: compare.title }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "kurs-note kurs-compare-lead", children: compare.lead }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("table", { className: "kurs-compare", "data-thread": "cross", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("thead", { children: /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("th", { scope: "col", children: /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "sr-only", children: compare.topic }) }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("th", { scope: "col", children: compare.plain }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("th", { scope: "col", className: "kurs-compare-set", children: compare.setUp })
          ] }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("tbody", { children: compare.rows.map((r) => /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("th", { scope: "row", children: r.topic }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("td", { "data-col": compare.plain, children: r.plain }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("td", { "data-col": compare.setUp, className: "kurs-compare-set", children: [
              r.setUp,
              " ",
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "kurs-compare-ref", children: lessonRef(r) })
            ] })
          ] }, r.topic)) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "kurs-note kurs-compare-note", children: compare.note })
      ] }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("section", { className: "kurs-section", "aria-labelledby": "kurs-myths-h", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "kurs-wrap", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(SectionLabel, { id: "myths" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { id: "kurs-myths-h", className: "kurs-h2", children: myths.title }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("ul", { className: "kurs-myths", tabIndex: swipeTab, "data-swipe": "", "aria-labelledby": "kurs-myths-h", children: myths.items.map((m) => /* @__PURE__ */ jsxRuntimeExports.jsxs("li", { className: "kurs-myth", "data-thread": "cross", "data-say": `${threadBotMyth} ${m.myth}`, children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "kurs-myth-q", children: /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "kurs-strike", children: m.myth }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "kurs-myth-a", children: m.truth })
        ] }, m.myth)) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(SwipeDots, { label: swipeLabel })
      ] }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("section", { className: "kurs-section", "aria-labelledby": "kurs-sub-h", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "kurs-wrap", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(SectionLabel, { id: "subscription" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { id: "kurs-sub-h", className: "kurs-h2", children: subscription.title }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "kurs-cards3", tabIndex: swipeTab, "data-swipe": "", "aria-labelledby": "kurs-sub-h", children: subscription.items.map((s, i) => /* @__PURE__ */ jsxRuntimeExports.jsxs("article", { className: "kurs-card", "data-thread": "cross", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Sketch, { name: ["book", "people", "plug"][i] ?? "book", className: "kurs-card-icon" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { children: s.title }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { children: s.text })
        ] }, s.title)) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(SwipeDots, { label: swipeLabel })
      ] }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("section", { className: "kurs-section", "aria-labelledby": "kurs-faq-h", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "kurs-wrap kurs-narrow", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(SectionLabel, { id: "faq" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { id: "kurs-faq-h", className: "kurs-h2", children: faqTitle }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "kurs-faq", children: faq.map((f) => /* @__PURE__ */ jsxRuntimeExports.jsxs("details", { "data-thread": "cross", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("summary", { children: f.q }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { children: f.a })
        ] }, f.q)) })
      ] }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("section", { id: FORM_ID, className: "kurs-section kurs-signup", "aria-labelledby": "kurs-signup-h", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "kurs-wrap kurs-narrow", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(SectionLabel, { id: "signup" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { id: "kurs-signup-h", className: "kurs-h2", children: signup.title }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "kurs-note", children: polishOnly.pl }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(WaitlistForm, { id: "kurs-form" })
      ] }) })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(ThreadBot, { line: heroBotLine ?? botLine, terminalId: TERM_ID, mood: botMood }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(ClaudeDancer, { origin: portalAt })
  ] });
}
export {
  KursPage as component
};
