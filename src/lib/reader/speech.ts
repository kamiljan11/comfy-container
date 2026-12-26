/** Reading aloud with the voices of the device (ADR 0023): what is one breath, and which voice. Pure. */

export const SPEEDS = [0.8, 1, 1.2, 1.5] as const;
export const DEFAULT_SPEED = 1;

/** A sentence as a place in the text of its paragraph. */
export interface Sentence {
  from: number;
  to: number;
}

/** Sentences of a paragraph; signs with nothing to say are left out. */
export function sentencesOf(text: string): Sentence[] {
  const out: Sentence[] = [];
  const cut = new Intl.Segmenter("en", { granularity: "sentence" });
  for (const { segment, index } of cut.segment(text)) {
    if (!/[\p{L}\p{N}]/u.test(segment)) continue;
    const from = index + segment.length - segment.trimStart().length;
    out.push({ from, to: index + segment.trimEnd().length });
  }
  return out;
}

type Voice = Pick<SpeechSynthesisVoice, "lang" | "localService" | "default">;

/** An English voice that speaks on the device itself: some browsers also offer voices that send the text to
 *  a server. The device's own choice first, then British, like the spelling of the books. */
export function pickVoice<V extends Voice>(voices: V[]): V | null {
  const own = voices.filter((v) => v.localService && /^en([-_]|$)/i.test(v.lang));
  return own.find((v) => v.default) ?? own.find((v) => /^en[-_]GB/i.test(v.lang)) ?? own[0] ?? null;
}

/** Called in the tap that asks for the voice. An iPhone drops every speak() of a page, without a word, until
 *  one has come inside a tap (WebKit, SpeechSynthesis::speak); the reading itself begins later, once its
 *  part is loaded. An empty sentence is enough. */
export function allowVoice(): void {
  const first = new SpeechSynthesisUtterance("");
  first.volume = 0;
  window.speechSynthesis.speak(first);
}
