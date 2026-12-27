import { useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { READER_COPY } from "../../lib/reader/copy";
import { FIRST_LOOK } from "../../lib/reader/storage";
import { usePageLang } from "../../hooks/usePageLang";
import { useBrowserColour } from "./useBrowserColour";
import { useLook } from "./useReading";

/** A page of the books that could not be opened at all: a reload or "back" without the net, to a page this
 *  device has not kept. In the reader's own colours; it goes on by itself when the net is back. */
export function Trouble({ error, reset }: ErrorComponentProps) {
  const router = useRouter();
  const t = READER_COPY[usePageLang()[0]];
  const root = useRef<HTMLDivElement>(null);
  const [prefs] = useLook(root);
  useBrowserColour(prefs.theme);
  // read after mounting: the server has no net to lose
  const [offline, setOffline] = useState(false);
  useEffect(() => {
    console.error("[reader] page not opened", error);
    // fetch() reports a lost connection as a TypeError, also where the phone still believes in its net
    setOffline(!navigator.onLine || error instanceof TypeError);
  }, [error]);
  useEffect(() => {
    const again = () => {
      reset();
      void router.invalidate();
    };
    window.addEventListener("online", again);
    return () => window.removeEventListener("online", again);
  }, [router, reset]);

  return (
    <div className={`rd rd-alone ${FIRST_LOOK}`} ref={root}>
      <main className="rd-trouble" role="alert">
        <h1 className="rd-h rd-h2">{t.trouble}</h1>
        <p>{offline ? t.troubleNet : t.troubleOther}</p>
        <button
          type="button"
          className="rd-go"
          onClick={() => {
            reset();
            void router.invalidate();
          }}
        >
          {t.retry}
        </button>
        <p>
          <a href="/ksiazki">← {t.shelf}</a>
        </p>
      </main>
    </div>
  );
}
