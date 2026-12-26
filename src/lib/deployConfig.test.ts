import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

/**
 * vite.config.ts is not run by the tests (it needs the build), so this pins its two settings as
 * text. What they do in a real build of the Vercel preset is checked by hand, see docs/RUNBOOK.md.
 */
const config = readFileSync(new URL("../../vite.config.ts", import.meta.url), "utf8");

describe("deploy config: no deployment pinning", () => {
  it("does not let the Vercel preset set the __vdpl cookie", () => {
    expect(config).toMatch(/skewProtection:\s*false/);
  });

  it("deletes a __vdpl cookie left by earlier builds, on page navigations only", () => {
    expect(config).toContain('"__vdpl=; Path=/; Max-Age=0; SameSite=Strict; Secure; HttpOnly"');
    expect(config).toContain('{ type: "header", key: "Sec-Fetch-Dest", value: "document" }');
    expect(config).toMatch(/continue:\s*true/);
    expect(config).toMatch(
      /config:\s*\{\s*routes:\s*\[DROP_SKEW_COOKIE, SECURITY_HEADERS, FILE_LIST\]\s*\}/,
    );
  });

  it("never lets anybody keep the list of the books' files: a device would save by an old release", () => {
    expect(config).toMatch(
      /FILE_LIST = \{\s*src: "\/ksiazki-files\\\\\.json",\s*headers: \{ "Cache-Control": "public, max-age=0, must-revalidate" \}/,
    );
  });
});
