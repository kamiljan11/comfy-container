import { useEffect, useSyncExternalStore } from "react";
import { ENTRIES } from "../../content/slowniczek";
import { EN } from "../../content/slowniczek/en";
import { PL } from "../../content/slowniczek/pl";
import { langStore, useLang, useLangChosen } from "../../hooks/useLang";
import {
  createEnStore,
  englishNote,
  makeDict,
  pickDict,
  wantsEnglish,
  type Dict,
  type EnglishNoteKind,
} from "../../lib/slowniczek/dictStore";

const PL_DICT = makeDict(PL, ENTRIES);

const store = createEnStore(async () => {
  const m = await import("../../content/slowniczek/enEntries");
  return makeDict(EN, m.EN_ENTRIES);
});

/**
 * The dictionary in the reader's language (site-wide switch, hooks/useLang). The server always
 * renders Polish. English is shown only to a reader who picked it (`?lang=en`, a saved choice or
 * the switch), never just because the browser is English: a search engine's browser is, and the
 * Polish pages must stay Polish for it. The English entries arrive a moment later, and the page
 * switches texts and entries together.
 */
export function useDict(): Dict {
  const english = useWantsEnglish();
  const state = useSyncExternalStore(store.subscribe, store.state, store.state);
  useEffect(() => {
    if (english) store.load();
  }, [english]);
  return pickDict(english ? "en" : "pl", state, PL_DICT);
}

function useWantsEnglish(): boolean {
  const [lang] = useLang("pl");
  const chosen = useLangChosen();
  return wantsEnglish(lang, chosen);
}

/** What to tell a reader about English: nothing, that it is on offer, or that it did not arrive. */
export function useEnglishNote(): { kind: EnglishNoteKind; choose: () => void } {
  const [lang] = useLang("pl");
  const chosen = useLangChosen();
  const state = useSyncExternalStore(store.subscribe, store.state, store.state);
  return { kind: englishNote(lang, chosen, state.failed), choose: () => langStore.set("en") };
}
