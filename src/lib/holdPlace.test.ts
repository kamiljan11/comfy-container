import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { HOLD_MS, holdPlace } from "./holdPlace";

let grow: () => void = () => undefined;
const disconnect = vi.fn(() => {
  grow = () => undefined;
});
const title = { scrollIntoView: vi.fn() };
const hold = () => holdPlace(title as unknown as Element, {} as Element);

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal("window", new EventTarget());
  vi.stubGlobal(
    "ResizeObserver",
    class {
      constructor(run: () => void) {
        grow = run;
      }
      observe = vi.fn();
      disconnect = disconnect;
    },
  );
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

describe("holdPlace", () => {
  it("brings the title back each time the page grows above it", () => {
    hold();
    grow();
    grow();
    expect(title.scrollIntoView).toHaveBeenCalledTimes(2);
    expect(title.scrollIntoView).toHaveBeenCalledWith({ behavior: "instant", block: "start" });
  });

  it.each(["wheel", "touchstart", "pointerdown", "keydown"])(
    "lets go at the reader's first %s",
    (kind) => {
      hold();
      window.dispatchEvent(new Event(kind));
      grow();
      expect(title.scrollIntoView).not.toHaveBeenCalled();
    },
  );

  it("lets go after a while, and when told to", () => {
    hold();
    vi.advanceTimersByTime(HOLD_MS);
    expect(disconnect).toHaveBeenCalledTimes(1);
    hold()();
    grow();
    expect(title.scrollIntoView).not.toHaveBeenCalled();
  });

  it("does nothing in a browser without ResizeObserver", () => {
    vi.stubGlobal("ResizeObserver", undefined);
    expect(() => {
      hold()();
    }).not.toThrow();
  });
});
