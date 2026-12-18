import { describe, expect, it } from "vitest";
import { clearMark, hideMark, markDash, markKind, paintMark, type MarkLike } from "./drawMarks";

const mark = (kind: MarkLike["kind"], dash = 0): MarkLike => ({
  kind,
  dash,
  style: { strokeDasharray: "", strokeDashoffset: "", clipPath: "", opacity: "" },
});

describe("hideMark", () => {
  it("hides a stroke behind a full dash offset", () => {
    const m = mark("stroke", 120);
    hideMark(m);
    expect(m.style).toEqual({
      strokeDasharray: "120",
      strokeDashoffset: "120",
      clipPath: "",
      opacity: "0",
    });
  });
  it("covers a text from the right and a reveal from the top", () => {
    const t = mark("text");
    const r = mark("reveal");
    hideMark(t);
    hideMark(r);
    expect(t.style.clipPath).toBe("inset(-4px 100% -4px -4px)");
    expect(r.style.clipPath).toBe("inset(100% -4px -4px -4px)");
    expect([t.style.opacity, r.style.opacity, t.style.strokeDasharray]).toEqual(["0", "0", ""]);
  });
});

describe("paintMark", () => {
  it("draws a stroke from its start", () => {
    const m = mark("stroke", 200);
    paintMark(m, 0.25);
    expect(m.style.strokeDashoffset).toBe("150");
    expect(m.style.opacity).toBe("1");
    paintMark(m, 1);
    expect(m.style.strokeDashoffset).toBe("0");
  });
  it("writes a text left to right and uncovers a reveal bottom up", () => {
    const t = mark("text");
    const r = mark("reveal");
    paintMark(t, 0.5);
    paintMark(r, 0.75);
    expect(t.style.clipPath).toBe("inset(-4px 50% -4px -4px)");
    expect(r.style.clipPath).toBe("inset(25% -4px -4px -4px)");
    expect(r.style.strokeDashoffset).toBe("");
  });
  it("stays invisible before its slot", () => {
    const m = mark("text");
    paintMark(m, 0);
    expect(m.style.opacity).toBe("0");
  });
});

describe("clearMark", () => {
  it("leaves no inline style", () => {
    const m = mark("stroke", 50);
    hideMark(m);
    clearMark(m);
    expect(m.style).toEqual({
      strokeDasharray: "",
      strokeDashoffset: "",
      clipPath: "",
      opacity: "",
    });
  });
});

describe("markKind / markDash", () => {
  it("reads the kind, defaulting to a stroke", () => {
    expect(markKind("text")).toBe("text");
    expect(markKind("reveal")).toBe("reveal");
    expect(markKind("stroke")).toBe("stroke");
    expect(markKind(undefined)).toBe("stroke");
    expect(markKind("other")).toBe("stroke");
  });
  it("uses pathLength when set, else the real length, and none for non-strokes", () => {
    expect(markDash("stroke", "1", 300)).toBe(1);
    expect(markDash("stroke", null, 300)).toBe(300);
    expect(markDash("stroke", "0", 300)).toBe(300);
    expect(markDash("text", "1", 300)).toBe(0);
  });
});
