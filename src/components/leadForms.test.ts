import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { SERVICE_FORMS } from "../data/serviceForms";
import { ConsultForm } from "./ConsultForm";
import { ServiceForm } from "./ServiceForm";

const common = { lang: "pl", source: "/kontakt", idPrefix: "t" } as const;
const FORMS = [
  ["the consultation form", createElement(ConsultForm, common)],
  ...SERVICE_FORMS.map(
    (def) => [def.slug, createElement(ServiceForm, { ...common, def, button: "Zapytaj" })] as const,
  ),
] as const;

describe("a form in the HTML from the server, before any script", () => {
  // without a method a browser sends the fields in the address: name and e-mail in logs and history
  it.each(FORMS)("%s cannot send what was typed in the address", (_, form) => {
    const html = renderToStaticMarkup(form);
    expect(html).toMatch(/<form [^>]*method="post"/);
    expect(html).toMatch(/<button type="submit"[^>]* disabled=""/);
  });
});
