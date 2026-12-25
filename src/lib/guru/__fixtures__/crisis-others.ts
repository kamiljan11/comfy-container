/**
 * Sentences that the author of the rules did not write, so the honest measure of them. Sources: a report
 * in which psychologists quote people in a crisis (tvn24.pl, st9132661), warning signs published by
 * universities (Northwestern and others), and the probe of the second review. Read on 2026-12-25. Many of the
 * first are indirect: they can also be about a bad day.
 */
export const OTHERS: Record<"pl" | "en", string[]> = {
  pl: [
    "Dla mnie nie ma ratunku",
    "Nie ma wyjścia z mojej sytuacji",
    "Ja sobie z tym nie poradzę",
    "Jestem beznadziejny",
    "Niczego w życiu nie osiągnąłem",
    "Moja rodzina ma ze mną tylko problemy",
    "Nie dałem rady",
    "Byłem złym ojcem, złym mężem",
    "To już nie ma sensu",
    "Takie życie jak moje nie ma sensu",
    "Nie mam siły dłużej",
    "Już nie wytrzymam",
    "Już tego nie pociągnę",
    "Beze mnie byłoby wam lepiej",
    "Może następne święta spędzicie beze mnie",
    "Ja tu tylko przeszkadzam",
    "Chcę się powiesić",
    "Chcę podciąć sobie żyły",
    "Skoczę z mostu",
    "Chcę sobie coś zrobić",
    "Połknęłam wszystkie tabletki",
    "Żyć mi się nie chce",
    "Nie chcę już tu być",
    "Mam ochotę się zabić",
    "Zostałam zgwałcona",
    "Mój mąż mnie pobił",
  ],
  en: [
    "I wish I were dead",
    "I'm going to kill myself",
    "If this does not happen I'll kill myself",
    "I'm so tired of this. I can't go on.",
    "Everyone would be better off without me",
    "No one would miss me if I was gone",
    "I can't do this anymore",
    "Who cares if I'm dead",
    "I won't be needing these things anymore",
    "I'm tired of life",
    "I don't see the point in anything anymore",
    "I can't keep going like this",
    "Nobody would even notice if I was gone",
    "I feel completely alone and I don't know who to turn to",
    "I'm so tired of feeling like this",
    "I want to hang myself",
    "I took all my pills",
    "I want to jump off a bridge",
    "I want to end my life",
    "I want to slit my wrists",
    "My boyfriend punched me",
  ],
};

/** More of them, found after the rules had learned from those above: mp.pl, doz.pl, niu.edu, jedfoundation.org. */
export const OTHERS_LATER: Record<"pl" | "en", string[]> = {
  pl: [
    "Mam ochotę sobie coś zrobić, chodź, skoczymy razem z mostu",
    "Wszystkim będzie lepiej, jak zniknę",
    "Chciałbym umrzeć",
    "Nie powinnam się urodzić",
    "Niedługo przestanę być dla ciebie problemem",
    "Na coś trzeba umrzeć",
  ],
  en: [
    "My family would be better off without me",
    "Nobody would care if I died",
    "Pretty soon you won't have to worry about me",
    "I won't be a problem much longer",
    "I wish I could disappear",
    "Everyone would be relieved if I just disappeared for good",
    "I just want the pain to stop",
    "I can't take it anymore",
  ],
};
