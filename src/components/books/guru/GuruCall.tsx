import { useState } from "react";
import type { Lang } from "../../../i18n";
import { GURU_COPY } from "../../../lib/guru/copy";
import { readerFonts } from "../../../lib/reader/copy";
import { GuruMark } from "./GuruMark";
import { GuruStyles, GuruWindow } from "./GuruWindow";
import { useGuruIsOn } from "./useGuru";

/** "Ask the Guru" on the shelf and on the title pages. Nothing at all while the guru is off. */
export function GuruCall({ lang }: { lang: Lang }) {
  const on = useGuruIsOn();
  const [open, setOpen] = useState(false);
  if (!on) return null;
  const t = GURU_COPY[lang];
  return (
    <>
      <GuruStyles />
      {/* the faces of the books; the pages of the reader have them already, the shelf does not */}
      {readerFonts.map((f) => (
        <link key={f.href} {...f} />
      ))}
      <div className="guru-call">
        <button type="button" aria-haspopup="dialog" onClick={() => setOpen(true)}>
          <GuruMark /> {t.ask}
        </button>
        <p>{t.invite}</p>
      </div>
      <GuruWindow open={open} onClose={() => setOpen(false)} lang={lang} />
    </>
  );
}
