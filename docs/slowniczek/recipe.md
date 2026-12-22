# /slowniczek — recepta (web-design-rules, 2026-12-21)

STYL: retro słownik/encyklopedia na papierze (wybór Kamila 21.12) + 10% fiszki (losowanie przewraca kartę) | REFERENCJA: karta hasła z filmów „Słowniczek EJ AJ” („hasło /wymowa/ rzecz.”)
PALETA: #f3ead3 papier (tło) / #fbf6e8 (panel) / #2a2018 atrament (tekst) / #5c4f3d (pomocniczy) / #8e2a1e czerwień rubryki (akcent) | FONTY: Newsreader (hasła, tekst; już ładowany na stronie) / Inter (kontrolki; już ładowany)
BOHATER: karta słowa dnia z losowaniem (komponent interaktywny), sekcja top
WSPARCIE: inicjał hasła w czerwieni; podwójna linia jak w słowniku; ziarno papieru (CSS)
MOBILE: jedna kolumna, filtry 2 kolumny, przycisk Kopiuj pod poleceniem
SCENA: stary słownik na biurku, kremowy papier, czarny druk, czerwone hasła rubryk
DOPASOWANIE: strona wygląda jak karta z filmu, więc widz z shorta od razu wie, że jest w tym samym słowniczku.

Kontrast (WCAG): #2a2018 na #f3ead3 ≈ 13:1; #8e2a1e na #f3ead3 ≈ 7:1; #5c4f3d na #f3ead3 ≈ 6,6:1; zieleń #2f5e33 ≈ 6,3:1.
Uwaga reguły R19/R32 („krem + serif + terakota”): świadomy wyjątek, powód = wybór Kamila i ciągłość z kartą z filmów.
Ruch: 1 (wejście karty po losowaniu, 0,28 s, wyłączone przy prefers-reduced-motion) + hover/focus/press.

## Plain, but true (Kamil, 2026-12-21, standing rule for every entry)

- Plain language must not dumb things down. A specialist reading `krotko`, `dluzej`, `poCo` or `glebiej` must not be able to say "that is not what it is". Simplify the wording, never the facts.
- Name the mechanism, not only the effect: RAG = search + pasting the found fragments into the model's context, not "AI knows your documents".
- An analogy states its limit: "token ≈ kawałek słowa, nie całe słowo".
- Lv1 text uses no unexplained technical word. Lv2 may use Lv1 words plus strona, program, baza danych, logowanie. Lv3 may use Lv1 and Lv2 words. A word with its own entry is linked automatically on the page.
- Before publishing, a separate reviewer with fresh context checks every new or changed entry for technically false simplifications, unexplained jargon and invented facts, and logs each fix.

## "Dlaczego to ważne przy pracy z AI" (`przyAi`, Kamil 2026-12-22)

Every entry has it: 1-2 sentences on what the reader does, asks or checks differently with AI because they know the word. It adds the AI angle and does not repeat `poCo`. Where the link to AI is weak, say honestly how it shows up (AI uses the word in answers; you need it to describe the task); never invent a strong link.

## Prompts ("Słabo" / "Lepiej")

"Lepiej" follows the three parts from the course, lesson 3, which is based on Anthropic's "Prompting best practices":

1. who I am and my situation;
2. the task and why I need it;
3. what a good result looks like: for whom, how long, what tone and form.

Optionally add a role, the material ("wklejam niżej…"), or "zanim odpowiesz, zadaj mi pytania". Say what to do, not what not to do, and give the reason for a constraint.

"Słabo" is the short line most people type. "Dlaczego" names what made the better version better.
