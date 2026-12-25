import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createFilmCheck } from "./filmPublic.server";

const MINUTE = 60_000;

function check(...answers: (number | Error)[]) {
  let now = 0;
  const ask = vi.fn((_id: string) => {
    const a = answers.shift() ?? new Error("asked too often");
    return a instanceof Error ? Promise.reject(a) : Promise.resolve(a);
  });
  return { isPublic: createFilmCheck(ask, () => now), ask, wait: (ms: number) => (now += ms) };
}

describe("isFilmPublic", () => {
  beforeEach(() => vi.spyOn(console, "warn").mockImplementation(() => {}));
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it.each([
    [200, true],
    [401, false],
    [403, false],
    [404, false],
    [400, false],
  ])("YouTube answers %i: open is %s", async (status, open) => {
    expect(await check(status).isPublic("a")).toBe(open);
    expect(console.warn).not.toHaveBeenCalled();
  });

  it("asks about a closed film again after five minutes, so it shows soon after it opens", async () => {
    const c = check(403, 200);
    expect(await c.isPublic("a")).toBe(false);
    c.wait(5 * MINUTE - 1);
    expect(await c.isPublic("a")).toBe(false);
    expect(c.ask).toHaveBeenCalledTimes(1);
    c.wait(1);
    expect(await c.isPublic("a")).toBe(true);
    expect(c.ask).toHaveBeenCalledTimes(2);
  });

  it("asks about an open film once an hour, so a film taken down does not stay linked", async () => {
    const c = check(200, 403);
    expect(await c.isPublic("a")).toBe(true);
    c.wait(60 * MINUTE - 1);
    expect(await c.isPublic("a")).toBe(true);
    c.wait(1);
    expect(await c.isPublic("a")).toBe(false);
  });

  it.each([
    ["no answer", new Error("timeout")],
    ["an error of theirs", 503],
    ["too many questions", 429],
  ])("%s: a film never seen open stays closed, and the log says so", async (_name, answer) => {
    const c = check(answer);
    expect(await c.isPublic("a")).toBe(false);
    expect(console.warn).toHaveBeenCalledTimes(1);
    // not at every request: each of them would wait for the time limit
    expect(await c.isPublic("a")).toBe(false);
    expect(c.ask).toHaveBeenCalledTimes(1);
  });

  it("silence does not close a film that was open", async () => {
    const c = check(200, new Error("timeout"));
    await c.isPublic("a");
    c.wait(60 * MINUTE);
    expect(await c.isPublic("a")).toBe(true);
  });

  it("remembers each film by itself", async () => {
    const c = check(200, 403);
    expect(await c.isPublic("a")).toBe(true);
    expect(await c.isPublic("b")).toBe(false);
    expect(await c.isPublic("a")).toBe(true);
    expect(c.ask.mock.calls).toEqual([["a"], ["b"]]);
  });

  it("asks YouTube itself by the film's id alone, and does not wait for ever", async () => {
    const fetched = vi.fn((_url: string, _init: RequestInit) =>
      Promise.resolve(new Response("{}", { status: 200 })),
    );
    vi.stubGlobal("fetch", fetched);
    expect(await createFilmCheck()("abc_DEF-123")).toBe(true);
    const [url, init] = fetched.mock.calls[0];
    expect(url).toBe(
      "https://www.youtube.com/oembed?url=https%3A%2F%2Fwww.youtube.com%2Fwatch%3Fv%3Dabc_DEF-123&format=json",
    );
    expect(init.signal).toBeInstanceOf(AbortSignal);
    expect(init.headers).toBeUndefined();
  });
});
