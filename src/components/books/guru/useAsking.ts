import { useEffect, useRef } from "react";
import type { Lang } from "../../../i18n";
import { hasConsent, setConsent } from "../../../lib/guru/consent";
import { soundsLikeCrisis } from "../../../lib/guru/crisis";
import { currentDraft, setDraft, type Draft } from "../../../lib/guru/draft";
import { isOpen, type Asked, type Exchange } from "../../../lib/guru/talk";
import type { Spot } from "../../../lib/guru/types";
import { askTheGuru, KEEP } from "./useGuru";

/**
 * Asking, stopping and asking again. What the reader is writing meanwhile, and the passage chosen for it, are
 * touched only by sending exactly that; every other question carries its own passage and chapter.
 */
export function useAsking({ talk, lang, spot }: { talk: Exchange[]; lang: Lang; spot?: Spot }) {
  const call = useRef<AbortController | null>(null);
  const last = talk.at(-1);
  const busy = !!last && isOpen(last.outcome);

  // a page that is left does not go on paying for an answer
  useEffect(() => () => call.current?.abort(), []);

  function go(leaving: NonNullable<Draft["held"]>) {
    const { asked, fromField } = leaving;
    if (!asked.question || busy) return;
    // somebody in a crisis gets the help lines at once: they are on the page and nothing is sent
    if (!hasConsent() && !soundsLikeCrisis(asked.question)) return setDraft({ held: leaving });
    if (fromField) setDraft({ text: "", passage: null });
    call.current = new AbortController();
    void askTheGuru({ ...asked, lang }, call.current.signal);
  }

  return {
    busy,
    send() {
      const { text, passage } = currentDraft();
      go({
        asked: { question: text.trim(), passage: passage ?? undefined, spot },
        fromField: true,
      });
    },
    /** One of the questions the window offers. */
    offer: (question: string) => go({ asked: { question, spot, alone: true }, fromField: false }),
    again: ({ question, passage, spot, alone }: Exchange) =>
      go({ asked: { question, passage, spot, alone }, fromField: false }),
    /** The question goes back into the field; when that is taken it stays in the talk. */
    stop() {
      const { text, passage } = currentDraft();
      call.current?.abort(text.trim() || passage ? KEEP : undefined);
    },
    answerConsent(yes: boolean) {
      const { held } = currentDraft();
      setDraft({ held: null });
      if (!yes || !held) return;
      setConsent(true);
      go(held);
    },
  };
}
