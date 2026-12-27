import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

/** React keeps an update for later and asks for it when it renders: here, when the test says so. */
const react = vi.hoisted(() => {
  const queue: ((now: boolean) => boolean)[] = [];
  let value = false;
  return {
    set: (update: (now: boolean) => boolean) => void queue.push(update),
    render: () => (value = queue.splice(0).reduce((now, update) => update(now), value)),
    reset: () => {
      queue.length = 0;
      value = false;
    },
  };
});
vi.mock("react", () => ({
  useState: () => [false, react.set],
  useEffect: (effect: () => void) => {
    effect();
  },
}));
const { useStepAside } = await import("./useStepAside");

let onScroll = () => {};
const page = { scrollY: 0, innerHeight: 800 };
const scrollTo = (y: number) => {
  page.scrollY = y;
  onScroll();
};

beforeEach(() => {
  react.reset();
  page.scrollY = 1_000;
  vi.stubGlobal("window", {
    get scrollY() {
      return page.scrollY;
    },
    innerHeight: page.innerHeight,
    matchMedia: () => ({ matches: true }),
    addEventListener: (_: string, listener: () => void) => {
      onScroll = listener;
    },
  });
  vi.stubGlobal("document", { documentElement: { scrollHeight: 10_000 } });
  useStepAside();
});
afterEach(() => {
  vi.unstubAllGlobals();
});

describe("a button that steps aside", () => {
  it("goes while somebody reads down, also when React asks after the scroll", () => {
    scrollTo(1_100);
    expect(react.render()).toBe(true);
  });
  it("judges every move by its own start when several wait for one render", () => {
    scrollTo(1_100);
    scrollTo(1_200);
    scrollTo(1_202); // a trembling finger changes nothing
    expect(react.render()).toBe(true);
    scrollTo(1_100);
    expect(react.render()).toBe(false);
  });
});
