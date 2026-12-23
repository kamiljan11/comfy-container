import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { type Msg } from "./chat";
import { loadChat, markNudgeSeen, nudgeSeen, saveChat } from "./chatStore";

const hi: Msg = { role: "assistant", content: "hi", typed: true };
const answer: Msg = { role: "assistant", content: "a", typed: false, suggestions: ["n"] };

describe("chatStore", () => {
  const data = new Map<string, string>();
  beforeEach(() => {
    data.clear();
    vi.stubGlobal("sessionStorage", {
      getItem: (k: string) => data.get(k) ?? null,
      setItem: (k: string, v: string) => data.set(k, v),
    });
  });
  afterEach(() => vi.unstubAllGlobals());

  it("gives a conversation back, already typed out", () => {
    saveChat([hi, answer]);
    expect(loadChat()).toEqual([hi, { ...answer, typed: true }]);
    // the key people already have a conversation under
    expect([...data.keys()]).toEqual(["kb_chat_v3"]);
  });

  it("neither saves nor returns a greeting alone", () => {
    saveChat([hi]);
    expect(data.size).toBe(0);
    data.set("kb_chat_v3", JSON.stringify([hi]));
    expect(loadChat()).toBeNull();
  });

  it("returns nothing for an empty, broken or foreign entry", () => {
    expect(loadChat()).toBeNull();
    for (const bad of ["{ broken", "null", '"text"', '{"length":5}']) {
      data.set("kb_chat_v3", bad);
      expect(loadChat()).toBeNull();
    }
  });

  it("remembers that the bubble was seen", () => {
    expect(nudgeSeen()).toBe(false);
    markNudgeSeen();
    expect(nudgeSeen()).toBe(true);
    expect(data.get("kb_nudge_seen_v1")).toBe("1");
  });

  it("just forgets when the browser forbids storage", () => {
    const refuse = () => {
      throw new Error("denied");
    };
    vi.stubGlobal("sessionStorage", { getItem: refuse, setItem: refuse });
    expect(() => {
      saveChat([hi, answer]);
      markNudgeSeen();
    }).not.toThrow();
    expect(loadChat()).toBeNull();
    expect(nudgeSeen()).toBe(false);
  });
});
