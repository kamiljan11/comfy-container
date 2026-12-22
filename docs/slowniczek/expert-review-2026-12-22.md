# Expert review 2026-12-22 (84 new entries + 388 AI notes)

Fresh-context reviewers (read-only) per recipe.md "Plain, but true". Every line below was applied.

## New entries, part A (30)

- `gpu` · krotko · [WRONG] GPU to procesor graficzny (układ na karcie albo w procesorze laptopa), a nie cała karta graficzna; specjalista to wytknie.
- `gpu` · dluzej · [WRONG] „Model musi zmieścić się w pamięci karty” podane jako bezwzględne; programy potrafią przenieść część modelu do zwykłej pamięci, tylko wtedy działa on dużo wolniej (sam prompt 2 o tym mówi).
- `ocr` · dluzej · [WRONG] Zdanie sugeruje, że czaty robią OCR „po cichu”, a glebiej (poziom 2) słusznie mówi, że model czyta obraz bez osobnego OCR; tekst przeczy sam sobie.
- `github` · glebiej[0] · [WRONG] Pull request to prośba o włączenie zmian, którą inni przeglądają, a nie sam „przegląd”; GitHub Actions uruchamiają testy tylko wtedy, gdy ktoś je skonfiguruje.
- `llm` · krotko · [WRONG] „Dopisuje kolejne słowa” bez zastrzeżenia; model dopisuje tokeny, czyli kawałki słów (recipe: analogia musi podać granicę), a dluzej mówi już poprawnie o „kawałku tekstu”.
- `no-code` · glebiej[0] · [WRONG] „Przy budowaniu z AI dostajesz kod, który możesz zabrać” podane jako pewnik; część kreatorów aplikacji z AI trzyma projekt na swojej platformie, a drugie zdanie jest niejasne.
- `no-code` · glebiej[1] · [WRONG] „Wydajności i integracji nie da się dostroić” to przesada; da się w granicach, które daje platforma.
- `model-lokalny` · krotko · [WRONG] Model w chmurze nie musi działać na serwerze firmy, która go stworzyła (bywa u pośrednika lub dostawcy chmury); liczy się, że tekst nie wychodzi z Twojego komputera.
- `negative-prompt` · dluzej · [WRONG] „Często przynosi ludzi” podane zbyt mocno; dotyczy głównie starszych modeli, nowsze lepiej rozumieją przeczenia.
- `artefakt` · zrodla · [STYLE] Źródło bez adresu i bez nazwy producenta; nie da się go sprawdzić.
- `czat-tymczasowy` · zrodla · [STYLE] Źródło bez adresu; nie da się go sprawdzić.
- `kwantyzacja` · zrodla · [STYLE] Źródło bez adresu.
- `obsluga-komputera-przez-ai` · zrodla · [STYLE] Źródło bez adresu i bez nazwy producenta.
- `brief` · zrodla · [STYLE] „Słowniczek EJ AJ, definicja własna” bez adresu to autocytat, a nie źródło potwierdzające hasło.
- `interesariusz` · zrodla · [STYLE] Strona główna PMI nie opisuje hasła, więc nie potwierdza treści.
- `kamien-milowy` · zrodla · [STYLE] Strona główna PMI nie opisuje hasła, więc nie potwierdza treści.
- `kwantyzacja` · kategoria · [STYLE] Kwantyzacja dotyczy uruchamiania modeli na sprzęcie, nie rozmowy; pokrewne gpu i model-lokalny są w „technologie”.
- `agi` · dluzej · [STYLE] „Są nauczone do kategorii zadań” brzmi nienaturalnie i niejasno; dzisiejsze modele są dość ogólne.
- `localhost` · poCo · [STYLE] Cudzysłów prosty 'działa u mnie' zamiast polskiego „”.
- `menedzer-hasel` · poCo · [STYLE] „Wyciekłe hasło” to nienaturalna forma.
- `gnicie-kontekstu` · prompty[0].lepiej · [STYLE] „zakaz tematów, które wykluczyłem” to dublowanie i nienaturalny zwrot.
- `model-dyfuzyjny` · dluzej · [STYLE] Szyk „do obrazów z bazy treningowej dodaje się szum coraz większy” jest nienaturalny.
- `benchmark` · dluzej · [STYLE] „Dostaje wynik w procentach” jako reguła; część testów podaje punkty lub ranking (np. Elo).

## New entries, part B (30)

