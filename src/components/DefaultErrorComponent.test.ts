import { Children, createElement, isValidElement, type ReactNode } from "react";
import { renderToString } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { DefaultErrorComponent } from "./DefaultErrorComponent";

const router = vi.hoisted(() => ({ invalidate: vi.fn(), pathname: "/" }));
vi.mock("@tanstack/react-router", () => ({
  useRouter: () => router,
  useRouterState: ({ select }: { select: (s: unknown) => unknown }) =>
    select({ location: { pathname: router.pathname } }),
}));
// the shell keeps what the error screen puts into it, so that a test can press the button
const shell = vi.hoisted(() => ({ children: null as ReactNode }));
vi.mock("./MessagePage", async (original) => {
  const { MessagePage } = await original<typeof import("./MessagePage")>();
  return {
    MessagePage: (props: Parameters<typeof MessagePage>[0]) => {
      shell.children = props.children;
      return MessagePage(props);
    },
  };
});

function button(node: ReactNode): { onClick: () => void } | undefined {
  for (const child of Children.toArray(node)) {
    if (!isValidElement<{ children?: ReactNode; onClick: () => void }>(child)) continue;
    if (child.type === "button") return child.props;
    const inside = button(child.props.children);
    if (inside) return inside;
  }
  return undefined;
}

const show = (pathname: string, error: Error, reset = vi.fn()) => {
  router.pathname = pathname;
  return renderToString(createElement(DefaultErrorComponent, { error, reset }));
};

describe("the error screen", () => {
  beforeEach(() => router.invalidate.mockClear());

  it("speaks the language of the page that failed", () => {
    expect(show("/uslugi/integracje", new Error("x"))).toContain("Coś poszło nie tak");
    expect(show("/uslugi/integracje", new Error("x"))).toContain("Spróbuj ponownie");
    expect(show("/case-studies", new Error("x"))).toContain("Something went wrong");
    expect(show("/case-studies", new Error("x"))).not.toContain("Coś poszło nie tak");
  });

  it("loads the page again when the reader asks for it", () => {
    const reset = vi.fn();
    show("/kontakt", new Error("x"), reset);
    button(shell.children)?.onClick();
    expect(router.invalidate).toHaveBeenCalledOnce();
    expect(reset).toHaveBeenCalledOnce();
  });

  it("always leaves a way home and an address to write to", () => {
    const html = show("/blog", new Error("x"));
    expect(html).toContain('href="/"');
    expect(html).toContain("hello@kamiljan.com");
  });

  it("shows the technical words to developers only", () => {
    vi.stubEnv("DEV", false);
    expect(show("/", new Error("secret table missing"))).not.toContain("secret table missing");
    vi.stubEnv("DEV", true);
    expect(show("/", new Error("secret table missing"))).toContain("secret table missing");
    vi.unstubAllEnvs();
  });
});
