/** The commonest Polish forms of "ja" and "Ty" that show a man or a woman. */
const GENDERED = [
  /(?<!\p{L})\p{L}+(?:łem|łam|łeś|łaś|łbym|łabym|łbyś|łabyś)(?!\p{L})/giu,
  /(?<!\p{L})(?:gdy|że|a)?by[mś] (?:\p{L}+ ){0,4}\p{L}+(?:ł|ła)(?!\p{L})/giu,
  /(?<!\p{L})(?:jesteś|jestem|stajesz się|staję się|czujesz się|czuję się|zostajesz|zostaję) (?:\p{L}+ )?(?:sama?|\p{L}+sz[ya]|gotow[ya]|pewn[ya]|obecn[ya]|uważn[ya])(?!\p{L})/giu,
  /(?<!\p{L})(?:mnie|cię|ciebie) (?:\p{L}+ )?\p{L}+(?:szym|szą)(?!\p{L})/giu,
];
/** Nouns with the same ending: with the body, the mind, the source ... */
const NOUNS =
  /^(zł|ciał|źródł|umysł|kościoł|anioł|popioł|stoł|światł|ciepł|tł|szkł|dzieł|hasł|zwierciadł|krzesł|koł|czoł|gardł|skrzydł|dział|wydział|oddział|przemysł|pomysł|zmysł|węzł|artykuł|tytuł|szczegół|ogół|żywioł|zespoł|rozdział|podział|udział|materiał|ideał|sygnał|kanał|skandal|rytuał|potencjał|zapał|szał|kapitał|mozoł)em$/iu;
/** Verbs of today or tomorrow that anybody says of himself: "działam", "wołam". */
const PRESENT = /^(?:(?:za|po|od|przy|prze|z|do)?(?:dział|woł)|zdoł|wydoł|podoł|pał|zapał)am$/iu;

export const genderedForms = (text: string): string[] =>
  GENDERED.flatMap((form) => text.match(form) ?? []).filter(
    (word) => !NOUNS.test(word) && !PRESENT.test(word),
  );
