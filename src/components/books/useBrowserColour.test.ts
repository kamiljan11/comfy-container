import { expect, it } from "vitest";
import { plainColour } from "./useBrowserColour";

it("the bar of a phone gets a colour it knows", () => {
  expect(plainColour("color(srgb 0.938039 0.890196 0.801569)")).toBe("rgb(239, 227, 204)");
  expect(plainColour("rgb(7, 21, 29)")).toBe("rgb(7, 21, 29)");
});
