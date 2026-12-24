import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createLimiter, firstForwardedIp } from "./rateLimit";

describe("createLimiter", () => {
  it("allows up to max hits inside the window, then refuses", () => {
    const l = createLimiter({ windowMs: 1000, max: 3 });
    expect([0, 10, 20].map((t) => l.hit("a", t))).toEqual([true, true, true]);
    expect(l.hit("a", 30)).toBe(false);
  });

  it("lets hits through again once the oldest leave the window", () => {
    const l = createLimiter({ windowMs: 1000, max: 2 });
    l.hit("a", 0);
    l.hit("a", 500);
    expect(l.hit("a", 900)).toBe(false);
    expect(l.hit("a", 1000)).toBe(true); // the hit at 0 is now outside
  });

  it("does not count refused hits against the caller", () => {
    const l = createLimiter({ windowMs: 1000, max: 1 });
    l.hit("a", 0);
    expect(l.hit("a", 100)).toBe(false);
    expect(l.hit("a", 200)).toBe(false);
    expect(l.hit("a", 1000)).toBe(true);
  });

  it("keeps keys independent", () => {
    const l = createLimiter({ windowMs: 1000, max: 1 });
    expect(l.hit("a", 0)).toBe(true);
    expect(l.hit("b", 0)).toBe(true);
    expect(l.hit("a", 1)).toBe(false);
  });

  it("caps memory by evicting the least recently seen key", () => {
    const l = createLimiter({ windowMs: 1000, max: 1, maxKeys: 2 });
    l.hit("a", 0);
    l.hit("b", 1);
    l.hit("c", 2); // evicts "a"
    expect(l.size()).toBe(2);
    expect(l.hit("a", 3)).toBe(true); // forgotten, so allowed again
  });
});

describe("createLimiter forgets", () => {
  const MINUTES = 60_000;
  beforeEach(() => vi.useFakeTimers({ now: Date.UTC(2027, 0, 1) }));
  afterEach(() => vi.useRealTimers());
  const limiter = () => createLimiter({ windowMs: 10 * MINUTES, max: 2 });

  it("an address ten minutes after its last counted hit, also when nobody comes any more", () => {
    const l = limiter();
    l.hit("203.0.113.7", Date.now());
    vi.advanceTimersByTime(4 * MINUTES);
    l.hit("203.0.113.7", Date.now());
    vi.advanceTimersByTime(10 * MINUTES - 1);
    expect(l.size()).toBe(1);
    vi.advanceTimersByTime(1);
    expect(l.size()).toBe(0);
    // nothing left to forget, nothing left running
    expect(vi.getTimerCount()).toBe(0);
  });

  it("each address in its own time", () => {
    const l = limiter();
    l.hit("a", Date.now());
    vi.advanceTimersByTime(6 * MINUTES);
    l.hit("b", Date.now());
    vi.advanceTimersByTime(4 * MINUTES);
    expect(l.size()).toBe(1);
    vi.advanceTimersByTime(6 * MINUTES);
    expect(l.size()).toBe(0);
  });

  it("does not keep an address longer because it was refused again", () => {
    const l = limiter();
    for (let i = 0; i < 2; i++) expect(l.hit("a", Date.now())).toBe(true);
    vi.advanceTimersByTime(9 * MINUTES);
    expect(l.hit("a", Date.now())).toBe(false);
    vi.advanceTimersByTime(1 * MINUTES);
    expect(l.size()).toBe(0);
  });

  it("at the next hit of anybody, when the clock was stopped in between (a paused server)", () => {
    const l = limiter();
    l.hit("a", Date.now());
    vi.setSystemTime(Date.now() + 11 * MINUTES); // time passes, no timer runs
    l.hit("b", Date.now());
    expect(l.size()).toBe(1);
  });
});

describe("firstForwardedIp", () => {
  it("takes the client address from a forwarded chain", () => {
    expect(firstForwardedIp("203.0.113.7, 10.0.0.1")).toBe("203.0.113.7");
    expect(firstForwardedIp(" 198.51.100.2 ")).toBe("198.51.100.2");
  });

  it("falls back to one shared bucket when the header is missing", () => {
    expect(firstForwardedIp(undefined)).toBe("unknown");
    expect(firstForwardedIp("")).toBe("unknown");
    expect(firstForwardedIp(" , 10.0.0.1")).toBe("unknown");
  });
});