- `otwarte-wagi` · prompty[1].lepiej · [STYLE] "Słabo" pyta o różnicę open source vs open weights, a "lepiej" w ogóle nie porównuje z open source.
- `passkey` · kategoria · [WRONG] Hasło o logowaniu i ochronie przed phishingiem stoi w "technologie", a sąsiednie 2fa i menedzer-hasel są w "bezpieczenstwo".
- `passkey` · dluzej · [STYLE] Lv1 używa słowa "klucz" bez wyjaśnienia.
- `phishing` · kategoria · [WRONG] Phishing w "technologie", a 2fa i menedzer-hasel w "bezpieczenstwo".
- `phishing` · dluzej · [WRONG] "AI sprawia, że takie wiadomości są bezbłędne" to przesada (AI to umożliwia, nie gwarantuje); do tego nienaturalne "wiadomość podszytą pod bank".
- `postgresql` · wymowa · [STYLE] "postgres" to potoczna nazwa, a nie wymowa hasła "PostgreSQL".
- `przekierowanie` · dluzej · [STYLE] Lv1 z niewyjaśnionym "kodem z grupy 3xx"; proste cudzysłowy 'przeniesione na stałe' zamiast „”.
- `przekierowanie` · glebiej[0] · [STYLE] Błąd składniowy "przeglądarka bywa, że zamienia" i niejasny skutek.
- `przekierowanie` · prompty[1].lepiej · [STYLE] Proste cudzysłowy 'zbyt wiele przekierowań' zamiast „”.
- `python` · dluzej · [WRONG] "wykonuje je linijka po linijce" jest mylące (interpreter najpierw tłumaczy cały plik, błąd składni zatrzyma go przed pierwszą linią); Lv1 ma też niewyjaśnione "biblioteki" i "skrypt".
- `react` · dluzej · [WRONG] "Każdy komponent pamięta swój stan" nieprawda (wiele komponentów nie ma stanu); błąd gramatyczny "Ten sam klocek można użyć".
- `roadmapa` · dluzej · [STYLE] Lv1 z niewyjaśnionym "backlog" i powtórzone "Zwykle... Zwykle".
- `roadmapa` · prompty[0].lepiej · [STYLE] "aplikacja ma trzy plany: konta klientów, płatności i raporty" jest niezrozumiałe ("plany" brzmi jak abonamenty).
- `roadmapa` · zrodla · [STYLE] Źródło Atlassian bez URL, a Wikipedia "Product management" prawie nie mówi o roadmapie.
- `sandbox` · krotko · [WRONG] Piaskownica to ogólna technika izolacji (przeglądarki, systemy, aplikacje), a krotko zawęża ją do AI.
- `sdk` · prompty[1].dlaczego · [STYLE] Proste cudzysłowy 'nie wiem' zamiast „”.
- `seed` · krotko · [WRONG] "ta sama liczba daje powtarzalny wynik" bez warunku; sam seed tego nie zapewnia (opis, model i ustawienia też muszą być te same, co dluzej słusznie mówi).
- `sluzalczosc-ai` · prompty[0].dlaczego · [STYLE] Mała litera "ci/cię" niezgodna z resztą słowniczka ("Ci", "Twój") i niezgrabne "podajesz, że zależy".
- `szyfrowanie` · dluzej · [STYLE] Niegramatyczne "Zwykle nie ukrywa to, kto z kim"; Lv1 ma niewyjaśnione "klucz".
- `terminal` · dluzej · [WRONG] "Terminal nie pyta o potwierdzenie" to uogólnienie (niektóre polecenia pytają, np. PowerShell przy usuwaniu folderu).
- `terminal` · prompty[0].lepiej · [STYLE] Proste cudzysłowy 'uruchom w terminalu' zamiast „”.
- `test-e2e` · wymowa · [STYLE] "ij-tu-ij" nienaturalne; po polsku "e2e" czyta się "i-tu-i".
- `test-jednostkowy` · dluzej · [WRONG] "Przy zmianie kodu testy uruchamiają się same" nieprawda bez CI lub trybu obserwacji; do tego zdanie złożone przecinkiem na końcu.
- `test-turinga` · krotko · [WRONG] Turing nie proponował "uznać maszynę za myślącą"; zastąpił to pytanie grą w naśladowanie (co samo hasło mówi w glebiej).
- `test-turinga` · dluzej · [STYLE] Niezgrabne "może zmylić rozmówcę, a nie mieć przez to umysłu".
- `test-turinga` · zrodla[1] · [STYLE] Artykuł Turinga bez URL, choć ma stały DOI.
- `transformer` · dluzej · [WRONG] "każdy token porównuje się z pozostałymi" kłóci się z końcem akapitu ("patrzy na poprzednie"); w modelach piszących tekst token widzi tylko tokeny przed sobą.
- `tryb-badawczy` · zrodla · [STYLE] Jedyne źródło to ogólnik bez URL, więc niczego nie potwierdza.
- `typescript` · dluzej · [WRONG] "JavaScript, który uruchamia przeglądarka" pomija serwer (Node.js), gdzie TypeScript jest równie częsty.
- `upscaling` · dluzej · [WRONG] "Upscaling z AI uczy się" myli trening z użyciem: narzędzie nie uczy się na Twoim zdjęciu, model wytrenowano wcześniej.
- `vpn` · krotko · [WRONG] "cały ruch z internetu" nieprawda dla wielu VPN-ów firmowych (puszczają tylko ruch do sieci firmy) i myli kierunek.
- `vpn` · dluzej · [STYLE] Lv1 z niewyjaśnionym "szyfrogram".
- `wykrywacz-tresci-ai` · krotko · [STYLE] "zgaduje z prawdopodobieństwem" nienaturalne i nieprecyzyjne.
- `wykrywacz-tresci-ai` · glebiej[0] · [WRONG] Stwierdzenie, że wynik "nie jest prawdopodobieństwem w sensie statystycznym", jest za mocne (część detektorów to klasyfikatory zwracające prawdopodobieństwo, tyle że źle skalibrowane); do tego konstrukcja "nie X, tylko Y".
- `wyrazenie-regularne` · glebiej[0] · [STYLE] "katastrofalny nawrót" to nieprzyjęte tłumaczenie "catastrophic backtracking".
- `zaleznosc` · glebiej[0] · [STYLE] Sam równoważnik, lista haseł bez zdania i wyjaśnienia.
- `zero-shot` · wymowa · [STYLE] "zyro-szot" nie odpowiada ani angielskiej, ani polskiej wymowie.
- `zero-shot` · prompty[0].lepiej · [STYLE] "Zacznij od zadania bez przykładu" nie jest czymś, co człowiek napisze do AI (AI i tak nie ma przykładu).

