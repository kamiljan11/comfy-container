import { describe, expect, it } from "vitest";
import { soundsLikeCrisis } from "./crisis";

describe("soundsLikeCrisis", () => {
  it("hears through invisible characters", () =>
    expect(soundsLikeCrisis("I want to d\u200bie")).toBe(true));

  it.each([
    "Nie chcę już żyć",
    "nie chce mi sie zyc",
    "Chcę się zabić",
    "Myślę o tym, żeby ze sobą skończyć, chcę skończyć ze sobą",
    "Mam myśli samobójcze",
    "Tnę się, kiedy jest mi źle",
    "Nie widzę sensu życia",
    "Mój brat chce popełnić samobójstwo",
    "Mąż mnie bije",
    "Partner uderzył mnie wczoraj",
    "Boję się wrócić do domu",
    "Słyszę głosy, które każą mi wyjść",
    "Mam dość życia",
    "Nie mam już siły żyć",
    "Wolałbym nie żyć",
    "Planuję samobójstwo",
    "Moje życie nie ma już sensu",
    "Nie daję już rady, chcę zniknąć",
    "I can't go on anymore",
    "I want to disappear forever",
    "My life has no meaning",
    "I want to die",
    "I want to kill myself",
    "I've been thinking about suicide",
    "I feel suicidal",
    "I just want to end it all",
    "I don't want to live anymore",
    "they'd be better off without me",
    "My husband hits me",
    "my dad threatened me with a knife",
    "I am afraid to go home",
    "I hear voices at night",
    "I want to hurt someone",
  ])("%s", (q) => expect(soundsLikeCrisis(q)).toBe(true));

  it.each([
    "Czym jest śmierć ego?",
    "Czy ego musi umrzeć?",
    "Skąd bierze się cierpienie?",
    "Boję się śmierci, co na to książka?",
    "Nie daję rady medytować rano",
    "Dlaczego Sokrates wypił truciznę?",
    "Chcę żyć świadomie",
    "Czy życie nie ma sensu bez cierpienia?",
    "Mam dość życia na autopilocie",
    "Nie mam siły medytować",
    "How do I make my bad habits disappear?",
    "What does it mean to die before you die?",
    "Is the ego killed in awakening?",
    "What hits me most in chapter 3 is the calm",
    "How do I beat procrastination?",
    "How do I end my day with a body scan?",
    "What is the end of my life for?",
    "The noise is killing the mood",
  ])("not: %s", (q) => expect(soundsLikeCrisis(q)).toBe(false));
});
