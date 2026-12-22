import { describe, expect, it } from "vitest";
import { attachCursor, TEXT_FIELDS } from "./cursor";

/** A classList that is just a set of names. */
function classes() {
  const names = new Set<string>();
  return {
    names,
    contains: (c: string) => names.has(c),
    add: (c: string) => void names.add(c),
    remove: (c: string) => void names.delete(c),
    toggle: (c: string, on?: boolean) => {
      if (on) names.add(c);
      else names.delete(c);
      return !!on;
    },
  };
}

function setup() {
  const el = { style: { transform: "" }, classList: classes() };
  const root = classes();
  const handlers = new Map<string, (e: unknown) => void>();
  const doc = {
    documentElement: { classList: root },
    addEventListener: (type: string, fn: (e: unknown) => void) => void handlers.set(type, fn),
    removeEventListener: (type: string) => void handlers.delete(type),
  };
  const frames: Array<() => void> = [];
  const cancelled: number[] = [];
  const win = {
    requestAnimationFrame: (fn: () => void) => frames.push(fn),
    cancelAnimationFrame: (id: number) => void cancelled.push(id),
  };
  const detach = attachCursor(el as never, doc as never, win as never);
  const move = (clientX: number, clientY: number) =>
    handlers.get("mousemove")!({ clientX, clientY });
  const over = (matches: string[]) =>
    handlers.get("mouseover")!({
      target: { closest: (sel: string) => (matches.includes(sel) ? {} : null) },
    });
  return { el, root, handlers, frames, cancelled, detach, move, over };
}

describe("attachCursor", () => {
  it("leaves the system pointer alone until the mouse moves", () => {
    const { el, root } = setup();
    expect(root.names.has("cursor-on")).toBe(false);
    expect(el.style.transform).toBe("");
  });

  it("on the first move places the pointer at once, then takes over from the system pointer", () => {
    const { el, root, frames, move } = setup();
    move(120, 80);
    expect(el.style.transform).toBe("translate3d(120px, 80px, 0)");
    expect(root.names.has("cursor-on")).toBe(true);
    expect(frames).toHaveLength(0); // already painted, nothing left for the next frame
  });

  it("later moves are painted once per frame, at the latest position", () => {
    const { el, frames, move } = setup();
    move(1, 1);
    move(10, 20);
    move(30, 40);
    expect(frames).toHaveLength(1);
    expect(el.style.transform).toBe("translate3d(1px, 1px, 0)");
    frames[0]();
    expect(el.style.transform).toBe("translate3d(30px, 40px, 0)");
    move(50, 60);
    expect(frames).toHaveLength(2); // the frame slot is free again after a paint
  });

  it("lights up over links and buttons, steps aside over text fields", () => {
    const { el, over } = setup();
    over(["a, button, summary, details"]);
    expect([...el.classList.names]).toEqual(["hovering"]);
    over([TEXT_FIELDS]);
    expect([...el.classList.names]).toEqual(["texting"]);
    over([]);
    expect(el.classList.names.size).toBe(0);
  });

  it("survives an event without a target", () => {
    const { el, handlers } = setup();
    handlers.get("mouseover")!({ target: null });
    expect(el.classList.names.size).toBe(0);
  });

  it("cleanup gives the system pointer back and stops listening", () => {
    const { root, handlers, cancelled, detach, move } = setup();
    move(5, 5);
    move(6, 6);
    detach();
    expect(root.names.has("cursor-on")).toBe(false);
    expect(handlers.size).toBe(0);
    expect(cancelled.at(-1)).toBe(1); // the pending frame of the second move
  });
});

describe("TEXT_FIELDS", () => {
  it("exclude checkboxes and radios, which keep the drawn pointer", () => {
    expect(TEXT_FIELDS).toContain('[type="checkbox"]');
    expect(TEXT_FIELDS).toContain('[type="radio"]');
    expect(TEXT_FIELDS).toContain("textarea");
  });
});