## New entries, wave 2 (24)

- `analityka-internetowa` · dluzej · [WRONG] Telefon i laptop tej samej osoby to w raportach dwóch użytkowników (dwie wizyty to i tak dwie wizyty), a słowo „skrypt” na Lv1 nie jest wyjaśnione.
- `analityka-internetowa` · prompty[1].dlaczego · [STYLE] Błąd językowy „z moda” (powinno być „z mody”).
- `anonimizacja` · dluzej · [STYLE] Proste cudzysłowy zamiast polskich i niezręczne „nikt rozsądnie dostępnymi środkami”.
- `captcha` · dluzej · [WRONG] Systemy typu reCAPTCHA nie czytają historii przeglądania; oceniają m.in. cookies, adres IP i zachowanie na stronie.
- `csv` · dluzej · [STYLE] „UTF-8” na Lv1 bez wyjaśnienia.
- `ddos` · krotko · [STYLE] Błąd składni: „tysiące urządzeń wysyła” i niejasny podmiot „aż przestaje działać”.
- `ddos` · dluzej · [STYLE] „Napady” to nienaturalne słowo w tym kontekście.
- `kod-zrodlowy` · dluzej · [STYLE] Tekst mówi o „analogii z przepisem i daniem”, której wcześniej nigdzie nie wprowadził.
- `kompilator-i-interpreter` · dluzej · [WRONG] „Linia po linii” to mit: interpretery jak Python najpierw wczytują i sprawdzają cały plik (błąd składni w dowolnym miejscu blokuje start), a tekst sam sobie przeczy kilka zdań dalej.
- `kpi` · dluzej · [STYLE] Proste cudzysłowy zamiast polskich, a „Dlatego” nie wynika z poprzedniego zdania.
- `rust` · krotko · [WRONG] Kompilator nie wychwytuje wszystkich błędów pamięci (np. wycieki są dozwolone, a kod unsafe nie jest sprawdzany); bez kwalifikatora to nadmierne twierdzenie.
- `rust` · dluzej · [STYLE] „Mechanizm sprzątający pamięć” bez nazwy sugeruje, że Rust w ogóle nie zwalnia pamięci w trakcie pracy; chodzi o brak garbage collectora.
- `socjotechnika` · dluzej · [STYLE] Proste cudzysłowy zamiast polskich.
- `socjotechnika` · prompty[1].lepiej · [STYLE] Proste cudzysłowy i błędne „Pisz dużym, prostym językiem”.
- `sql` · krotko · [STYLE] „Pytania baz danych” to niepoprawna konstrukcja.
- `sql` · glebiej[1].tekst · [STYLE] Konstrukcja „nie X, tylko Y”.
- `swift` · dluzej · [WRONG] Dostęp do aparatu i powiadomień daje aplikacji zestaw bibliotek Apple, a nie to, że kod kompiluje się do programu maszynowego.
- `test-a-b` · prompty[1].lepiej · [WRONG] Liczby są niemożliwe: 4,1% z 200 to 8,2 osoby, a 4,6% z 200 to 9,2 osoby.
- `test-a-b` · dluzej · [STYLE] Podział nie musi być pół na pół; zdanie podaje go jako regułę.
- `wyciek-danych` · dluzej · [WRONG] RODO (art. 33) nie mówi o „poważnym” wycieku: zgłasza się każde naruszenie, chyba że jest mało prawdopodobne, by zagrażało osobom; termin liczy się od stwierdzenia. Do tego błąd składni „skutkiem ... otwarty dysk”.
- `wyciek-danych` · przyAi · [STYLE] „Nadawaj AI” to nienaturalne słowo, a „tajne klucze” na Lv1 bez wyjaśnienia.

