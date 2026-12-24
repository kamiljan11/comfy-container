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

/** Small words and letters that give a language away. */
export const POLISH =
  /[ąćęłńśźż]|\b(jest|nie|się|sie|co|jak|czy|czym|dlaczego|skad|mam|moge|ksiazk\w*|gdzie|kim|ze|na|dla|znaczy)\b/gi;
export const ENGLISH =
  /\b(the|is|are|what|why|how|does|do|did|can|i|my|book|when|who|which|of|in|and|should|this|tell|me)\b/gi;
