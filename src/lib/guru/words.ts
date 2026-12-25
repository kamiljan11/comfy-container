/** Lower case, no accents, one space: the form in which code compares what people write. Pure. */
export const plainWords = (s: string): string =>
  s
    .toLowerCase()
    .replace(/ł/g, "l")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[‘’`]/g, "'")
    .replace(/\s+/g, " ")
    .trim();

/**
 * What a person writes with: letters and digits of any language, punctuation, common signs. Everything a
 * reader cannot see (zero-width, tags, direction marks) or that only looks like letters (circled, squared)
 * goes, because an instruction to the model can hide in it. Pure.
 */
export const ordinary = (s: string): string =>
  s
    .normalize("NFC")
    .replace(/\p{Default_Ignorable_Code_Point}/gu, "")
    .replace(/[^\p{L}\p{M}\p{Nd}\p{P}\p{Sc}\s+=<>|~^`°]/gu, " ");

/** Small words and letters that give a language away. */
export const POLISH =
  /[ąćęłńśźż]|\b(jest|nie|się|sie|co|jak|czy|czym|dlaczego|skad|mam|moge|ksiazk\w*|gdzie|kim|ze|na|dla|znaczy)\b/gi;
export const ENGLISH =
  /\b(the|is|are|what|why|how|does|do|did|can|i|my|book|when|who|which|of|in|and|should|this|tell|me)\b/gi;
