# /kurs: landing pełnego kursu Claude (lista oczekujących)

Strona prawdziwa (nie demo). Źródło faktów: transkrypt darmowego kursu (nagranie 2026-12-14, cięcie
`work_long_2026-12-14_kurs-darmowy/cut_text.txt`, rozdziały `chapters.json`, film końcowy 2:18:28,
`out/final.mp4` 8308 s). Każde zdanie o kursie płatnym wynika z tego, co Kamil mówi w filmie
(w9371-9418 oraz w23006-23182). Ceny, daty startu i liczby zapisanych NIE ma, bo ich nie ma w źródłach.

## Oferta (4 zdania)

1. Kamil Jan robi pełny kurs Claude po polsku dla ludzi bez wiedzy technicznej, którzy chcą, żeby AI
   robiło za nich prawdziwą pracę.
2. Rozwiązuje to, że z AI łatwo zacząć, ale trudno wiedzieć, co jest możliwe, co działa na darmowym
   planie i jak nie dać się zmyślonym faktom ani limitom.
3. Dlaczego on: na co dzień buduje firmom systemy z AI, prowadzi prawie 30 zadań, które Claude robi
   sam, a cały swój system pracy udostępnia za darmo na kamiljan.com/claude; darmowa część kursu to
   2 h 18 min na YouTube.
4. Teraz: zapisz się na listę, a dostaniesz wiadomość, gdy kurs ruszy.

## VoC

Research forów (1 wyszukiwanie, 2026-12-18) nie dał weryfikowalnych cytatów kupujących.
Zastępczo: obiekcje i bóle, na które Kamil odpowiada w filmie (źródło = transkrypt, nie cytaty klientów):

- limity („najczęstsza skarga”, rozdział ch18),
- zmyślanie faktów (ch8),
- menu po angielsku, rozmowa po polsku (ch3),
- „po co płacić, jak jeszcze nie wiemy, czy się przyda” (w1553-1612): dlatego start na darmowym planie.
  Brak: prawdziwe opinie widzów. Uzupełnić po publikacji longa (komentarze YT).

## Akcja

- Typ: formularz e-mail (lista oczekujących), serwer `joinCourseWaitlist`.
- CTA (jeden tekst wszędzie): **Zapisz się na listę**
- Miejsca: hero, pasek po sekcji poziomów, sekcja końcowa, przycisk formularza.

## Sekcje

| #   | sekcja                       | H2                                                                                             | dowód / źródło                               |
| --- | ---------------------------- | ---------------------------------------------------------------------------------------------- | -------------------------------------------- |
| 1   | hero                         | Kurs Claude w praktyce                                                                         | film: krótkie lekcje ~20 min, klikamy razem  |
| 2   | problem                      | Claude umie dużo. Trudniej wiedzieć, od czego zacząć i za co płacić (19.12: wg rankingu pytań) | ch2, ch8, ch18                               |
| 3   | 4 poziomy (schody, rysowane) | Cztery poziomy, jak w darmowym filmie                                                          | ch2 + tematy rozdziałów                      |
| 4   | co dostajesz                 | Co będzie w kursie                                                                             | w23058-23182                                 |
| 5   | dla kogo (mit / prawda)      | Ten kurs jest dla Ciebie, jeśli                                                                | ch1, ch2, ch4                                |
| 6   | autor                        | Kto prowadzi                                                                                   | ch1, ch37-40, kamiljan.com/claude            |
| 7   | darmowy start                | Zacznij od darmowego filmu                                                                     | film 2:18, kanał YT                          |
| 8   | FAQ                          | Pytania                                                                                        | transkrypt; brak ceny i daty = mówimy wprost |
| 9   | zapis                        | Zapisz się na listę                                                                            | formularz                                    |

## Braki danych (pytania do Kamila)

1. Cena i model subskrypcji (miesięczna? roczna?).
2. Data startu albo choćby miesiąc.
3. Nazwa kursu (robocza: „Kurs Claude w praktyce”).
4. Platforma społeczności (Skool? Discord? własna).
5. Link do longa na YT: strona /kurs i mail z podziękowaniem linkują prosto do filmu https://youtu.be/LaEbM3B53w4 (Kamil 2026-12-18; jedno źródło: `FREE_FILM_URL` w src/content/kurs/pl.ts).
6. Mail do zapisanego: TAK, double opt-in (ADR 0011). Formularz -> mail z podziękowaniem i linkiem; dopiero klik na `/kurs/potwierdz` zapisuje kontakt w Resend i wysyła powiadomienie do Kamila.
7. Zgoda przy formularzu: jedna linia pod przyciskiem z linkiem do /polityka-prywatnosci (sekcja „Lista oczekujących na kurs”, podstawa: zgoda). Retencja 2 lata do potwierdzenia przez Kamila.
8. Metryka: liczba zapisów (maile z tematem „[kurs] zapis na listę”); celu liczbowego brak. Lupa z grą i taniec robota nie mają własnej metryki (świadomie: to zabawa i pokaz, nie lejek); oceniamy je tylko przez liczbę zapisów przed i po wdrożeniu #148.

## Decyzje Kamila o zachowaniu strony (2026-12-18, PR #147 i #148)

- Nitka przez całą stronę, przez środek elementów, wychodzi z terminala w hero; robot w rogu pisze, co rysuje.
- Robot najpierw pisze, potem sekcja się pokazuje („zgraj animacje w czasie”).
- Lupa tylko nad górną sekcją (wzór: krokowski.pl), pod nią polecenia, które ją zbudowały; mini gra: 5 bugów do złapania kliknięciem.
- Przewijanie w górę: linia cofa się na pomarańczowo, robot (czerwone oczy) zjada elementy, z których się cofa; w dół: „czyli jednak w dół?”, niebieskie oczy, odbudowuje. Przycisk zapisu nigdy nie jest zjadany; stuknięcie albo kursor oddaje element. Przy reduced motion nic nie jest zjadane.
- Na końcu robot przeskakuje na „Zapisz się na listę” i tańczy (ok. 15 s); przy powrocie: „hej, gdzie idziesz? tutaj jest przycisk!”.
- Przeładowanie zawsze od góry; powrót w obrębie strony zostawia miejsce.

## Status

- humanizer: wynik w PR (liczba flag przed/po).
- Elementy demo: brak.
