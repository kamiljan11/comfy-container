import { describe, expect, it } from "vitest";
import { SAME_AS, SOCIAL } from "./social";

describe("social profiles", () => {
  it("lists the YouTube channel next to LinkedIn and GitHub in sameAs", () => {
    expect(SAME_AS).toEqual([SOCIAL.linkedin, SOCIAL.github, SOCIAL.youtube]);
    expect(SOCIAL.youtube).toBe("https://www.youtube.com/@kamiljan11");
  });

  it("uses https absolute URLs only", () => {
    for (const url of SAME_AS) expect(url).toMatch(/^https:\/\/[^/]+\/.+/);
  });
});