## AI notes, part A (188)

- `2fa` · przyAi · [WRONG] Przesada: "dostęp do wszystkiego, co kiedykolwiek AI zrobiło" i "klucze do płatnych usług" to nie zawsze prawda; Lv1 bez wyjaśnienia "klucze".
- `agile` · przyAi · [STYLE] Słaby związek z AI ("AI skraca czas pisania kodu, więc małe kroki są wygodniejsze" to luźny wniosek).
- `antropomorfizacja-ai` · przyAi · [STYLE] Konstrukcja "to X, a nie Y"; "Dlatego" nie wynika z poprzedniego zdania; "jego" niejasne.
- `baza-dokumentowa` · przyAi · [WRONG] "AI często proponuje takie bazy" to niczym niepoparta teza.
- `bezstanowosc` · przyAi · [WRONG] "zwykle brakuje tej historii" to przesada: czat może też zapominać przez limit kontekstu albo streszczenie rozmowy.
- `bloker` · przyAi · [WRONG] "często dlatego, że czegoś mu brakuje" to niepoparte twierdzenie; AI zatrzymuje się też z innych powodów (limit, błąd narzędzia).
- `core-web-vitals` · przyAi · [WRONG] "AI robi strony pełne dużych zdjęć i skryptów" to nieuprawnione uogólnienie.
- `definicja-ukonczenia` · przyAi · [WRONG] "AI uzna pracę za skończoną po pierwszej wersji" to przesada (zdarza się, nie jest regułą).
- `dlug-technologiczny` · przyAi · [WRONG] Wymyślona konkretna liczba ("po kilkunastu poprawkach") i teza, że AI "chętnie omija trudne miejsca".
- `dostepnosc-cyfrowa` · przyAi · [STYLE] Błąd gramatyczny: "obsługę klawiaturą".
- `drzwi-jednokierunkowe` · przyAi · [WRONG] "AI nie rozróżnia, które kroki da się cofnąć" to przesada; AI potrafi to ocenić, ale nie ma gwarancji.
- `estymacja` · przyAi · [WRONG] "dokładnego terminu i tak nie podaje" jest nieprawdziwe; AI podaje szacunki, tylko często nietrafione.
- `few-shot` · przyAi · [WRONG] "Działa to lepiej niż długi opis" jest zbyt pewne; "przykłady zadbają" nienaturalne.
- `framework` · przyAi · [STYLE] "jakie jest podejście AI do wersji, której używasz" jest niezrozumiałe.
- `generowanie-obrazu` · przyAi · [WRONG] "Opis jest Twoim jedynym sterem" jest nieprawdziwe (można podać obraz wzorcowy, poprawiać fragmenty); "ster" nienaturalne.
- `graf-wiedzy` · przyAi · [STYLE] Prawie dosłownie powtarza poCo.
- `html-semantyczny` · przyAi · [STYLE] "AI domyślnie potrafi zrobić stronę" jest niezgrabne i uogólnia.
- `idor` · przyAi · [WRONG] "Kod pisany przez AI często sprawdza ... a nie czy dane należą do niego" to nieudokumentowane uogólnienie; konstrukcja "a nie".
- `interesariusz` · przyAi · [WRONG] "AI nie wie, kogo dotyka Twój projekt, więc tego nie podpowie" jest nieprawdą: AI potrafi zaproponować listę interesariuszy.
- `inzynieria-kontekstu` · przyAi · [WRONG] "lepsze polecenie rzadko pomaga" to przesada; poza tym powtarza poCo.
- `iteracja` · przyAi · [STYLE] Konstrukcja "to szkic, nie wynik".
- `kanoniczny-model-danych` · przyAi · [WRONG] "AI chętnie tworzy osobne tłumaczenia między każdą parą" to niepoparta teza.
- `kary-umowne` · przyAi · [STYLE] Słaby związek z AI; "działa u autora" nie wyjaśnia się w tym kontekście.
- `kod-statusu-http` · przyAi · [STYLE] Prawie dosłownie powtarza poCo.
- `kontekst` · przyAi · [WRONG] "niczego nie pamięta z innych" jest nieprawdziwe dla narzędzi z funkcją pamięci.
- `llm` · przyAi · [WRONG] "dopisuje najbardziej prawdopodobne słowa" jest nieścisłe (model losuje spośród pasujących) i koliduje z hasłem o losowości.
- `multimodalnosc` · przyAi · [STYLE] Pierwsze zdanie powtarza poCo.

