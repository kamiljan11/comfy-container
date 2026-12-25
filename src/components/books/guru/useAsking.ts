import { useEffect, useRef, useState } from "react";
import type { Lang } from "../../../i18n";
import { hasConsent, setConsent } from "../../../lib/guru/consent";
import { soundsLikeCrisis } from "../../../lib/guru/crisis";
import { afterStop } from "../../../lib/guru/draft";
import { isOpen, type Asked, type Exchange, type Passage } from "../../../lib/guru/talk";
import type { Spot } from "../../../lib/guru/types";
import { askTheGuru, KEEP } from "./useGuru";

/** A question on its way out, and whether it stood in the field, which then becomes empty. */
interface Leaving {
  asked: Asked;
  fromField: boolean;
}

/**
 * Asking, stopping and asking again. What the reader is writing meanwhile, and the passage chosen for it, are
 * touched only by sending exactly that; every other question carries its own passage and chapter.
 */
export function useAsking({
  talk,
  lang,
  spot,
  passage,
  onPassage,
}: {
  talk: Exchange[];
  lang: Lang;
  spot?: Spot;
  passage: Passage | null;
  onPassage?: (p: Passage | null) => void;
}) {
  const [text, setText] = useState("");
  /** The question that waits for the consent of the reader; nothing of it has left the browser. */
  const [held, setHeld] = useState<Leaving | null>(null);
  const call = useRef<AbortController | null>(null);
  const last = talk.at(-1);
  const busy = !!last && isOpen(last.outcome);

  // a page that is left does not go on paying for an answer
  useEffect(() => () => call.current?.abort(), []);

  function go(leaving: Leaving) {
    const { asked, fromField } = leaving;
    if (!asked.question || busy) return;
    // somebody in a crisis gets the help lines at once: they are on the page and nothing is sent
    if (!hasConsent() && !soundsLikeCrisis(asked.question)) return setHeld(leaving);
    call.current = new AbortController();
    void askTheGuru({ ...asked, lang }, call.current.signal);
    if (!fromField) return;
    setText("");
    onPassage?.(null);
  }

  return {
    text,
    setText,
    held: held?.asked.question ?? null,
    busy,
    send: () =>
      go({
        asked: { question: text.trim(), passage: passage ?? undefined, spot },
        fromField: true,
      }),
    /** One of the questions the window offers. */
    offer: (question: string) => go({ asked: { question, spot, alone: true }, fromField: false }),
    again: ({ question, passage, spot, alone }: Exchange) =>
      go({ asked: { question, passage, spot, alone }, fromField: false }),
    stop() {
      const back = last && afterStop({ text, passage }, last);
      if (back) {
        setText(back.text);
        onPassage?.(back.passage);
      }
      call.current?.abort(back ? undefined : KEEP);
    },
    answerConsent(yes: boolean) {
      setHeld(null);
      if (!yes || !held) return;
      setConsent(true);
      go(held);
    },
  };
}
