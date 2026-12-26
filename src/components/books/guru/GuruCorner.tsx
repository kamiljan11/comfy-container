import { useRef, useState } from "react";
import { useChatHint } from "../../../hooks/useChatHint";
import { useOver } from "../../../hooks/useOver";
import { useStepAside } from "../../../hooks/useStepAside";
import type { Lang } from "../../../i18n";
import { GURU_COPY } from "../../../lib/guru/copy";
import { readerFonts } from "../../../lib/reader/copy";
import { GuruMark } from "./GuruMark";
import { GuruStyles, GuruWindow } from "./GuruWindow";
import { useGuruIsOn } from "./useGuru";

/** "Ask the Guru" on the shelf and on the title pages: the round button of the home page's chat, in the
 *  same corner and with the same manners (site.css). Nothing at all while the guru is off. In the reader the
 *  corner belongs to the text, there it is a tool of the bar (ReaderGuru.tsx). */
export function GuruCorner({ lang }: { lang: Lang }) {
  return useGuruIsOn() ? <Corner lang={lang} /> : null;
}

/** What the button makes room for wherever the page stops: the install card and the links of the footer. */
const FREE = ".book-app, .sf a";

function Corner({ lang }: { lang: Lang }) {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const words = useRef<HTMLButtonElement>(null);
  const down = useStepAside();
  const over = useOver(button, FREE);
  const aside = down || over;
  const hint = useChatHint(words, { open, aside, of: "guru" });
  const t = GURU_COPY[lang];
  const show = () => setOpen(true);
  return (
    <>
      <GuruStyles />
      {/* the faces of the books; the pages of the reader have them already, the shelf does not */}
      {readerFonts.map((f) => (
        <link key={f.href} {...f} />
      ))}
      {hint !== "over" && !open && (
        // the button beside it says the same to a screen reader and a keyboard
        <button
          ref={words}
          type="button"
          tabIndex={-1}
          aria-hidden="true"
          className={`chatbot-nudge guru-corner-words${hint === "shown" ? " on" : ""}`}
          onClick={show}
        >
          {t.ask}
        </button>
      )}
      <button
        ref={button}
        type="button"
        className={`chatbot-fab guru-corner${aside ? " aside" : ""}`}
        aria-haspopup="dialog"
        aria-label={t.ask}
        onClick={show}
      >
        <GuruMark />
      </button>
      <GuruWindow open={open} onClose={() => setOpen(false)} lang={lang} />
    </>
  );
}