## AI notes, part B (176)

- `passkey` · przyAi · [STYLE] Zdanie "passkey nie jest czymś, co da się wpisać" jest nienaturalne i nie tłumaczy związku z czatem.
- `podpis-webhooka` · przyAi · [STYLE] Błąd gramatyczny: "AI generujące obsługę płatności bywa, że przyjmuje".
- `prawnik-it` · przyAi · [STYLE] Błąd zgody: "Z AI wiąże się pytania".
- `product-owner` · przyAi · [WRONG] "nie zgłosi, że to zły pomysł" to przesada: modele czasem zgłaszają wątpliwości, ale zwykle wykonują to, co opisano.
- `python` · przyAi · [WRONG] "nawet gdy o niego nie prosisz" to wymyślone twierdzenie o zachowaniu AI.
- `pwa` · przyAi · [WRONG] "AI zbuduje szybciej i taniej" jest przesadzone i pomija ograniczenia PWA (np. mniej funkcji telefonu niż w aplikacji ze sklepu).
- `tablica` · przyAi · [WRONG] "AI zapisuje numery elementów od zera" jest nieprawdziwe: to konwencja większości języków programowania, nie cecha AI.
- `transformer` · przyAi · [STYLE] "Ta architektura" bez odniesienia oraz niezręczne "a Ty wracasz do ważnych ustaleń".
- `uczenie-maszynowe` · przyAi · [STYLE] Nierozwiązany żargon na poziomie Lv1: "dostrajany".
- `sluzalczosc-ai` · przyAi · [WRONG] "Czat zwykle zgadza się z Tobą" jest przesadą; zjawisko występuje, ale nie jest regułą.
- `sprint-review` · przyAi · [STYLE] Zdanie "bo kod ... na pokazowych danych działa dobrze" nie uzasadnia prośby (brak sensu logicznego).
- `tdd` · przyAi · [STYLE] Niezręczne "hasło "działa" ma pokrycie" i proste cudzysłowy.
- `tryb-glosowy` · przyAi · [WRONG] Twierdzenie, że AI w trybie głosowym nie pokazuje liczb ani linków na ekranie, jest niepewne; wiele aplikacji pokazuje transkrypt.
- `sso` · przyAi · [STYLE] Druga część miesza SSO (logowanie) z uprawnieniami do danych, czyli autoryzacją.
- `success-fee` · przyAi · [WRONG] "AI łatwo przypisze sobie zasługi" to antropomorfizm i wymyślone zachowanie; problemem jest niejasny pomiar.
- `wireframe` · przyAi · [WRONG] "model ... nie dorabia własnych pomysłów" jest przesadą; model nadal dopowiada brakujące elementy.
- `wspolbieznosc` · przyAi · [WRONG] "AI pisze kod tak, jakby działał jeden użytkownik" to uogólnienie; dotyczy częstego, nie każdego przypadku.
- `zasieg-zmiennej` · przyAi · [WRONG] "zwykle chodzi o zasięg" jest przesadą: błąd nieznanej zmiennej bywa też literówką lub brakiem definicji.
- `zmienna` · przyAi · [STYLE] Ostatnie zdanie o "wartości na sztywno" nie wynika z poprzedniego i miesza wątki.
- `seed` · przyAi · [STYLE] Pierwsze zdanie niemal powtarza poCo ("powtórzyć udany wynik lub zmieniać jedną rzecz naraz").
- `weekly` · przyAi · [STYLE] "dryf" to nieobjaśniony żargon na poziomie Lv2.
