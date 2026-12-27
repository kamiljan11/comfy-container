import { describe, expect, it } from "vitest";
import { unmeasured } from "./tall";

const chapter = (tall?: string, here = false) =>
  ({
    dataset: { ...(tall ? { tall } : {}), ...(here ? { here: "" } : {}) },
  }) as unknown as HTMLElement;

describe("the chapters that are measured", () => {
  it("takes the nearest one first, above before below", () => {
    const all = [chapter(), chapter(), chapter("1", true), chapter(), chapter()];
    expect(unmeasured(all, 1)).toBe(all[1]);
    all[1].dataset.tall = "1";
    expect(unmeasured(all, 1)).toBe(all[3]);
    all[3].dataset.tall = "1";
    expect(unmeasured(all, 1)).toBe(all[0]);
  });
  it("leaves the last one, whose end goes when another comes", () => {
    expect(unmeasured([chapter("0"), chapter(undefined, true)], 0)).toBeUndefined();
  });
  it("measures all of them again in another look", () => {
    const all = [chapter("0"), chapter("0", true), chapter()];
    expect(unmeasured(all, 1)).toBe(all[1]);
  });
});
