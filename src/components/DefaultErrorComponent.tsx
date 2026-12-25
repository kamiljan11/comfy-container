import { useRouter, useRouterState, type ErrorComponentProps } from "@tanstack/react-router";
import { type Lang } from "../i18n";
import { ssrLangFor, useLang } from "../hooks/useLang";
import { MessagePage } from "./MessagePage";

const COPY: Record<Lang, { title: string; text: string; retry: string; home: string }> = {
  pl: {
    title: "Coś poszło nie tak",
    text: "Ta strona się nie wczytała. Spróbuj jeszcze raz, a jeśli to nie pomoże, napisz na hello@kamiljan.com.",
    retry: "Spróbuj ponownie",
    home: "Strona główna",
  },
  en: {
    title: "Something went wrong",
    text: "This page did not load. Try again, and if that does not help, write to hello@kamiljan.com.",
    retry: "Try again",
    home: "Home page",
  },
};

/** Router-wide error screen (router.tsx defaultErrorComponent). */
export function DefaultErrorComponent({ error, reset }: ErrorComponentProps) {
  const router = useRouter();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [lang] = useLang(ssrLangFor(pathname));
  const c = COPY[lang];
  // since @tanstack/react-router 1.170 the thrown value is typed `unknown`
  const message = error instanceof Error ? error.message : String(error);

  return (
    <MessagePage title={c.title} text={c.text}>
      {import.meta.env.DEV && message && <pre className="msg-dev">{message}</pre>}
      <div className="msg-actions">
        <button
          type="button"
          className="btn-primary"
          onClick={() => {
            router.invalidate();
            reset();
          }}
        >
          {c.retry}
        </button>
        <a href="/" className="btn-ghost">
          {c.home}
        </a>
      </div>
    </MessagePage>
  );
}
