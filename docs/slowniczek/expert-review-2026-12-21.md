# Expert accuracy review of all entries, 2026-12-21

Four reviewers with fresh context each checked a quarter of the 304 entries for technically false simplifications, unexplained jargon and invented facts, and fixed them in place. The rule is in recipe.md under "Plain, but true". One line per fix: slug | field | problem | before -> after.

## Part 1

ai-act | dluzej | false | Im ważniejsza decyzja, którą system wspiera, tym więcej wyma -> Część zastosowań jest zakazana. Systemy wysokiego ryzyka, na przykład przy oceni
chunking | krotko | false | Dzielenie długich dokumentów na kawałki, żeby AI mogło znale -> Dzielenie długich dokumentów na kawałki, żeby wyszukiwanie znalazło właściwy fra
chunking | dluzej | false | W podejściu RAG AI nie czyta całej bazy, tylko kilka pasując -> W podejściu RAG system najpierw wyszukuje kilka fragmentów pasujących do pytania
czatbot | dluzej | false | Czatbot firmowy na stronie może mieć zawężoną wiedzę, tylko  -> Czatbot firmowy na stronie często działa na takim samym modelu, ale dostaje inst
czatbot | poCo | false | Wiesz, że czatbot ze strony sklepu i czat z AI to różne rzec -> Wiesz, że czatbot ze strony sklepu to nie to samo co czat z AI: odpowiada z doku
domena-dns-tls | dluzej | jargon | TLS to szyfrowanie połączenia, dzięki któremu w przeglądarce -> TLS szyfruje połączenie i potwierdza, że serwer naprawdę należy do tej domeny; d
ewaluacje | krotko | false | Zestaw pytań z oczekiwanymi odpowiedziami, którym sprawdza s -> Zestaw pytań z oczekiwanymi odpowiedziami albo zasadami oceny, którym sprawdza s
flexbox-i-grid | dluzej | false | Dzięki nim strona dobrze wygląda na różnych ekranach. -> Ułatwiają ułożenie strony tak, żeby dobrze wyglądała na różnych ekranach.
kontekst | dluzej | false | Ta pamięć rozmowy ma granicę: po dziesiątkach wiadomości AI  -> Ta pamięć rozmowy ma limit długości. W długiej rozmowie najstarsze części mogą z
lancuch-mysli | dluzej | false | Każdy krok widać i można go sprawdzić. -> Każdy krok widać i można go sprawdzić, choć rozpisane kroki nie zawsze dokładnie
losowosc-odpowiedzi | krotko | false | AI przy każdym słowie wybiera jedno z kilku pasujących, troc -> AI dobiera każdy kolejny kawałek tekstu losowo spośród pasujących, jak kostką, n
multi-tenancy | dluzej | false | Dane są rozdzielone, więc firma A nigdy nie zobaczy firmy B. -> Dane wszystkich firm często leżą w jednej bazie z oznaczeniem, do kogo należą, a
refaktoryzacja | poCo | jargon | tylko spłata długu, -> tylko spłata długu technologicznego,
spojnosc-danych | dluzej | jargon | Przy awarii sieci system rozproszony musi wybrać -> Przy awarii sieci system rozłożony na kilka serwerów musi wybrać
tailwind | krotko | jargon | w którym wygląd opisujesz krótkimi klasami przy elemencie. -> w którym wygląd opisujesz krótkimi nazwami (klasami) przy elemencie.
token | krotko | false | Kawałek tekstu. Na takie kawałki AI dzieli każde słowo. -> Kawałek tekstu, na jakie AI tnie to, co czyta i pisze. Częste słowo to zwykle je
token | dluzej | false | AI nie czyta całych słów, tylko krótkie kawałki. Długie albo -> AI nie czyta liter ani wprost słów, tylko takie kawałki. Krótkie, częste słowo b
trenowanie-modelu | dluzej | invented | Najpierw model czyta miliardy tekstów i uczy się przewidywać -> Najpierw model czyta ogromne ilości tekstu i uczy się przewidywać, jaki kawałek 
trenowanie-modelu | dluzej | false | W trakcie zwykłej rozmowy nie uczy się nowych rzeczy, widzi  -> W trakcie zwykłej rozmowy nie uczy się nowych rzeczy, widzi tylko to, co jest w 
url-i-https | dluzej | jargon | Zaczyna się od protokołu, potem jest nazwa domeny i dalsza ś -> Zaczyna się od sposobu połączenia (https://), potem jest nazwa strony, czyli dom
wyszukiwanie-w-sieci | dluzej | false | Gdy ma włączone wyszukiwanie, czyta aktualne strony i odpowi -> Gdy ma włączone wyszukiwanie, wpisuje pytanie do wyszukiwarki, czyta kilka znale

## Part 2

automatyzacja-procesow | dluzej | false/jargon: RPA = software, not physical robots; n8n unexplained | Robią to narzędzia typu n8n lub roboty RPA, które klikają ja -> Robią to narzędzia typu n8n, które łączą aplikacje przez ich API, albo programy 
baza-wektorowa | dluzej | false (mechanism): mechanism named; meaning comes from embedding model | bo porównuje znaczenia zapisane jako liczby, czyli embedding -> Model AI zamienia każdy fragment tekstu na listę liczb (embeddingi), w której po
cdn | krotko | false: CDN caches files, not 'the site' | trzymają kopię strony blisko odwiedzającego. -> trzymają kopie plików strony, np. zdjęć, blisko odwiedzającego.
cdn | dluzej | jargon: 'statyczne' unexplained; limit stated | Dobrze działa dla obrazów, filmów i plików statycznych. -> Najlepiej działa dla obrazów, filmów i plików, które rzadko się zmieniają. Dane 
cron | dluzej | false: cron = scheduler program, not the schedule | Taki harmonogram nazywa się cron, a pojedyncze zadanie to za -> Program, który pilnuje takiego harmonogramu na serwerze, to cron, a pojedyncze z
dostepnosc-cyfrowa | dluzej | jargon: screen reader unexplained | opisy zdjęć dla czytników ekranu -> opisy zdjęć dla czytników ekranu (programów, które czytają stronę na głos)
expo | krotko | jargon: React Native unexplained | w React Native. -> w React Native, czyli w JavaScripcie zamiast osobno dla iPhone'a i Androida.
fine-tuning | krotko | false: style is one of several goals | żeby pisał w Twoim stylu. -> np. żeby pisał w Twoim stylu albo formacie.
fine-tuning | dluzej | invented: fixed count softened | na kilkuset albo kilku tysiącach przykładów, które sam przyg -> na własnych przykładach pytań i dobrych odpowiedzi, od kilkudziesięciu do tysięc
historia-czatu | dluzej | false (incomplete): deletion not immediate at provider | Możesz ją zwykle usunąć lub wyłączyć w ustawieniach. -> Możesz ją zwykle usunąć lub wyłączyć w ustawieniach, ale dostawca może jeszcze p
kolejka | krotko | false: queue stores tasks, worker executes | Lista zadań, które program wykonuje po kolei, w swoim tempie -> Lista zadań czekających na wykonanie. Program w tle (worker) bierze je po kolei,
kontenery | krotko | false: 'wszędzie' overclaim | który działa tak samo wszędzie. -> który działa tak samo na różnych komputerach.
kontenery | dluzej | false: overclaim softened, isolation named | Kontener to paczka z programem i jego ustawieniami. Uruchomi -> Kontener to paczka z programem, jego bibliotekami i ustawieniami, odizolowana od
licencja | dluzej | legal: legal: add 'sprawdź z prawnikiem' | czy kod jest Twój, czy masz tylko prawo go używać. -> czy kod jest Twój, czy masz tylko prawo go używać. Przeniesienie praw wymaga zap
load-balancer | dluzej | false: failover not seamless; health check named | Gdy jeden serwer pada, load balancer wysyła ruch na pozostał -> Load balancer co chwilę sprawdza, które serwery odpowiadają. Gdy jeden pada, wys
mantine | dluzej | jargon: React unexplained | dla aplikacji napisanych w Reakcie. -> dla aplikacji napisanych w Reakcie (popularnej bibliotece JavaScript do budowy i
migracja-bazy | dluzej | false: schema same, data not | Dzięki temu test i produkcja wyglądają tak samo, a zmianę wi -> Dzięki temu test i produkcja mają ten sam układ tabel (dane są różne), a zmianę 
mvp | dluzej | false (incomplete): purpose = learning from real users | Reszta funkcji czeka, aż pierwsza wersja się sprawdzi. -> Dajesz ją prawdziwym ludziom, żeby sprawdzić, czy w ogóle tego chcą. Reszta funk
open-source | dluzej | false: copyleft scope | inne wymagają ujawnienia własnego kodu. -> inne wymagają, żeby zmieniony kod, gdy go dalej udostępniasz, też był otwarty.
outbox | dluzej | false (incomplete): at-least-once -> duplicates | Zamówienie nie zostanie zapisane bez wiadomości ani odwrotni -> Zamówienie nie zostanie zapisane bez wiadomości ani odwrotnie. Przez ponawianie 
post-mortem | dluzej | false: not exactly one change | Najważniejsza jest jedna zmiana w procesie albo teście, -> Najważniejsze są konkretne zmiany w procesie albo testach,
prompt-systemowy | dluzej | false: custom instructions != system prompt, appended to it | Fachowcy nazywają to promptem systemowym. -> Czat dokleja je do swojego promptu systemowego, czyli ukrytych instrukcji, które
pull-request | dluzej | jargon: gałąź unexplained | Programista pracuje na osobnej gałęzi, -> Programista pracuje na osobnej gałęzi (równoległej wersji kodu),
scrum | dluzej | false: Scrum Guide: sprint <= 1 month | w sprintach, czyli odcinkach zwykle kilkutygodniowych lub kr -> w sprintach, czyli odcinkach trwających najwyżej miesiąc, najczęściej tydzień lu
scrum | dluzej | false: Scrum has exactly 3 accountabilities | Ról jest kilka, na przykład product owner, który dba o to, c -> Role są trzy: product owner, który dba o to, co ma powstać, Scrum Master, który 
skill | dluzej | false (incomplete): skill may include scripts | To plik z opisem, jak wykonać dany rodzaj pracy, -> To plik z opisem, czasem z dołączonymi skryptami, jak wykonać dany rodzaj pracy,
tdd | dluzej | false (incomplete): refactor step missing | Dopiero potem piszesz tyle kodu, żeby test przeszedł. Efekt: -> Dopiero potem piszesz tyle kodu, żeby test przeszedł, a na końcu porządkujesz ko
tool-calling | dluzej | false (incomplete): request includes arguments | może poprosić o ich użycie, podając, jakie. -> może poprosić o użycie jednego z nich, podając, którego i z jakimi danymi.
ui-ux-designer | dluzej | false (narrow): UX includes research | UX to wygoda: czy użytkownik wie, gdzie kliknąć i szybko doj -> UX to doświadczenie użytkownika: poznanie jego potrzeb i to, czy wie, gdzie klik
wersja-darmowa-i-platna | krotko | false: free != always weaker model | Darmowy czat ma limity i słabszy model, a płatny daje więcej -> Darmowy czat ma mniejsze limity, a płatny daje więcej wiadomości, dodatki i czas
xss | dluzej | jargon: sesja unexplained | Może to ukraść sesję albo dane. -> Może to przejąć zalogowanie ofiary (sesję) albo ukraść dane.

## Part 3

bezstanowosc | krotko | false | Serwer nie pamięta Twojej poprzedniej wizyty. Każde zapytani -> Serwer nie trzyma w pamięci nic z poprzednich zapytań. Każde niesie to, czego po
cookies | krotko | false | Małe pliki, które strona zapisuje -> Małe porcje danych, które strona zapisuje
dlug-technologiczny | krotko | false | Bałagan w kodzie, który dziś działa, ale przez który każda k -> Skróty i bałagan w kodzie: dziś wszystko działa, ale przez nie każda kolejna zmi
firewall | dluzej | false | Nie zatrzyma wszystkiego, na przykład zhakowanego hasła. -> Nie zatrzyma wszystkiego, na przykład kogoś, kto loguje się ukradzionym hasłem, 
framework | dluzej | false | Framework daje to gotowe i narzuca -> Framework daje wiele z tego gotowe i narzuca
funkcja | krotko | false | który coś robi i zwraca wynik. -> który coś robi i zwykle zwraca wynik.
funkcja | dluzej | false | oddaje wynik poleceniem return. -> oddaje wynik, w wielu językach poleceniem return.
generowanie-wideo | poCo | invented | Wiesz też, że taki film trzeba oznaczyć jako zrobiony przez  -> Wiesz też, że taki film często trzeba oznaczyć jako zrobiony przez AI (zasady pl
halucynacja | dluzej | false | AI dobiera słowa, które dobrze do siebie pasują. Czy to praw -> AI składa odpowiedź słowo po słowie i wybiera to, co według wzorców z nauki najc
logi | dluzej | false | Nie wolno w nich zapisywać haseł -> Nie powinno się w nich zapisywać haseł
mqtt | dluzej | false | a każdy zainteresowany ją odbiera. -> a odbiera ją każdy, kto zapisał się na ten temat.
oauth | krotko | false | Standard, dzięki któremu logujesz się kontem Google czy Micr -> Standard pozwoleń: strona dostaje od Google czy Microsoftu dostęp do wybranych d
oauth | dluzej | false | Dostaje od Google potwierdzenie, kim jest, oraz zgodę na kon -> Po zgodzie użytkownika Google wydaje jej token, czyli przepustkę do konkretnych 
podpis-webhooka | dluzej | false | Dlatego wiadomość ma podpis wyliczony ze wspólnego sekretu.  -> Dlatego wiadomość ma podpis wyliczony z jej treści i sekretu, który znasz tylko 
responsywnosc | dluzej | false | Robią to reguły w CSS zwane media queries -> Robią to głównie reguły w CSS, na przykład media queries
sprawdzanie-odpowiedzi | dluzej | false | Jeśli odpowiedzi się różnią, trzeba zajrzeć głębiej. -> Jeśli odpowiedzi się różnią, trzeba zajrzeć głębiej. Zgodne odpowiedzi AI to jes
storage-obiektowy | dluzej | false | Zdjęć nie trzyma się w bazie danych -> Zdjęć zwykle nie trzyma się w bazie danych
sztuczna-inteligencja | dluzej | false | To programy, które nauczyły się wzorców z ogromu przykładów  -> Większość dzisiejszych AI to programy, które nauczyły się wzorców z ogromu przyk
wersjonowanie | dluzej | false | Numer często ma postać 2.1.3: duża zmiana, nowa funkcja, pop -> Numer często ma postać 2.1.3: zmiana, która psuje zgodność z poprzednią wersją, 
halucynacja | wymowa | false (schema: wymowa only for foreign words) | ha-lu-cy-na-cja -> removed

## Part 4

agile | poCo | false: płacisz za pracę, nie sztywną cenę (Agile to nie model rozliczeń) | Wiesz, że przy takim podejściu płacisz za pracę i dostajesz  -> W tym podejściu zakres zmienia się po drodze, dlatego takie projekty c
build | krotko | false: 'zebranie i sprawdzenie plików' -> przetworzenie i złożenie | Przygotowanie kodu do uruchomienia: zebranie i sprawdzenie p -> Zamiana kodu w aplikację gotową do uruchomienia: przetworzenie plików 
build | dluzej | false: 'zebrać w paczkę' -> przetworzyć do postaci dla komputera/przeglądarki i złożyć | Kod napisany przez człowieka albo AI trzeba przed publikacją -> Kod napisany przez człowieka albo AI trzeba przed publikacją przetworz
chmura | dluzej | jargon: 'serwery' na Lv1 -> komputery | Firmy wynajmują w niej też serwery: -> Firmy wynajmują w niej też całe komputery do swoich programów:
chmura | dluzej | jargon: 'serwery dostawcy' na Lv1 -> komputery dostawcy | trafia na serwery dostawcy -> trafia na komputery dostawcy
dane-treningowe | dluzej | invented: 'miliardy tekstów' -> ogromną ilość tekstów | czytał miliardy tekstów: -> przeczytał ogromną ilość tekstów:
idempotencja | dluzej | false: 'zapłacisz podwójnie' -> możesz zapłacić | Bez ochrony zapłacisz podwójnie. -> Bez ochrony możesz zapłacić podwójnie.
mcp | dluzej | false: brak mechanizmu -> serwer udostępnia narzędzia, model wybiera, aplikacja uruchamia, wynik wraca | Serwer MCP udostępnia na przykład skrzynkę mailową, kalendar -> Serwer MCP to mały program, który udostępnia AI na przykład skrzynkę m
mcp | poCo | false: 'zwykle chodzi o MCP' -> często | zwykle chodzi o MCP -> często chodzi o MCP
nda | dluzej | false: 'bez obaw, że pomysł trafi do konkurencji' -> nie gwarantuje, daje podstawę do roszczeń + sprawdź z prawnikiem | Pozwala swobodnie rozmawiać z wykonawcą, bez obaw, że pomysł -> Ułatwia otwartą rozmowę z wykonawcą, ale nie gwarantuje, że nic nie wy
obserwowalnosc | dluzej | jargon: 'ślady zapytań' bez wyjaśnienia | logi, wskaźniki i ślady zapytań. -> logi, wskaźniki i ślady zapytań, czyli zapis drogi pojedynczego zapyta
persona | dluzej | false: 'zmienia się sposób mówienia' (zmienia się też to, na co zwraca uwagę) | Wie dalej to samo, zmienia się sposób mówienia. -> Wie dalej to samo, zmienia się sposób mówienia i to, na co zwraca uwag
prawnik-it | dluzej | invented: 'zwykle wchodzi na początku i przy odbiorze' -> najbardziej przydaje się | Zwykle wchodzi na początku i przy odbiorze. -> Najbardziej przydaje się przed podpisaniem umowy i przy odbiorze.
rag | krotko | false: 'AI szuka w dokumentach' -> program wyszukuje fragmenty i wkleja je AI z pytaniem | AI najpierw szuka w Twoich dokumentach, a dopiero potem odpo -> Program najpierw wyszukuje pasujące fragmenty Twoich dokumentów i poda
rag | dluzej | false: 'odpowiada na ich podstawie, nie z pamięci' -> ma odpowiadać; zły fragment = zła odpowiedź | AI odpowiada na ich podstawie, a nie z pamięci, i może wskaz -> AI ma odpowiadać na ich podstawie, a nie z pamięci, i może wskazać, sk
rlhf | dluzej | false: 'model uczy się naśladować lepsze' -> model-oceniacz + trening pod wysokie oceny | Ludzie oceniają, które odpowiedzi modelu są lepsze, a model  -> Ludzie porównują odpowiedzi modelu i wskazują lepsze. Z tych ocen pows
saas | krotko | false: 'przez przeglądarkę' -> przez internet, zwykle w przeglądarce | Program, za który płacisz abonament i używasz go przez przeg -> Program, za który płacisz abonament i używasz go przez internet, zwykl
siec-neuronowa | dluzej | grammar: 'To nazwa nawiązuje' -> 'Nazwa nawiązuje' | To nazwa nawiązuje -> Nazwa nawiązuje
testy-automatyczne | poCo | false: 'wiesz, czy coś się nie rozsypało' -> tylko to, co testy sprawdzają | Po każdej zmianie wiesz od razu, czy coś się nie rozsypało. -> Po każdej zmianie wiesz od razu, czy nie rozsypało się to, co testy sp
uprzedzenia-ai | dluzej | false: 'odbija tylko dane' -> głównie dane i wybory trenujących | odbija tylko dane, z których się uczył. -> odbija głównie dane, z których się uczył, i wybory ludzi, którzy go tr
