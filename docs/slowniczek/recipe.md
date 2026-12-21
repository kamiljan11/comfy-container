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
