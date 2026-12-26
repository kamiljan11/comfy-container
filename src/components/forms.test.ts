// A form sent before the page's script runs: without a method the browser puts every field into the
// address, so a name and an e-mail end up in history and logs; and nobody would receive it. The check
// reads the sources, so a form added later is held to it without being listed here.
import { readdirSync, readFileSync } from "node:fs";
import { basename, join } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ConsultForm } from "./ConsultForm";

const SOURCES = readdirSync("src", { recursive: true, encoding: "utf8" })
  .filter((f) => f.endsWith(".tsx"))
  .map((f) => ({ file: join("src", f), text: readFileSync(join("src", f), "utf8") }));

/** What is wrong with the forms of one file; a field without a name is never sent by the browser. */
function problems(text: string): string[] {
  return [...text.matchAll(/<form\b[\s\S]*?<\/form>/g)].flatMap(([form]) => {
    if (!/\sname=|<ContactFields/.test(form)) return [];
    const tag = /^<form\b[^<]*/.exec(form)?.[0] ?? "";
    const buttons =
      form.match(/<button\b[^<]*/g)?.filter((b) => !b.includes('type="button"')) ?? [];
    const waits =
      form.includes("<LeadFormEnd") ||
      (buttons.length > 0 && buttons.every((b) => b.includes("disabled={!ready")));
    return [
      ...(tag.includes('method="post"') ? [] : ['the form needs method="post"']),
      ...(waits ? [] : ["its button has to wait: disabled={!ready || …} with useScriptReady()"]),
    ];
  });
}

/** A component nothing imports is on no page. */
const onSite = (file: string) =>
  file.startsWith(join("src", "routes")) ||
  SOURCES.some((s) => s.file !== file && s.text.includes(`/${basename(file, ".tsx")}"`));

const WITH_FORM = SOURCES.filter((s) => s.text.includes("<form") && onSite(s.file));

describe("every form of the site", () => {
  it("is found", () => {
    const names = WITH_FORM.map((s) => basename(s.file, ".tsx"));
    for (const known of ["ConsultForm", "ServiceForm", "WaitlistForm", "SuggestForm"])
      expect(names).toContain(known);
  });

  it.each(WITH_FORM.map((s) => [s.file, s.text] as const))(
    "%s puts nothing into the address and waits for the script",
    (_, text) => {
      expect(problems(text)).toEqual([]);
    },
  );

  it("would be refused without a method or with a button that does not wait", () => {
    const bad = '<form onSubmit={(e) => go(e)}><input name="email" /><button>Go</button></form>';
    expect(problems(bad)).toHaveLength(2);
    const good = bad
      .replace("<form", '<form method="post"')
      .replace("<button", "<button disabled={!ready}");
    expect(problems(good)).toEqual([]);
    expect(problems(good.replace("</form>", "<button>Other</button></form>"))).toHaveLength(1);
    expect(problems(bad.replace(' name="email"', ""))).toEqual([]);
  });

  it("really waits in the HTML from the server", () => {
    const html = renderToStaticMarkup(
      createElement(ConsultForm, { lang: "pl", source: "/kontakt", idPrefix: "t" }),
    );
    expect(html).toMatch(/<form [^>]*method="post"/);
    expect(html).toMatch(/<button type="submit"[^>]* disabled=""/);
  });
});
