import { type CaseStudy } from "./caseStudies";

/**
 * Polish edition of the case studies in ./caseStudies.ts — same slugs,
 * same order, same facts. Translated one study at a time and then checked by
 * an independent reviewer against the English original for anything that
 * changed a number, a date, a name or a claim (2026-09-13; the studies added
 * or rewritten in December: 2026-12-24). The stack lists
 * are not translated, so a test can assert they are identical.
 *
 * English stays the source of truth: edit a fact there first, then here.
 */
export const FEATURED_PL: CaseStudy[] = [
  {
    slug: "b2b-quote-to-order-platform",
    title: "13-etapowa maszyna stanów, która prowadzi firmę dystrybucyjną B2B",
    resultsPreview:
      "Na tej platformie prawdziwa firma dystrybucyjna B2B działająca w trzech branżach pracowała na co dzień, a handlowcy używali jej w terenie na telefonach. W 2026 przekazałem ją razem z firmą. Stan zamówienia mieszkał kiedyś w arkuszach i w czyjejś pamięci. Zamieniłem go w jawną 13-etapową maszynę stanów w Postgresie, więc proces nie utknie na etapie, za który nikt nie odpowiada, ani nie wyśle klientowi SMS-a dwa razy.",
    problem:
      "Zapytaj handlowca, gdzie jest zamówienie, a uczciwa odpowiedź brzmiała: zależy, kogo zapytasz. Jedna branża wyceniała zlecenia w arkuszu na czyimś laptopie. Druga śledziła status w wątku na czacie. Klient dzwonił z pytaniem, czy jego zamówienie przeszło odprawę celną, a my goniliśmy trzy osoby, żeby to ustalić.\n\nKażda oferta powstawała ręcznie. Stan każdego zamówienia był czymś, co ktoś pamiętał. A gdy wolumen rósł, pamiętanie zaczęło zawodzić. Zamówienia stały na etapie, którego nikt nie zauważał. Dwie osoby aktualizowały to samo zlecenie i nie zgadzały się co do tego, jak jest naprawdę.\n\nPraca nie była trudna. Nic nie było jedynym źródłem prawdy, a koszt tego rósł z każdym zamówieniem.",
    context:
      "MAS Group, firma stojąca za MAS Parts i MAS Prints, była w czasie tej budowy dystrybutorem B2B i prowadziła równolegle trzy branże: części samochodowe, druk i logistykę. Każdą wyceniało się inaczej, a każde zamówienie szło przez własne kroki. Na tych samych danych pracowały trzy rodzaje osób: klienci sprawdzający własne zamówienia, handlowcy, którzy je wyceniali i prowadzili, oraz administratorzy, którzy widzieli wszystko.\n\nOgraniczenia ukształtowały całość. Na starcie budowałem to sam, bez zaplecza operatorów, którzy niańczyliby stan. Ludzie, którzy używali tego na co dzień, nie byli techniczni i pracowali w terenie na telefonach. A skutki uboczne nie są kosmetyczne: kiedy system wysyła SMS albo uruchamia krok odprawy celnej, po drugiej stronie jest prawdziwy klient. Musi działać poprawnie we wtorkowe popołudnie przy dwudziestu zamówieniach w toku, a nie tylko w demo.",
    myRole:
      "Zaprojektowałem i zbudowałem tę platformę od początku do końca. Model danych w Postgresie i polityki bezpieczeństwa są moje, a to właśnie ta część decyduje, czy całości można zaufać. Zatrudniałem i prowadziłem programistów, którzy ją rozwijali, i wyznaczałem granice, w których pracowali, żeby nowa funkcja nie mogła po cichu zepsuć maszyny stanów ani reguł dostępu.\n\nSzkoliłem też zespół handlowy, który z niej korzystał. Dzięki temu o każdej niedoróbce dowiadywałem się od razu, gdy ktoś w terenie mówił mi, że aplikacja zrobiła coś, czego się nie spodziewał. Podwykonawcy dobudowywali kolejne funkcje. Rdzeń, od którego zależała poprawność, czyli schemat i row-level security (RLS), był mój, aż w 2026 odszedłem z firmy.",
    decisions: [
      {
        decision:
          "Zamodelować cykl życia od oferty do zamówienia jako jawną 13-etapową maszynę stanów w Postgresie, z ograniczonym zbiorem przejść. To jedyne źródło prawdy.",
        why: "Awaria, którą rozwiązywałem: stan zamówienia żyjący w głowach ludzi i w rozsypanych flagach boolowskich, które sobie przeczą. Trzymaj stan w jednym miejscu, ogranicz przejścia, a dwie osoby nie mogą się nie zgadzać co do tego, jak jest naprawdę. Skutek uboczny też nie odpali z niejednoznacznego stanu.",
        rejected:
          "Garść flag boolowskich: is_quoted, is_confirmed, is_shipped. To szybka droga i tak robi większość aplikacji wyrosłych z arkuszy.",
        tradeoff:
          "Przy 13 nazwanych etapach zamówienie jest zawsze dokładnie w jednym z nich i może się przesunąć tylko po krawędzi, którą zadeklarowałem jako legalną. Dodanie etapu albo przestawienie kolejności to prawdziwa migracja, a nie odhaczony checkbox. Chciałem tej sztywności. SMS o odprawie celnej odpala z jednego konkretnego przejścia i znikąd indziej, więc nie może pójść dwa razy ani odpalić z etapu, do którego naprawdę nigdy nie dotarliśmy.",
      },
      {
        decision: "Liczyć wycenę na pozycji zamówienia, a nie na całym zamówieniu.",
        why: "Części samochodowe, druk i logistyka mają różne struktury kosztów. Jedno zamówienie może mieszać wszystkie trzy, a i tak musi zsumować się do jednej kwoty końcowej i jednej prowizji. Wycena na pozycji to jedyny model, który przeżywa wszystkie trzy branże bez traktowania zamówienia jako przypadku specjalnego.",
        rejected:
          "Funkcja wyceny na poziomie zamówienia z gałęziami dla poszczególnych branż. Na początku prostsze. Ale każdy nowy niuans cenowy staje się kolejnym rozgałęzieniem w jednej zaplątanej funkcji.",
        tradeoff:
          "Więcej ruchomych części na poziomie pozycji i ostrożniejsze sumowanie do kwoty zamówienia i prowizji. W zamian wycena każdej branży zostaje odizolowana, a mieszane zamówienie po prostu działa.",
      },
      {
        decision:
          "Wymusić trzy persony (klient, handlowiec, administrator) przez row-level security w Postgresie, na warstwie bazy danych, a nie przez filtrowanie w UI.",
        why: "Klient nigdy nie może zobaczyć zamówień innego klienta. Umieść tę regułę w UI, a jedno zapomniane zapytanie wycieka dane. W RLS trzyma się niezależnie od tego, które zapytanie pójdzie.",
        rejected:
          "Filtrowanie widoczności w warstwie UI. Łatwiejsze do napisania i łatwiejsze do ogarnięcia w izolacji.",
        tradeoff:
          "RLS trudniej się pisze, a polityki wchodzą ze sobą w nieoczywiste interakcje. To właśnie ta interakcja ugryzła mnie później błędem nieskończonej rekurencji. Mimo to i tak je wybrałem. Filtrowanie w UI dzieli od wycieku jedna pominięta klauzula WHERE; RLS nie.",
      },
      {
        decision:
          "Zbudować na zarządzanym BaaS (Supabase, Vercel), wepchnąć logikę biznesową do RLS i SQL, a zautomatyzowany przepływ logistyczny spiąć Twilio, Google Apps Script i n8n.",
        why: "Pracując sam i dowożąc szybko, nie chciałem utrzymywać serwerów ani pisać uwierzytelniania od zera. Trzymanie logiki blisko danych pozwoliło jednej osobie odpowiadać za poprawność od początku do końca. A narzędzia do automatyzacji sprawiły, że przepływ logistyczny idzie bez człowieka popychającego każdy krok: od zamówienia przez SMS-y ze statusem i odprawę celną po dostawę.",
        rejected:
          "Tradycyjny, osobny backend trzymający logikę biznesową, z własną infrastrukturą do utrzymania i zabezpieczenia.",
        tradeoff:
          "Skupienie logiki w RLS i SQL oznacza, że poprawność żyje w politykach, o których trudno myśleć. Wymieniłem ten koszt myślenia na prostotę operacyjną i szybkość. I część rachunku zapłaciłem błędem rekurencji.",
      },
    ],
    build:
      "Wszystko wisi na tym, żeby dokładnie wiedzieć, na jakim etapie jest zamówienie, więc zacząłem od modelu stanu. Sumowanie wyceny, reguły dostępu, automatyzacja logistyki: nic z tego nie ma znaczenia, dopóki 13 etapów i ich legalne przejścia nie istnieją w bazie i nie da się ich złamać. Dlatego zanim powstał choć jeden ekran, etapy i ich ograniczenia trafiły do migracji SQL trzymanych w repozytorium. Historia schematu jest wersjonowana, a nie wyklikana i zapomniana.\n\nGdy maszynie stanów można było już zaufać, na wierzchu wylądowała wycena: kalkulatory na pozycję dla każdej branży, sumujące się do jednej kwoty zamówienia i jednej prowizji. Potem model dostępu, trzy persony wymuszone w row-level security, żeby widoczność była poprawna na warstwie danych, zanim zacząłem budować wokół niej ekran. Dopiero wtedy powstał klient. React i TypeScript, TanStack Query do stanu serwerowego, wdrożone na Vercelu, używane przez zespół handlowy w terenie jak aplikacja mobilna.\n\nAutomatyzacja logistyki przyszła na końcu, bo zależy od tego, żeby cała reszta była solidna. Przy potwierdzeniu zamówienie wchodzące we właściwy etap odpala dalszą sekwencję: SMS-y ze statusem do klienta przez Twilio, krok odprawy celnej, dostawę. Twilio obsługuje wiadomości; Google Apps Script i n8n sklejają przepływ pracy między ruchomymi częściami. Kolejność była celowa. Skutki uboczne, które docierają do prawdziwego klienta, włączyłem dopiero wtedy, gdy zaufałem stanowi, z którego odpalają.",
    evals:
      "Sukces nie jest tu metryką offline. Jest operacyjny: czy nietechniczni ludzie mogą przez cały dzień prowadzić pełny cykl od oferty do zamówienia bez zacinania się systemu, bez podwójnego wysłania SMS-a do klienta i bez pokazania komuś danych, których nie powinien widzieć. „Działa” zdefiniowałem względem jednej operacji, która liczyła się najbardziej: oferty przechodzącej w potwierdzone, wysłane zamówienie. I oceniłem to jedynym uczciwym sposobem: postawiłem system przed prawdziwym zespołem handlowym i patrzyłem, co się psuje w terenie.\n\nWcześniej ta operacja to był arkusz z ofertą plus ręczne śledzenie statusu plus ganianie ludzi po stan. Potem była to jedna ścieżka przez maszynę stanów: każde przejście było albo dozwolone, albo odrzucone, a wiadomości i kolejne kroki uruchamiały się dokładnie raz, na właściwym etapie. Pytanie klienta o status przestało oznaczać śledztwo. Etap znał system, a klient sam dostawał SMS-y.\n\nNajtrudniejsza ewaluacja była negatywna: udowodnić, że reguły dostępu nie mogą wyciec ani się zakleszczyć. Stamtąd przyszedł najmocniejszy sygnał, bo wyciągnął na wierzch prawdziwą awarię. Nieskończoną rekurencję w RLS w Postgresie. Polityka jednej tabeli odwoływała się do drugiej tabeli, której polityka odwoływała się z powrotem, i ewaluacja zapętlała się na sobie. Zdiagnozowałem to aż do tego cyklicznego odwołania i naprawiłem funkcją SECURITY DEFINER, która wykonuje sprawdzenie, omijając rekurencyjną ewaluację polityki: gwarancja dostępu zostaje nienaruszona, a pętla znika. Weryfikacja była bezpośrednia: przejść przez persony, potwierdzić, że każda widzi dokładnie swój wycinek i nic więcej, potwierdzić, że zapytanie już się nie zapętla. Zespół używał tego codziennie, statusy się nie rozjeżdżały i nikt nie skarżył się na widoczność. To był najdłuższy test tych reguł.",
    limitations:
      "Wepchnięcie bezpieczeństwa i logiki biznesowej do RLS i SQL było słuszną decyzją przy szybkim dowożeniu w pojedynkę. Ale skupia poprawność w politykach, o których trudno myśleć, a błąd rekurencji był tego bezpośrednim objawem. Polityki wchodzą ze sobą w interakcje, a tych interakcji nie widać, dopóki się nie wysypią.\n\nCo zrobiłbym inaczej: wcześniej zainwestowałbym w zestaw testów, który przechodzi przez RLS dla każdej persony, żeby interakcje polityk wychodziły w CI, a nie na produkcji, kiedy zapytanie zaczyna się zapętlać. Moim najmocniejszym testem regresji był zespół, który tego używał. To prawdziwy sygnał, ale wolny i ludzki.\n\nA 13-etapowy model, celowo sztywny, oznacza, że zmiana kształtu procesu to za każdym razem migracja. Ta sztywność była tego warta. Ale to prawdziwy koszt, który wybrałem, a nie darmowa wygrana.",
    results:
      "Platforma weszła na produkcję i stała się narzędziem codziennej pracy prawdziwej firmy B2B w częściach samochodowych, druku i logistyce. Zastąpiła ręczne ofertowanie i śledzenie w arkuszach, a zespół handlowy używał jej codziennie w terenie jak aplikacji mobilnej. W 2026 przekazałem ją razem z firmą, więc nie powiem, jak używa się jej dziś.\n\nStan zamówienia mieszkał kiedyś w czterech miejscach naraz: w arkuszu, w wątku na czacie, w czyjejś pamięci i u tego, kogo akurat zapytałeś. Platforma przeniosła go w jedno: do bazy danych. To jest cały wynik.\n\nNajbardziej było to czuć, gdy klient pytał, gdzie jest jego zamówienie. Nikt już nie zaczynał śledztwa. Etap był faktem, a klient i tak dostawał SMS-y ze statusem, bez tego, żeby ktokolwiek musiał o nich pamiętać. System po cichu przejął tę część pracy, która wcześniej zawodziła, gdy zamówień przybywało.",
    principle:
      "Umieść źródło prawdy tam, gdzie nie da się mu zaprzeczyć, a potem każ sztywności zarabiać na siebie. Jawna maszyna stanów w bazie danych jest trudniejsza do zmiany niż sterta flag boolowskich i o to właśnie chodzi. Ograniczenie, które irytuje cię w spokojny dzień, to to samo, które ratuje cię, gdy w toku jest dwadzieścia zamówień. Systemu, na którym można się oprzeć, nie dostaje się przez trzymanie opcji otwartych. Dostaje się go przez zamknięcie tych złych w schemacie, gdzie żadne zabiegane popołudnie ich nie otworzy z powrotem.",
    stack: [
      "React",
      "TypeScript",
      "Supabase",
      "PostgreSQL",
      "Row-Level Security",
      "SQL migrations",
      "TanStack Query",
      "Vercel",
      "Twilio (SMS)",
      "Google Apps Script",
      "n8n",
    ],
  },
  {
    slug: "consignment-shop-fiscal-ledger",
    title: "Sklep, który sprzedaje cudzy towar, a reguły siedzą w bazie danych",
    resultsPreview:
      "Punkt sprzedaży części wewnątrz działającego warsztatu samochodowego, gdzie towar na półce należy do dostawcy do momentu sprzedaży, a my zostawiamy sobie prowizję od każdej sztuki. Program jest zbudowany: kasa, paragony, towar, dostawy i miesięczne rozliczenie, a zasad dotyczących pieniędzy pilnuje sama baza danych. Sprawdza je 76 testów, w tym te, które dowodzą, że dostawa nigdy nie może zostać rozliczona jak sprzedaż. Sklep się jeszcze nie otworzył. Projekt jest wstrzymany od jesieni 2026.",
    problem:
      "Dostawca kładzie swój towar na twojej półce. Ty go sprzedajesz, zostawiasz sobie część, a resztę rozliczasz z nim co miesiąc. Łatwo powiedzieć, a każdy element tego układu to sposób na ciche tracenie pieniędzy.\n\nPolicz towar źle, a zapłacisz za rzeczy, które wyszły ze sklepu. Pozwól, żeby dwa tablety sprzedały tę samą ostatnią sztukę, a będziesz winien klientowi coś, czego nie masz. Pomyl podział podatku na paragonie, a tłumaczenie tego jest problemem urzędu skarbowego, nie twoim. A samo rozliczenie to pułapka: jeśli raport, który wysyłasz dostawcy, jest zbudowany z innej liczby niż ta, której użyła kasa, nikt nie powie, czyja arytmetyka jest błędna, tylko tyle, że obie się nie zgadzają.\n\nZwykła odpowiedź brzmi: trzeba uważać w aplikacji. To działa do wieczoru, w którym zmęczona osoba kliknie dwa razy.",
    context:
      "MAS Varahlutir to punkt sprzedaży części zaplanowany wewnątrz naszego własnego warsztatu w Njárðvík na Islandii. Towar pochodzi od islandzkiego hurtownika i jest w komisie: pozostaje jego własnością do momentu sprzedaży, a my zarabiamy prowizję od każdej sprzedanej sztuki.\n\nTen układ przesądza o inżynierii. Osoba za ladą to jednocześnie osoba prowadząca warsztat, więc nie ma drugiej pary oczu, która wyłapałaby błąd procesowo. Z tej samej półki mechanik weźmie też część do auta stojącego na podnośniku, a to musi trafić do rozliczenia z dostawcą dokładnie tak samo jak sprzedaż. Islandzkie prawo jest konkretne w sprawie dokumentów sprzedaży: numeracja musi być ciągła, wystawionego dokumentu nie wolno edytować ani usunąć, a zapisy przechowuje się przez siedem lat.\n\nDlatego poprawność nie może mieszkać w ekranach. To w ekranach zdarzają się błędy.",
    myRole:
      "Zaprojektowałem to i zbudowałem. Najpierw kształt problemu: pięć rund wrogiej recenzji (adversarial review) mojego własnego projektu, każda prowadzona ze świeżym recenzentem, któremu kazano założyć, że dokument jest błędny. Potem schemat, reguły, testy i na końcu ekrany.\n\nTo z tej recenzji wzięła się większość wartości. Wyłapała, że wyceniam wszystko w kwotach netto, podczas gdy i etykieta na półce, i dostawca operują w kwotach brutto, oraz wyłapała regułę rozliczeniową, która wystawiłaby dostawcy fakturę za przywilej dostarczenia nam jego własnego towaru.",
    decisions: [
      {
        decision:
          "Stan półki to suma ruchów ze znakiem w rejestrze tylko do dopisywania (append-only), z saldem bieżącym utrzymywanym przez trigger i ograniczeniem (constraint), które nie pozwala zejść poniżej zera.",
        why: "Rozliczenie, inwentaryzacja i raport strat muszą się zgadzać. Jeśli każde z nich czyta własną kolumnę, rozjeżdżają się, a pierwszy moment, w którym to zauważasz, to ten, gdy faktura dostawcy nie zgadza się z twoim raportem. Jeden rejestr znaczy jedną wersję tego, co się wydarzyło, a ograniczenie jest ostatnią linią obrony: nawet jeśli kod aplikacji jest błędny, baza danych nie pozwoli, żeby półka zeszła na minus.",
        rejected:
          "Kolumna z ilością aktualizowana przy każdej sprzedaży. To oczywiste podejście i każdy tutorial tak robi.",
        tradeoff:
          "Więcej wierszy i trigger do utrzymania, a każda korekta to nowy wpis zamiast edycji. W zamian nic nie da się po cichu nadpisać, a miesięczne rozliczenie wychodzi z tych samych wierszy co stan magazynu, a nie z równoległego zestawienia.",
      },
      {
        decision:
          "Kwoty brutto w pełnych koronach są źródłem prawdy, a VAT liczę na poziomie dokumentu jedną wspólną formułą.",
        why: "Cena na etykiecie przy półce jest brutto i katalog dostawcy też. Dzielenie do netto daje liczbę, która nie jest pełną koroną, więc trzymanie netto i odtwarzanie z niego brutto stawia paragon o koronę obok etykiety, którą klient przed chwilą przeczytał. W drugą stronę liczba, którą widzi klient, zostaje dokładna.",
        rejected: "Trzymanie netto na pozycji, tak jak robi to już istniejąca faktura warsztatu.",
        tradeoff:
          "Sklep i faktury warsztatu używają przeciwnych konwencji, i to jest realny koszt. Dopóki oba były w jednym programie, granica między nimi przeliczała jawnie, a test przypinał arytmetykę. Bez tego część zdjęta z półki na zlecenie naprawy miałaby VAT naliczony dwa razy.",
      },
      {
        decision:
          "Odbieram zalogowanym użytkownikom prawo zapisu do tabel z pieniędzmi w całości. Sprzedaż, płatności, stan magazynu i rozliczenie da się zmienić wyłącznie przez funkcje bazodanowe.",
        why: "Reguła, która istnieje tylko w aplikacji, jest o jedno zapomniane wywołanie od pominięcia, a interfejs nie jest jedyną drogą do danych. Schowanie ścieżki zapisu za funkcjami znaczy, że sekwencja (zablokuj pozycję, sprawdź półkę, ponumeruj dokument, zamroź jego zawartość) dzieje się albo w całości, albo wcale.",
        rejected: "Zwykłe uprawnienia do tabel plus ostrożność w kodzie klienta.",
        tradeoff:
          "Każda nowa operacja wymaga napisanej i przetestowanej funkcji; nie ma szybkiej poprawki prosto na tabeli. Ten opór jest właśnie sensem. Łatwo też było dzięki temu narysować drugą granicę: sprzedawca prowadzi kasę i przyjmuje dostawy, a ceny, korekty stanu i rozliczenie należą do właściciela.",
      },
      {
        decision:
          "Spisać jako jawną mapę, które rodzaje ruchu magazynowego tworzą pozycję rozliczeniową, a które nie.",
        why: "Pierwsza wersja rozliczała po prostu każdy ruch towaru dostawcy. Brzmi to rozsądnie, dopóki nie zauważysz, że wtedy przyjęcie dostawy liczy się jak sprzedaż, więc wystawialibyśmy dostawcy fakturę za przyjęcie jego własnego towaru. Sprzedaż i zużycie wewnętrzne się rozliczają; dostawy i zwroty do dostawcy nie; strata magazynowa rozlicza się tylko wtedy, gdy ten dostawca faktycznie zgodził się nas nią obciążyć.",
        rejected: "Wyprowadzanie rozliczenia z dokumentów sprzedaży zamiast z ruchów magazynowych.",
        tradeoff:
          "Rozliczenie zależy teraz od uczciwego zapisywania ruchów, a nie od dokumentów, więc część zdjęta z półki bez zeskanowania jest niewidoczna, dopóki ktoś nie policzy. Wybrałem to, bo to jedyna wersja, która łapie korzystanie z półki przez mechanika, czego dokumenty nigdy nie widzą.",
      },
      {
        decision: "Wyjąć sklep z programu warsztatu i dać mu własny adres oraz własną bazę danych.",
        why: "Najpierw powstał jako część programu warsztatu i tam działał. Tylko że osoba za ladą nie ma powodu oglądać zleceń napraw i danych klientów. A mała zmiana w sklepie oznaczałaby za każdym razem nowe wydanie całego programu warsztatu.",
        rejected:
          "Zostawić go tam, gdzie był, i zmienić sam adres. Tego dnia byłoby najtaniej, a żaden z tych dwóch problemów by nie zniknął.",
        tradeoff:
          "Mechanik, który bierze część do naprawy, kupuje ją teraz jak każdy klient, a koszt ktoś wpisuje do zlecenia ręcznie. Zostawiłem tę lukę celowo, dopóki nie policzymy, ile razy dziennie to się zdarza.",
      },
    ],
    build:
      "Pierwsza wersja, szesnaście tabel wewnątrz programu warsztatu, musiała zacząć od gruntu pod sobą. Repozytorium nie potrafiło odtworzyć własnej bazy danych: wartość roli używana przez dwadzieścia dwie migracje została dodana ręcznie na produkcji, a dwie tabele istniały tylko tam. Dopóki tego nie naprawiłem, żaden test bazodanowy nie mógł się w ogóle uruchomić. Zamknąłem też wewnętrzne funkcje bazodanowe przed anonimowymi wywołaniami, tak że bez logowania odpowiadają już tylko te dwie, które mają być publiczne, i sprawiłem, że numery faktur warsztatu są unikalne i niezmienne po wystawieniu.\n\n6 września 2026 sklep przeniósł się do własnej aplikacji z dwudziestoma tabelami. Są w niej dostawca i jego warunki (z datą obowiązywania, żeby zmiana prowizji w przyszłym miesiącu nie mogła przepisać zeszłego), katalog z dodatkowymi kodami pod skaner, rejestr ruchów i jego saldo, dokumenty sprzedaży z własną serią numeracji i zamrożoną kopią tego, co zostało wydrukowane, dzień kasowy, dostawy oraz okresy rozliczeniowe. Reguły siedzą w triggerach, czyli małych programach, które baza uruchamia sama: saldo, mapa rozliczeń i niezmienność wystawionego dokumentu, łącznie z jego pozycjami i płatnościami. Dwie nazwy triggerów noszą numery, bo Postgres odpala je alfabetycznie, a saldo musi zostać sprawdzone, zanim powstanie pozycja rozliczeniowa.\n\nPotem przyszły ekrany: kasa, paragony, towar, dostawy i dzień razem z rozliczeniem. Sprzedaż to trzy dotknięcia. Część da się zeskanować ręcznym skanerem albo aparatem telefonu, a paragon można wysłać e-mailem. Kiedy dwa towary mają ten sam kod, kasa nie zgaduje. Wybiera sprzedawca.",
    evals:
      "76 testów bazodanowych w czterech plikach, uruchamianych na bazie odtworzonej wyłącznie z migracji, więc dowodzą przy okazji, że repozytorium potrafi odtworzyć produkcję.\n\nTe, które mają znaczenie: dostawa nie może wytworzyć pozycji rozliczeniowej; sprzedaż musi wytworzyć dokładnie jedną, z prowizją policzoną z warunków obowiązujących w tamtym momencie; zwrot od klienta musi anulować prowizję, którą zarobił; sprzedaż większa niż to, co trzyma półka, musi się nie udać; wystawiony dokument musi odrzucić edycję i usunięcie, ale nadal przyjąć oznaczenie jako zapłacony; VAT od 13 912 koron musi wyjść 2 693.\n\nJeden test zarobił na siebie od razu. Pierwszy trigger salda używał upserta, a Postgres sprawdza ograniczenie nieujemności na wierszu, który przygotowuje do wstawienia, zanim zauważy, że klucz już istnieje, więc każda sprzedaż, będąc ruchem ujemnym, nie przeszłaby przy pełnej półce. W demie z samymi dostawami wyglądało to bez zarzutu.",
    limitations:
      "Sklep się nie otworzył, więc nic z tego nie spotkało jeszcze prawdziwego klienta. Testy pokazują, że pieniądze są policzone dobrze. Nie pokażą, czy zmęczona osoba znajdzie właściwy przycisk. Prace stanęły we wrześniu 2026, a 19 listopada uśpiłem bazę danych, żeby nie płacić za coś, czego nikt nie używa. Można ją obudzić w ciągu roku.\n\nDwa fakty handlowe wciąż nie są potwierdzone przez dostawcę: czy ceny w jego katalogu zawierają już VAT i czy prowizja liczy się od ceny katalogowej, czy od ceny faktycznie pobranej. Jeśli odpowiedzi będą inne, niż założyłem, zmieni się jeden wiersz ustawień, a kod zostanie. Ale bez nich sklep nie może się otworzyć.\n\nJest też ograniczenie, którego nie da się rozwiązać inżyniersko. Przy jednej osobie, która sprzedaje, liczy i zamyka miesiąc, zasada czworga oczu jest wewnątrz systemu niemożliwa; trzeba ją kompensować na zewnątrz: przez księgowego i przez liczenie towaru razem z dostawcą.",
    results:
      "Dziś jest to działający program, który czeka na swój sklep: dwadzieścia tabel, ekrany dla sprzedawcy i właściciela oraz 76 testów na reguły, które decydują o tym, czy pieniądze są policzone poprawnie.\n\nPierwsza wersja przydała się też poza sklepem. Baza danych warsztatu odtwarza się teraz z własnych plików, czego wcześniej nie potrafiła, a audyt zamknął realne dziury w działającym systemie: wewnętrznych funkcji nie mogą już wywoływać anonimowi goście, numery faktur są unikalne i zamrożone po wystawieniu, a kwot na fakturach od dostawców nie może już zapisywać rola mechanika. Przy tej samej okazji zaostrzone zostały reguły haseł i sesji na projekcie produkcyjnym: sesje wcześniej nigdy tam nie wygasały.",
    principle:
      "Jeśli pomyłka kosztuje pieniądze, reguła należy do bazy danych. W ekranach pracują zmęczeni ludzie.",
    stack: [
      "PostgreSQL",
      "Supabase",
      "pgTAP",
      "Row-level security",
      "SQL triggers",
      "TypeScript",
      "GitHub Actions",
    ],
  },
  {
    slug: "realtime-voice-agents-telephony-automation",
    title: "Agent telefoniczny, któremu wolno mówić, ale nie wolno działać",
    resultsPreview:
      "Prototyp z maja 2026, który miał dzwonić do klientów ze statusem zamówienia. Jedna wersja czyta stałą wiadomość po polsku albo po angielsku i działała. Druga miała prowadzić rozmowę i została niedokończonym eksperymentem. Obie trzymają się jednej zasady: model dobiera słowa, a wszystko, co ma skutki, robi zwykły kod. Do codziennej pracy to nigdy nie weszło. W zapisie konta telefonicznego są 23 połączenia, które doszły do skutku, najdłuższe trwało 55 sekund, a numer został oddany w czerwcu.",
    problem:
      "Wiadomość o zamówieniu to jedno z kilku zdań. „Twoja przesyłka przeszła odprawę celną”. „Jest w doręczeniu”. Ktoś musi podnieść słuchawkę albo to napisać, w dwóch językach, raz za razem. Chciałem sprawdzić, czy przejmie to głos z komputera.\n\nMartwił mnie oczywisty scenariusz awarii: AI wymyśla w rozmowie datę dostawy albo zgadza się na coś, z czego potem musimy się wycofać, oddzwaniając. Zły automatyczny telefon do klienta jest gorszy niż brak automatyzacji.\n\nMiarą było więc jedno pytanie. Czy to potrafi rozmawiać i ani razu nie obiecać w imieniu firmy czegoś, czego nie powinno?",
    context:
      "Pomysł wziął się z naszego importu części samochodowych na Islandię, gdzie zamówienia idą przez odprawę celną, a klienci pytają, gdzie są ich części. Musiało działać po angielsku i po polsku.\n\nTelefon jest trudniejszy niż okienko czatu z dwóch powodów. Ludzkie ucho wyłapuje każde opóźnienie, więc odpowiedź musi przyjść prawie od razu. A sieć telefoniczna i mówiący model AI posługują się innymi językami technicznymi: jedna niesie dźwięk w małych kawałkach przez linię, drugi oczekuje ciągłego strumienia przez internet. Coś musi tłumaczyć między nimi, kiedy człowiek mówi.",
    myRole:
      "Ustaliłem, co agentowi wolno, a czego nie, podzieliłem telefony na dwa rodzaje i je testowałem. Kod powstał z pomocą agenta AI: telefony ze stałą wiadomością i most między usługą telefoniczną Twilio a modelem głosowym OpenAI.",
    decisions: [
      {
        decision:
          "Dwa rodzaje telefonów: stała wiadomość o zamówieniu, a rozmowa na żywo tylko tam, gdzie jest potrzebna.",
        why: "Większość telefonów o zamówieniach idzie w jedną stronę. Stałe zdanie czytane głosem z komputera jest tańsze, pada od razu i nie zejdzie ze skryptu. Ryzykowna umiejętność zostaje w tych kilku rozmowach, które jej potrzebują.",
        rejected:
          "Jeden rozmawiający agent do każdego telefonu. Kosztuje więcej, odpowiada wolniej i pozwala modelowi improwizować przed ludźmi, którym wystarczy jedno zdanie.",
        tradeoff: "Dwie ścieżki do pilnowania i ktoś musi zdecydować, którą idzie dany telefon.",
      },
      {
        decision: "Model dobiera słowa. Nigdy nie zmienia zamówienia i niczego nie wysyła.",
        why: "Awaria, której się bałem, zaczyna się od złego zdania, a kończy złą dostawą. Jeśli model nie ma jak działać, druga połowa nie może się zdarzyć. Każdą zmianę robi zwykły kod z własnymi zabezpieczeniami.",
        rejected:
          "Danie agentowi narzędzi, które zmieniają zamówienia albo wysyłają wiadomości. Wystarczy jedno zmyślone polecenie na zamówieniu prawdziwego klienta, żeby automatyzacja stała się kłopotem.",
        tradeoff:
          "Agent jest wąski celowo. Kiedy rozmówca schodzi ze skryptu, agent nie wymyśla wyjścia z sytuacji.",
      },
      {
        decision: "Zbudować most między linią telefoniczną a modelem samemu.",
        why: "O tym, czy telefon brzmi jak rozmowa, czy jak krótkofalówka, decydują drobiazgi: na jakie kawałki dzieli się dźwięk, kiedy agent zauważa, że zaczynasz mówić, jak szybko milknie. Chciałem mieć te ustawienia w ręku.",
        rejected:
          "Gotowa platforma do agentów głosowych. Próbowałem RetellAI. Startuje się na niej szybciej, ale chowa dokładnie te ustawienia.",
        tradeoff: "Kiedy most się psuje, naprawa też jest moja.",
      },
      {
        decision:
          "Uruchamiać prototyp na własnym komputerze, dostępnym z zewnątrz przez tymczasowy tunel.",
        why: "Usługa telefoniczna musi w trakcie rozmowy dosięgnąć programu. Z tunelem mogłem coś zmienić i zadzwonić znowu po minucie.",
        rejected: "Wgrywanie nowej wersji na serwer przed każdym próbnym telefonem.",
        tradeoff:
          "To dobre do prób i do niczego więcej. Usługa, na której polegają klienci, potrzebuje stałego adresu.",
      },
    ],
    build:
      "Zacząłem od prostej połowy. Stała wiadomość to jedno polecenie do usługi telefonicznej: numer, tekst i głos, polski albo angielski. Nie potrzebuje mojego serwera ani modelu AI, więc nie ma w niej niczego, co mogłoby improwizować.\n\nPotem przyszła rozmowa. Mały serwer w Pythonie trzyma otwarte połączenie z modelem głosowym OpenAI i przekazuje dźwięk do linii telefonicznej i z powrotem. Najwięcej znaczyły dwa szczegóły. Połączenie z modelem otwiera się, zanim telefon zacznie dzwonić, żeby pierwsze słowa nie padły po chwili ciszy. A agent musi zamilknąć w momencie, w którym odzywa się druga osoba, bo to ludzie zauważają najszybciej, kiedy coś nie gra.\n\nZ tego samego konta telefonicznego szły SMS-y naszej obsługi zamówień w arkuszu, która ma osobny opis.",
    evals:
      "Sprawdzałem, dzwoniąc: krótka próba, zmiana, następny telefon. W grudniu 2026 przeczytałem zapis konta telefonicznego, zamiast ufać pamięci. Jest w nim 60 prób w pięciu dniach maja 2026. 23 połączyły się na co najmniej sekundę, dziewięć z nich na dziesięć sekund lub dłużej, a najdłuższe trwało 55 sekund. Z SMS-ami jest łatwiej: od grudnia 2025 do listopada 2026 dotarły 44.\n\nTo wystarczy, żeby wiedzieć, że stała wiadomość dociera. Nic nie mówi o tym, jak poszłaby rozmowa z prawdziwym klientem, a o tym, jak szybko agent odpowiada i jak często źle rozumie, nie mam żadnych liczb.",
    limitations:
      "Nigdy nie wykonywało codziennej pracy, do której miało służyć. Rozmawiająca wersja nie została skończona: według moich notatek z 3 maja działa, ale rozmowy trzeba jeszcze dopracować, i na tym stanęło. Numer został oddany w czerwcu 2026, więc dziś nic do nikogo nie dzwoni.\n\nZasada zatrzymuje złe działania. Złych słów nie zatrzyma. Model, który nie może ruszyć zamówienia, nadal może miłym głosem podać złą datę, a klient ją zapamięta. Dlatego zacząłbym od samych stałych wiadomości, a rozmawiającą wersję dopuścił tylko do pytań, w których nie ma żadnej obietnicy.\n\nRozmowa szła też przez tymczasowy tunel do mojego komputera. To pierwsza rzecz do wymiany, zanim ktokolwiek zacznie na tym polegać.",
    results:
      "Zostały z tego wiadomość, która dociera, niedokończona rozmawiająca wersja i zasada, której używam do dziś: model może proponować, a działa coś, co ma sztywno określone uprawnienia. Moje narzędzie do poczty odmawia pisania do firmy, która już odpowiedziała. Kampanie reklamowe przygotowane przez agenta zawsze powstają wyłączone.\n\nJeśli myślisz o agencie głosowym dla swoich klientów, najpierw policz telefony. Podziel je na te, które wymagają rozmowy, i te, którym wystarczy jedno zdanie. Od tej drugiej grupy zaczyna się tanio i bezpiecznie.",
    principle:
      "Niech model dobiera słowa, a każde działanie zostaje w zwykłym kodzie. Tracisz trochę sprytu, ale nie musisz oddzwaniać do klienta, żeby odkręcić to, co zrobiło twoje AI.",
    stack: [
      "Twilio (calls and SMS)",
      "OpenAI Realtime API",
      "Python",
      "FastAPI",
      "Amazon Polly (text to speech)",
      "RetellAI (tried)",
    ],
  },
  {
    slug: "autonomous-agent-infrastructure",
    title: "Agenci AI, którzy pracują według harmonogramu i sami wracają do pracy po przerwaniu",
    resultsPreview:
      "Moi agenci AI pracują według harmonogramu: wysyłają maile, które zatwierdziłem, pilnują projektów i zapisują, co zostało zrobione. Nikt przy nich nie siedzi. Bezpieczne jest to dzięki jednej granicy, której nie przekraczam: fakty i stan siedzą w kodzie i w plikach, a model tylko układa słowa.\n\nSystem sprawdza też sam siebie. W każdą środę program bez AI mierzy, jak działają zasady, co drugi tydzień agent przygotowuje poprawkę do najważniejszego znaleziska i nic się nie zmienia, dopóki nie powiem „tak”. W grudniu 2026 przegląd wszystkich zadań skończył się wyłączeniem trzech, bo nikt nie potrzebował tego, co robiły.",
    problem:
      "Kiedy pierwszy raz zostawiłem agenta na noc, żeby pisał wychodzące maile, zszedłem rano do martwego zadania. Padło około trzeciej nad ranem na rate limicie, czyli na limicie tego, ile modelu AI wolno mi zużyć w kilka godzin. Kolejka w połowie przerobiona, jeden duplikat już wysłany.\n\nNic nie wysypało się głośno. Po prostu stanęło w środku pętli, bez pojęcia, gdzie było i czy jego ostatnia akcja faktycznie przeszła. Zakładałem, że „zostaw to włączone” to problem konfiguracji. To był problem architektury.\n\nAgent, który zapomina wszystko między uruchomieniami, potrzebuje człowieka patrzącego w okno i traktuje limit API jak błąd krytyczny, nie jest pracownikiem. To demo, które akurat używa mojego klucza API. Żeby cokolwiek z tego zasłużyło na miejsce w mojej codziennej pracy, musiało pamiętać, działać, kiedy śpię, i samo podnosić się po limicie.",
    context:
      "To moja własna infrastruktura, nie produkt, który wdrożyłem u klienta. Kilka moich projektów opiera na niej powtarzalną, nieefektowną robotę.\n\nUkształtowały go trzy ograniczenia. Jestem jedną osobą, więc to, co wymaga człowieka w pętli o trzeciej w nocy, nie powstaje. Orkiestruję modele fundamentowe przez API, nad którym nie mam kontroli, więc rate limity są faktem z życia, a nie przypadkiem brzegowym. A agenci dotykają rzeczy o realnych konsekwencjach, jak wysyłanie poczty i działanie na repozytoriach, więc zmyślony argument albo powtórnie wysłany mail to nie jest błąd kosmetyczny.\n\nCały projekt jest odpowiedzią na te trzy naciski.",
    myRole:
      "Zaprojektowałem to sam i zbudowałem z Claude Code, bez wynajętych programistów. Chodzi o część w Pythonie, która uruchamia agentów, małe programy, przez które sięgają do poczty, kalendarza i kodu, pamięć, którą przeszukują, harmonogram, który uruchamia zadania beze mnie, i mechanizm wznawiania, dzięki któremu zadanie idzie dalej po trafieniu na limit.\n\nDecyzje opisane niżej są moje: gdzie postawić granicę między tym, co decyduje model, a tym, co decyduje kod, co skracać, a co trzymać słowo w słowo, i kiedy zadanie liczy się jako zrobione.",
    decisions: [
      {
        decision:
          "Rozdzielić odpowiedzialność. Model składa i formułuje; fakty i stan należą do kodu i danych. Agenci odpowiadają z tego, co znajdą w moich notatkach i plikach, a nie z tego, co model akurat pamięta.",
        why: "Działania niosące tu konsekwencje to wysyłanie poczty i działanie na repozytoriach. Jeśli model jest źródłem prawdy, jedna pewna siebie halucynacja staje się wysłanym mailem. Dlatego każda odpowiedź wiąże się z wyszukanymi faktami, a każdą zmianę stanu zatwierdza deterministyczny kod. To utrzymuje system audytowalnym, mimo probabilistycznej warstwy rozumowania w środku.",
        rejected:
          "Pozwolić zdolnemu modelowi generować swobodnie, z narzędziami, i ufać, że przez większość czasu ma rację. Buduje się to szybciej i pięknie wygląda na demie.",
        tradeoff:
          "Więcej ruchomych części, więcej hydrauliki. Model nie ma prawa być sprytny na własną rękę; musi powołać się na źródło, a ostatnie słowo ma kod. Oddałem część płynności i łatwość budowy w zamian za odpowiedzi, które umiem prześledzić do źródła.",
      },
      {
        decision:
          "Traktować przetrwanie rate limitu jako checkpoint-and-resume, z każdym krokiem zrobionym idempotentnie, a nie jako ponawianie aż do skutku.",
        why: "Cały projekt zaczął się od tego, że zadanie trafiło na limit i zostawiło po sobie duplikat. Naiwne ponowienie przechodzi jeszcze raz po efektach ubocznych, które już się wydarzyły, i wysyła ten sam mail dwa razy. Dlatego pętla zapisuje swój postęp na dysk po każdym kroku, a każdy krok jest napisany tak, żeby dało się go bezpiecznie uruchomić ponownie. Kiedy otwiera się kolejne okno, zadanie startuje od ostatniego punktu kontrolnego i przeskakuje wszystko, co już zatwierdziło. Mail, który już poszedł, nie wychodzi drugi raz.",
        rejected:
          "Ponawianie z wykładniczym odstępem (exponential backoff) albo takie skrojenie każdego zadania, żeby mieściło się w jednym oknie rate limitu. Backoff odtwarza efekt uboczny, który już w połowie się wydarzył. Skracanie po cichu ogranicza to, co nocne zadanie może w ogóle zrobić.",
        tradeoff:
          "To wymusza, żeby pętla agenta była wznawialną maszyną stanów (state machine). Muszę serializować dość stanu, żeby świeży proces wylądował dokładnie tam, gdzie zatrzymał się poprzedni. To realna robota i obciąża każdy nowy typ akcji: dla każdego muszę zdefiniować, co znaczy „już wysłane” albo „już zrobione”, zanim będę mógł bezpiecznie go wznawiać.",
      },
      {
        decision:
          "Trzymać pamięć w zwykłych plikach tekstowych na własnym dysku i tam jej szukać. Kopii w chmurze już nie ma.",
        why: "Przez wiele miesięcy indeks w chmurze trzymał drugą kopię moich notatek, z osobną szufladą na każdy temat, żeby agent nie powołał się na niewłaściwy projekt. W grudniu trafił na miesięczny limit i stał przez dwa tygodnie. Żadnemu zadaniu go nie brakowało, bo instrukcja, jak go pytać, odsyłała do procedury, której już nie było. Skasowałem go 23 grudnia 2026. Wyszukiwanie na laptopie umieściło właściwą notatkę wśród pierwszych pięciu wyników przy 7 z 10 pytań, których wcześniej nie widziało. Samo szukanie po słowach poradziło sobie z 2.",
        rejected:
          "Czekanie, aż limit się odnowi, i trzymanie drugiej kopii na wszelki wypadek. Kopia, z której nic nie korzysta, to tylko jeszcze jedna rzecz do pilnowania.",
        tradeoff:
          "Trzy pytania na dziesięć nadal pudłują, najczęściej wtedy, gdy pytam po polsku, a notatka jest po angielsku. No i wyszukiwanie działa tylko na tym laptopie.",
      },
      {
        decision:
          "Schować narzędzia za własnymi serwerami MCP z walidacją po stronie serwera, żeby źle sformowany albo zmyślony argument zawodził głośno już na granicy.",
        why: "Model prędzej czy później wyprodukuje argument w złym kształcie. Jeśli to popłynie prosto w akcję, dowiem się o tym z konsekwencji. Zwalidowany kontrakt narzędzia zamienia złe wywołanie w czystą, widoczną awarię zamiast cichego chybienia.",
        rejected:
          "Wywoływanie narzędzi bezpośrednio z pętli agenta, z lekką walidacją albo bez żadnej, w zaufaniu, że model poprawnie sformatuje argumenty.",
        tradeoff:
          "Każde narzędzie jest teraz małym kontraktem, który muszę zdefiniować i utrzymywać. Więcej ceremonii na narzędzie w zamian za awarie, które ujawniają się w drzwiach, a nie trzy kroki dalej.",
      },
      {
        decision:
          "Pozwolić systemowi sprawdzać samego siebie według harmonogramu. Program mierzy go z surowych zapisów, agent przygotowuje poprawkę z dowodem i nic się nie zmienia, dopóki tego nie zatwierdzę.",
        why: "Automatyzacja, która działa bez przerwy, psuje się po cichu. Zadania się starzeją, drogi model kończy przy kopiowaniu plików, dwa zadania skanują to samo minutę po sobie. W trakcie pracy niczego z tego nie widzę, ale zapisy rejestrują wszystko. Pomiar z zapisów zamiast z pamięci oznacza, że znalezisko da się sprawdzić.",
        rejected:
          "Statyczna konfiguracja plus moja własna dyscyplina, przeglądana wtedy, kiedy coś zacznie zgrzytać. Dokładnie tak narósł ten dryf na początku. Odrzucone też: pozwolić audytowi samodzielnie wdrażać własne poprawki bez podpisu, co zamienia jeden zły wniosek w stałą regułę.",
        tradeoff:
          "Sam przegląd może się mylić i mylił się: pierwsza wersja działała codziennie i w kółko zgłaszała zadania, które wycofałem celowo. Było to też za dużo do czytania. Od listopada 2026 mierzy więc raz w tygodniu, a od grudnia co drugi tydzień przygotowuje najwyżej trzy poprawki. Pierwsza, z 3 grudnia, wzięła się z liczby: jedna z kontroli zatrzymała pracę 14 razy w siedem dni, a po 10 z 13 takich zatrzymań agenci ją obeszli. Teraz nie czepia się pojedynczych słów.",
      },
      {
        decision:
          "Trzymać sekrety w samodzielnie hostowanym sejfie (vault) za małym mostkiem, żeby dane uwierzytelniające były wstrzykiwane do zadań w czasie uruchomienia i nigdy nie pojawiały się w prompcie, w zapisie sesji ani w repozytorium.",
        why: "Agenci dotykają poczty, kodu i kont reklamowych. W momencie, w którym klucz zostaje wklejony w czat albo zapisany na sztywno w skrypcie, jest w zapisie na zawsze i poza zasięgiem dyscypliny rotacji. Mostek sprawia, że model prosi o uruchomienie zadania z nazwanym sekretem, a wartość płynie z vaultu prosto do środowiska procesu.",
        rejected:
          "Pliki środowiskowe porozrzucane per projekt albo wklejanie kluczy do sesji, kiedy są potrzebne. Jedno i drugie to sposób, w jaki klucze wyciekają do logów, i jedno i drugie zamienia rotację w poszukiwanie skarbów.",
        tradeoff:
          "Jeszcze jeden element infrastruktury do utrzymania i jednorazowy ręczny bootstrap tożsamości maszyny. Warte tego: zmiana klucza to teraz jedna edycja w jednym miejscu, a w zapisie rozmowy żadnego klucza ma nie być.",
      },
      {
        decision:
          "Traktować zbiór zasad dla agentów jak wersjonowany kod i pozwolić, żeby zmieniały go moje własne poprawki, ale nigdy bez mojego podpisu.",
        why: "Liczby nie pokazują wszystkiego. Najmocniejszy dowód na to, co powinno się zmienić, to moje „krócej”, „nie tak”, „spróbuj jeszcze raz” w prawdziwych sesjach. Druga pętla czytała ostatnie sesje właśnie pod kątem tych słów, a liczył się tylko wzorzec, który wracał w kilku z nich.",
        rejected:
          "Aktualizowanie reguł przeze mnie, kiedy sobie o tym przypomnę, czyli sposób, w jaki reguły nigdy nie powstają. I wersja kusząca: pozwolić cyklowi edytować rdzeń podręcznika bezpośrednio, która zamienia jedno błędne odczytanie wzorca w ogólnosystemową zmianę zachowania, na którą nikt się nie zgodził.",
        tradeoff:
          "Propozycje czekają na człowieka, więc poprawa jest wolniejsza, niż mogłaby być. Pętla uruchomiła się 35 razy, do września 2026, i sama potrzebowała hamulców: po tym, jak dwa przebiegi padły po cichu w połowie, musiała zostawiać znak na początku, bo początek bez końca to alarm. Dziś każda sesja zaczyna od przeczytania jednej listy zasad i na tę listę trafia poprawka, która wraca.",
      },
    ],
    build:
      "Trzymałem się jednej kolejności: najpierw ta część, w której pomyłka kosztuje najwięcej, a następna warstwa dopiero wtedy, gdy ta pod spodem zapracowała na trochę zaufania.\n\nZacząłem więc od tego, skąd biorą się odpowiedzi. Agent musiał poszukać w moich notatkach i powiedzieć, z której skorzystał. Odpowiadanie z pamięci samego modelu było zabronione.\n\nPotem wziąłem się za to, co mnie sparzyło: wznawianie. Sprawiłem, że kroki długich zadań da się bezpiecznie powtórzyć, po jednym rodzaju działania naraz, zaczynając od maili, bo tam duplikat najbardziej widać i najbardziej wstyd. Każdy krok zostawia znak, zanim cokolwiek zatwierdzi. Po ponownym uruchomieniu zadanie czyta ten znak i pomija to, co już zrobione. Próba była brutalnie prosta. Zabijałem program w połowie nocnej kolejki, włączałem go jeszcze raz i patrzyłem, czy pójdzie do następnego kroku, czy wyśle ten sam mail drugi raz. Dopiero gdy zadanie to przeżyło, pozwoliłem harmonogramowi uruchamiać je beze mnie.\n\nReszta wisi na tym kręgosłupie. Starsza część długiej rozmowy zwija się w krótkie streszczenie, więc agent trzyma się tematu bez czytania wszystkiego od nowa. Prawdziwe narzędzia, takie jak poczta, kalendarz i repozytoria kodu, stoją za małymi programami mojego autorstwa, które sprawdzają każde żądanie. Przez jakiś czas części spinało n8n, gotowe narzędzie do automatyzacji. W grudniu 2026 zostało na nim jedno zadanie, więc przejął je zwykły zegar, a n8n został wyłączony.\n\nWokół tego wyrosły dwie warstwy. Pierwsza to kontrole, które uruchamiają się same: przy każdym poleceniu, każdej edycji pliku, każdym zapisie zmiany i na końcu sesji, której nie da się skończyć z czerwonymi testami. Agent nie może mi po prostu obiecać, że praca jest skończona. Dwa razy dziennie strażnik przegląda zaplanowane zadania, uruchamia te, które się nie odbyły, i pisze na telefon tylko wtedy, kiedy sam nie umie sobie poradzić. Wiele twardych zasad to blizny. „Do plików stanu tylko dopisuj, nigdy ich nie nadpisuj” istnieje dlatego, że zwykłe nadpisanie zniszczyło plik pamięci cztery razy w osiem dni.\n\nDruga warstwa to pamięć, którą można stracić i odzyskać. Kiedy jedna z notatek została nadpisana w środku sesji, jej treść wróciła z kopii. Dziś kopie powstają co noc, a dla notatek co godzinę.",
    evals:
      "Nadal nie ma automatycznego testu całego systemu i wolę to powiedzieć, niż wymyślić liczbę. Mam testy pojedynczych obietnic.\n\nWznawianie: zabijałem zadania w połowie i włączałem je od nowa. Przed pracą nad wznawianiem kończyło się to martwym zadaniem i duplikatem. Po niej zadanie szło dalej od właściwego kroku.\n\nPamięć: 23 grudnia 2026 wyszukiwanie dostało dziesięć pytań, których nigdy nie widziało, i 7 razy właściwa notatka była wśród pierwszych pięciu wyników. Tego samego dnia z kopii odtworzono 240 plików wybranych losowo i każdy wrócił identyczny.\n\nSprawdzanie samego siebie wyłapało prawdziwy bałagan. Zaplanowane zadania używały najdroższego modelu do kopiowania plików. Dwa zadania skanowały te same repozytoria minutę po sobie. Pulpit pokazywał liczby, których źródło usunięto miesiąc wcześniej. Najbrzydsze znalezisko dostało stałą zasadę: jedno zadanie przez dwanaście dni z rzędu zgłaszało sukces i niczego nie zapisywało, bo narzędzie, którego potrzebowało, nie było podłączone. Od tamtej pory żadne zadanie nie może zgłosić sukcesu, zanim nie przeczyta pliku, który zapisało.",
    limitations:
      "Inteligencja jest wynajęta. Tych modeli nie trenuję. Zbudowałem to, co jest wokół nich: harmonogram, pamięć, wznawianie i hamulce.\n\nBłąd w ocenie agenta nadal może się prześlizgnąć, bo żaden test nie obejmuje całości. Znalazłbym go, czytając zły wynik. Gdybym zaczynał od nowa, taki test byłby pierwszy.\n\nTo, że działanie da się bezpiecznie powtórzyć, też kosztuje. Dla każdego nowego rodzaju działania muszę ustalić, co znaczy „już zrobione”, więc system najdrożej rozbudować dokładnie tam, gdzie pomyłka bolałaby najbardziej.\n\nDo tego większość chodzi na jednym laptopie. Kiedy laptop śpi, praca czeka.",
    results:
      "Rano po tym, jak wznawianie w końcu zadziałało, zszedłem do skończonej kolejki i zera duplikatów. Napisane, brzmi to błaho. To była dokładnie ta awaria, od której zaczął się cały projekt, i tym razem się nie wydarzyła.\n\nOd tamtej pory agenci niosą powtarzalną pracę w kilku moich projektach. Wysyłają zatwierdzone maile w małych dziennych porcjach, pilnują kodu i stron i prowadzą zapis każdej sesji. Te same hamulce obejmują jedyne miejsce, w którym agent mógłby wydać prawdziwe pieniądze: może przygotować całą kampanię reklamową, a kampania zawsze powstaje wyłączona. Włącza ją człowiek.\n\nDla skali, policzone 23 i 24 grudnia 2026: 15 zaplanowanych zadań w chmurze, 62 małe zegary na laptopie, w większości zwykłe programy bez AI, 90 spisanych procedur, według których pracują agenci, 18 kontroli uruchamianych zdarzeniami, 3 kolejne przy zapisywaniu i wysyłaniu kodu i 9 ról recenzentów.\n\nJeśli masz już u siebie automatyzacje, zapytaj przy każdej, kto czyta jej wynik. W grudniu przy trzech moich nie było odpowiedzi i dziś są wyłączone.",
    principle:
      "O tym, czy agentowi można ufać, decyduje system wokół niego.\n\nUstal z góry, w czym modelowi wolno się mylić: daj mu dobieranie słów, a każdy fakt i każde działanie zostaw w kodzie i danych. Potem zabij zadanie w połowie. Zaufasz mu wtedy, gdy wróci i niczego nie powtórzy.",
    stack: [
      "Python",
      "LLM orchestration via API",
      "Custom MCP servers with server-side validation",
      "Scheduled tasks and systemd timers",
      "Checkpoint-and-resume state machine",
      "Local semantic search over plain-text notes",
      "Restore-tested backups",
      "Weekly self-audit (evidence-backed fixes, human sign-off)",
      "Self-hosted secrets vault + injection bridge",
      "Event-driven quality gates (lint/type/test hooks, commit guard)",
    ],
  },
  {
    slug: "recruiter-facing-ai-assistant-kamiljan-com",
    title: "Czat na stronie, który bierze fakty z tych samych plików co strona",
    resultsPreview:
      "Asystent na tej stronie odpowiada na pytania o moją pracę i przyznaje, kiedy czegoś nie wie. 23 grudnia 2026 działająca wersja dostała osiem zwykłych pytań i co najmniej cztery odpowiedzi były błędne albo nieaktualne, głównie dlatego, że jego wiedza była drugą, ręcznie pisaną kopią strony. Teraz fakty pochodzą z plików, z których powstają podstrony. Dzień później na te same cztery pytania czat odpowiedział poprawnie, i to na nowszym modelu, który kosztuje około siedem razy mniej za odpowiedź.",
    problem:
      "Ktoś pyta czat o prostą rzecz: czy może zobaczyć prawdziwe strony klientów. Czat podaje trzy. Wszystkie trzy to pokazowe strony wymyślonych firm.\n\nTak działał w grudniu mój własny asystent. Nikt go nie zepsuł. Jego tekst był pisany ręcznie i został w tyle, a przy stronach klientów ten sam błąd powtarzały dwie podstrony mojej własnej strony. Polecał film, którego jeszcze nie było, dawał martwy link i twierdził, że nic nie wie o moim głównym projekcie open source.\n\nCzat w firmie psuje się tak samo. Cennik na stronie jest już nowy, a czat miłym tonem podaje stary.",
    context:
      "Czat działa na kamiljan.com i opowiada o prawdziwej osobie rekruterom i możliwym klientom, po polsku i po angielsku. Jedna zmyślona kwalifikacja wystarczy, żeby zepsuć wrażenie. Każdy może tam wpisać cokolwiek, więc czat musi też wytrzymać próby złamania.\n\nDziała na małym, tanim modelu, a wszystko, co wolno mu powiedzieć, musi się zmieścić w jednym prompcie poniżej 62 000 znaków.",
    myRole:
      "Decyduję, co czat może o mnie twierdzić, których tematów odmawia i co robi, kiedy nie wie. Role, które podaje, i sformułowania o moich firmach to moje decyzje. Agenci Claude Code napisali kod i testy, zadali pytania kontrolne i porównali oba modele.",
    decisions: [
      {
        decision:
          "Składać fakty czatu z danych samej strony: projektów, CV, usług, realizacji, kursu, bloga i kontaktu.",
        why: "Jedna zmiana poprawia wtedy i podstronę, i czat. Do 23 grudnia ta wiedza była jednym tekstem pisanym ręcznie, a błędne odpowiedzi brały się głównie z tego, że tekst został w tyle.",
        rejected:
          "Zostawić tekst i obiecać sobie, że będę go aktualizować, bo właśnie to się nie udało. Także wyszukiwanie w treści strony (RAG): więcej ruchomych części, a tutaj wszystkie fakty mieszczą się w jednym prompcie.",
        tradeoff:
          "Błąd w danych strony staje się błędem czatu. Poprawia się go w danych i zmieniają się oba miejsca.",
      },
      {
        decision: "Dać datę wszystkiemu, czego nie ma nigdzie indziej na stronie.",
        why: "Osiem faktów nie ma własnej podstrony i przy każdym stoi dzień ostatniego sprawdzenia. Ręcznie pisane części instrukcji dla czatu mają jedną datę na całą sekcję. Skrypt wymienia to, czego nikt nie potwierdził od 90 dni.",
        rejected:
          "Test, który po 90 dniach zatrzymuje budowanie strony. Przez jedno stare zdanie blokowałby zmianę, która nie ma z nim nic wspólnego.",
        tradeoff:
          "Fakt nadal musi potwierdzić człowiek. Gdy nikt nie potrafi, fakt znika, a czat mówi, że nie wie.",
      },
      {
        decision:
          "Traktować to, co wpisuje gość, jak dane. Czat mówi o mnie w trzeciej osobie, nie pokazuje swoich instrukcji i odmawia rozmowy na kilka tematów.",
        why: "To publiczne pole tekstowe. Skoro czat nie mówi „ja, Kamil”, cała grupa prób włożenia mi czegoś w usta przestaje działać.",
        rejected:
          "Krótkie polecenie „pomagaj i kieruj się rozsądkiem”. Przy małym modelu wyraźne zasady sprawdzają się lepiej.",
        tradeoff:
          "Jest trochę sztywny i czasem odmówi odpowiedzi na niewinne pytanie, podobne do zakazanego.",
      },
      {
        decision: "Zmienić model dopiero po zadaniu staremu i nowemu tych samych pytań.",
        why: "Dwanaście pytań dostały oba modele, razem 30 wywołań z drugim ustawieniem nowego. Stary zmyślił doświadczenie z React Native, którego nigdy sobie nie przypisywałem. W odpowiedziach nowego nie znaleziono błędu w faktach.",
        rejected:
          "Podmienić nazwę modelu i patrzeć, co się stanie. Nowy wlicza myślenie do limitu odpowiedzi, więc razem z nim musiały się zmienić ustawienia.",
        tradeoff:
          "Każde pytanie padło raz, a odpowiedzi czytał agent AI. To wystarcza, żeby odsiać zły model, i nie wystarcza na statystykę.",
      },
    ],
    build:
      "Model jest wywoływany tylko z serwera, więc klucz nie trafia do przeglądarki. Prompt powstaje z danych strony w chwili pytania, a test pilnuje, żeby nie urósł ponad limit. Kiedy ktoś pyta o dopasowanie do stanowiska, czat musi obok mocnych stron nazwać prawdziwy brak.\n\nJest też hamulec na nadużycia: 15 pytań na dziesięć minut z jednego adresu i 200 na godzinę od wszystkich gości razem, a każda instancja serwera liczy je u siebie. Po przekroczeniu gość dostaje krótkie, uprzejme zdanie z moim adresem e-mail. Gdy model urwie odpowiedź w połowie, czat to mówi i też podaje adres.\n\nOsobny formularz zamienia wiadomość gościa w krótkie streszczenie i wysyła mi je mailem. Jeśli model się spóźnia, mail idzie bez streszczenia.",
    evals:
      "Przed pierwszą publikacją agenci AI próbowali złamać prompt i znaleźli cztery wady, w tym zmyślony poziom znajomości języka. Wszystkie zostały poprawione, a ataki powtórzone.\n\nGrudniowa metoda była nudniejsza i równie potrzebna. Do działającego czatu poszło osiem pytań, które zadałby zwykły gość: o kurs, strony klientów, ceny, firmy i kontakt. Co najmniej cztery odpowiedzi były błędne albo nieaktualne. Po zmianie te cztery pytania zadano działającemu czatowi jeszcze raz, 24 grudnia, i wszystkie odpowiedzi były dobre: strony pokazowe nazywa pokazowymi, film ma prawdziwą datę, a słowniczek i projekt open source są mu znane.\n\nMiędzy modelami różnicę widać od razu. Typowa odpowiedź (mediana) skróciła się ze 130 słów do 60, przy limicie 70 w instrukcji, a koszt odpowiedzi spadł z 0,0166 do 0,0024 dolara.",
    limitations:
      "Pierwsza wersja tego opisu sama nazwała słaby punkt: brak kontroli, która rusza po każdej zmianie. Dziś testy sprawdzają, jak składane są fakty. Pytania do działającego czatu nadal trzeba uruchomić ręcznie, z jednym wyjątkiem. Raz w tygodniu program szuka nowszej wersji modelu, zadaje jej najpierw wymyślone pytania i przełącza czat tylko wtedy, gdy odpowiedzi przejdą próbę.\n\nCzat ma rację tylko wtedy, kiedy mają ją dane pod spodem. Zbyt hojne zdanie na stronie powtórzy uprzejmie każdemu, kto zapyta.\n\nSkoro każda instancja serwera liczy osobno, limity spowalniają atak, ale nie wyznaczają górnej granicy rachunku. Nie mam też liczb, ilu gości korzysta z czatu ani ilu przez niego napisało, więc żadnych nie podaję.",
    results:
      "Statusy projektów, CV, usługi i linki trafiają teraz do czatu z tych samych plików, z których korzystają podstrony. Zasady i gotowe odpowiedzi nadal są pisane ręcznie, z datą sprawdzenia. Odpowiedź kosztuje mniej więcej ćwierć centa. Kiedy projekt zmienia status, czat zmienia się razem z podstroną.\n\nJeśli myślisz o czacie dla swoich klientów, zacznij od pytania, skąd bierze fakty. Zmiana modelu była łatwą częścią. Błędne odpowiedzi brały się głównie z drugiej kopii faktów, która się zestarzała.\n\nPotem raz w miesiącu zadaj mu osiem zwykłych pytań i przeczytaj odpowiedzi.",
    principle:
      "Czat, który mówi w imieniu firmy, nie powinien mieć własnej wiedzy. Daj mu to samo źródło co stronie, dopisz datę do wszystkiego, co źródła nie ma, i pozwól mu powiedzieć „nie wiem, zapytaj tę osobę”.",
    stack: [
      "Claude Haiku 5.5 (Anthropic API)",
      "TanStack Start",
      "React",
      "TypeScript",
      "Vercel",
      "Resend",
      "Zod",
      "Vitest",
    ],
  },
  {
    slug: "multi-market-pricing-to-contract-saas",
    title: "SaaS od leada do umowy, w którym każdy rynek dostaje własną umowę prawną",
    resultsPreview:
      "Szkielet SaaS, który prowadzi pipeline agencji webowej na 10 rynkach krajowych: poprawne ceny lokalne, śledzony przepływ od leada do umowy i, na końcu każdej transakcji, umowa uwzględniająca VAT, podpisana elektronicznie i zafakturowana. Wszystko opiera się na jednej decyzji: traktować umowę jako funkcję ustrukturyzowanych danych, a nie jako stos szablonów. Dzięki temu dodanie kraju jest zmianą w danych, nie w kodzie.",
    problem:
      "Za pierwszym razem, gdy spróbowałem sprzedać ten sam pakiet webowy w drugim kraju, wszystko po cichu się posypało. Cena była zła dla tego rynku. Pozycja podatkowa była zła. A umowa, którą wysłałem, była, z prawnego punktu widzenia, niewłaściwym dokumentem: odwoływała się do warunków i VAT-u rynku macierzystego, bo tylko taką umowę miałem.\n\nWyłapałem to, zanim poszła. Ale tylko dlatego, że akurat przeczytałem ją jeszcze raz.\n\nWtedy przestał to być problem copywritingu, a stał się problemem systemowym. Całą drogę od zimnego zapytania do obustronnie podpisanej transakcji prowadziłem ręcznie: wycena w jednym miejscu, umowa sklejana w drugim, link do płatności improwizowany po podpisie. Trzymało się to, dopóki chodziło o jeden rynek i garść transakcji. W chwili, gdy spróbowałem to usystematyzować ponad granicami, każde pójście na skróty, które dotąd uchodziło mi na sucho, zamieniło się w sposób na wysłanie klientowi niewłaściwego, prawnie wiążącego papieru.",
    context:
      "Reykjawwwik to agencja webowa i projektowa. To jest platforma SaaS, która prowadzi ją od początku do końca: silnik cenowy dla wielu rynków obejmujący 10 krajów z geodetekcją, pipeline od leada do umowy z CRM-em dla administratora, serwerowe generowanie umów z logiką VAT per kraj i powiadomienia push. Zbudowana na React, TypeScript, Supabase i Vercel.\n\nStawka jest konkretna. Wynikiem nie jest strona marketingowa, tylko wiążąca umowa. Pomylisz sposób rozliczenia VAT-u albo obowiązkową klauzulę i wysłałeś wadliwą umowę prawdziwemu klientowi w kraju, którego przepisy musisz respektować.\n\nNapędzały to trzy ograniczenia. Musiało być poprawne per rynek, a „per rynek” znaczy inne rozliczanie podatku i inne obowiązkowe zapisy umowne, nie przetłumaczony string. Musiało dać się obsługiwać małym zespołem, nie back office'em. I musiało sprawić, że dodanie kolejnego kraju jest tanie, bo cały powód, żeby to zbudować zamiast robić transakcje ręcznie, był taki, żeby rynek numer jedenaście był prawie darmowy.",
    myRole:
      "Jestem założycielem i architektem systemu agencji, którą ta platforma obsługuje. Architektura była moja: modelowanie umowy jako danych, decyzja o tym, gdzie mieszka maszyna stanów, wybór, co budować, a co kupić. Kierowałem programistami, którzy to wdrożyli, zamiast pisać każdą linię: moją robotą były decyzje i granice, ich robotą była budowa.\n\nSprzedaż prowadziłem też sam. To była część, która najbardziej ważyła na projekcie systemu, bo zrobiła ze mnie pierwszego i najbardziej bezlitosnego użytkownika własnego pipeline'u. Każde miejsce, w którym przepływ był irytujący albo wypluwał zły dokument, trafiało mnie na żywej transakcji i szło prosto z powrotem w to, co zmienialiśmy.",
    decisions: [
      {
        decision:
          "Modelować umowę jako funkcję ustrukturyzowanych danych, a nie jako bibliotekę szablonów. Na wejściu kraj, pakiet i VAT; na wyjściu zlokalizowany PDF/DOCX, generowany po stronie serwera.",
        why: "Twardym ograniczeniem była poprawność prawna per kraj na 10 rynkach, przy wymaganiu, żeby jedenasty był tani. Przy szablonach umowa jest kopią, którą utrzymujesz osobno dla każdego rynku, więc poprawność gnije za każdym razem, gdy zmieniają się warunki bazowe. Potraktuj ją jako dane kluczowane krajem, a rynek staje się wierszem reguł. Dodanie go to zmiana w danych.",
        rejected:
          "Folder z szablonami per kraj i polami scalania. To oczywisty pierwszy ruch i najszybsza droga do wypuszczenia pierwszego rynku.",
        tradeoff:
          "Cięższe modelowanie na wstępie tego, co faktycznie różni rynki (rozliczenie podatku, obowiązkowe klauzule, formatowanie), zanim mogłem wygenerować choćby jeden dokument. Zapłaciłem ten koszt, wiedząc, że zwraca się dopiero przy wielu rynkach, nie przy pierwszym.",
      },
      {
        decision:
          "Zrobić z przepływu od leada do umowy jawną maszynę stanów w Postgresie i pozwolić, żeby dwaj zewnętrzni dostawcy raportowali do tego stanu, zamiast być tym stanem.",
        why: "Wygenerowanie, podpisanie i zafakturowanie to kroki nieodwracalne, a zależą od systemów, których nie kontroluję. Dostawca podpisu elektronicznego i dostawca fakturowania: każdy strzela własnymi webhookami we własnym rytmie, a te dwa zdarzenia muszą złożyć się na jeden wynik: transakcja zamknięta. Jeśli prawdą uczynisz callbacki dostawców, to timeout fakturowania w sekundach po podpisie zostawia klienta podpisanego, ale nigdy niezafakturowanego, i nic w moim systemie nie wie, że transakcja jest w połowie.",
        rejected:
          "Wnioskowanie statusu transakcji z tego, co zaraportowali obaj dostawcy: zszywanie ich strumieni webhooków przy odczycie i ufanie temu, który strzelił jako ostatni.",
        tradeoff:
          "Utrzymuję model stanu, który trzeba uzgadniać z dwoma niezależnymi systemami zewnętrznymi. To więcej kodu niż zaglądanie do ich paneli. Co za to dostaję: transakcja, która utknie między podpisem a fakturowaniem, siedzi w znanym, nazwanym stanie, z którego mogę ją wznowić, zamiast znikać w szczelinie między dwoma dostawcami.",
      },
      {
        decision:
          "Kupić uwierzytelnianie, płatności i podpis elektroniczny. Samemu zbudować tylko silnik cen i umów.",
        why: "Ograniczeniem był mały zespół, który ma szybko dowozić. Podpis elektroniczny i fakturowanie to głębokie, mocno obciążone zgodnością problemy, w których dostawca jest lata do przodu. Logika cen, VAT-u i umów to właściwy produkt: ta część, której nikt inny nie zrobi dobrze dla moich rynków. Więc tam poszła moja inżynieria.",
        rejected:
          "Zbudowanie podpisu elektronicznego i fakturowania u siebie, dla pełnej kontroli nad modelem danych i zachowaniem webhooków.",
        tradeoff:
          "Odziedziczyłem modele danych dwóch dostawców i ich webhookowe dziwactwa, a realna część pracy poszła w uzgadnianie ich callbacków z moim własnym stanem. Przy wolumenie MŚP to była właściwa wymiana. To pozycja, do której wróciłbym przy dużym wolumenie.",
      },
      {
        decision:
          "Wykrywać rynek na brzegu (edge), domyślnie brać wywnioskowany kraj do sterowania cenami przez i18n i zawsze udostępniać trwałe ręczne nadpisanie.",
        why: "Geodetekcja musi trafiać często i nigdy nikogo nie zamykać w pułapce. Ceny z niewłaściwego rynku bez wyjścia awaryjnego gubią prawdziwego leada. Domyślne przyjęcie wywnioskowanego rynku utrzymuje typową ścieżkę bez tarcia. Trwały przełącznik obsługuje podróżnego, VPN i emigranta, których automat obstawi źle.",
        rejected:
          "Twarda geodetekcja bez możliwości nadpisania. Albo wstępny wybór kraju, który przerywa drogę każdemu odwiedzającemu, zanim zobaczy cenę.",
        tradeoff:
          "Więcej powierzchni do utrzymania (detekcja, nadpisanie i utrwalenie wyboru) w zamian za jedno wymuszone zachowanie. Warte tego, bo oba tryby awarii prostszych wariantów kosztują realne transakcje.",
      },
    ],
    build:
      "Najmniej ufałem samemu założeniu, więc od niego zacząłem: że prawdziwą umowę prawną da się wygenerować z wiersza ustrukturyzowanych danych, zamiast składać ją z szablonu, który ktoś utrzymuje. Najmniejszą uczciwą jednostką był jeden kraj, jeden pakiet, jedna reguła VAT, dające jeden poprawny dokument wygenerowany po stronie serwera. Dopóki nie potrafiłem odtworzyć tej jednej umowy deterministycznie i ufać zarówno VAT-owi, jak i obowiązkowym klauzulom, nic dalej w łańcuchu nie zasługiwało na istnienie. Kiedy generator się trzymał, rozszerzyłem go na 10 rynków, modelując to, co faktycznie je różni, jako reguły kluczowane krajem: rozliczenie podatku, wymagane klauzule, formatowanie. Test się nie zmieniał. Ten sam pakiet na innym rynku musi dać poprawny, właściwy dla tego rynku dokument, bez kodu pisanego pod rynek.\n\nPotem część, która jest tu prawdziwie trudnym problemem: sprawić, żeby dwaj zewnętrzni dostawcy sterowani webhookami (jeden od podpisu elektronicznego, drugi od fakturowania) złożyli się w jedno „transakcja zamknięta”. To systemy asynchroniczne, których nie posiadam. Dostawca podpisu oddzwania do mnie, gdy dokument zostanie podpisany. Dostawca fakturowania oddzwania, gdy faktura zostanie wystawiona. Żaden nie wie o drugim i żaden nie gwarantuje, że strzeli tylko raz. Więc podpiąłem obu do maszyny stanów w Postgresie i zrobiłem każde złączenie idempotentnym. Webhook podpisu, który przychodzi dwa razy, posuwa transakcję dokładnie tak daleko jak ten, który przyszedł raz. Wywołanie fakturowania, które przekroczy czas w szczelinie zaraz po podpisie, nie zostawia transakcji na lodzie: stan zapisuje, że jest podpisana-i-czeka-na-fakturowanie, a uzgodnienie zamyka ją, gdy fakturowanie potwierdzi, albo podsuwa ją człowiekowi, jeśli nigdy nie potwierdzi. Cały sens jawnego stanu polega na tym, że żaden układ zduplikowanych, spóźnionych czy brakujących callbacków nie może wyprodukować klienta podpisanego-ale-niezafakturowanego albo zafakturowanego-ale-niepodpisanego i niewidocznego. Ryzykiem nigdy nie była ścieżka, na której wszystko idzie dobrze. Ryzykiem było to, że dwaj dostawcy nie zgodzą się co do tego, czy transakcja się wydarzyła.\n\nGeodetekcja i ceny sterowane przez i18n przyszły po tym, jak ten kręgosłup był solidny (trwałe ręczne nadpisanie wbudowane od początku, nie doklejone później), plus CRM dla administratora, żeby patrzeć, jak transakcje się przesuwają, i powiadomienia push, żeby zespół wiedział, kiedy któraś potrzebuje człowieka. Dziś stoi na nim jedna działająca strona klienta, journeyiceland.is, i trzy strony pokazowe wymyślonych firm: cars.reykjawwwik.is, tours.reykjawwwik.is i beauty.reykjawwwik.is.",
    evals:
      "Sukces zdefiniowałem na jednej operacji: przeprowadzić jedną transakcję od zapytania do obustronnie podpisanej, poprawnie zafakturowanej umowy na wybranym rynku i sprawdzić, czy dokument jest właściwym dokumentem prawnym dla tego kraju. Wcześniej było to ręczne i sekwencyjne. Składałem umowę, sprawdzałem wzrokiem pozycję VAT, wysyłałem prośbę o podpis, a fakturowanie improwizowałem potem, przy czym umowa z niewłaściwego rynku była realną wpadką, którą wyłapałem na żywej transakcji, nie hipotezą. Po zmianie ta sama operacja idzie z ustrukturyzowanych danych: na wejściu kraj i pakiet, na wyjściu poprawny VAT i obowiązkowe klauzule, a podpis i fakturowanie uzgadniane z jawnym stanem.\n\nMetodą było wrogie odtwarzanie trybów awarii, których naprawdę się bałem, a nie syntetyczna metryka. Najbardziej zależało mi na niezgodnościach między dwoma dostawcami, więc celowo strzelałem nimi w pipeline: webhook podpisu przychodzący dwa razy, wywołanie fakturowania przekraczające czas w sekundach po podpisie. Każdy eval był zero-jedynkowy. Czy transakcja wylądowała w jednym spójnym stanie, czy rozjechała się na podpisaną-ale-niezafakturowaną albo zafakturowaną-ale-niepodpisaną? Idempotentne złączenia sprawiały, że zduplikowany podpis nie posuwał niczego dodatkowo. Jawny stan sprawiał, że timeout fakturowania parkował transakcję jako wznawialną, zamiast ją gubić.\n\nTo system prywatny, więc nie będę zmyślał liczb. Uczciwe przybliżenia: silnik obejmuje 10 rynków z jednego zestawu reguł; jedna strona klienta i trzy strony pokazowe stoją na tym samym szkielecie; a przepływ od leada do umowy obejmuje całą drogę od zapytania do podpisanej i zafakturowanej umowy. Liczy się różnica w koszcie per rynek. Wygenerowanie poprawnej umowy dla kolejnego kraju przeszło z ręcznej roboty szytej na miarę do zmiany w danych: o to w tej architekturze chodziło i to optymalizowałem.",
    limitations:
      "Uczciwym ograniczeniem jest zakład na oszczędne budowanie. Kupienie podpisu elektronicznego i fakturowania szybko wypchnęło platformę, ale wciągnęło modele danych dwóch dostawców i zachowanie ich webhooków, a realna część inżynierii zamieniła się w uzgadnianie ich callbacków z moim własnym stanem zamiast w budowanie produktu. Przy wolumenie MŚP ta wymiana jest właściwa i zrobiłbym ją ponownie. Przy dużym wolumenie struktura kosztów i zależność od niezawodności webhooków dostawcy się zmieniają i przemyślałbym ponownie wzięcie podpisu elektronicznego do siebie.\n\nGeodetekcja trafia często, nie zawsze. Dlatego ręczne nadpisanie jest trwałe i nie jest opcjonalne: detekcję traktowałem jako pomocne ustawienie domyślne, nigdy jako prawdę ostateczną. To przyznanie wpisane w projekt, nie błąd, który naprawiłem.\n\nJest też głębsze ograniczenie wbudowane w model: koduje on rynki, które przebadałem. Podejście oparte na danych sprawia, że dodanie podobnego kraju jest tanie, ale rynek z naprawdę innym reżimem umownym albo podatkowym odesłałby mnie z powrotem do samego modelu reguł, a nie tylko do nowego wiersza. To granica zdania „dodanie rynku to zmiana w danych” i wolę ją nazwać, niż to przereklamować.",
    results:
      "Wynik jest operacyjny, a nie ogłoszeniem premiery: szkielet SaaS, który zamienia biznes usługowy w powtarzalny pipeline wielokrajowy. Poprawne ceny lokalne na 10 rynkach, śledzony przepływ od leada do umowy i na końcu umowa uwzględniająca VAT, podpisana elektronicznie i zafakturowana. Co dziś na nim działa: jeden zestaw reguł dla 10 rynków krajowych, z których uruchomionych jest sześć, jedna działająca strona klienta (organizator wycieczek, journeyiceland.is) i trzy strony pokazowe wymyślonych firm: wynajem samochodów, wycieczki i uroda.\n\nJest cichszy wynik, który cenię wyżej, bo to właśnie ta awaria zaczęła to wszystko. Transakcja nie może już skończyć jako podpisana-ale-niezafakturowana albo zafakturowana-ale-niepodpisana. W chwili, gdy umowa jest podpisana, a wywołanie fakturowania utyka, pipeline trzyma transakcję w znanym stanie i ją wznawia. Wcześniej taka czkawka oznaczała klienta z podpisem, bez faktury i nikogo, kto by o tym wiedział. Agencja przeszła od „ja umiem zrobić tę transakcję” do „system prowadzi tę transakcję według reguł jej rynku” i albo zamyka ją do końca, albo mówi mi dokładnie, gdzie się zatrzymała.",
    principle:
      "Modeluj wiążący artefakt jako dane, nie jako dokument, który utrzymujesz. Kiedy umowa jest funkcją ustrukturyzowanych wejść, poprawność przestaje się psuć z każdym dodanym rynkiem, a nowy kraj to wiersz zamiast przepisywania. A kiedy transakcja zależy od zgody dwóch zewnętrznych systemów, uczyń własny stan miejscem, w którym się uzgadniają, idempotentnym w każdym złączeniu, żeby żadna sekwencja zduplikowanych czy zgubionych callbacków nie zostawiła klienta w połowie zamkniętego. Poprawność, którą masz u siebie, bije poprawność, co do której liczysz, że dwaj dostawcy dowiozą ją we właściwej kolejności.",
    stack: [
      "React",
      "TypeScript",
      "Supabase (Postgres + Auth)",
      "Vercel",
      "Server-side PDF/DOCX generation",
      "Third-party e-signature provider",
      "Third-party billing/payments provider",
      "i18n / edge geo-detection",
      "Push notifications",
    ],
  },
  {
    slug: "energy-audit-field-crm",
    title: "CRM terenowy, który nie wygeneruje błędnej umowy o dofinansowanie",
    resultsPreview:
      "Zespoły terenowe prowadziły wszystkie zlecenia z telefonów i każdą umowę o dofinansowanie ze środków publicznych generowały prosto z CRM-a. Nikt nie wypełniał dokumentu ręcznie. Serwer budował każdy z danych zlecenia, za każdym razem identyczny. System zbudowałem dla klienta i dziś go nie prowadzę. Decyzja, dzięki której to działa: traktować umowę jako deterministyczny artefakt, który serwer buduje ze strukturalnych danych zlecenia, a nigdy jako dokument wypełniany ręcznie przez człowieka.",
    problem:
      "Przepływ pracy wyglądał tak: zamknij zlecenie na audyt energetyczny, a potem usiądź i ręcznie zbuduj do niego umowę o dofinansowanie ze środków publicznych. Pipeline żył w arkuszach kalkulacyjnych. Umowa żyła w szablonie, który ktoś kopiował i edytował przy każdym zleceniu. Jedno z drugim trzymało się w zgodzie tylko na tyle, na ile pilnował tego ten, kto danego popołudnia to wpisywał.\n\nHandlowiec, audytor i administrator: wszyscy dotykali tego samego zlecenia. Każdy potrzebował innego jego wycinka. Arkusz pokazywał każdemu z nich wszystko.\n\nA puste albo błędne pole w umowie o dofinansowanie nie czyta się jak szkic. Czyta się jak prawdziwa, podpisana odpowiedź na dokumencie, który odblokowuje publiczne pieniądze. Jedna przekręcona wartość i wniosek wraca odrzucony, a stojące za nim pieniądze stają w miejscu.",
    context:
      "To CRM dla zespołów sprzedaży terenowej prowadzących programy audytów energetycznych finansowanych ze środków publicznych. 9-etapowy pipeline zlecenia, trzy role, automatyczne generowanie umów, widok mapy, powiadomienia push i ranking wyników.\n\nDokumenty wyjściowe to umowy o dofinansowanie ze środków publicznych. To właśnie podnosi stawkę: „prawie poprawnie” nie jest tu literówką, tylko odrzuconym wnioskiem.\n\nBudowę ukształtowały trzy ograniczenia. Trzy role (handlowiec, audytor, administrator) dzielą jeden zbiór danych, ale każda może widzieć tylko swój wycinek. Ludzie, którzy z tego korzystają, są w terenie, na telefonach, przy niestabilnym połączeniu. I każda umowa musi wychodzić o identycznym kształcie, bo osoba oceniająca wniosek o dofinansowanie czyta ją jak dokument prawny, a nie szkic formularza.",
    myRole:
      "Jedyny inżynier. Wszystko było moje: model danych, polityki row-level security (RLS) w Postgresie, serwerowa usługa generowania dokumentów i frontend w Reakcie, z którego korzystały zespoły terenowe.\n\nNie było komu przekazać pytania „dlaczego ten użytkownik nie widzi tego wiersza” ani osobnej osoby odpowiedzialnej za warstwę dokumentów. Poprawność umów o dofinansowanie leżała więc na mnie, od początku do końca. Klienta tu nie nazywam.",
    decisions: [
      {
        decision:
          "Zamodelować zlecenie jako jeden rekord przechodzący przez 9 nazwanych etapów pipeline'u i zrobić z tego etapu jedyny fakt, z którego czytają dokumenty, powiadomienia i reguły widoczności.",
        why: "Wiele ról dotyka tego samego zlecenia przez zawodne łącza. Gdyby każda funkcja trzymała własne wyobrażenie o tym, gdzie jest zlecenie, te wyobrażenia zaczęłyby się rozjeżdżać. A na telefonie z kiepskim zasięgiem rozjazd oznacza dwie osoby działające na nieaktualnym stanie. Więc: jedno pole etapu, jedno miejsce, w którym się zmienia.",
        rejected:
          "Luźniejszy model statusu z niezależnymi flagami boolean (is_audited, is_approved, contract_sent), które każda funkcja ustawia sama.",
        tradeoff:
          "Dziewięć sztywnych etapów jest nieelastyczne. Naprawdę nowy krok w procesie sprzedaży to realna zmiana schematu i logiki, a nie przestawiona flaga. Wziąłem to na siebie świadomie. To właśnie trzyma pochodne funkcje w ryzach: nie mają z czego czytać poza etapem.",
      },
      {
        decision:
          "Umieścić kontrolę dostępu w RLS Postgresa, a nie we frontendzie w Reakcie, i napisać każdą politykę tak, żeby domyślnie zamykała dostęp (fail closed).",
        why: "Przy trzech personach dzielących jeden zbiór danych realnym pytaniem jest to, które wiersze może zobaczyć dany użytkownik. Jedynym bezpiecznym miejscem na odpowiedź jest warstwa danych. Wsadź autoryzację do klienta, a jeden błąd albo jedno bezpośrednie zapytanie wycieka całą tabelę. Domyślne zamykanie dostępu sprawia, że brakująca polityka ukrywa dane, zamiast je odsłaniać.",
        rejected:
          "Filtrowanie po roli w zapytaniach z frontendu albo w warstwie API, która ufa temu, za jaką rolę podaje się wywołujący.",
        tradeoff:
          "Każdą nową funkcję, która czyta dane zlecenia, trzeba przemyśleć względem polityk, a debugowanie widoczności oznacza czytanie predykatów SQL zamiast krokowania po JS-ie. Powiem wprost: w odróżnieniu od bliźniaczego projektu, gdzie składane polityki RLS ugryzły mnie błędem nieskończonej rekurencji, ta praca z RLS była ostrożna i bez niespodzianek. Żadnej dramatycznej awarii. Był za to stały podatek, który płaciłem, pisząc i czytając od nowa predykaty przy każdej funkcji.",
      },
      {
        decision:
          "Generować umowy o dofinansowanie po stronie serwera: mapować strukturalne pola zlecenia do szablonu DOCX z jawnymi powiązaniami pól, renderować do PDF-a i traktować każde niezmapowane albo puste (null) pole wymagane jako twardy błąd, który odmawia wydania umowy.",
        why: "Umowa jest tym produktem, który odblokowuje pieniądze. Puste miejsce we wniosku o dofinansowanie czyta się jak podpisana odpowiedź, a nie luka, którą ktoś w oczywisty sposób wychwyci. Jawne powiązania plus twardy błąd na nullach sprawiają, że system zatrzymuje się i odmawia, zamiast po cichu wypuścić w połowie pusty dokument, który wygląda na kompletny.",
        rejected:
          "Wizualny edytor szablonów WYSIWYG, żeby osoby nietechniczne mogły przeredagowywać umowy bez wdrożenia.",
        tradeoff:
          "Szablony trzymane w kodzie wolniej się przeredagowuje. Zmiana klauzuli to commit, a nie kliknięcie. Wziąłem to w zamian za determinizm i możliwość recenzji: szablon żyje w kontroli wersji, więc każdą zmianę sformułowania da się zobaczyć w diffie, a układ dokumentu nie może się rozjechać między dwiema wygenerowanymi umowami.",
      },
      {
        decision:
          "Napędzać powiadomienia push i ranking zdarzeniami zmiany etapu pipeline'u, a nie każdą pojedynczą akcją.",
        why: "Gdyby każde miejsce zmieniające zlecenie odpalało też własne powiadomienie i przeliczało ranking, efekty uboczne by się poplątały. A ponowienie z telefonu, który właśnie stracił zasięg, odpaliłoby je podwójnie. Wyprowadź wszystko z przejść między etapami, a masz jeden punkt wyzwalania, jedną rzecz, której trzeba ufać.",
        rejected:
          "Imperatywne efekty uboczne rozsypane po każdym miejscu zmiany: tu wyślij push, tam podbij ranking.",
        tradeoff:
          "Wszystko przechodzi przez model etapów, więc ten model dźwiga więcej i musi być tym elementem, któremu ufam najbardziej. Skupienie ryzyka właśnie tam było celem. Oznacza to jednak, że błąd w przejściu między etapami jest błędem w trzech funkcjach naraz.",
      },
    ],
    build:
      "Najpierw zbudowałem najbardziej ryzykowny element, celowo, żeby mógł być błędny wtedy, kiedy poprawka jest jeszcze tania. Był to rekord zlecenia i jego 9 etapów. Cała reszta opiera się na etapie, a chciałem się dowiedzieć wcześnie, a nie późno, czy ten model jest zły.\n\nGdy przejścia między etapami były już ustalone jako źródło prawdy, na wierzch poszło RLS. Pisałem polityki persona po personie i składałem je z modelem etapów: handlowiec widzi własne zlecenia, audytor widzi etapy istotne dla audytu, administrator widzi wszystko, a brak polityki domyślnie oznacza brak dostępu. Złożenie trzech person na dziewięciu etapach było tą powolną, dłubaną częścią. Każda polityka musi się zgadzać co do tego, na którym etapie jest wiersz i która persona pyta. Doprowadzenie do tej zgodności wymagało cierpliwości, nie heroizmu.\n\nPotem usługa dokumentów, którą traktowałem jako element o najwyższym wymogu poprawności w całym systemie. Strukturalne pola do szablonu DOCX z jawnymi powiązaniami, render do PDF-a, twardy błąd przy każdym brakującym polu wymaganym zamiast wydania umowy z dziurą.\n\nDopiero gdy kręgosłup, polityki i dokumenty były solidne, zbudowałem części, które ludzie widzą: frontend w Reakcie w podejściu mobile-first (React, TypeScript, TanStack Router, Supabase), widok mapy, powiadomienia push i ranking. Każda z nich czyta z modelu etapów, zamiast wymyślać własny stan.\n\nArtefakty, które mają znaczenie, są konkretne: wersjonowany szablon DOCX z nazwanymi powiązaniami pól, zestaw polityk RLS domyślnie zamykających dostęp i jeden enum etapów, przez który przechodzi cała aplikacja.",
    evals:
      "Sukces zdefiniowałem wąsko: wygenerowana umowa o dofinansowanie musi być poprawna za każdym razem, bo trybem awarii jest odrzucony wniosek, a nie kosmetyczna usterka. Generowanie umów było więc tą operacją, przy której nie szedłem na żaden kompromis.\n\nWcześniej umowa była składana ręcznie przy każdym zleceniu. Wskaźnik błędów był tym, co danego dnia zostało człowiekowi w rezerwie, i nie było jednego momentu, w którym poprawność zostałaby sprawdzona. Potem sprawdzenie przeniosło się do generatora: jawne powiązania pól plus twardy błąd przy każdym niezmapowanym albo pustym polu wymaganym, więc system nie może wydać umowy z cichym pustym miejscem. Zmiana na tej jednej operacji to przejście z „człowiek waliduje każdą umowę, czytając ją ponownie” do „generator odmawia wyprodukowania niepoprawnej”.\n\nNie będę twierdził, że mam procent, którego nie zmierzyłem. Mogę powiedzieć tyle: krok ręcznego składania zniknął, zespoły same generowały umowy na swoich telefonach w ramach codziennej pracy, a reguły dostępu zostały sprawdzone dla wszystkich trzech ról.\n\nRanking i powiadomienia traktowałem jako poprawność pochodną. Jeśli któreś z nich kiedykolwiek nie zgadzało się z faktycznym etapem zlecenia, był to sygnał, że model etapów ma błąd. Służyły więc dodatkowo jako tania kontrola spójności kręgosłupa.",
    limitations:
      "RLS było właściwym wyborem dla poprawności i niesie koszt, którego nie będę ukrywał. Każdą nową funkcję, która czyta dane zlecenia, trzeba przemyśleć względem polityk. A kiedy ktoś pyta „dlaczego ten użytkownik nie widzi tego wiersza”, odpowiedź żyje w predykatach SQL, a nie w czytelnym kodzie aplikacji. Przy małym zespole i trzech personach ten podatek jest do przyjęcia.\n\nPowyżej trzech person albo gdyby reguły widoczności stały się bardziej warunkowe, wyciągnąłbym autoryzację z wbudowanego RLS do jawnej, testowalnej warstwy polityk, którą mógłbym pokryć testami jednostkowymi w izolacji. Ręczne debugowanie złożonych predykatów się nie skaluje.\n\nSzablony trzymane w kodzie to drugi uczciwy kompromis. Kiedy klient chciał przeredagować klauzulę, wymagało to wdrożenia, i wybrałem to świadomie. Gdyby sformułowania zaczęły się zmieniać często, wróciłbym do tej decyzji, prawdopodobnie w stronę recenzowanej warstwy danych szablonu, a nie swobodnego edytora WYSIWYG, tak żeby zachować determinizm i nie zamieniać każdej zmiany słów w zgłoszenie do inżyniera.\n\nNie ma też zestawu automatycznych testów. Zepsuta reguła wyszłaby dopiero w użyciu, a to późno, kiedy dokument odblokowuje pieniądze.",
    results:
      "Wyszedł z tego działający CRM terenowy, z którego zespoły w 2026 roku korzystały codziennie na telefonach. Krok ręcznego składania umowy zniknął. Zamiast zamknąć zlecenie, a potem ręcznie budować umowę o dofinansowanie, umowa powstawała z danych zlecenia, za każdym razem o tym samym kształcie, a system odmawiał wydania takiej, w której w miejscu podpisanej odpowiedzi było puste pole.\n\nPipeline przeszedł z rozsypanych arkuszy, w których każdy widział wszystko, do jednego rekordu, w którym każda rola widzi tylko swój wycinek. Ludzie w terenie sami generowali zgodne z wymogami umowy o dofinansowanie, bez przechodzenia przez biuro.\n\nŻadnej liczby z benchmarku. Po prostu cały ludzki krok, który system wchłonął, i źródło prawdy, które przestało być arkuszem wszystkich, a stało się jednym pipeline'em pełniącym rolę rejestru.",
    principle:
      "Kiedy dokument jest tym produktem, który odblokowuje pieniądze, zrób tak, żeby system odmawiał wyprodukowania błędnego, zamiast liczyć, że człowiek to wyłapie. Zepchnij poprawność w dół, do warstwy, która potrafi zawieść bezpiecznie, zamykając dostęp (fail closed). I zapłać podatek, który to kupuje, nie udając, że jest za darmo.",
    stack: [
      "React",
      "TypeScript",
      "TanStack Router",
      "Supabase (Postgres)",
      "Postgres row-level security",
      "Server-side DOCX/PDF generation",
      "Map view",
      "Push notifications",
    ],
  },
  {
    slug: "flyt-pooled-container-money-state-machine",
    title: "Łączenie kupujących w jeden kontener bez zawieszania ani jednej kaucji",
    resultsPreview:
      "Flyt to mój marketplace frachtu i importu grupowego dla Islandii: przewoźnicy licytują opublikowane dostawy, a kupujący łączą się w jeden wspólny kontener, żeby podzielić koszty importu. Po stronie łączenia zbudowałem kaucję, która zwraca się sama, jeśli kontener nigdy się nie zapełni, opartą na jawnej maszynie stanów (state machine) w Postgresie. Jest zbudowana tak, żeby nikt nie zapłacił dwa razy i żadna kaucja nie zginęła. Dziś rozwój jest wstrzymany: strony są w sieci, a baza danych za nimi śpi od 19 listopada 2026.",
    problem:
      "Importowanie pojedynczej rzeczy na Islandię po cichu cię karze. Znajdujesz rzecz, której chcesz, u unijnego sprzedawcy, a potem wysyłka jednej małej paczki kosztuje prawie tyle co sam przedmiot, na wierzch dochodzi cło i VAT, i cena, którą naprawdę płacisz, nie ma nic wspólnego z tą z metki.\n\nKażdy tutaj zna obejście. Poczekać, aż kilka osób będzie chciało czegoś z tego samego regionu, wrzucić wszystko do jednego kontenera, podzielić fracht.\n\nAle w chwili, gdy organizujesz takie łączenie dla obcych ludzi, przestaje to być problem logistyczny, a staje się problemem pieniężnym. Czyją kaucję trzymasz? Co się z nią stanie, jeśli dołączy za mało osób i kontener nigdy nie wypłynie? Jeśli ktoś wycofa się szóstego dnia, kto pokrywa różnicę?\n\nCiągle widziałem przed oczami tę samą awarię, tę, która zabija takie przedsięwzięcia. Kupujący płaci, żeby zarezerwować miejsce. Kampania po cichu się rozmywa. Trzy tygodnie później pisze maila z pytaniem, gdzie są jego pieniądze. Przy zakupie wrażliwym na cenę jeden zawieszony zwrot i po reputacji.",
    context:
      "Flyt (flyt.is) to moje własne przedsięwzięcie, marketplace frachtu i importu grupowego dla Islandii. Ma dwie strony. Po stronie przewoźników publikujesz dostawę, zweryfikowani przewoźnicy przysyłają swoje ceny, a ty wybierasz jedną. Po stronie importu grupowego kupujący łączą się we wspólny kontener według logiki kaucji i zwrotu, z wyceną transgranicznego importu z VAT na żądanie i panelem administracyjnym do śledzenia kampanii na żywo. To studium wchodzi głęboko w trudniejszą z tych dwóch stron: w mechanikę pieniężną łączenia.\n\nStawka nie jest kosmetyczna. Taki marketplace trzyma cudze pieniądze, i to na rynku, gdzie fracht jest drogi, a ludzie i tak już obawiają się kosztów importu.\n\nKilka ograniczeń ukształtowało wszystko. Poprawność przepływu pieniędzy nie podlega negocjacji; podwójne obciążenie albo zawieszona kaucja to nie błąd, za który się przeprasza, to zaufanie, którego już nie odzyskasz. Koszt dostarczenia (landed cost) musi być na tyle wiarygodny, żeby ostrożny kupujący się zdecydował. Dane są niechlujne w zwyczajny sposób: kampanie wypełniają się częściowo, ludzie anulują, terminy bywają niewygodne. A ponieważ to marketplace, działa tylko wtedy, gdy kampanie faktycznie osiągają próg potrzebny do wysyłki.",
    myRole:
      "Sam. Moje własne przedsięwzięcie, zbudowane od początku do końca: mechanika łączenia, maszyna stanów kaucji i zwrotów, reguły wyceny kosztu dostarczenia, panel administracyjny i model danych pod tym wszystkim. Żadnych wynajętych programistów, żadnych podwykonawców. Decyzje poniżej są moje, łącznie z tymi, z którymi sam do dziś się spieram.",
    decisions: [
      {
        decision:
          "Prowadzić stronę frachtową jako marketplace z licytacją przewoźników. Publikujesz dostawę, zweryfikowani przewoźnicy licytują, klient wybiera.",
        why: "Wycena frachtu na Islandii jest nieprzejrzysta i robiona od oferty do oferty. Pozwolenie przewoźnikom konkurować o opublikowaną dostawę zamienia proces obdzwaniania w zestaw prawdziwych, porównywalnych cen, i to szybko. To jest powód, żeby użyć marketplace'u zamiast dzwonić do jednego przewoźnika.",
        rejected:
          "Publikowanie własnego sztywnego cennika. Prostsze dla kupującego, ale zgadywałbym prawdziwy koszt każdej trasy, więc albo brałbym za dużo, albo dokładałbym do interesu. To branie na siebie ryzyka cenowego, które nie jest moje.",
        tradeoff:
          "Marketplace z licytacją potrzebuje wystarczająco wielu zweryfikowanych przewoźników, żeby powstawały konkurencyjne oferty, więc niesie koszt zimnego startu po stronie podaży. Wziąłem ten kompromis. Prawdziwe konkurujące oferty są produktem; wymyślony cennik nie jest.",
      },
      {
        decision:
          "Użyć kaucji z warunkowym zwrotem jako mechaniki łączenia: pobrać kaucję za rezerwację miejsca, zwrócić ją automatycznie, jeśli kampania się nie wypełni.",
        why: "Łączenie działa tylko wtedy, gdy zobowiązanie jest prawdziwe. Zarezerwowane miejsce musi coś znaczyć, inaczej matematyka kampanii jest fikcją. Kaucja jest sygnałem zobowiązania; automatyczny zwrot sprawia, że takie zobowiązanie jest racjonalne dla niespokojnego kupującego.",
        rejected:
          "Dwie rzeczy. Pobieranie płatności dopiero przy potwierdzeniu, gdy kontener ma potwierdzoną wysyłkę, oznacza, że nikt tak naprawdę się nie zobowiązuje, więc kampanie nigdy nie osiągają progu i nie odróżnisz prawdziwego miejsca od „może”. Pełna płatność z góry przerzuca całe ryzyko na kupującego za kontener, który może nigdy nie wyruszyć. Przy imporcie wrażliwym na cenę to jest ten opór, który zabija zapisy.",
        tradeoff:
          "Model kaucyjny zdobywa zaufanie tylko wtedy, gdy zwrot jest bezbłędny. Więc zafundowałem sobie maszynę stanów zwrotów, która nigdy nie może obciążyć dwa razy i nigdy nie może zawiesić kaucji. Zamieniłem prosty przepływ płatności na trudny problem poprawności, i to celowo.",
      },
      {
        decision:
          "Liczyć koszt dostarczenia (przedmiot + wysyłka + cło + VAT) ze strukturalnych reguł dla poszczególnych kategorii, ze stawką VAT i traktowaniem celnym zakodowanym per kategoria, zamiast płaskiego procentowego narzutu.",
        why: "Wycena jest tym, przeciwko czemu kupujący angażuje pieniądze. Przy zakupie wrażliwym na cenę płaski narzut jest błędny na tyle często, że różnica między wyceną a rzeczywistym kosztem dostarczenia rujnuje zaufanie dokładnie wtedy, gdy najbardziej go potrzebujesz. Reguły per kategoria trzymają tę liczbę na tyle blisko prawdy, żeby dało się w nią uwierzyć.",
        rejected:
          "Płaski procent doliczany do ceny przedmiotu. Banalny do zbudowania i błędny w obie strony w różnych kategoriach. Czasem zawyża i odstrasza kupującego. Czasem zaniża i zostawia kogoś wściekłego przy dostawie. Tak czy inaczej tracisz zaufanie.",
        tradeoff:
          "Reguły per kategoria oznaczają ciągłe utrzymanie. Każda kategoria, którą zakoduję, to reguła, którą od teraz posiadam i muszę utrzymywać w poprawnym stanie, gdy zmienia się jej traktowanie. Wziąłem na siebie ciężar utrzymania w zamian za wyceny, którym ostrożny kupujący naprawdę zaufa.",
      },
      {
        decision:
          "Uczynić stan kampanii, miejsca i kaucji w Postgresie jedynym źródłem prawdy, a zdarzenia pieniężne napędzać jawnymi przejściami między stanami.",
        why: "Przy przepływie pieniędzy odpowiedź na pytanie „co powinno się teraz stać z tą kaucją” musi pochodzić z jednego autorytatywnego miejsca, a nie z porozrzucanych flag czy z tego, kiedy przyjdzie webhook. Jeśli stan jest źródłem prawdy, „zwrot przy niewypełnieniu” jest przejściem, które mogę zdefiniować, przetestować i przemyśleć. A nie zdarzeniem, o którym mam nadzieję, że odpali raz.",
        rejected:
          "Pozwolić, żeby zdarzenia od dostawcy płatności albo doraźne wartości logiczne bezpośrednio napędzały logikę pieniężną. To ta droga, na której ponowiony webhook obciąża dwa razy albo dwie flagi przeczą sobie nawzajem i kaucja ląduje w zawieszeniu, nie należąc do żadnego stanu.",
        tradeoff:
          "Więcej modelowania z góry i ostrzejsza dyscyplina co do tego, co liczy się jako poprawne przejście. Dodanie funkcji trwa dłużej, gdy każda zmiana dotykająca pieniędzy musi przejść przez model stanów. To jest cena spania spokojnie, gdy trzymasz cudze kaucje.",
      },
    ],
    build:
      "Stronę pieniężną budowałem od najmniejszej jednostki, bo strona pieniężna to ta część, której nie wdrożysz z nadzieją, że jakoś wyjdzie. Pierwszym prawdziwym artefaktem nie był interfejs marketplace'u. Był nim model kampanii/miejsca/kaucji w Supabase Postgres: stany, w jakich może być miejsce, i dozwolone przejścia między nimi.\n\nZwrot i wypełnienie są przejściami w tym modelu, a nie rzeczami, które dzieją się, gdy przychodzi zdarzenie płatnicze. Więc na pytanie, co należy się kaucji w danej chwili, zawsze da się odpowiedzieć z bazy danych, nigdy przez odtwarzanie z logów.\n\nStamtąd pracowałem na zewnątrz. Najpierw przepływ kaucji za rezerwację, potem dwie ścieżki, które naprawdę mają znaczenie: ścieżka częściowego wypełnienia, gdzie kampania zamyka się bez osiągnięcia progu i każda kaucja wraca, oraz ścieżka anulowania, gdzie kupujący wycofuje się przed wypełnieniem.\n\nKalkulator kosztu dostarczenia wszedł jako osobny element, ze strukturalnymi regułami per kategoria dla VAT i cła zamiast płaskiego procentu, żeby liczba, przeciwko której kupujący angażuje pieniądze, była policzona, a nie zgadnięta.\n\nPanel administracyjny był siatką bezpieczeństwa, którą zbudowałem dla siebie: śledzenie kampanii na żywo plus masowe powiadomienia, żeby kampania w złym stanie była dla mnie widoczna od razu, zamiast wypływać przez reklamację.\n\nStack celowo pozostał nudny. React i TypeScript na froncie, Supabase (Postgres) jako źródło prawdy, Vercel do wdrożeń. Dzięki temu moja uwaga szła w maszynę stanów, a nie w infrastrukturę.",
    evals:
      "Sukces miał tu jedną poprzeczkę: logika pieniężna jest poprawna na tych ścieżkach, na których kusi, żeby była błędna. Nie „szczęśliwa ścieżka działa”; szczęśliwa ścieżka nigdy nie jest problemem.\n\nZdefiniowałem sukces jako poprawne zachowanie ścieżki częściowego wypełnienia i ścieżki anulowania, bez podwójnego obciążenia, bez zawieszonej kaucji i z każdym należnym zwrotem faktycznie wypłaconym. Sprawdzałem logikę konkretnie pod te przypadki: kampania, która się wypełnia, kampania, która się nie wypełnia, kupujący, który anuluje w trakcie kampanii, i niewygodne przesunięcia czasowe pomiędzy.\n\nMetoda polegała na przepuszczaniu tych przejść przez model stanów i potwierdzaniu, że wynikowy stan pieniędzy zgadza się z tym, co model mówi, że powinno być. Panel administracyjny był drugim, żywym sprawdzeniem. Ponieważ pokazuje stan kampanii i kaucji wprost, zły stan objawia się jako coś widocznie nie tak w momencie, w którym się dzieje, a nie tygodnie później w mailu.\n\nNie ma tu liczby transakcji ani przychodu, bo nie mam takiej, którą mógłbym poprzeć dowodem. Poprzeczką było zero pomyłek z pieniędzmi, kiedy kontener się zapełnia i kiedy kupujący rezygnuje, i pod to budowałem i testowałem.",
    limitations:
      "Cztery uczciwe.\n\nPo pierwsze, kalkulator kosztu dostarczenia jest zbudowany pod najczęstsze kategorie importowe i tam jest dobry, ale nie obejmuje każdego egzotycznego przypadku brzegowego. Część nietypowych traktowań celnych wypada poza zakodowane reguły. Wolę dobrze wyceniać przypadki, które ludzie faktycznie kupują, niż mgliście wszystkie. To świadomy wybór, nie przeoczenie, ale to prawdziwe ograniczenie.\n\nPo drugie, jest zbudowany pod wolumen skali MŚP (SME). Założenia projektowe dotyczą tej skali, a maszyny stanów pieniędzy nie sprawdziłem pod obciążeniem przy naprawdę wysokiej współbieżności na pojedynczej kampanii.\n\nPo trzecie, to ograniczenie, z którego najtrudniej mi się wyrwać inżynierią. To marketplace, więc problem zimnego startu jest w to wbudowany. Cała mechanika zależy od tego, czy pojawi się dość kupujących, żeby wypełnić kampanię, a żadna doza poprawności w logice zwrotów nie tworzy popytu. Gdybym robił to jeszcze raz, mocniej pomyślałbym o zasianiu pierwszych kampanii, zamiast zakładać, że sam czysty proces zwrotu przyciągnie płynność.\n\nPo czwarte, to dziś nie działa. Baza danych śpi, więc flyt.is pokazuje swoje strony, ale nie przyjmuje zleceń.",
    results:
      "To, co mam, to mechanika łączenia, w której tryb awarii zabijający takie przedsięwzięcia nie może zdarzyć się po cichu. Jeśli kampania się nie wypełni, kaucje wracają automatycznie, jako konsekwencja modelu stanów, a nie dlatego, że ktoś pamiętał, żeby je przetworzyć.\n\nWartość operacyjna jest konkretna. Ustalanie, komu co się należy, gdy kampania się sypie, przechodzenie po liście i ręczne wypłacanie zwrotów z nadzieją, że nie zapłacisz komuś dwa razy i nikogo nie pominiesz, to dokładnie ten rodzaj ręcznego uzgadniania, które się psuje. Tutaj to zdefiniowane przejście, które wykonuje system. Ręczna, wielowierszowa runda zwrotów staje się automatyczną konsekwencją stanu kampanii.\n\nA ponieważ panel administracyjny pokazuje na żywo stan kampanii i kaucji, ludzka anegdota polega na jej braku. Zamiast dowiadywać się, że z kampanią coś poszło nie tak, od kupującego pytającego, gdzie są jego pieniądze, najpierw zobaczyłbym zły stan na panelu. Dla jednoosobowego przedsięwzięcia, które miałoby trzymać kaucje obcych ludzi, to, że system zauważa, zanim zauważy klient, jest całą grą.",
    principle:
      "Przy przepływie pieniędzy najpierw modeluj stany i pozwól, żeby pieniądze za nimi szły, nigdy odwrotnie. Jeśli „co się tej osobie teraz należy” da się odtworzyć tylko z logów i z zależności czasowych, nie masz funkcji zwrotów. Masz przyszłe przeprosiny.\n\nProblem zimnego startu jest uczciwą przeciwwagą. Żadna maszyna stanów nie rozwiąże za ciebie płynności, więc nie pozwól, żeby czysta poprawność przekonała cię, że rozwiązałeś popyt.",
    stack: ["React", "TypeScript", "Supabase (Postgres)", "Vercel"],
  },
  {
    slug: "ai-native-workshop-management",
    title: "AI dla warsztatu w branży, w której nigdy nie pracowałem",
    resultsPreview:
      "Działa na produkcji w prawdziwym warsztacie samochodowym: wyceny, kalendarz, SMS-y i zatwierdzenia od klientów. Nie wywodzę się z fachu mechanika, więc budowałem to na hali warsztatowej i pozwoliłem pracującemu mechanikowi zdefiniować, co jest poprawną odpowiedzią; najtrudniejsza lekcja przyszła po starcie, kiedy okazało się, że niskie użycie to problem z adopcją, a nie z funkcjami. Pod spodem to też prawdziwa inżynieria: czasy robocizny liczone z własnych zamkniętych zleceń warsztatu zamiast zgadywanki modelu, około 92% tokenów wejściowych obsłużonych z cache'u, wyszukiwanie diagnostyczne po 12 857 kodach, które odpowiada bez zużycia tokenów, i kontradyktoryjny audyt wieloagentowy, który zalogował 124 znaleziska i wdrożył 63 poprawki w ciągu tygodnia.",
    problem:
      "Zapytaj mały warsztat, ile trwa wymiana rozrządu w dziesięcioletniej Yarisie, a dostaniesz szacunek z pamięci. Inny zależnie od dnia i od tego, kto odbierze telefon. Wyceny żyły w głowach ludzi i w wątkach na czacie. Rezerwacje żyły na papierze. Nic, czego warsztat nauczył się na jednym zleceniu, nie robiło następnej wyceny mądrzejszą.\n\nNie wywodzę się z tego fachu. Kiedy zaczynałem, nie odróżniłbym paska rozrządu od paska osprzętu, więc pierwszy problem w ogóle nie był techniczny. Nie miałem podstaw, żeby zgadywać, czego naprawdę potrzebuje mechanik.\n\nPrawdziwy problem pokazał się dopiero, kiedy zrozumiałem go z poziomu hali, i nie brzmiał „zbuduj aplikację do rezerwacji”. Działający warsztat codziennie produkuje precyzyjne dane operacyjne (realne czasy robocizny, realne części, realne wyniki) i wszystko to wyparowywało. A każda oferta „AI dla warsztatów”, jaką widziałem, chciała wycelować w to chatbota i pozwolić mu zgadywać.\n\nZgadnięta cena na prawdziwej fakturze to nie funkcja. To ryzyko z interfejsem czatu.",
    context:
      "Warsztat jest prawdziwy: garaż z jednym podnośnikiem w Keflavíku, z którym moja firma dzieli infrastrukturę. Nietechniczny właściciel, praca głównie przez telefon, klienci mówiący po polsku, islandzku i angielsku.\n\nPonieważ nie wywodzę się z tego fachu, zrobiłem najpierw rzecz nieefektowną. Spędziłem czas na hali, siedziałem przy prawdziwych zleceniach, kiedy przychodziły, i rozwiązywałem problemy obok mechanika, zamiast przepytać go raz i zniknąć do kodowania. Głos mistrza mechanika, którym mówi asystent, wziął się prosto stamtąd. Jest zbudowany na spisanej przez pracującego mechanika specyfikacji tego, jak fachowiec z 25-letnim stażem rozumuje o usterce, a nie na moim wyobrażeniu o tym.\n\nPrzeprowadziłem też ustrukturyzowane badanie realnych bolączek branży: ponad sześćdziesiąt udokumentowanych problemów, zawężonych do dziesięciu z najtwardszymi dowodami. Dzięki temu plan rozwoju odpowiadał na problemy, które mechanicy naprawdę mają, a nie na te, które sobie założyłem.\n\nOgraniczenia były typowe dla małej firmy i bezlitosne. System musiał być na tyle godny zaufania, żeby wysyłać prawdziwe SMS-y do prawdziwych klientów z prawdziwymi cenami. Musiał działać na zarządzanej infrastrukturze, bo nikt nie niańczy serwerów między wymianami oleju. I musiał być użyteczny dla mechanika w trakcie roboty, co znaczy: szybkie, ugruntowane odpowiedzi, a nie wypracowania.\n\nUstaliłem jedno prawo projektowe, zanim napisałem linijkę kodu, i to ono ukształtowało całą resztę: twarde fakty mieszkają w SQL, kontekst mieszka w wektorach, a model nie ma prawa wymyślić ani jednego, ani drugiego.",
    myRole:
      "Zaprojektowałem i zbudowałem cały system sam: schemat bazy, polityki row-level security, funkcje brzegowe (edge functions), pipeline asystenta, model kosztów, i utrzymuję go na produkcji.\n\nJedną rzecz chcę powiedzieć precyzyjnie: jestem inżynierem, nie mechanikiem. Nie udawałem wiedzy dziedzinowej, której nie mam. Poszedłem i zdobyłem jej tyle, ile może zdobyć ktoś z zewnątrz, pracując obok kogoś, kto ją ma, i to jego wiedza definiuje, co znaczy „poprawnie” w odpowiedziach z hali warsztatowej, a nie moja.\n\nPrzeszkoliłem też warsztat z systemu i sam odbieram zgłoszenia do wsparcia. Więc każda niedoróbka wraca do mnie jako telefon. To ta pętla zwrotna zamieniła problem z adopcją z opinii w specyfikację.\n\nOd tamtej pory zanurzenie poszło dalej, niż planowałem: kiedy w firmie trzeba kogoś zastąpić, sam prowadzę bieżącą działalność, zarówno wypożyczalnię, jak i warsztat: rezerwacje, klienci, koordynacja. Nadal nie jestem mechanikiem. Ale biznes nie staje już, kiedy jednej osoby nie ma, a przepływy pracy, które automatyzuję, rozumiem od środka.",
    decisions: [
      {
        decision:
          "Liczyć szacunki czasu robocizny z własnych zamkniętych zleceń warsztatu, a nie z LLM-a: żywy widok SQL, który schodzi przez trzy poziomy awaryjne: marka+model, potem marka, potem wartość globalna.",
        why: "Każde zamknięte zlecenie robi następną wycenę mądrzejszą, za zero tokenów i bez miejsca na halucynację. Baza się uczy, więc model nie musi udawać, że wie.",
        rejected:
          "Szacunki generowane przez LLM z zastrzeżeniem albo statyczne branżowe tabele czasów robocizny. Pierwsze zgadują. Drugie nie znają tego warsztatu ani pracującego w nim mechanika.",
        tradeoff:
          "Wbudowany jest w to problem zimnego startu. Przy niewielkiej liczbie zamkniętych zleceń mediany są cienkie i właśnie tym zajmuje się łańcuch poziomów awaryjnych. Wczesne szacunki opierają się na szerszych kubełkach i mówią o tym wprost, zamiast udawać pewność.",
      },
      {
        decision:
          "Rozdzielić asystenta na dwie ścieżki. Same kody diagnostyczne i numery rejestracyjne omijają LLM całkowicie i trafiają do funkcji bazodanowej nad tabelą 12 857 kodów; wszystko inne idzie do modelu.",
        why: "Mechanik, który wpisuje P0301, nie chce prozy. Chce odpowiedzi w mniej niż sekundę, a deterministyczne wyszukanie nie powinno kosztować tokenów ani opóźnienia.",
        rejected:
          "Kierowanie wszystkiego przez model dla „spójnego doświadczenia”. Spójne, owszem, a przy okazji wolniejsze i droższe dokładnie w momencie, kiedy szybkość liczy się najbardziej.",
        tradeoff:
          "Dwie ścieżki kodu do utrzymania plus router, który musi odróżnić wyszukanie od pytania. Plakietka „zero tokenów” w interfejsie pilnuje, żebym wiedział, która ścieżka naprawdę zadziałała.",
      },
      {
        decision:
          "Oprzeć wyszukiwanie kontekstu (retrieval) asystenta na historii tego warsztatu, na Postgresie z pgvector, odizolowanej od każdego innego systemu, który prowadzę, z twardym progiem minimalnego podobieństwa.",
        why: "Rozdzielenie danych klientów nie jest opcjonalne. A audyt pokazał, że dokładanie kolejnych dokumentów do bazy wiedzy bez progu podobieństwa pogarszało odpowiedzi i podnosiło koszty. To szum w wyszukiwaniu, nie wiedza.",
        rejected:
          "Jeden wspólny indeks wektorowy dla wszystkich moich projektów: taniej, prościej. Oraz wyszukiwanie top-k bez progu, czyli domyślne rozwiązanie, które wszyscy wypuszczają.",
        tradeoff:
          "Czasem asystent mówi, że nie ma dość kontekstu, tam gdzie luźniejszy retriever wymamrotałby coś prawdopodobnie brzmiącego. Wolę uczciwą lukę niż pewne siebie mamrotanie.",
      },
      {
        decision:
          "Uczynić row-level security jedyną barierą i trzymać ceny fizycznie poza ścieżkami zapytań dostępnymi dla mechaników, za wąskimi funkcjami typu security definer.",
        why: "Jeśli dana rola nigdy nie powinna widzieć cen, najbezpieczniejszy projekt to ścieżka zapytania, która nie może ich zwrócić. Nie interfejs, który uprzejmie je chowa.",
        rejected:
          "Filtrowanie w warstwie aplikacji. Jest na zawsze o jedną zapomnianą klauzulę WHERE od wycieku.",
        tradeoff:
          "Polityki RLS oddziałują na siebie w nieoczywisty sposób i trudniej się o nich myśli. Zapłaciłem za to znaleziskami w audycie. Nadal to właściwa ściana, która ma przenosić obciążenie.",
      },
      {
        decision:
          "Cache'ować całą rozmowę, a nie tylko prompt systemowy, i kierować zapytania między lekkim a ciężkim modelem według wagi zadania.",
        why: "Wieloetapowe rozmowy o naprawie wykorzystują ponownie prawie cały swój kontekst. Przesunięcie punktu podziału cache'u sprawiło, że około 92% tokenów wejściowych szło z cache'u (zmierzone na produkcji, nie oszacowane). To obniżyło koszt wieloetapowych odpowiedzi o mniej więcej 70%.",
        rejected: "Domyślne cache'owanie promptu i jeden „najlepszy” model do wszystkiego.",
        tradeoff:
          "Struktura promptu świadoma cache'u ogranicza swobodę przestawiania kontekstu, a router modeli to kolejny komponent do przetestowania. Przy takich marżach warto.",
      },
      {
        decision:
          "Potraktować adopcję jak problem inżynierski. Kiedy warsztat ledwo tykał bogatsze funkcje, przeprojektowałem przepływ pracy do jednego tapnięcia, zamiast wypuszczać kolejne możliwości.",
        why: "Przegląd użyteczności wychwycił sygnał wcześnie. Dane na produkcji były prawie puste: garstka zleceń, brak zdjęć, brak przeglądów, prawie żadnego użycia przez mechanika. Uczciwy odczyt nie brzmiał „potrzeba nam więcej funkcji”. To była luka w adopcji przepływu pracy. Mechanik pod samochodem nie będzie walczył z ukrytą listą rozwijaną ani czytał długiej odpowiedzi AI, choćby najlepszej, a nieużywana funkcjonalność jest warta zero. Dźwignia leżała więc w usuwaniu tarcia, a nie w dokładaniu powierzchni.",
        rejected:
          "Odczytanie niskiego użycia jako „trzeba więcej funkcji” i budowanie kolejnych: odruch, przez który oprogramowanie świetnie wygląda na demie i umiera na hali. Oraz obwinianie użytkowników, czyli ten sam błąd w innym kapeluszu. Ludzie nie opierają się narzędziom, opierają się tarciu.",
        tradeoff:
          "Wydałem czas budowy na zwijanie przepływów zamiast na wypuszczanie nowych. Przycisk „następny etap” na jedno tapnięcie zastąpił listę rozwijaną ze statusem. Odpowiedzi asystenta skróciły się z około 3400 do 1100 znaków, a szczegóły przeniosły się o jedno tapnięcie dalej. Pytania uzupełniające stały się dużymi przyciskami, w które zatłuszczony kciuk trafia za pierwszym razem. Wygląda to na mniej widoczny postęp i wolniej rosnącą listę funkcji. Ale użycie jest jedyną rzeczą, która zamienia zbudowaną rzecz w system, z którego ktoś naprawdę korzysta.",
      },
    ],
    build:
      "React 19 i TypeScript z TanStack Router na froncie. Pod spodem Supabase: Postgres z pgvector do wyszukiwania kontekstu, plus uwierzytelnianie i storage, oraz funkcje brzegowe w Deno obsługujące pipeline asystenta, SMS-y i web push. Claude odpowiada za rozumowanie w podziale na model lekki i ciężki, Voyage robi embeddingi, Twilio wysyła SMS-y, Sentry pilnuje produkcji. Stan na wrzesień 2026: około 86 tabel, 30 funkcji brzegowych, 4 role, 177 migracji. Bundle na ścieżce krytycznej zszedł po drodze z 780 KB do około 140 KB po gzipie, bo telefon w warsztacie na warsztatowym łączu to prawdziwe urządzenie docelowe.\n\nElement, na który bym wskazał, to warstwa niezawodności asystenta. Linki i diagramy, które model wstawia w treść, są po wygenerowaniu weryfikowane realnymi zapytaniami HTTP, zanim dotrą do mechanika: modele fabrykują linki do filmów z pełnym przekonaniem. A kiedy hostowane narzędzie do wyszukiwania w sieci zwraca błąd po stronie dostawcy, asystent degraduje się do narzędzi lokalnych, zamiast oddawać błąd 500 komuś, kto stoi pod samochodem.\n\nDruga połowa tej budowy nie jest na liście technologii i na starcie jej nie doceniłem: praca, która sprawiła, że zajęty warsztat naprawdę tego używa. Kiedy przyszedł sygnał o użyciu, zwinąłem wieloetapową zmianę statusu w pojedyncze tapnięcie „następny etap”, sprawiłem, że asystent domyślnie odpowiada krótko, a głębia jest o jedno tapnięcie dalej, i zamieniłem jego pytania uzupełniające w duże przyciski, w które zatłuszczony kciuk trafia za pierwszym razem. Nic z tego nie wychodzi jako nowa funkcja. Wszystko to jest różnicą między narzędziem, które się otwiera, a takim, które się zamyka.",
    evals:
      "Na trzy sposoby, w rosnącej kolejności uczciwości.\n\nPo pierwsze, testy bezpieczeństwa end-to-end uruchamiane jako użytkownik, a nie jako zapytanie. Zaloguj się jako mechanik, spróbuj odczytać ceny i cudze zlecenia bezpośrednio, dostań zero wierszy. Udowodnione, nie założone.\n\nPo drugie, kontradyktoryjny audyt wieloagentowy: ośmiu agentów analizujących bazę kodu, potem równoległe agenty naprawiające. Zalogował 124 znaleziska, 20 z nich poważnych, a 63 poprawki weszły w ciągu tygodnia, w tym prawdziwy błąd typu filter injection w wyszukiwaniu klientów, którego żadna ilość ręcznego klikania by nie wydobyła.\n\nPo trzecie, najsurowszy znany mi zestaw testowy: warsztat używa tego codziennie. Zły szacunek robocizny albo nieudany SMS zamienia się w telefon od właściciela w ciągu kilku godzin.\n\nJest jeszcze czwarty sposób oceny, którego nie planowałem, a teraz ufam mu najbardziej: to, czy warsztat faktycznie z tego korzysta. Na początku odpowiedź brzmiała „ledwo”. To był najbardziej użyteczny wynik, jaki ten projekt dał: powiedział mi, że luka jest w adopcji, a nie w funkcjach, i skierował kolejny miesiąc pracy na tarcie zamiast na możliwości. Użycie ocenia surowiej niż jakikolwiek zestaw testów. Nie da się go oszukać i nie obchodzi go, jak elegancki jest kod.",
    limitations:
      "Zaległości z audytu są pokazane uczciwie. Zestaw znalezisk o niższej wadze został poddany triażowi i odłożony, zamiast naprawiony w tym samym tygodniu, i jest jawnie śledzony, a nie udawany, że nie istnieje.\n\nPętla uczenia ma wbudowany zimny start. Warsztat, który zamknął czterdzieści zleceń, uczy system znacznie więcej niż taki, który zamknął cztery, i wczesne szacunki to pokazują.\n\nJedna lekcja meta kosztowała prawdziwe pieniądze. Agent z floty audytowej domyślnie wziął cięższy model, niż zamierzałem, i przepalił budżet na przebiegi weryfikacyjne. Więc każde wywołanie agenta w moim oprzyrządowaniu ma teraz jawnie przypięty model.\n\nI jeszcze dwie. Wciąż jestem w tym fachu człowiekiem z zewnątrz: zawęziłem dystans, pracując obok kogoś, kto nim nie jest, ale są tryby awarii, które mechanik z całym życiem spędzonym w tym fachu by wyczuł, a ja złapię dopiero, kiedy ugryzą. Dlatego odpowiedzi dziedzinowe są ugruntowane w jego specyfikacji, nie w moim osądzie. No i adopcja nigdy nie jest skończona: nawyk, który raz zaprojektowałeś, kruszy się przy pierwszym tarciu, które z powrotem dołożysz, więc każda nowa funkcja musi teraz uzasadnić tapnięcia, które kosztuje, a nie tylko możliwość, którą dodaje.",
    results:
      "Warsztat pracuje na tym codziennie: wyceny, kalendarz, SMS-y do klientów, przepływ zatwierdzeń. Każde zamknięte zlecenie zasila widok czasów robocizny, który wycenia następne, więc system jest mierzalnie mądrzejszy w tym miesiącu niż w poprzednim, przy zerowym koszcie krańcowym.\n\nWyniki inżynieryjne są zmierzone, a nie odczute. Około 92% tokenów wejściowych z cache'u w rozmowach wieloetapowych. Mniej więcej 70% redukcji kosztu tych odpowiedzi. Natychmiastowe odpowiedzi za zero tokenów na najczęstsze pytania mechaników. I model bezpieczeństwa, który przetrwał kontradyktoryjny audyt, z poważnymi znaleziskami naprawionymi w kilka dni. To tutaj moja zasada „twarde fakty w SQL, kontekst w wektorach” zapracowała na siebie: używam jej ponownie w każdej budowie z AI od tamtej pory.\n\nAle wynik, który postawiłbym na pierwszym miejscu, to ten, którego się nie spodziewałem. Zbudowałem poprawny system dla fachu, w którym sam nie potrafię pracować, i mimo to o mały włos nie został nieużywany, dopóki nie przestałem traktować adopcji jak cudzej roboty i nie zacząłem projektować jej tak jak reszty stosu. Narzędzie, które zajęty warsztat trzyma otwarte, w dziedzinie, w której rok temu nie miałem żadnych podstaw, bije każdą liczbę na wskaźniku trafień w cache.",
    principle:
      "Jeśli budujesz dla fachu, z którego się nie wywodzisz, twój osąd nie jest źródłem prawdy. Idź i stań tam, gdzie dzieje się praca. Pozwól ludziom, którzy ją wykonują, zdefiniować, co znaczy „poprawnie”. A potem potraktuj doprowadzenie ich do tego, żeby naprawdę używali tego, co zbudowałeś, jako ostatni i najtrudniejszy problem inżynierski, a nie jako szkolenie doklejone na końcu.\n\nNajsprytniejszy system dostaje zero punktów w dniu, w którym warsztat przestaje go otwierać. Buduj pod ręce, które będą tego używać, ugruntuj fakty w czymś, co nie może halucynować, i zapracuj na nawyk. W tej kolejności.",
    stack: [
      "React 19",
      "TypeScript",
      "TanStack Router",
      "Supabase",
      "pgvector",
      "Postgres RLS",
      "Deno Edge Functions",
      "Claude (light/heavy routing)",
      "Voyage embeddings",
      "Twilio SMS",
      "Web Push",
      "Sentry",
    ],
  },
  {
    slug: "autonomous-outreach-agent",
    title: "Agent do cold emaili zbudowany tak, żeby nigdy nie mógł wysłać dwa razy",
    resultsPreview:
      "Przez sześć tygodni, od 11 maja do 19 czerwca 2026, prowadził w dni robocze prawdziwą kampanię mailową do firm, które mnie nie znały: robił research firm, pisał i wysyłał maile, wyłapywał odpowiedzi i odbicia (bounce) i po drodze przepisywał własne zasady pisania. Inżynieria, która naprawdę miała znaczenie, była defensywna: trzy niezależne warstwy ochrony przed podwójną wysyłką, przegląd odbić i autoresponderów o nieobecności przed każdym uruchomieniem oraz autorecenzja, która zamieniała błędy każdej partii w trwałe reguły. Otworzył prawdziwe rozmowy z islandzkimi firmami i ani razu nie wysłał tego samego maila dwa razy. Kontrola odpowiedzi zawiodła raz i od września 2026 jest osobnym programem.",
    problem:
      "Cold outreach jest łatwy, jeśli nie zależy ci na własnym nazwisku. Mnie zależało. Nadawcą była domena mojej własnej firmy, a rynkiem Islandia, na tyle mała, że każdy odbiorca może znać każdego innego. I agent miał działać bez niczyjego nadzoru.\n\nNaiwna wersja jest prosta i niebezpieczna: LLM, który pisze pochlebne maile, i cron, który je wysyła. Ale prawdziwy problem to nie pisanie. To stan. Jak system bez nadzoru ma mieć pewność, do kogo już napisał, czyj adres odbił maila, kto odpowiedział i do kogo nigdy więcej nie wolno pisać, skoro każdy jego własny zapis może po cichu paść w połowie uruchomienia? Pomyl się raz, a ta sama zajęta osoba dostanie tę samą ofertę dwa razy. Na rynku tej wielkości wieści się roznoszą.",
    context:
      "Kampania sprzedawała ekologiczne kubki papierowe MAS Prints islandzkim kawiarniom, hotelom, stołówkom i atrakcjom turystycznym. Lista liczyła kilkaset firm, podzielonych na poziomy według wartości.\n\nZasady działania były ostre. Pięć nowych firm dziennie, tylko w godzinach pracy, islandzkie dni ustawowo wolne respektowane, twarde limity na domenę. I jedna granica, której miał nigdy nie przekroczyć: w momencie, gdy odpowiada prawdziwy człowiek, automatyzacja się kończy i przejmuję ja. Raz ją przekroczył i niżej do tego wracam.\n\nNic z tego nie działało na nowej infrastrukturze. Agent uruchamiany według harmonogramu, Gmail przez integrację narzędziową, kolejka kontaktów i dzienne szkice jako zwykłe pliki Markdown na dysku, powiadomienia push na telefon. Rzeczy, które już miałem.",
    myRole:
      "Zaprojektowałem system i jego zabezpieczenia (guardrails), napisałem prompt operacyjny, na którym działa, i czytałem jego logi. Agent wykonywał codzienną robotę. Ja zrobiłem inżynierię, która pozwoliła bezpiecznie zostawić go samego.",
    decisions: [
      {
        decision:
          "Zbudować ochronę przed podwójną wysyłką z trzech niezależnych warstw, które wszystkie muszą dać zielone światło: trwała lista blokad z limitami na domenę, status w kolejce oraz pliki szkiców zapisane na dysk przed wysyłką jako źródło prawdy.",
        why: "Każdy pojedynczy zapis może być błędny. Zapis statusu pada po cichu, a następne uruchomienie radośnie wysyła ponownie. Niezależne warstwy zawodzą niezależnie, więc kosztowna pomyłka wymaga, żeby wszystkie trzy zawiodły naraz.",
        rejected:
          "Zaufanie folderowi Wysłane w skrzynce. Co pogrzebało ten pomysł: integracja Gmaila po IMAP nigdy nie przeszukuje Wysłanych. Zapytanie zwraca zero nawet dla maili, które na pewno wyszły. Gdybym nie sprawdził tego założenia, kontrola bezpieczeństwa przepuściłaby każdy duplikat.",
        tradeoff:
          "Więcej księgowania przy każdym mailu i od czasu do czasu niepotrzebne pominięcie. W outreachu pominięty mail kosztuje dzień; duplikat kosztuje domenę jej wiarygodność.",
      },
      {
        decision:
          "Zaczynać każde uruchomienie od spojrzenia wstecz: przeszukać ostatnie siedem dni pod kątem odbić i autoresponderów o nieobecności, zanim zrobi się cokolwiek nowego.",
        why: "Agent nie działa w weekendy. Odbicia owszem. Zgadywane adresy w małych islandzkich firmach odbijają się bez przerwy, a każde odbicie uruchamia poszukiwanie prawdziwej ogólnej skrzynki firmy, zanim w ogóle wolno wysłać ponownie.",
        rejected:
          "Obsługa odbić tylko zaraz po wysyłce. To łapie szybkie odrzucenia SMTP. Wolniejsza połowa przychodzi godziny później, gdy uruchomienie już się skończyło.",
        tradeoff:
          "Każda sesja płaci stały koszt czytania starej poczty, zanim zrobi cokolwiek nowego. Warto: cykl od odbicia do alternatywnego adresu odzyskał kontakty, które inaczej byłyby ślepymi zaułkami.",
      },
      {
        decision:
          "Dać researchowi haka bramkę jakości: dziewięciokrokowy pipeline wyszukiwania, żeby znaleźć coś prawdziwego o firmie, a potem twarda decyzja zielone/czerwone. „Brak haka” jest dozwolonym wynikiem.",
        why: "Najgorszy cold mail zaczyna się od wymuszonego komplementu. Hak działa tylko wtedy, gdy most do produktu to jedno naturalne, obserwacyjne zdanie: podaj fakt, zadaj pytanie, nie wyciągaj wniosku za czytelnika.",
        rejected:
          "Pozwolenie modelowi, żeby za każdym razem znalazł coś miłego do powiedzenia. Tak właśnie powstaje „gratulacje z okazji nowego pracownika... a tak przy okazji, w sprawie waszych kubków”.",
        tradeoff:
          "Sporo maili poszło bez haka. Zwykły początek jest lepszy niż zmyślony, a log odpowiedzi to potwierdzał.",
      },
      {
        decision:
          "Kazać agentowi przeglądać własne wyniki po każdej partii i zapisywać uogólnione reguły z powrotem we własnym prompcie operacyjnym.",
        why: "Te same błędy wracały jako kategorie, a nie pojedyncze wpadki: zbyt śmiałe haki, język z prezentacji sprzedażowej, idiomy, na których potknąłby się czytelnik nieposługujący się angielskim jako pierwszym językiem. Więc autorecenzja po każdej partii musi wyprodukować regułę, a nie jedną poprawkę. To się kumuluje.",
        rejected:
          "Poprawianie każdego szkicu przeze mnie nie skaluje się i przeczy sensowi całości. Albo statyczny przewodnik stylu, który dezaktualizuje się w dniu napisania.",
        tradeoff:
          "Prompt operacyjny rośnie i wymaga od czasu do czasu przycinania, a autorecenzja kosztuje tokeny przy każdej partii. To różnica między agentem, który działa, a takim, który staje się lepszy.",
      },
    ],
    build:
      "Cały system to agent uruchamiany według harmonogramu, sterowany długim promptem operacyjnym. Zero własnego backendu, co samo w sobie było decyzją. Kolejka, notatki z kampanii, szablony i dzienne szkice leżą jako Markdown w moim repozytorium wiedzy, zapisywane przez warstwę dostępu do plików. Gmail działa przez integrację narzędziową. Research firm to wyszukiwanie w sieci z zapytaniami ograniczonymi do konkretnych witryn: islandzkich mediów. Alerty idą na mój telefon.\n\nPipeline dnia roboczego wykonuje się w ustalonej kolejności. Najpierw retrospektywny przegląd odbić i autoresponderów o nieobecności. Potem sprawdzenie dni wolnych i godzin pracy, potem szkice, które zostały niedokończone z wcześniejszych uruchomień. Potem wykrywanie odpowiedzi, zarówno po wątku, jak i po domenie, przefiltrowane przez wielojęzyczną listę autoodpowiedzi.\n\nDopiero wtedy wybiera pięć nowych firm według poziomu, w granicach limitów na domenę. Wyszukuje brakujące ogólne skrzynki, robi research haków i przepuszcza je przez bramkę, i pisze maile w twardych limitach słów: 120 słów na zimno, 80 na ogólną skrzynkę, 60 na follow-up. Szkice zapisują się na dysk, potem idą w świat. Po tym kontrola odbić po wysyłce, autorecenzja i dopisana linijka do logu wniosków.",
    evals:
      "Logi były ewaluacją. Każde uruchomienie zapisywało, co wysłało, co pominęło i która warstwa to zablokowała, oraz co poprawiła autorecenzja. Tak wychodziły prawdziwe błędy. Firma z dwoma adresami strony nadal miała dwa wiersze czekające na wysyłkę, choć już odpowiedziała. Prawdziwa odpowiedź omal nie przepadła, bo przyszła od innej osoby niż ta, do której pisałem. A najgorszy błąd się prześlizgnął: jeden sklep odmówił 14 maja, kontrola tego nie zobaczyła i poszły jeszcze dwa maile. Każdy z nich stał się nazwaną regułą.\n\nMetryka, która naprawdę się liczy, jest prostsza: prawdziwi ludzie, którzy odpisują. Kampania otworzyła rozmowy dokładnie z tym poziomem firm, dla którego była zbudowana, w tym z ogólnokrajową atrakcją turystyczną i kierownikiem operacyjnym ogólnokrajowej sieci franczyzowej. Każda z nich w ciągu kilku minut lądowała na moim telefonie jako gorący lead.",
    limitations:
      "Wykrywanie odpowiedzi jest tak dobre, jak wyszukiwarka skrzynki. Dziwactwa IMAP wymusiły realne obejścia: tylko proste zapytania po słowach kluczowych, bo frazy w cudzysłowie i operatory OR po cichu psują wyszukiwanie.\n\nResearch haków pożerał realny czas przy skromnej skuteczności. Większość małych firm na małym rynku nie generuje żadnych newsów, więc często nie ma czego znaleźć.\n\nI system nigdy nie przekracza granicy odpisywania za człowieka. W momencie, gdy ktoś odpowiada, automatyzacja się kończy. Więc przepustowość jest ograniczona przeze mnie, celowo.",
    results:
      "Sześć tygodni wysyłania w dni robocze na kolejce kilkuset firm, bez ani jednego duplikatu. Odbicia same zamieniały się w poprawione kontakty, autorespondery o nieobecności przesuwały wysyłkę na realne daty powrotu, a ciepłe rozmowy otworzyły się dokładnie z tymi firmami, do których kampania miała dotrzeć.\n\nGdy kampania się wygaszała, spisałem jej zasady. We wrześniu 2026 najważniejsza z nich stała się programem. Zanim mail wyjdzie, program czyta skrzynkę razem z archiwum i spamem i odmawia wysyłki, jeśli ktokolwiek z tej firmy odpowiedział w ostatnich 90 dniach, z dowolnego adresu. Jeśli nie może tego sprawdzić, nie wysyła. Mniejsze kampanie, które prowadzę teraz, startują już z tym hamulcem.",
    principle:
      "W systemie autonomicznym pisanie to łatwe 20%. Reszta to dyscyplina stanu. Zakładaj, że każda zewnętrzna kontrola może kłamać, zakładaj, że każdy zapis może paść, i projektuj tak, żeby kosztowna pomyłka (wysłanie człowiekowi maila dwa razy) była strukturalnie niemożliwa, a nie tylko mało prawdopodobna.",
    stack: [
      "Claude (scheduled agent)",
      "Gmail integration",
      "Markdown-as-database",
      "Web research pipeline",
      "Multilingual reply detection",
      "Push alerts (ntfy)",
      "Holiday-aware scheduling",
      "Self-amending prompt rules",
    ],
  },
  {
    slug: "reykjawwwik-delivery-machine",
    title: "Jeden silnik, który zamienia brief w wycenioną, podpisaną i działającą stronę",
    resultsPreview:
      "Dziewięć pakietów niszowych, sześć uruchomionych rynków i pipeline z 14 etapami: wszystko czyta z jednego pliku z cennikiem. Rozmowa rozpoznawcza kończy się teraz wycenioną ofertą z określonym zakresem na ekranie, a nie obietnicą, że coś wyślę, a budowa zaczyna się od pakietu, który już działa. Część dostarczeniowa robi to, po co ją zbudowałem. Wyprzedziła też część sprzedażową: jeden klient działa na abonamencie, a płatny lejek stoi wstrzymany, więc brakuje popytu, nie przepustowości.",
    problem:
      "Każda nowa strona klienta zaczynała się od zera. Od nowa decydowałem, jakich sekcji potrzebuje strona, od nowa wyceniałem na wyczucie, od nowa pisałem tę samą umowę z innymi nazwiskami w środku i od nowa tłumaczyłem ten sam proces na takiej samej rozmowie.\n\nCennik siedział w mojej głowie i w arkuszu. Więc kwota, którą podawałem na rozmowie, i kwota w mailu z ofertą nie zawsze były tą samą kwotą, a kiedy zmieniałem jedną, druga nie zawsze szła za nią.\n\nNic się nie kumulowało. To, czego nauczyłem się przy budowie trzeciej strony, nie przyspieszało czwartej, bo czwarta znów zaczynała się od pustego edytora. Brief, który zamienia się w weekend, jest w porządku raz. Przy abonamencie miesięcznym, gdzie jedna cena musi pokryć dwanaście miesięcy, już nie.\n\nNa każdym etapie wąskim gardłem byłem ja, łącznie z etapami, które sprowadzały się do pisania na klawiaturze.",
    context:
      "Reykjawwwik to moje własne przedsięwzięcie: strony internetowe w abonamencie miesięcznym dla małych firm na Islandii i firm z polskim kapitałem w krajach nordyckich. Nie projekty jednorazowe. Klient płaci co miesiąc, więc marża leży w całości w tym, jak powtarzalna jest budowa.\n\nPozycjonowanie to luka pośrodku: powyżej kreatora stron typu zrób-to-sam i wyraźnie poniżej islandzkiej agencji. To wyznacza twardy sufit na godziny. Strona, która pochłania nieograniczoną liczbę godzin, to strona, na której tracę pieniądze przez rok.\n\nZespół to ja i programista, do tego zewnętrzna księgowość, która zajmuje się fakturami. Klienci są nietechniczni, kupują na rozmowie i chcą, żeby ktoś to za nich załatwił, a nie żeby im to tłumaczyć. Nikt nie będzie się logował do CMS-a.\n\nBiznes działa też w języku klienta na sześciu rynkach, z różnymi walutami, różnymi lokalnymi narzędziami do rezerwacji i różnymi progami konkurencji. System rezerwacji dla salonu, który podpinam na Islandii, to nie ten sam, którego używa już salon szwedzki czy polski.",
    myRole:
      "Zaprojektowałem i zbudowałem tę platformę. Żadnego innego programisty przy niej. Model danych, katalog cenowy, konfigurator ofert, 14-etapowy pipeline, przepływ umowy i podpisu elektronicznego, kolejkowana poczta transakcyjna, ceny i atrybucja dla wielu rynków: to moje, tak samo jak kompromisy opisane niżej.\n\nWarto być precyzyjnym co do tego, jak to jest zbudowane. Aplikacja idzie przez pipeline budowania Lovable na zarządzanym Supabase, więc spora część kodu jest wygenerowana, a nie napisana przeze mnie. Moje są te decyzje, których generator nie podejmie: jak wygląda schemat bazy, co wolno zrobić danemu etapowi, skąd bierze się cena.\n\nUstalam też sam katalog. Co jest w każdym pakiecie, ile kosztuje blok, jaka jest obietnica terminu dostarczenia, gdzie przebiega granica zakresu.\n\nPrzy realnym kliencie prowadzę rozmowę rozpoznawczą i ofertę. Pipeline przekazuje budowę i rozmowę przeglądową z klientem programiście, a moja robota to ramy, w których on pracuje. Nie będę przedstawiał tamtych stron jako rzeczy, które sam zakodowałem.",
    decisions: [
      {
        decision:
          "Wypuścić dziewięć stałych pakietów niszowych zamiast projektować każdą stronę od briefu. Salon, beauty, restauracja, pensjonat, wypożyczalnia samochodów, wycieczki, fachowiec, warsztat samochodowy, coach.",
        why: "Dwie strony z różnych branż różnią się kilkoma decyzjami, a nie wszystkim. Kiedy pakiet trzyma już podstrony, domyślne bloki, lokalne narzędzie do rezerwacji, które podpina, pytania rozpoznawcze i odpowiedzi na typowe obiekcje, rozmowa rozpoznawcza zamienia się w konfigurację, a budowa zaczyna się od czegoś, co już działa.",
        rejected:
          "Projektowanie każdej strony pod brief, czyli tak, jak robią to agencje, z którymi konkuruję ceną. Wyższy sufit na jednym kontrakcie i klientowi to schlebia.",
        tradeoff:
          "Firma, która nie mieści się w żadnym pakiecie, dostaje gorsze warunki niż ta, która się mieści. Jest opcja Custom i to najwolniejsza, najmniej rentowna ścieżka przez system. Pakiet kształtuje też stronę bardziej niż gust klienta. Mówię o tym na rozmowie, zamiast udawać, że jest inaczej.",
      },
      {
        decision:
          "Trzymać cały katalog w jednym pliku kodu (pakiety, bloki, dodatki, stawki godzinowe, dni dostarczenia, ceny dla poszczególnych krajów) i generować z niego wszystko dalej, łącznie z tekstem źródłowym, z którego asystenci AI odpowiadają na pytania o ceny.",
        why: "Te same liczby pojawiają się w konfiguratorze, ofercie, umowie i u asystentów. Druga kopia się zdezaktualizuje. I zdezaktualizuje się na oczach klienta. Budowanie cennika asystenta z tego samego pliku sprawia, że nie poda ceny sprzed miesiąca.",
        rejected:
          "Ceny w bazie danych, edytowane z panelu administracyjnego. Szybciej się zmienia, bez wdrożenia, i tego większość ludzi by się spodziewała.",
        tradeoff:
          "Zmiana ceny to zmiana w kodzie i wdrożenie, a nie kliknięcie. W bazie jest miękka warstwa nadpisań na jednorazowe poprawki, ale leży ona na wartościach z kodu i jest reset, który cofa do nich, więc to plik pozostaje zapisem źródłowym.",
      },
      {
        decision:
          "Ustalać bazową cenę miesięczną osobno dla każdego rynku, zamiast przeliczać jedną cenę bazową po kursie walutowym.",
        why: "Przeliczanie daje ceny, których nikt by nie wstawił na stronę, i przesuwa cenę pod stopami klienta między rozmową a fakturą. Każdy rynek ma też własny próg konkurencji, a strategia jest taka, żeby wejść poniżej niego i podnieść później. To liczba od pozycjonowania, więc wybiera ją człowiek.",
        rejected:
          "Jedna cena bazowa przeliczana po aktualnym kursie. Automatyczna, sama się utrzymuje, jedna linijka kodu.",
        tradeoff:
          "Ręcznie utrzymywana tabela, do której muszę wracać rynek po rynku, i ceny, które rozjeżdżają się wraz z ruchem walut. Dodatki, ulepszenia i praca godzinowa nadal skalują się proporcjonalnie od bazy danego rynku, więc oceny wymaga tylko baza.",
      },
      {
        decision:
          "Umieścić w pipelinie scenariusz operacyjny, a nie tylko stan. Każdy z 14 etapów niesie ze sobą to, co trzeba teraz zrobić, i mniej więcej to, co powiedzieć klientowi.",
        why: "Wiedza o kolejności kroków była tym, co siedziało wyłącznie w mojej głowie: kiedy wychodzi faktura zaliczkowa, co obiecywać co do terminów, jak sformułować rozmowę o zleceniu zmiany. Sam stan nie posuwa kontraktu do przodu, a chciałem, żeby proces dało się wykonać beze mnie w pokoju.",
        rejected:
          "Tablica kanban z nazwanymi kolumnami. Standard, za darmo, każdy może z niej korzystać pierwszego dnia.",
        tradeoff:
          "Teksty są po polsku i napisane pod jeden model obsady: ja na rozpoznaniu i ofercie, programista na budowie i przeglądzie, księgowość na fakturach. To instrukcja operacyjna tego biznesu, a nie CRM, który mógłby przejąć ktokolwiek, a zmiana przepływu oznacza zmianę kodu.",
      },
      {
        decision:
          "Jedna runda poprawek w zakresie. Wszystko nowe staje się podpisanym zleceniem zmiany, zanim ruszy praca.",
        why: "Przy abonamencie marżą jest ograniczony zakres. „Jak już tam jesteś” to jest to, co zamienia 14-dniową budowę w dwumiesięczną, w tej samej cenie przez kolejnych dwanaście miesięcy.",
        rejected:
          "Wchłanianie drobnych dodatków, żeby utrzymać ciepłą relację z klientem: czyli to, co się chce zrobić i co robi większość.",
        tradeoff:
          "Trzeba powiedzieć nie w momencie, w którym klient jest najbardziej podekscytowany swoją nową stroną, na rozmowie przeglądowej. I stawia to krok z podpisem przed czymś, co on odbiera jako drobną przysługę. Wolę odbyć tę rozmowę raz, niż w czwartym miesiącu odkryć, że strona jest nierentowna.",
      },
    ],
    build:
      "Budowałem w kolejności wyznaczanej przez to, który ręczny krok był najbliżej pęknięcia.\n\nNajpierw poszła infrastruktura mailowa, pod koniec kwietnia, bo to była ta część, którą robiłem ręcznie w kliencie pocztowym, i ta, która ma konsekwencje w dostarczalności. Dwie kolejki oparte na Postgresie, jedna na pocztę uwierzytelniającą, druga na transakcyjną, każda z kolejką dead-letter za sobą. Log wysyłek z prawdziwymi statusami. Wiersz z retry-after i przepustowością, żeby spowolnienie po stronie dostawcy nie zamieniło się w nagłą lawinę wysyłek. Tabela wykluczeń tylko do dopisywania, bez polityki update i delete, żeby odbicia (bounce) ani skargi nie dało się cofnąć, plus tokeny do wypisania się.\n\nKatalog i konfigurator ofert wylądowały w drugim tygodniu maja, razem z pipelinem: dziewięć pakietów z domyślnymi blokami, dodatki, stawki godzinowe, potem 14 etapów, skrzynka administracyjna, panel akcji dla każdego etapu, zabezpieczenia, które zatrzymują się i pytają przed niebezpiecznymi skokami (do budowy bez podpisanej umowy, do aktywnego abonamentu, zanim klient zaakceptował), i wiersz zapisywany w tabeli zdarzeń przy każdym przejściu, wycofaniu i wstrzymaniu. Wyceniona oferta, która nie ma dokąd pójść, to tylko ładniejszy arkusz.\n\nPotem umowy, w połowie maja: zlecenia zmian, następnie wersjonowane szablony umów po polsku i po angielsku, następnie podpisywanie po stronie serwera i jednorazowe tokeny podglądu. Koniec maja przyniósł ankietę dla klienta na linkach z tokenem, dzięki czemu zbieranie materiałów przestało być wątkiem mailowym, o którego pilnowaniu musiałem pamiętać. Początek czerwca przyniósł rynki: jawne ceny dla poszczególnych krajów, atrybucja kraju zapisywana przy leadzie, przechwytywanie UTM-ów.\n\nRównolegle do tego wszystkiego zaplanowane zadanie skanuje moje repozytoria w poszukiwaniu zmienionych komponentów i utrzymuje w aktualności dwa wspólne dokumenty: bibliotekę komponentów i plik ze wzorcami budowy. To one sprawiają, że nowa budowa zaczyna się od sprawdzonych kawałków, a nie od mojej pamięci o tym, jak zrobiłem to ostatnim razem.",
    evals:
      "Nie mam tu metryki, za którą bym ręczył, więc powiem, co mam naprawdę.\n\nNajmocniejsza kontrola jest strukturalna. Konfigurator, oferta, umowa i asystenci czytają z jednego pliku, więc cena nie może być sama ze sobą sprzeczna między rozmową a fakturą. To właściwość, a nie pomiar, i to ta, na której najbardziej mi zależało.\n\nWskaźnik zastępczy od strony operacyjnej jest taki, że przeszedł przez to od początku do końca realny kontrakt: rozpoznanie, wyceniona oferta, podpisana umowa, zaliczka, budowa, przegląd, akceptacja, działająca strona na abonamencie. Kiedy klient podpisuje po stronie serwera, sesja odbiera to w czasie rzeczywistym i sama przechodzi dalej, a zabezpieczenia wyłapują niedozwolone skoki, zanim ktoś przez przypadek któryś zatwierdzi.\n\nReszta to przegląd przez człowieka. Prowadziłem rozmowy ze scenariuszami etapów przed sobą, a te fragmenty, które zmuszały mnie do improwizacji, to te, które przepisałem.\n\nNajbardziej użyteczna ewaluacja była negatywna i nie dotyczyła kodu. Kontrakty zatrzymywały się przed etapem budowy, a nie po nim. Maszyna nigdy nie była ograniczeniem.",
    limitations:
      "Silnik wyprzedził popyt, który miał obsługiwać. Zbudowałem szybką, powtarzalną drogę od briefu do działającej strony, a potem nie ustawiłem przed nią kolejki. Struktura reklam Meta na sześciu rynkach, z poziomami grup odbiorców i wariantami kreacji, jest w pełni zbudowana i w pełni wstrzymana, więc nic nie zasila początku maszyny. To jest prawdziwe ograniczenie tego projektu i nie jest ono techniczne.\n\nPokrycie testami jest zawstydzająco cienkie. Vitest i Playwright są podpięte, a cały zestaw to dwa pliki, z czego jeden to sprawdzenie pokrycia tłumaczeń. Matematyka cenowa w siedmiu walutach i zabezpieczenia etapów to dokładnie to, co zasługuje na testy, a zamiast tego sprawdzam je, klikając ręcznie.\n\nZadania, które utrzymują te dwa wspólne dokumenty w aktualności, zawiodły na dwa ciche sposoby. Jedno przez dwanaście dni codziennie raportowało sukces, nie zapisując nic. Drugie działało poprawnie, ale zapisywało swój wynik do starej kopii vaulta, więc kanoniczny dokument stał nieaktualny, a log zadania świecił na zielono. Oba znalazłem podczas cotygodniowego przeglądu, a nie z alertu.\n\nWdrożenie ma ręczny szew. Funkcje edge wdrażają się tylko przez pipeline samego hostingu, więc git push nie wystarczy i muszę poprosić o ponowne wdrożenie. Zapomnienie oznacza, że wersja produkcyjna po cichu działa na starych szablonach maili.\n\nNo i pipeline jest tylko po polsku i napisany pod jeden model obsady. Żadna inna agencja nie przejęłaby go w tej postaci.\n\nCo zrobiłbym inaczej: zbudowałbym stronę popytową przed dostarczeniową i objął tabelę cen testem, zanim dodałem piąty rynek.",
    results:
      "Dziewięć pakietów niszowych działa w konfiguratorze, każdy ze swoimi podstronami, domyślnymi blokami, lokalnym backendem rezerwacji, szacunkiem czasu budowy, pytaniami rozpoznawczymi i odpowiedziami na obiekcje. Sześć rynków jest skonfigurowanych z jawnymi cenami oraz własnym tekstem o VAT i jurysdykcji; kolejne cztery są zbudowane i ukryte, a nie uruchomione, więc otwarcie któregoś to zmiana konfiguracji.\n\nBrief jest teraz konfiguracją. Rozpoznanie, wyceniona oferta przy stole, umowa podpisana elektronicznie, zaliczka, budowa z pakietu, przegląd, akceptacja, abonament. Każde przejście zapisuje zdarzenie, więc widzę, gdzie jest kontrakt, zamiast o to pytać.\n\nJedna strona klienta działa i jest utrzymywana w abonamencie, dostarczona tą właśnie drogą: można ją zobaczyć pod journeyiceland.is, to strona touroperatora z przepływem rezerwacji, zbudowana i prowadzona na tym silniku. Obietnica dostarczenia, wokół której wyceniony jest system, czyli pierwsza wersja w 14 dni roboczych, to coś, co mogę teraz powiedzieć na rozmowie, zamiast mieć na to nadzieję.\n\nNie zmieniła się liczba klientów. Maszyna jest szybsza niż lejek, który ją zasila, a ta różnica jest moja, nie maszyny.",
    principle:
      "Uproduktowienie dostarczania to ta połowa, którą można skończyć w pojedynkę, więc kończy się ją jako pierwszą, jeśli nikt cię nie powstrzyma. Tak zrobiłem i dostałem dokładnie to, co zbudowałem: szybką, powtarzalną drogę od briefu do działającej strony, z prawie niczym w kolejce przed nią.\n\nNastępnym razem chcę dowodu, że proces, który zamierzam zautomatyzować, jest tym, co faktycznie mnie spowalnia.",
    stack: ["React/Vite", "TypeScript", "Supabase (Lovable Cloud)", "Postgres + pgmq"],
  },
  {
    slug: "field-pricing-pwa",
    title: "Kalkulator cen, który handlowcy naprawdę otwierają przy ladzie",
    resultsPreview:
      "Wycena nadruku na zamówienie oznaczała kiedyś arkusz kalkulacyjny na czyimś laptopie i obietnicę, że cena przyjdzie mailem później. Zrobiłem z tego aplikację, którą handlowcy otwierali na własnych telefonach, z wpiętym cennikiem dostawcy, sprawdzonym linia po linii względem dokumentów źródłowych. Za wyceną stały zamówienia, w których status mógł przesunąć tylko admin, a każdy ruch się zapisywał. W październiku 2026 przekazałem ją dalej.",
    problem:
      "Wycena zlecenia na nadruk oznaczała otwarcie arkusza, znalezienie właściwego progu, policzenie VAT-u i marży na piechotę, przeliczenie na korony islandzkie, a potem powiedzenie klientowi, że wyślesz mu to mailem. Zanim mail wychodził, moment już mijał.\n\nCo gorsza, nikt nie potrafił z przekonaniem powiedzieć, że liczby w tym arkuszu nadal zgadzają się z tym, co faktycznie liczył dostawca. Ceny przychodziły mailem, w ofertach i załącznikach, przez wiele miesięcy. Część z nich była już nieaktualna. W pewnym momencie byłem pewien, że ceny wieczek się rozjechały, bo porównywałem je z liczbami ze starszego wątku mailowego.\n\nA kiedy zamówienie już istniało, jego stan był tam, gdzie ktoś go akurat wpisał. Kto przestawił je na „wysłane”? Kiedy? Nikt tego nie zapisał, więc uczciwa odpowiedź brzmiała: zależy, kogo zapytasz.",
    context:
      "To było wewnętrzne narzędzie dla sprzedażowej części MAS Prints, głównie biznesu ekokubków i nadruków. Kupowały islandzkie kawiarnie, hotele i restauracje; towar powstawał w Polsce i jechał na Islandię, więc cena musiała przejść przez dwa systemy podatkowe i walutę, zanim cokolwiek znaczyła dla klienta. Ta sama powłoka (shell) niosła też kilka niepowiązanych cenników, których handlowcy potrzebowali w terenie: na opony, wycieraczki i chemię warsztatową.\n\nUkształtowały to trzy ograniczenia. Korzystali z tego handlowcy, nie inżynierowie, i używali tego na stojąco, na własnych telefonach z Androidem, czasem przy kliencie. Ceny są produktem, więc zła liczba to nie kosmetyczny błąd, tylko wycena, z której trzeba się wycofać. A aplikacja wchodziła na żywo przy każdym pushu na main, więc błąd składni w niewłaściwym pliku mógł ją położyć w momencie, gdy ktoś próbował wycenić zlecenie.\n\nByłem przy tym jedyną osobą, robiąc to obok prowadzenia firmy.",
    myRole:
      "Zbudowałem całość. Pierwszą wersję szybko postawiłem w Lovable, żeby w ciągu kilku dni mieć koszyk i tabelę zamówień przed handlowcami. Wszystko po tym robiłem już w normalnym repozytorium: schemat Postgresa i migracje, row-level security (RLS), trigger zmiany statusu, powiązanie prowizji, konfigurację PWA i strażników commitów. Każdy commit w repozytorium jest mój. Żadnych innych programistów, żadnych podwykonawców.\n\nAudyt cen też jest mój. Przeszedłem przez arkusz dostawcy i maile z ofertami, sprawdziłem katalog kalkulatora względem nich linia po linii, a potem zapisałem wynik w repozytorium, łącznie z rzeczami, dla których nie znalazłem źródła.\n\nJedna rzecz, co do której chcę być dokładny: osadzone aplikacje kalkulatorów wzięły się z tej pierwszej szybkiej fazy i zostawiłem je, zamiast przepisywać. To była decyzja i coś mnie później kosztowała.",
    decisions: [
      {
        decision:
          "Zostawić kalkulatory jako samodzielne aplikacje HTML osadzone w powłoce, rozmawiające z nią przez most (bridge) na postMessage, zamiast przenosić je na komponenty React.",
        why: "Liczyły ceny poprawnie. Przepisanie dotyka każdej liczby w katalogu, a trybem awarii przepisania nie jest wysypanie się aplikacji, tylko subtelnie inna cena, której nikt nie zauważy, dopóki nie trafi do klienta. Most pozwolił powłoce przejąć te części, które naprawdę musiały być wspólne: uwierzytelnianie, koszyk, zamówienia, walutę.",
        rejected:
          "Przenieść każdy kalkulator na typowane komponenty React, żeby ceny były w normalnych plikach źródłowych, objętych linterem i sprawdzaniem typów.",
        tradeoff:
          "Dane cenowe wylądowały zakodowane w base64 wewnątrz pliku HTML. Są niewidoczne dla lintera, dla sprawdzania typów i dla gitowego diffa. Ten martwy punkt jest realny i musiałem zbudować własne narzędzia, żeby go przykryć. To koszt, który wybrałem, a nie taki, którego uniknąłem.",
      },
      {
        decision:
          "Blokować commity na podstawie wzorcowego snapshotu (golden snapshot) cen kalkulatora kubków, jego wyrażenia marży i stałych walutowych.",
        why: "Zmiana, która psuje build, sama się zgłasza. Zmiana, która po cichu przesuwa cenę, sama się nie zgłosi. Skrypt dekoduje kalkulator z blobu HTML, wyciąga pięć obiektów katalogu plus wyrażenie marży, liczy zaszyte na sztywno stałe kursowe (FX), a potem porównuje to wszystko z zapisanym snapshotem. Każde odchylenie blokuje commit, dopóki wprost go nie zatwierdzę na nowo.",
        rejected:
          "Testy jednostkowe funkcji cenowych albo po prostu uważność przy przeglądzie kodu.",
        tradeoff:
          "Snapshot nie dowodzi niczego o tym, czy cena jest poprawna, tylko tego, że nie zmieniła się, kiedy nie patrzyłem. Obejmuje też wyłącznie kalkulator kubków; pozostałe osadzone cenniki nie mają za sobą żadnego snapshotu. I każda celowa zmiana ceny wymaga teraz dodatkowego kroku. O to tarcie chodzi, ale to jest tarcie.",
      },
      {
        decision:
          "Pilnować zmian statusu zamówienia w bazie danych triggerem, a nie w interfejsie, i dopisywać każde przejście do kolumny historii w JSONB.",
        why: "Handlowcy nie mogą mieć możliwości przesuwania zamówienia do przodu, a ślad audytowy musi przetrwać zmianę zrobioną poza aplikacją. Trigger BEFORE UPDATE rzuca wyjątek, jeśli statusu dotyka ktoś inny niż admin, i przy każdym dozwolonym ruchu zapisuje do historii: z czego, na co, znacznik czasu i użytkownika.",
        rejected: "Ukryć listę statusów przed nie-adminami i zaufać interfejsowi.",
        tradeoff:
          "Zablokowana zmiana objawia się jako wyjątek Postgresa, który frontend musi złapać i przetłumaczyć na coś, co handlowiec zrozumie. A etapy są enumem, więc zmiana pipeline'u to migracja. Zapłaciłem za to już dwa razy: dodanie stanu wstrzymania i stanu zwrotu to była osobna migracja kilka miesięcy później.",
      },
      {
        decision:
          "Zweryfikować każde SKU względem własnych dokumentów dostawcy, zanim cokolwiek zmienię, i odmówić dodawania produktów, dla których miałem tylko część cen.",
        why: "Dostawca sprzedaje kubek 20oz z rPET, który moglibyśmy odsprzedawać, ale miałem dla niego dokładnie jeden punkt cenowy, a cennik jest progowy według wielkości kartonu. Uzupełnienie brakujących progów przez interpolację dałoby liczbę wiarygodną, ale błędną, i handlowiec podałby ją w dobrej wierze.",
        rejected:
          "Dodać brakujące produkty z szacowanymi progami i poprawić je później albo interpolować z progów, które miałem.",
        tradeoff:
          "Kalkulator jest świadomie niekompletny. Są produkty, które dostawca sprzedaje, a których handlowiec nie wyceni w aplikacji: musi zapytać. Wolę lukę niż pewną siebie złą odpowiedź.",
      },
      {
        decision:
          "Wypuścić to jako instalowalne PWA, a nie jako aplikację natywną czy zwykłą stronę mobilną.",
        why: "Ląduje na prywatnych telefonach handlowców, aktualizuje się w chwili, w której wypycham zmianę, i nie potrzebuje sklepu, weryfikacji ani dystrybucji. Dla wewnętrznego narzędzia używanego przez kilka osób to cały argument.",
        rejected:
          "Natywna aplikacja na Androida albo zostawienie tego jako strony, którą dodadzą do zakładek.",
        tradeoff:
          "Niezawodność instalacji na Androidzie okazała się krucha. Bez pola id w manifeście Chrome identyfikuje zainstalowaną aplikację po start URL, a cykliczne ponowne pobranie manifestu mogło nadać jej nową tożsamość, przez co ikona z ekranu głównego po cichu znikała. Naprawą było przypięcie id do wartości, która już odpowiadała tej niejawnej tożsamości, żeby nie zduplikować istniejących instalacji, oraz rozdzielenie ikon, tak żeby Android dostał gwarantowaną ikonę non-maskable obok wariantu maskable i zbudował trwały WebAPK zamiast skrótu, który system później i tak sam usuwa.",
      },
    ],
    build:
      "Pierwsza wersja istniała w ciągu kilku dni, bo oddanie czegokolwiek w ręce handlowców znaczyło więcej niż trafienie z architekturą. Koszyk, tabela zamówień, logowanie. Potem, w kolejnym tygodniu, CRM partnerski, prowizje i dziennik aktywności. Ta faza była celowo tania i celowo płytka.\n\nDruga faza to schemat. Napisałem migrację, która zamieniła pięciowartościowe pole statusu w pipeline, na którym biznes faktycznie działa: nowe, faktura wystawiona, opłacone, przyjęte, w realizacji, skompletowane, wysłane na Islandię, odprawione, odebrane, dostarczone, plus anulowane. Migracja musiała przenieść stare wartości bez zgubienia żadnego zamówienia, więc zmieniła nazwę starego enuma, przeprowadziła kolumnę przez typ tekstowy, przetłumaczyła trzy stare statusy i wstawiła nowy typ. Trigger pilnujący statusu i powiązanie prowizji weszły w tej samej migracji, bo pipeline bez właściciela każdego przejścia to tylko dłuższa lista domysłów.\n\nPotem przestałem dokładać funkcje i zrobiłem audyt cen. Każdy kubek, wieczko, słomka i mieszadełko w kalkulatorze względem arkusza dostawcy i maili z ofertami, linia po linii, z wynikiem zapisanym w repozytorium, łącznie z rzeczami, których nie dało się zweryfikować. Wtedy okazało się, że podejrzewana niezgodność cen wieczek to ja czytający nieaktualnego maila.\n\nSiatka bezpieczeństwa wzięła się z tego audytu, a nie sprzed niego. Dwa skrypty, oba uruchamiane przez hook przez bun, bez zewnętrznych zależności, żeby ponowna instalacja node_modules nie mogła ich rozbroić: jeden parsuje każdy plik źródłowy dodany do commita (staged) i dodatkowo dekoduje bloby kalkulatorów w HTML, żeby wyłapać psujące kod cudzysłowy typograficzne (smart quotes), które inaczej poszłyby na produkcję i położyły żywą aplikację; drugi to snapshot cen. Hook pre-commit uruchamia oba.\n\nDopiero potem wróciłem do dodawania produktów. Słomki i łopatki do lodu, w cenach, dla których mogłem wskazać źródło. Potem kubek 16oz z nadrukiem na zamówienie, potem prace nad instalacją PWA. Najpierw utwardzanie, funkcje potem, bo to funkcje ciągle to psuły.",
    evals:
      "Nie ma tu metryki dokładności i nie zamierzam jej wymyślać. Mam trzy rodzaje kontroli i nie są równie mocne.\n\nAutomatyczna jest realna: przy każdym commicie skrypt snapshotu dekoduje kalkulator, wyciąga każde SKU z jego katalogu plus wyrażenie marży i stałe walutowe, i przerywa commit przy jakiejkolwiek różnicy. Obok niego strażnik kodowania parsuje kod dodany do commita i zdekodowane bloby kalkulatorów, żeby wyłapać zepsuty znak cudzysłowu, zanim trafi do builda, który wdraża się przy pushu.\n\nDruga jest behawioralna i tak sprawdzam, czy zmiana zrobiła to, co zamierzałem. Kiedy dodawałem słomki i łopatki, uruchomiłem kalkulator headless na testowym koszyku i potwierdziłem, że suma przesunęła się dokładnie o tyle, ile wynikało z nowych cen: 4144 ISK i 1260 ISK, co do korony. To weryfikuje moją arytmetykę, nie arytmetykę dostawcy.\n\nTrzecia to przegląd przez człowieka i to na nim opiera się twierdzenie o cenach. Sprawdziłem katalog względem cennika i ofert samego dostawcy. Każda cena, którą dało się powiązać ze źródłem, zgadzała się, a luki, które znalazłem, to brakujące produkty, a nie błędne liczby. Dwa pytania zostały otwarte i zapisałem je, zamiast je zamknąć: wieczko z rPET występuje w arkuszu pod nagłówkiem za 1000 sztuk, a kod liczy je za karton 800 sztuk, co daje niewielkie zawyżenie albo zaniżenie, którego nie rozstrzygnąłem; oraz wieczka pojawiają się w dwóch dokumentach dostawcy z różnymi liczbami, a kalkulator używa nowszej, wyższej listy, bez zapisanej decyzji, która z nich obowiązuje przy zleceniu z nadrukiem na zamówienie.\n\nCała reszta to proxy operacyjne. Handlowcy tego używali. Najczystszym przykładem błędu, który wychodzi dopiero w realnym użyciu, było odświeżenie tokenu uwierzytelniania przestawiające flagę ładowania: za każdym razem, gdy karta odzyskiwała fokus, aplikacja zwijała się do spinnera, montowała od nowa iframe kalkulatora i kasowała to, co handlowiec zdążył w nim do połowy wpisać. Nic z tego nie jest widoczne w teście.",
    limitations:
      "W samym środku siedziało nierozstrzygnięte pytanie cenowe. Cena dla klienta nakładała polski VAT, potem marżę, potem islandzki VAT. Przy eksporcie z Polski na Islandię można argumentować, że polski VAT powinien wynosić zero, co obniżyłoby cenę widzianą przez klienta mniej więcej o jedną piątą, nie ruszając marży. To decyzja księgowa, nie inżynierska, więc aplikacja liczyła po ostrożniejszej stronie, a ja zapisałem to pytanie, zamiast po cichu wybrać odpowiedź.\n\nObsługa walut jest rozdzielona i to mi przeszkadza. Powłoka pobiera bieżący kurs ISK z publicznego API Narodowego Banku Polskiego i trzyma go w cache'u przez sześć godzin; aplikacje kalkulatorów nadal przeliczają kursem zaszytym na sztywno w blobie. Dwa źródła prawdy dla tego samego przeliczenia to dokładnie ta rzecz, którą zgłosiłbym w cudzym kodzie.\n\nStrażnicy są węższi, niż brzmią. Snapshot cen czyta tylko pierwszy osadzony kalkulator, więc pozostałe cenniki w powłoce nie są nim objęte. Obaj strażnicy żyją w lokalnym hooku pre-commit, a nie w pipelinie wdrożeniowym, więc nic po stronie builda nie wyłapałoby zmiany ceny, która przyszła inną drogą. Hook zależy od ustawienia w konfiguracji gita, które resetuje się przy ponownej instalacji; skrypt instalacyjny je przywraca i celowo nic nie robi tam, gdzie nie ma drzewa roboczego gita, żeby nie mógł zepsuć builda, ale to znaczy, że jest to strażnik, który może po cichu przestać cię chronić, a to najgorsza cecha, jaką strażnik może mieć.\n\nZostawienie kalkulatorów jako blobów base64 było wtedy dobrą decyzją, a potem stało się główną rzeczą hamującą projekt. Katalog powinien być w bazie danych albo co najmniej w zwykłym pliku JSON, gdzie diff da się przeczytać. Strażnik snapshotu to obejście problemu strukturalnego i zdaję sobie z tego sprawę.\n\nKatalog jest też celowo niekompletny, jak wyżej. Gdybym robił to jeszcze raz, wyniósłbym dane cenowe z bloba, zanim wszedł drugi kalkulator, a nie po tym, jak aplikacja miała ich pół tuzina.",
    results:
      "Wycena zlecenia przeszła z arkusza i obietnicy oddzwonienia do kilku dotknięć ekranu telefonu, który handlowiec i tak miał przy sobie. Ostatni nowy produkt wszedł 24 czerwca 2026. 5 października przekazałem aplikację razem z instrukcją obsługi.\n\nCzęść zamówieniowa zmieniła kształt bardziej niż kalkulator. Zamówienie było w dokładnie jednym nazwanym etapie naraz, przesunąć je mógł tylko admin, a każdy ruch był ostemplowany tym, kto go zrobił i kiedy. Prowizje były przypięte do zamówienia, które je wygenerowało, zamiast być odtwarzane na koniec miesiąca.\n\nCzęścią, po której nie spodziewałem się, że będzie liczyć się najbardziej, był audyt. Możliwość powiedzenia, że ceny w aplikacji zgadzały się z cennikiem dostawcy, wskazania dwóch miejsc, gdzie źródło było niejednoznaczne, i pokazania dokumentu dla całej reszty, zmieniła to, jak bardzo ktokolwiek musiał się wahać przed wysłaniem wyceny. Wzięło się to z dnia nieefektownego sprawdzania, a nie z czegokolwiek, co napisałem w kodzie.",
    principle:
      "Niebezpieczna zmiana to ta, która po cichu zwraca inną liczbę.\n\nNieudany build mówi ci, że się wydarzył. Cena, która przesunęła się przy refaktorze, nie mówi nikomu i jest błędna każdego kolejnego dnia, dopóki nie znajdzie jej klient albo księgowy. Więc strażnicy, których potrzebowałem, nie byli testami tego, czy kod się uruchamia. Byli sprawdzeniem, czy liczby ruszyły się bez mojej decyzji, że powinny.\n\nWiększość tej pracy była nudna. Czytanie arkusza dostawcy obok zdekodowanego bloba, linia po linii, i spisanie tych dwóch linii, których wciąż nie umiałem rozstrzygnąć.",
    stack: ["TanStack Start", "React 19", "Supabase", "Postgres RLS", "PWA", "Cloudflare Workers"],
  },
  {
    slug: "fleet-manager-saas-replacement",
    title: "Wymiana SaaS-u do wynajmu, a potem audyt własnej migracji",
    resultsPreview:
      "Wypożyczalnia działała na płatnym SaaS-ie bez eksportu i bez API, do którego moglibyśmy się dobić, więc wyciągnąłem dane scrapingiem i zbudowałem zamiennik: jedną oś czasu zasobów dla całej floty, kartoteki klientów, generowane umowy z protokołami zdawczo-odbiorczymi i alerty przed wygaśnięciem dat ubezpieczenia i przeglądu. Potem zrobiłem audyt własnej migracji i okazało się, że po cichu zgubiła 32 z 82 wpisów kalendarza, w tym pięć aktywnych blokad na busach, które nowa aplikacja pokazywała jako wolne. Ruszyła produkcyjnie 1 lipca i była codziennym narzędziem wypożyczalni aż do jej zamknięcia we wrześniu 2026. To było jakieś dziesięć tygodni, a nie sezon. Największa rzecz, której nigdy nie robiła, to pilnowanie pieniędzy.",
    problem:
      "Wszystko, co wypożyczalnia wiedziała, leżało w płatnym SaaS-ie, który nie chciał tego oddać. Bez eksportu i bez API, do którego dałoby się dobić z zewnątrz produktu. Jeśli chcieliśmy mieć własną historię rezerwacji, jedyną drogą na zewnątrz było odczytanie jej z ekranu.\n\nTo narzędzie dzieliło też rezerwacje i blokady na dwa osobne byty, a lista rezerwacji pokazywała tylko jeden z nich. Więc uczciwa odpowiedź na pytanie „ile mamy rezerwacji” zależała od tego, na który ekran się patrzyło. Myślałem, że mamy 33 rezerwacje. W kalendarzu były 82 wpisy.\n\nI płaciliśmy co miesiąc za mnóstwo rzeczy, których nigdy nie dotykaliśmy, a brakowało jedynej, która naprawdę miała znaczenie na co dzień: widoku każdego pojazdu jako równoległego toru na jednej osi czasu, z rezerwacjami, blokadami i serwisem na tej samej osi.",
    context:
      "To była wypożyczalniowa część małej islandzkiej grupy, którą prowadziłem. Kilkanaście pojazdów, mniej więcej sto wynajmów rocznie, jedna osoba korzystająca z tego codziennie i dwie albo trzy dotykające tego w sezonie. Wynajem kamperów i aut 4x4, głównie latem, więc szczyt jest krótki.\n\nTrzy ograniczenia zdecydowały o kształcie budowy. Rozmiar floty sprawia, że widok zasobów jest całym sensem; żaden darmowy, ogólny kalendarz nie pokaże kilkunastu pojazdów jako równoległych torów. Skala jest malutka, więc cokolwiek z kolejkami, cache'ami, mikroserwisami albo systemem ról byłoby teatrem. A koszt utrzymania musiał wynosić zero, bo to narzędzie istnieje po to, żeby przestać płacić abonament.\n\nTe dane to dane prawdziwych ludzi. Nazwiska, telefony, e-maile, krajowe numery identyfikacyjne, numery praw jazdy, ceny. To ustawiło poprzeczkę dla modelu dostępu i to właśnie tam budowa później nie przeszła własnego audytu.",
    myRole:
      "Zaprojektowałem to i zbudowałem sam, pracując z Claude Code. Schemat, model dostępu, oś czasu, generator umów i migracja są moje, i tak samo mój jest błąd w migracji.\n\nZrobiłem też ekstrakcję: sterowałem przeglądarką po starym SaaS-ie, żeby wyciągnąć kalendarz, flotę, klientów, rezerwacje i prawdziwy szablon umowy z produktu, który nie ma eksportu.\n\nI byłem linią wsparcia. Osoba, która prowadziła wypożyczalnię, dzwoniła do mnie, kiedy coś wyglądało nie tak, więc każda nierówność wracała bezpośrednio do mnie.",
    decisions: [
      {
        decision:
          "Rezerwacje, blokady i serwis w jednej tabeli `bookings` z kolumną `type`, zamiast trzech osobnych bytów.",
        why: "Najgorsze zachowanie starego narzędzia brało się z ich rozdzielenia. Blokada była niewidoczna na liście rezerwacji, więc liczba rezerwacji zależała od tego, którego ekranu się zapytało. Jedna tabela oznacza, że jedno zapytanie zasila całą oś czasu i nic nie może się przed nią schować. Ochrona przed nakładaniem się obejmuje przy okazji wszystkie trzy typy naraz, za darmo.",
        rejected:
          "Trzy tabele odwzorowujące SaaS. Na papierze to schludniejszy model danych i dokładnie tak robił produkt, z którego odchodziliśmy.",
        tradeoff:
          "Część kolumn nie ma sensu przy blokadzie i stoi pusta, a dane klienta przy blokadzie siedzą w polu notatek jako zwykły tekst, zamiast w porządnej kartotece klienta. To mnie później kosztowało przy uzgadnianiu danych, bo dopasowywanie po wolnym tekście jest upierdliwe. Zdecydowałbym tak samo drugi raz. Jeden ekran prawdy był wart więcej niż czysta nullowalność.",
      },
      {
        decision:
          "Zbudowanie tego jako prawdziwego projektu kodowego na Next.js i Supabase, zamiast składania go z narzędzia no-code albo przenosin do innego SaaS-u.",
        why: "Jedyną funkcją, której nie mogliśmy stracić, była oś czasu zasobów, a żadna z darmowych, ogólnych opcji tego nie robi. Airtable filtruje po pojeździe, zamiast pokazywać tory. Współdzielony kalendarz nie daje ani struktury, ani statusu, ani kwot. Kolejny płatny produkt to po prostu ponowne kupienie tego samego uzależnienia od dostawcy, przed którym uciekaliśmy. I właśnie dlatego migracja od początku musiała być scrapingiem.",
        rejected:
          "Airtable jako tymczasowy pomost, współdzielony kalendarz z kanałami .ics, inny płatny SaaS do wynajmu, kreator no-code i płatna wtyczka kalendarza zasobów.",
        tradeoff:
          "Utrzymanie jest moje. Nie ma dostawcy, do którego zadzwonię w sierpniu, kiedy coś się wysypie w środku sezonu, a repozytorium, deploye i kopie zapasowe ustawiłem sam. Do zaakceptowania, bo to w gruncie rzeczy jeden nietrywialny ekran, a dane są w całości moje.",
      },
      {
        decision:
          "Po audycie architektury przeniesienie każdego wywołania bazy na serwer, za prawdziwe sprawdzenie sesji, a potem zamknięcie row-level security (RLS) z powrotem tylko dla zalogowanych.",
        why: "Audyt wykazał, że pięć tabel (customers, bookings, vehicles, contracts i settings) dało się czytać i zapisywać publicznym kluczem anon, bez logowania. Ten klucz z założenia leci przy każdym ładowaniu strony, więc strona logowania była z punktu widzenia bazy kosmetyką. To było realne wystawienie prawdziwych danych osobowych klientów (PII) w systemie, który miał właśnie stać się czyimś codziennym narzędziem.",
        rejected:
          "Podpięcie prawdziwego Supabase Auth, żeby przeglądarka uwierzytelniała się jak należy. Więcej ruchomych części dla dokładnie jednego użytkownika, w sytuacji gdy aplikacja miała już działający wzorzec sesji. Odrzucone też: najpierw zacieśnić polityki, a kod poprawić potem.",
        tradeoff:
          "Trzynaście funkcji dostępu do danych musiało przejść na drugą stronę granicy serwera, co dotknęło większości warstwy danych. Każdy odczyt kosztuje teraz jeden dodatkowy przeskok, przy tej skali bez znaczenia. Prawdziwym ograniczeniem było to, że obie połowy musiały wejść atomowo. Przestawienie polityk najpierw położyłoby działającą aplikację natychmiast, w środku sezonu, osobie, która na niej polega.",
      },
      {
        decision:
          "Wymuszenie braku podwójnych rezerwacji ograniczeniem wykluczającym (exclusion constraint) w Postgresie, a nie tylko sprawdzeniem w aplikacji.",
        why: "Sprawdzenie nakładania się po stronie aplikacji może przegrać wyścig między dwiema osobami zapisującymi w tym samym momencie, a do tego było miękkim ostrzeżeniem, które dało się kliknąć dalej. Podwójna rezerwacja kampera w lipcu to telefon, którego nie chcę wykonywać. Ograniczenie używa półotwartych zakresów dat, więc zwrot i wydanie tego samego dnia (auto wraca rano, wyjeżdża po południu) nie jest traktowane jako konflikt.",
        rejected:
          "Zostawienie sprawdzenia po stronie aplikacji plus okienko potwierdzenia. Tak właśnie już było. Z tego, co wiem, nic się przez to nie przecisnęło, ale nic też tego nie blokowało.",
        tradeoff:
          "Zaimportowana historia z 2024 zawiera prawdziwy artefakt nakładania się pochodzący z migracji (dwie uzupełnione rezerwacje na tym samym pojeździe w lipcu 2024), więc nałożenie ograniczenia na wszystkie wiersze by się nie powiodło. Zamiast przepisywać rekordy historyczne pod ograniczenie, podciągnąłem jego dolną granicę do 2026. Gwarancja chroni wszystko w przód, a archiwum zostaje takie, jakie naprawdę było. To realna dziura w niezmienniku i wpisałem ją do pliku migracji jako ostrzeżenie dla operatora, żeby nikt nie odkrył jej przez zaskoczenie.",
      },
      {
        decision:
          "Zamrożenie każdej podpisanej umowy jako zapisanej migawki jej własnego tekstu, zamiast renderowania jej na nowo z aktualnego szablonu.",
        why: "Później przepisałem regulamin, po researchu, jak islandzkie wypożyczalnie i islandzkie prawo faktycznie traktują odpowiedzialność. Gdyby umowy renderowały się z szablonu, każdy wcześniej podpisany dokument po cichu zmieniłby się pod ludźmi, którzy go podpisali. Podpisana umowa musi być tym, co zostało podpisane.",
        rejected:
          "Renderowanie z bieżącego szablonu z dopiętym numerem wersji: mniej duplikacji i jedno źródło prawdy dla treści.",
        tradeoff:
          "Każda umowa przechowuje swój pełny tekst, więc te same akapity dublują się w wielu wierszach, a poprawienie literówki nie dosięga starych dokumentów. Kiedy wymieniałem regulamin, sprawdziłem dokumenty już będące w bazie (dwa podpisane, jeden wysłany) i potwierdziłem, że renderują się ze swojego zapisanego tekstu i pozostały nietknięte.",
      },
    ],
    build:
      "Najpierw model danych, bo cała reszta jest tylko widokiem nad nim. Jedna tabela `bookings` z kolumną typu, plus pojazdy, klienci, umowy i jeden wiersz ustawień. Schemat w migracjach w repozytorium od pierwszego dnia, a nie wyklikany w panelu i zapomniany. Nie ma tabeli płatności; pieniądze wypadły z zakresu pierwszego dnia i już nie wróciły. Potem oś czasu: pojazdy jako wiersze, dni jako kolumny, kolorowe paski dla rezerwacji, blokad i serwisu, nakładające się wpisy układające się w podwiersze. Ten jeden ekran to cała aplikacja.\n\nPraca nad bezpieczeństwem poszła przed funkcjami, w kolejności podyktowanej przez audyt. Warstwa danych przeniosła się na serwer za sprawdzenie sesji, klucz serwisowy został wyłącznie po stronie serwera, przeglądarka całkowicie straciła bezpośrednią drogę do bazy i dopiero wtedy zamknęły się polityki RLS. Sprawdziłem to publicznym kluczem na żywej bazie przed i po: prawdziwe wiersze przed, odmowa dostępu po, aplikacja nadal się renderuje.\n\nPotem uzgodnienie danych, czyli ta część, na którą bym wskazał. Deterministyczny diff zescrapowanego CSV względem żywej bazy, dopasowanie po typie i datach jako multizbiór, żeby przetrwało podział floty i przywrócone polskie znaki diakrytyczne. Znalazł 32 wpisy w źródle bez odpowiednika w bazie. Uzupełnienie danych weszło jako migracja z wstawkami chronionymi zewnętrznym identyfikatorem (external ref) i aktualizacjami ograniczonymi do konkretnych id, więc ponowne uruchomienie nie może niczego zdublować. Nie odtworzyłem bazy od zera z łańcucha migracji, żeby udowodnić, że całość odtwarza się z pustki, i wątpię, żeby w obecnej postaci to robiła: uzupełnienie wstawia dwa nakładające się wiersze z 2024, które ograniczenie nakładania z pierwszej migracji by odrzuciło.\n\nFunkcje sezonowe przyszły potem, w kolejności, w jakiej natykała się na nie osoba używająca aplikacji: godziny odbioru i zwrotu, twarda blokada nakładania, kafelek na pulpicie z datami ubezpieczenia i przeglądu wygasającymi w ciągu 30 dni, listy kontrolne wydania dla każdego pojazdu, linki do samodzielnej rezerwacji z kolejką zgłoszeń. Umowy z automatyczną, unikalną numeracją, protokoły wydania i zwrotu z odczytami licznika, potem podpis elektroniczny. Ekran fakturowania przyszedł na końcu i jest jedynym elementem, o którym nie mogę powiedzieć, że działa produkcyjnie; patrz ograniczenia.\n\nPipeline jakości wszedł 18 lipca, siedemnaście dni po pierwszym commicie i po większości funkcji. Ta kolejność była zła i następnym razem ustawiłbym go wcześniej.\n\nTo PWA, bo ludzie z tego korzystający stoją obok busa z telefonem, a nie siedzą przy biurku.",
    evals:
      "Trzy rodzaje dowodów i uszeregowałbym je według tego, na ile im ufam.\n\nUzgodnienie danych to jedyna prawdziwa liczba. 82 wiersze w źródle, 50 dopasowanych, 32 brakujące, 2 nadmiarowe w bazie, i arytmetyka zgadza się w obie strony. Po uzupełnieniu zgadza się 82 z 82, nic nie brakuje, a jedyna nadwyżka to wpis serwisowy, który celowo rozbiłem na dwa fizyczne pojazdy. To zweryfikowane twierdzenie. Uważałem na to, czego ono nie dowodzi, i to też zapisałem: weryfikuje CSV względem bazy, a nie stary SaaS względem CSV. Domknięcie tej ostatniej luki wymaga samego SaaS-u.\n\nModel dostępu został sprawdzony wrogo, a nie przyjęty na wiarę. Audyt nie czytał pliku migracji, tylko odpytał żywe polityki, a potem uderzył w REST API tym samym publicznym kluczem, który leci w przeglądarce. Tak właśnie znalazł dziurę, a plik i żywa baza okazały się mówić co innego. Kontrola negatywna znaczyła tyle samo, co samo odkrycie: jedna tabela, która wciąż miała poprawny zakres, odmówiła zapisu, co dowiodło, że mechanizm działa, a pozostałe pięć po prostu otwarto, żeby odblokować rozwój, i nigdy do tego nie wrócono.\n\nCała reszta jest słabsza, niż bym chciał, a spisywanie tego pogorszyło sprawę, zamiast ją poprawić. CI uruchamia lint, sprawdzenie typów, build, audyt zależności i skan Semgrepa przy każdym pushu i pull requeście. W repozytorium jest też smoke test w Playwrighcie, który sprawdza, że aplikacja wstaje z czystą konsolą, ale zadanie CI, które go odpala, jest uzależnione od konfiguracji Playwrighta, której repozytorium nie ma, a sam Playwright nie jest nawet zależnością, więc nigdy się nie wykonał. Zauważyłem to przy sprawdzaniu tego studium przypadku, a nie przy budowaniu. Zostaje więc uczciwa ewaluacja: jedna osoba prowadziła na tym wypożyczalnię od 1 lipca do jej zamknięcia we wrześniu 2026 i dzwoniła do mnie, kiedy coś było nie tak. To wyłapuje prawdziwe problemy. Jest wolne, jest ludzkie, a dziesięć tygodni to nie sezon.",
    limitations:
      "Migracja to rzecz, którą zrobiłem źle. Pierwsze przejście zrobiłem na oko, w dwóch wzrokowych przebiegach, i zgubiło 32 z 82 wpisów bez żadnego błędu. Źródłowy CSV przez cały czas był kompletny i poprawny. Pięć brakujących wpisów to były przyszłe blokady, więc busy pokazywały się w nowej aplikacji jako wolne w terminach, które naprawdę były zajęte, i nikt by się o tym nie dowiedział, aż dwóch klientów zjawiłoby się po tego samego kampera. Złapałem to tylko dlatego, że wróciłem i uzgodniłem dane programowo, zamiast ufać, że wygląda dobrze. To sprawdzenie powinno było być częścią migracji, a nie audytem trzy dni później.\n\nPieniądze były największą luką. Regulamin określał opłatę rezerwacyjną 30%, pozostałe 70% siedem dni przed odbiorem i kaucję zwracaną siedem dni po zwrocie. Aplikacja nie pilnowała nic z tego. Nikt nie widział, kto nie zapłacił ani komu należał się zwrot kaucji, więc do końca żyło to poza systemem. Jest ekran fakturowania, ale jego migracja tabeli była oznaczona jako jeszcze niewdrożona na produkcji i nie mam śladu, żebym ją wdrożył, więc nie będę twierdził, że ktoś kiedyś tam fakturował.\n\nNa produkcji nie było monitoringu błędów. Audyt to zgłosił i skończyło się na linijce w notatkach. Jeśli coś zepsuło się osobie korzystającej z aplikacji, dowiadywałem się o tym z telefonu.\n\nDaty ubezpieczenia i przeglądu wpisywało się ręcznie. Alert działał, ale był wart tyle, ile ostatnia osoba, która zaktualizowała to pole. Oczywistym rozwiązaniem było pytanie krajowego rejestru pojazdów, dostęp był już opłacony, a i tak nigdy tego nie zbudowałem.\n\nBył jeden wspólny login i jedno podpięte konto Google, więc aplikacja nie potrafiła powiedzieć, kto co zrobił. Przy jednym głównym użytkowniku to w porządku i robi się gorsze z każdą dodatkową parą rąk.\n\nRegulamin umowy jest po polsku i po angielsku. Islandzkie przepisy oczekują, żeby warunki wynajmu były dostępne także po islandzku, a to wymaga porządnego tłumaczenia prawniczego, a nie maszynowego, więc sprawa została otwarta, a nie po cichu załatwiona. Ustawień kopii zapasowych też nigdy nie sprawdziłem, choć zajęłoby to dwie minuty i ciągle to odkładałem.",
    results:
      "Abonament zniknął, a wypożyczalnia działała na aplikacji do samego zamknięcia: oś czasu, kartoteki klientów, umowy z protokołami zdawczo-odbiorczymi i podpisem elektronicznym, alerty o wygasających datach, samodzielne zgłoszenia rezerwacji. Działała na darmowych planach hostingu i bazy, a dane leżały w bazie, którą kontrolowaliśmy, z eksportem odległym o jedno zapytanie.\n\nRazem z nim zniknęło zamieszanie rezerwacje kontra blokady. Każdy wpis, który zajmował pojazd na jakiś zakres dat, był tym samym rodzajem wiersza, na tej samej osi czasu, pod tą samą regułą nakładania. Nie dało się już zgubić blokady przez patrzenie na zły ekran.\n\nWynik, który postawiłbym na pierwszym miejscu, to 32 odzyskane wpisy, a konkretnie te pięć przyszłych blokad. To nie była funkcja. To było złapanie własnej cichej wpadki, zanim zamieniła się w dwóch klientów stojących na parkingu przed jednym busem.",
    principle:
      "Migracja nie jest skończona, kiedy nowy ekran wygląda dobrze. Jest skończona, kiedy potrafisz udowodnić, wiersz po wierszu, że nic nie zostało w tyle, a dowód musi być mechaniczny, bo oko przepuści ekran, któremu brakuje jednej trzeciej danych.\n\nTo samo dotyczy reguł dostępu. Przeczytałem własny plik migracji i uwierzyłem mu; żywa baza mówiła co innego. Sprawdzaj działający system, a nie artefakt, który twoim zdaniem go wytworzył. Pisanie tego studium przypadku wyciągnęło jeszcze jeden dokładnie taki przypadek: zadanie CI, o którym powiedziałbym ci, że działa.",
    stack: ["Next.js", "TypeScript", "Supabase", "Postgres RLS", "Vercel", "PWA"],
  },
  {
    slug: "cold-outreach-lead-engine",
    title: "Silnik cold outreachu, który pilnuje domeny wysyłkowej",
    resultsPreview:
      "Zbudowałem silnik outreachu dla własnego przedsięwzięcia poligraficznego. Znajduje firmy, weryfikuje każdy adres, ocenia je pod kątem tego, co realnie mogłyby kupić, a potem wysyła z jednej skrzynki w ograniczonym tempie. Działał w dni robocze od 11 maja do 19 czerwca 2026 roku, po pięć nowych firm dziennie, na ocenionej bazie 811 islandzkich kontaktów i wyciągnął kilka prawdziwych rozmów zakupowych. Spa geotermalne poprosiło o próbkę i pełną cenę w ISK oraz umówiło spotkanie. Operator sieci fast foodów odpisał z miesięcznym wolumenem w kartonach.\n\nŻaden kontrakt nie został zamknięty, gdy silnik działał, i nigdy nie zmierzyłem dostarczalności do skrzynki odbiorczej. To, co mogę pokazać, to zapis operacyjny: odbicia wyłapane tego samego dnia, martwe adresy nigdy nieponawiane i żadna domena odbiorcy, która dostałaby czwartego maila.",
    problem:
      "Przedsięwzięcie miało produkt do sprzedania na Islandii i zero pipeline'u. Robiłem outreach tak, jak wszyscy robią go na początku. Otwierasz przeglądarkę, znajdujesz firmę, ustalasz, kto kupuje, piszesz maila, wysyłasz. To przestaje działać w pierwszym tygodniu, w którym coś innego robi się pilne.\n\nOczywista poprawka jest gorsza. Kup listę, wrzuć ją do narzędzia do wysyłki, strzelaj. Islandia to mały rynek, więc całą dostępną listę da się spalić w kilka tygodni. A domena, z której byś strzelał, to ta sama domena, z której firma wysyła wyceny i faktury.\n\nMiałem więc dwa tryby awarii do uniknięcia naraz. Kampanię, która staje, bo wymaga, żebym miał wolne popołudnie. I kampanię, która przez tydzień działa pięknie, a potem po cichu przestaje docierać i ciągnie ze sobą na dno firmową pocztę.\n\nPod jednym i drugim leżał trzeci problem i to on okazał się kosztowny. Dane adresowe są kiepskie. Zescrapowane adresy typu imie@firma na islandzkich domenach często się odbijają, a na małym końcu rynku odbijają się w większości przypadków. Każde odbicie to mała wpłata dokładnie na to konto reputacyjne, które starałem się chronić.",
    context:
      "To było dla mojego własnego przedsięwzięcia, nie dla klienta. MAS Prints pośredniczy w zleceniach poligraficznych na Islandii, a sprzedawanym tu produktem były kompostowalne kubki z nadrukiem.\n\nRynek wyznaczył ograniczenia. Islandia jest mała, a firmy kupujące kubki w wolumenie to krótka lista. Nie da się przez to przejść testami A/B. Każda firma to jeden strzał i nie ma za nią większej puli.\n\nJedna tożsamość nadawcy, na domenie firmowej. Żadnej domeny jednorazowej (burner domain), na którą można by uciec, gdyby poszło źle. Maile wychodzą prostą angielszczyzną pisaną dla osób, dla których to nie jest język ojczysty, z islandzkim powitaniem i podpisem. A kontekst, który faktycznie decyduje, do kogo pisać (kto jest właścicielem której sieci i który oddział robi zakupy) nie siedzi w żadnej bazie. Jest na stronach samych firm, jeśli w ogóle gdziekolwiek.\n\nProwadziłem to sam, obok wszystkiego innego. Cokolwiek, co wymagałoby ode mnie siedzenia przy klawiaturze o 10 rano we wtorek, poległoby w pierwszym zajętym tygodniu.",
    myRole:
      "Jedyny wykonawca. Żadnych deweloperów przy tym.\n\nZaprojektowałem pipeline i go napisałem. Przejście discovery i scrapingu, weryfikację i etykietę pewności przy każdym adresie, model scoringowy, który przypisuje każdej firmie poziom (tier), oraz reguły wysyłki: limity na domenę, dzienny wolumen, rotację poziomów, bramkowanie godzinami pracy i dniami ustawowo wolnymi. Schemat kolejki i sekwencja trzech kontaktów są moje.\n\nCodzienne uruchomienie to zaplanowane zadanie agenta, które napisałem i ciągle przepisywałem. Czyta kolejkę, wybiera firmy na dany dzień, wyszukuje jeden konkretny haczyk do każdego maila, pisze je, wysyła, sprawdza odbicia i zapisuje log tego, co zrobiło i dlaczego. Napisałem reguły, którymi się kieruje, i poprawiałem je mniej więcej co tydzień, w miarę jak znajdowało nowe sposoby, żeby się mylić.\n\nKażda odpowiedź była moja. Silnik nigdy nikomu nie odpisywał. Oznaczał odpowiedź, a ja odpisywałem osobiście i właśnie tak dowiadywałem się, co robi źle.",
    decisions: [
      {
        decision:
          "Każdy adres zostaje znaleziony na prawdziwej stronie i nosi uczciwą etykietę pewności: SCRAPED, SMTP_VALID, CATCH_ALL, DNS_VERIFIED, VERIFIED, aż po CONSTRUCTED. Nic nie wchodzi do kolejki jako nieoznaczone zgadywanie.",
        why: "Odbicia to najtańszy sposób, żeby zniszczyć domenę wysyłkową, a zgadnięty adres imie@firma to odbicie z dodatkowymi krokami. Oznaczanie pewności zmienia też zachowanie dalej w przepływie. Silnik może wybrać zweryfikowaną skrzynkę ogólną zamiast zescrapowanego adresu osobowego, zamiast traktować je jednakowo.",
        rejected:
          "Konstruowanie adresów ze wzorców albo kupienie listy. Jedno i drugie daje w jedno popołudnie dużo większą bazę, a zgadywanie ze wzorca działa wystarczająco często, żeby kusić.",
        tradeoff:
          "Uczciwa baza jest mniejsza niż rynek. Z 811 wierszy, które do niej weszły, 427 pochodzi ze strony, którą faktycznie mogłem przeczytać, a tylko 89 miało za sobą osobę decyzyjną z nazwiska. Cztery adresy zostały skonstruowane i noszą tę etykietę, więc nic dalej nie traktuje ich jak prawdziwych. Przejście weryfikacyjne jest też wolne: islandzkie serwery pocztowe blokują adresy IP chmurowych sandboksów, więc sprawdzenie SMTP musi działać lokalnie, a około 95 wierszy wciąż opierało się wyłącznie na dowodach z DNS, kiedy ruszyła wysyłka.",
      },
      {
        decision:
          "Twardy sufit trzech maili na domenę odbiorcy, na zawsze, do tego pięć nowych firm dziennie i nie więcej niż dwie z tego samego poziomu w jednej paczce.",
        why: "Awaria, przed którą się zabezpieczałem, to nie jeden zły mail. To wolumen skupiony na kilku domenach odbiorców. Sieć z kilkunastoma lokalizacjami może wyglądać jak kilkanaście szans sprzedażowych, a i tak być jednym serwerem pocztowym, który wyrabia sobie jedną opinię o mnie. Ogranicz domenę i to się nie zdarzy, niezależnie od tego, jak posortowana jest kolejka.",
        rejected:
          "Sekwencje per kontakt bez sufitu na poziomie domeny, czyli to, co domyślnie robi większość narzędzi do wysyłki. Jest prostsze i wysyła znacznie więcej poczty.",
        tradeoff:
          "To odcięło mnie od prawdziwych leadów. Jedna grupa hotelowa miała w kolejce kilkanaście wierszy, wszystkie za jednym wspólnym adresem, i kiedy ta domena dobiła do trzech, każdy z nich stał się trwale nieosiągalny przez silnik. Tak samo dział zakupów grupy supermarketów i szpital. Nadal uważam, że to właściwy limit, ale koszt był konkretny.",
      },
      {
        decision:
          "Oceniać firmy po tym, ile realnie mogłyby zużyć, a nie po tym, jak łatwo do nich dotrzeć, i przerabiać kolejkę ściśle od góry. Poziom decyduje też o tym, o co proszę. Szczyt listy dostaje ofertę wizyty osobistej, cała reszta dostaje link.",
        why: "Hurtownik zaopatrujący całą branżę hotelarsko-gastronomiczną i pojedyncza kawiarnia to po jednym wierszu w arkuszu i nic podobnego pod względem wartości. Sortowanie po szacowanym wolumenie sprawiło, że pierwsze tygodnie wysyłki poszły w firmy, gdzie jedno „tak” obejmuje setki lokalizacji.",
        rejected:
          "Przerabianie listy płasko albo sortowanie po jakości kontaktu, żeby łatwo osiągalne firmy szły pierwsze. To daje dużo ładniej wyglądający wskaźnik odbić i dużo gorszy pipeline.",
        tradeoff:
          "Górne poziomy wyczerpują się szybko. Pierwsza lista priorytetowa skończyła się w jakieś trzy tygodnie. Zaimportowałem resztę bazy, a nowe górne poziomy w ciągu kolejnego tygodnia zostały skontaktowane, zablokowane limitem albo same odpowiedziały. Potem dzienna paczka czerpała z małych firm, gdzie zescrapowany adres osobowy odbijał się niemal za każdym razem. Im dłużej silnik działał, tym wolniej wypracowywał jedną użyteczną rozmowę, zgodnie z założeniem.",
      },
      {
        decision:
          "Usunąć bramkę akceptacji przez człowieka. Wersje robocze przestały czekać w vaulcie na moje „wyślij”, a codzienne uruchomienie wychodziło samo w godzinach pracy.",
        why: "To bramka zabijała kampanię. Wersje robocze piętrzyły się niezaakceptowane, kolejka stawała na całe dni, a rytm, który działa tylko wtedy, gdy mam wolny poranek, nie jest rytmem. Cały sens polegał na outreachu, który przetrwa zajęty tydzień.",
        rejected:
          "Zostawienie kroku z przeglądem i po prostu większa dyscyplina. Już udowodniłem, że jej nie mam.",
        tradeoff:
          "To decyzja, której najtrudniej mi bronić. Bez bramki nic nie sprawdza tekstu, zanim dotrze on do prawdziwej firmy. Jedna paczka poszła ze zdaniem, że dostarczamy kompostowalne kubki islandzkim uniwersytetom, czego nie mogłem poprzeć. To dokładnie ten rodzaj rzeczy, który człowiek wyłapałby w pięć sekund. Automatyczny przegląd znalazł to po fakcie, czyli za późno.",
      },
      {
        decision:
          "Dać uruchomieniu krok samo-przeglądu. Po wysyłce audytuje własne maile pod kątem reguł pisania i proponuje nowe reguły, gdy znajdzie naruszenie.",
        why: "Reguły tekstu nie są stałe. Każda paczka czegoś mnie nauczyła. Haczyk, który wyciągał wniosek za czytelnika. Wezwanie do działania obiecujące coś, co oferujemy dopiero po odpowiedzi. Zapisywanie tych lekcji z powrotem w regułach to jedyny sposób, żeby następna paczka była lepsza, a nie inaczej zła.",
        rejected:
          "Stały szablon ze zmiennymi polami. Spójny i bezpieczny, i produkuje maila, który od pierwszej linijki czyta się jak masówka. Na rynku, gdzie kupujący rozmawiają ze sobą, to drogo kosztuje.",
        tradeoff:
          "Audytuje po wysyłce, więc każde naruszenie, które wyłapie, siedzi już w czyjejś skrzynce. No i zbiór reguł rośnie. To, co zaczęło się jako strona wskazówek o tonie, stało się długą listą konkretnych zakazów, czyli większą powierzchnią do tego, żeby uruchomienie odczytało coś źle. Wybrałem uczenie się po fakcie zamiast nieuczenia się w ogóle.",
      },
    ],
    build:
      "Jakość adresów była pierwsza, bo wszystko dalej w przepływie ją dziedziczy. Discovery po kategoriach, zaczynając od hurtowni i central sieci, w dół aż do pojedynczych kawiarni. Potem przejście scrapingowe po stronach samych firm. Potem weryfikacja i etykieta pewności przy każdym adresie. Dopiero po tym cokolwiek dostawało punktację. Kolejka zbudowana na zgadniętych adresach zatrułaby domenę, zanim jakiekolwiek zabezpieczenie miałoby znaczenie.\n\nGotowa baza miała 811 kontaktów, w tym 89 osób decyzyjnych z nazwiska. Trafiła do kolejki, którą mogłem przeczytać własnymi oczami. Zwykła tabela markdown w moim vaulcie notatek, jeden wiersz na firmę, z poziomem, oboma adresami i bieżącym statusem. Każdy kontakt dopisuje się do niej: wysłane, odbite, odpowiedź, anulowane, limit wyczerpany. Ten wybór dotyczył zaufania bardziej niż narzędzi. Kiedy silnik twierdził, że się z kimś skontaktował, chciałem móc to sprawdzić wzrokiem.\n\nZabezpieczenia weszły przed sekwencją, która miała z nich korzystać. Trzy maile na domenę odbiorcy w całej historii, pięć nowych firm dziennie, nie więcej niż dwie z jednego poziomu na paczkę, wyłącznie godziny pracy i lista pomijanych islandzkich dni ustawowo wolnych. Ochrona przed podwójną wysyłką skończyła się na trzech warstwach, z których każda musi przepuścić wysyłkę: trwała blokada każdego adresu oznaczonego BOUNCED plus limit na domenę, status w wierszu kolejki oraz pliki wersji roboczych na dysku jako źródło prawdy. Ta trzecia warstwa istnieje z powodu jednego konkretnego odkrycia. Integracja z Gmailem, której używałem, działa po IMAP i nigdy nic nie zwraca dla folderu Wysłane, więc skrzynka nie powie ci, co już wysłałeś. Wersje robocze powiedzą.\n\nDo tego sekwencja trzech kontaktów. Pierwszy mail do osoby z nazwiska. Osobne podejście do ogólnej skrzynki firmy, napisane z innej strony. I jeden follow-up cztery dni później, ograniczony do sześćdziesięciu słów, który nigdy nie jest drugą ofertą.\n\nObsługa odbić jest wpięta prosto w pętlę wysyłki. Każda paczka jest sprawdzana pod kątem twardych błędów zaraz po wysłaniu, plus przegląd wstecz za poprzedni tydzień, żeby wyłapać te opóźnione. Odbicie oznacza adres jako martwy, więc nigdy nie jest ponawiany, a mail jest raz wysyłany ponownie na skrzynkę ogólną znalezioną na stronie kontaktowej firmy. 11 czerwca wszystkie pięć adresów osobowych się odbiło, a wszystkie pięć skrzynek ogólnych przyjęło paczkę.\n\nWykrywanie odpowiedzi weszło jako ostatnie. To był błąd i jeszcze do niego wrócę.\n\nZadanie zarchiwizowałem w lipcu, a jego reguły zachowałem jako spisany playbook.",
    evals:
      "Powiem wprost, co jest zmierzone, a co nie. Nie ma tu liczby dotyczącej dostarczalności. Nigdy nie zrobiłem testu na skrzynkach kontrolnych (seed inbox) ani nie wyciągnąłem danych postmaster od dostawcy, więc każde twierdzenie o trafianiu do skrzynki odbiorczej byłoby wnioskowaniem z odpowiedzi, a odpowiedzi to nie to samo co trafienie.\n\nMam za to zapis operacyjny i to szczegółowy. Każda wysyłka jest tego samego dnia sprawdzana pod kątem twardego błędu, a za nią idzie przegląd wsteczny na opóźnione odbicia. Każde odbicie jest albo rozwiązane przez znalezienie działającej skrzynki, albo zapisane jako pozbawione alternatywy: tak było z jedną marką kawy, której i adres osobowy, i skrzynka ogólna były martwe. Pozostały limit każdej domeny jest śledzony. Więc kiedy mówię, że domena pozostała zdrowa, mam na myśli dokładnie to: odbicia były wyłapywane i nigdy nie powtarzane pod martwy adres, żadna domena odbiorcy nie dostała czwartego maila, a w ostatnim tygodniu wysyłki poczta nadal była dostarczana i odpowiadano na nią. Trzy nowe odpowiedzi od ludzi przyszły z wysyłek z 16 czerwca. To wskaźnik zastępczy, nie metryka.\n\nTekst przechodził przegląd przez człowieka, co jest jedynym uczciwym sposobem oceny cold maila. Każdą odpowiedź czytałem sam i sam na nią odpisywałem, więc bezpośrednio widziałem, co trafiało, a co czytało się jak masówka. Automatyczny samo-przegląd to drugie przejście pod kątem spisanych reguł i faktycznie wyłapywał prawdziwe problemy. Haczyk, który mówił firmie, co ma wywnioskować o własnej marce. Niepoparte twierdzenie o kliencie uniwersyteckim. Pauzy (em-dash), których zakazywały reguły. Wszystkie wyłapał po wysłaniu maili.\n\nTest, na którym zależy mi najbardziej, jest negatywny i to ten, który oblałem. System nigdy nie może wysłać drugiego maila do firmy, która już odmówiła. Wysłał. Sprzedawca elektroniki odmówił 14 maja, moje wykrywanie odpowiedzi tego nie zobaczyło i w kolejnym tygodniu poszły do nich jeszcze dwa maile. To najczytelniejszy sygnał w całym projekcie i nie jest dla mnie pochlebny.",
    limitations:
      "Wykrywanie odpowiedzi było najsłabszą częścią tej budowy i psuło się na trzy różne sposoby. Zapytania do skrzynki filtrowane po dacie po cichu nie zwracały nic, podczas gdy odpowiedzi leżały tuż obok w skrzynce, więc uruchomienie raportowało czysty przegląd i było w błędzie. Jedna odpowiedź przyszła od współpracownika osoby, do której pisałem, z tej samej firmy, i nie pasowała do adresu, na którym opierało się sprawdzenie. Inna przyszła z zupełnie innej domeny niż ta, na którą wysłałem. Każdą znalazłem ręcznie, kilka dni za późno. Jeden ciepły lead proszący o fizyczną próbkę i cenę czekał przez to bez odpowiedzi dwanaście dni.\n\nTrzymanie kolejki jako tabeli markdown było słuszne dla zaufania i błędne we wszystkim innym. Urosła do 930 linii, kolumna statusu skończyła z kilkoma zdarzeniami sklejonymi w jedną komórkę, a późniejsza partia importów dodała kolumny, które przesunęły daty w kolejce poza pozycję, w którą patrzył parser. Uruchomienie odczytało to źle, zaraportowało, że nic nie jest do zrobienia, i przegapiło zaległość ośmiu follow-upów. To miejsce dla bazy danych z prawdziwymi kolumnami i gdybym brał to jeszcze raz na warsztat, przeniósłbym ją tam w pierwszej kolejności.\n\nPostawienie na zescrapowane adresy osobowe było złym zakładem na małym końcu rynku. W niektóre dni cztery albo pięć z pięciu nowych adresów osobowych odbiło się przy pierwszej wysyłce, podczas gdy skrzynka ogólna przyjęła pocztę bez marudzenia. Zweryfikowana skrzynka ogólna przez cały czas wykonywała właściwą robotę i dla wszystkiego poniżej najwyższych poziomów powinienem był wysyłać najpierw tam, zamiast marnować pierwszy kontakt na martwy adres.\n\nHarmonogram też był bardziej miękki, niż wygląda na papierze. Jedno uruchomienie wystartowało w godzinach pracy, za długo parsowało kolejkę o rozmiarze 140 KB i wysłało o 18:54. Zapisałem odchylenie w logu, zamiast udawać, że okno zostało dotrzymane.\n\nI uczciwy nagłówek: żaden kontrakt nie został zamknięty, gdy silnik działał. Wyprodukował zakwalifikowane rozmowy i umówione spotkanie. Zamiana ich na przychód była ręczną robotą sprzedażową i taka pozostała.\n\nCo bym zmienił, po kolei: wykrywanie odpowiedzi zbudowane przed pierwszą wysyłką, a nie po niej; kolejka w Postgresie; i prawdziwy odczyt dostarczalności przed skalowaniem wolumenu zamiast wnioskowania z logów odbić. Pierwsza z tych trzech rzeczy jest zrobiona. Od września 2026 program sprawdza skrzynkę przed każdą wysyłką i odmawia, kiedy ktokolwiek z tej firmy już odpowiedział.",
    results:
      "Wysyłał w dni robocze od 11 maja do 19 czerwca 2026 roku, po pięć nowych firm dziennie, z jednej skrzynki, bez domen jednorazowych i bez kupionych list. Nie szło gładko przez cały czas. Pierwsza lista priorytetowa wyschła po jakichś trzech tygodniach i kampania stała bezczynnie przez pięć dni roboczych, aż zaimportowałem resztę bazy, a potem nadrobiłem lukę paczką piętnastu maili.\n\nWyciągnął kilka prawdziwych rozmów zakupowych. Spa geotermalne poprosiło o fizyczną próbkę i pełną cenę w ISK wraz z podatkiem i wysyłką oraz umówiło spotkanie, które później przełożyło. Ogólnokrajowy operator sieci fast foodów odpisał z miesięcznym wolumenem w kartonach i poprosił o wycenę. Siłownia poprosiła o wycenę dla swoich punktów z kawą i smoothie. Produkował też czyste odmowy, które cenię bardziej, niż się spodziewałem. Firma, która mówi, że używa szklanek wielorazowych, zamyka wiersz, zamiast zostawiać go otwartym na zawsze.\n\nSkrzynka nadawcza dalej dostarczała. W logu uruchomień nigdzie nie pojawia się blokada od dostawcy. Błędy, które tam są, leżą po stronie odbiorcy: złe adresy, jeden serwer pocztowy odbiorcy z przekroczonym czasem oczekiwania, jedna skrzynka ogólna, która okazała się adresem no-reply.\n\nW czerwcu świadomie wyłączyłem codzienne wysyłki. Poziomy o wysokiej wartości były wyczerpane albo zablokowane limitem domeny, paczki czerpały z małych firm o niepewnych adresach, a żywa robota przeniosła się z wysyłania na odpowiadanie. Zarchiwizowałem zadanie w lipcu. Tym, co przetrwało, jest playbook: warstwy ochronne, obsługa odbić i autoodpowiedzi o nieobecności, wykrywanie odpowiedzi i logika follow-upów, zebrane w dokument, który mogę skierować na inny produkt i inny rynek. To jest ta część, którą nazwałbym aktywem. Kampania kubkowa była jednym jego zastosowaniem.",
    principle:
      "Części tego systemu, które bym zachował, to te, które mówią „nie”. Limit na domenę, blokada martwego adresu, limit na poziom, pomijanie dni wolnych. Żadna z nich nie wysyła maila. Każda z nich jednego zatrzymuje.\n\nNa tak małym rynku to nie leady są dobrem rzadkim. Są nim drugie szanse, a nie ma drugiej domeny, na którą można się przenieść, gdy pierwsza przestaje dostarczać. Więc hamulce muszą istnieć przed silnikiem.\n\nTę kolejność dobrze ustawiłem przy wysyłaniu i źle przy słuchaniu. Wykrywanie odpowiedzi zbudowałem jako ostatnie i to ono pozwoliło, żeby firma, która już powiedziała mi „nie”, dostała jeszcze dwa maile.",
    stack: [
      "Python",
      "Residential/SERP scraping proxy with web-unlocker",
      "Email verification",
      "Scheduled task runner",
    ],
  },
  {
    slug: "ai-ad-creative-trust-pipeline",
    title: "Dlaczego moje kreacje reklamowe z AI przestały wyglądać sztucznie",
    resultsPreview:
      "Moje pierwsze kreacje reklamowe z AI wyglądały jak z AI, a kolejne losowania promptu nigdy tego nie naprawiały. Naprawił to krok researchu postawiony przed modelem obrazu: brief marki ściągnięty z działającej strony, uszeregowana lista tego, czego kupujący naprawdę się boi, i świadoma decyzja o tym, co ta konkretna grupa odbiorców odbiera jako wiarygodne. Po tym szkice wychodziły używalne, a ta sama procedura wyprodukowała zestawy kreacji dla trzech moich własnych przedsięwzięć: po islandzku, polsku i angielsku. Czego nie mogę dać, to danych o skuteczności.",
    problem:
      "Pierwsza partia, którą wygenerowałem, wyglądała jak z AI. Skóra zbyt gładka, światło zbyt równe, ktoś uśmiechnięty do aparatu, którego nikt nie trzymał. Technicznie z tymi obrazami nie było nic nie tak. Po prostu nie czytało się ich jako prawdziwych, a reklama, która wygląda na sztuczną, mówi czytelnikowi, że firma stojąca za nią też nie jest prawdziwa.\n\nWięc losowałem od nowa. Nowy prompt, nowy seed, czasem inny model. Obrazy robiły się ładniejsze. Nie robiły się bardziej wiarygodne.\n\nWtedy zauważyłem, że przed wpisaniem promptu nie zdecydowałem niczego. Ani dla kogo jest ta reklama, ani czego ten ktoś się obawia, ani co taka osoba odbiera jako uczciwe. Podawałem modelowi pusty brief, a potem miałem do niego pretensje, że lukę wypełnia zdjęciami ze stocka.\n\nTo problem briefu. Ponowne pytanie modelu nie naprawia problemu briefu.",
    context:
      "To było dla moich własnych przedsięwzięć, nie dla klienta, któremu mógłbym wystawić fakturę za fotografa. Usługi złotej rączki w Reykjavíku, przedsięwzięcie poligraficzne sprzedające kubki z nadrukiem islandzkim kawiarniom i agencja internetowa sprzedająca polskim fachowcom w Norwegii i na pozostałych rynkach nordyckich. Łącznie: reklamy po islandzku, polsku i angielsku.\n\nZero budżetu na design i zero biblioteki zdjęć, więc każdy obraz trzeba było wygenerować. Generowanie kosztuje, co wyklucza działanie siłowe. A po drugiej stronie są kupujący, właściciele małych firm i najemcy mieszkań, którzy widzą mnóstwo reklam i wyrobili sobie oko na te nieprawdziwe.\n\nModel też ma twarde ograniczenia. Renderuje niezawodnie dwa bloki tekstu, a powyżej zaczyna je zlewać albo dublować. Islandzki musi zostać przy paru słowach na blok tekstu, bo inaczej się dubluje. I nie potrafi czysto odtworzyć logo firmy, co ma znaczenie, kiedy każda reklama go potrzebuje.",
    myRole:
      "Zbudowałem to w całości. Spisaną procedurę, z której działa pipeline, Pythona wołającego API obrazu, metodę doboru odbiorców i profilu zaufania, rubrykę do oceny tekstów, checklistę QC, plik z wnioskami. Bez podwykonawców, bez grafika.\n\nJestem też ostatnią bramką. Każdy wygenerowany obraz oceniam ja: publikuj, popraw albo odrzuć, a kiedy któryś odrzucam, zapisuję dlaczego, w formie, z której skorzysta kolejny przebieg. Ta część celowo nie jest zautomatyzowana.\n\nCzego nie zbudowałem, to modelu obrazu ani platformy reklamowej. Zbudowałem proces wokół nich. Przy jednym zestawie wielorynkowym produkcja przeniosła się później w większości z generowania do edytowalnego projektu warstwowego i tam raczej składałem i klonowałem układ per rynek, niż pisałem prompty.",
    decisions: [
      {
        decision:
          "Postawić przed generowaniem stały krok researchu. Żaden prompt nie powstaje, dopóki nie ma briefu marki ściągniętego z działającej strony, profilu klienta z uszeregowanymi bolączkami i nazwanego wizualnego profilu zaufania.",
        why: "Moje pierwsze reklamy nie zadziałały z powodu, którego żadne przepisanie promptu nie dotyka. Nie zdecydowałem, dla kogo jest reklama ani co ta osoba odbiera jako wiarygodne, więc model wypełnił lukę swoimi ustawieniami domyślnymi, a te domyślne to zdjęcia ze stocka. Zdecydowanie tych rzeczy najpierw jest tym, co zamienia mglisty prompt w konkretny. Kolory marki wychodzą z działającego CSS jako dokładne wartości hex, a nie z mojej pamięci o tym, jakiego mniej więcej koloru jest strona. Kolor „prawie taki sam” to jedna z rzeczy, przez które reklama wygląda, jakby przyszła skądinąd.",
        rejected:
          "Losować prompt na modelu dalej, aż coś będzie wyglądać dobrze. To oczywista droga i tak właśnie robiłem na początku.",
        tradeoff:
          "Realny czas na research, zanim powstanie choć jeden obraz. Przy grafice na jeden raz to absurdalny narzut i całość pomijam. Ten koszt zarabia na siebie dopiero wtedy, gdy kreacja ma trafić przed płacącą publiczność.",
      },
      {
        decision:
          "Traktować styl fotografii jako decyzję przypisaną do odbiorcy: pięć nazwanych profili z jawnie wypisanymi zabójcami zaufania, wybieranych zanim powstanie jakikolwiek prompt.",
        why: "Styl, który sprawia, że kupujący B2B ci ufa, u lokalnego kupującego B2C budzi podejrzenia. Czyste studyjne światło czyta się jako kompetencja dla kogoś, kto podpisuje umowę z dostawcą, a jako coś drogiego i bezosobowego dla najemcy, który decyduje, kogo wpuścić do swojego mieszkania. Więc profil wybiera się świadomie, a potem on ogranicza każde słowo promptu.",
        rejected:
          "Jeden styl firmowy do wszystkiego, dopieszczony tak, żeby wyglądał jak najlepiej. Prościej to prowadzić, a efekty wyglądają spójniej obok siebie.",
        tradeoff:
          "Przy usługach lokalnych pipeline celowo produkuje gorsze zdjęcie. Niedoskonałe kadrowanie, prawdziwy bałagan, ostre światło z góry, nikt nie patrzy w obiektyw. Takie obrazy wyglądają słabo obok wygładzonego. Wciąż muszę się powstrzymywać przed ich porządkowaniem.",
      },
      {
        decision:
          "Ocenić tekst według stałej rubryki, zanim cokolwiek się wygeneruje, i zaczynać od problemu czytelnika, a nie od oferty.",
        why: "Obraz jest pochodną komunikatu. Jeśli nagłówek to hasło o korzyści, które mógł napisać dowolny konkurent, żadna dawka fotorealizmu go nie uratuje. Ocenianie wymusza jedną nazwaną bolączkę, jeden wyzwalacz i jedno działanie na reklamę, i powstrzymuje mnie przed wypuszczeniem pierwszej linijki, która brzmiała nieźle. W zestawie norweskim trzy haki oparte na bólu i stracie dostały 26, 27 i 28 na 35, przy 21 dla haka prowadzonego ofertą, i ten prowadzony ofertą został odrzucony.",
        rejected:
          "Napisać nagłówek, który dobrze się czyta, i iść prosto do generowania. Szybciej, i tak właśnie działały moje wczesne reklamy.",
        tradeoff:
          "Rubryka jest moja i to ja ją stosuję. Kupuje spójność i podłogę pod gorsze dni. Nie kupuje prawdy rynkowej. Wysoka ocena to moja własna opinia, starannie zapisana. To nie jest kliknięcie.",
      },
      {
        decision:
          "Zostawić człowieka jako ostateczną bramkę selekcji i zamieniać każde odrzucenie w spisaną regułę w pliku z wnioskami, który kolejny przebieg czyta, zanim napisze prompt.",
        why: "Generowanie fotorealistyczne zawodzi w sposób oczywisty dla człowieka i niewygodny do opisania z góry. Pas koloru, który wyszedł gradientem zamiast jednolitą plamą. Podpis, który model zdublował. Cudzysłowy, którymi w prompcie otoczyłem tekst, a które wylądowały wydrukowane na obrazie. Odrzucenie obrazu jest łatwe. To powód jest tą częścią wartą zachowania, a siedząc w mojej głowie nie jest wart nic, więc trafia do pliku jako reguła promptu wraz z wyzwalaczem i poprawką.",
        rejected:
          "Kazać modelowi oceniać i wybierać własne wyjście. Kuszące, bo wyjęłoby mnie z pętli całkowicie.",
        tradeoff:
          "Nie skaluje się poza mnie, a plik koduje mój gust, łącznie z tym, gdziekolwiek mój gust jest zły. Każdy przyszły przebieg to dziedziczy. Poszedłem na ten kompromis, bo błędy, na których mi zależy, to te, których model nie oznacza we własnej pracy.",
      },
    ],
    build:
      "Pierwszą rzeczą, którą wypuściłem, nie był obraz. Była nią kolejność działań, bo to kolejność naprawia wynik. Każdy krok ogranicza następny. Nie wybierzesz stylu fotografii, zanim nie wiesz, kto kupuje, i nie napiszesz używalnego promptu, zanim nie wybierzesz stylu. Przeskok prosto do promptu to właśnie to, co dało tamtą sztucznie wyglądającą partię.\n\nWięc przebieg zaczyna się na działającej stronie klienta. Nazwa marki, oferta, ton, faktyczne wezwanie do działania i dokładne wartości hex wyciągnięte z wyrenderowanego CSS, a nie zgadnięte ze zrzutu ekranu. Potem profil klienta: kim jest, co dzieje się w jego życiu teraz, przez co tego potrzebuje, jego bolączki uszeregowane według natężenia i obiekcje, które powstrzymują go przed kliknięciem. Potem wizualny profil zaufania: krótki spisany brief nazywający styl fotografii, sygnały zaufania do uwzględnienia i zabójców zaufania do uniknięcia.\n\nNastępny jest tekst, a dopiero potem format kreacji. Jedna bolączka, jeden wyzwalacz emocjonalny, jedno działanie na reklamę. Format decyduje o kompozycji, zanim powstanie prompt, więc wiem, czy generuję główne ujęcie z jednolitym pasem koloru, porównanie obok siebie, samą liczbę na płaskim tle, czy zdjęcie natywne dla feedu bez żadnego tekstu. Generowanie idzie w proporcjach, których chce dane miejsce docelowe, a kluczowy tekst zostaje w bezpiecznym obszarze, żeby platforma go nie przycięła.\n\nLogo to celowo osobny krok. Model nie odtworzy go czysto, więc reklama generuje się bez niego, a logo wchodzi później, albo przez edycję obrazu, albo wstawione ręcznie z dokładnym przesunięciem w pikselach, kiedy musi się zgadzać.\n\nPotem dwa kroki, które robią z tego pipeline zamiast sesji. Checklista QC obejmująca czytelność tekstu w rozmiarze telefonu, wierność kolorów marki, strefy bezpieczne i oczywiste artefakty generowania. I pętla zwrotna: oceniam każdy obraz, a każde odrzucenie zapisuje się w pliku z wnioskami jako reguła z wyzwalaczem i poprawką. Procedura mówi, żeby przeczytać ten plik przed napisaniem choćby jednego promptu. Powtarzalna praca dostaje zapisany dokument systemu marki, więc krok researchu nie jest za każdym razem powtarzany od zera.",
    evals:
      "Nie ma tu żadnej liczby o klikalności i nie zamierzam jej wymyślać. Mam jedno porównanie przed–po, które sam obserwowałem, jeden zastępczy wskaźnik operacyjny i rubrykę, co do której powinienem być szczery.\n\nTo porównanie przed–po mnie przekonało. Ten sam produkt, ten sam ja, promptowanie na zimno kontra przejście procedury. Na zimno generowałem i wyrzucałem wyniki. Przez pipeline szkice wychodziły używalne. To moja własna ocena tego, co używalne, zastosowana do obu stron, a różnica nie była subtelna. Nigdy nie policzyłem generacji po żadnej ze stron, więc nie podam proporcji.\n\nZastępczym wskaźnikiem operacyjnym jest plik z wnioskami. Rośnie tylko wtedy, gdy coś zawiodło i zrozumiałem dlaczego, więc reguły w nim są dowodem, że konkretne tryby awarii zostały zdiagnozowane, a nie obchodzone kolejnym losowaniem. Prawdziwe wpisy: wstaw kod hex bezpośrednio przed słowem oznaczającym kolor; napisz, że pas jest całkowicie płaski i nieprzezroczysty, bez przezroczystości i bez gradientu; nie otaczaj tekstu na obrazie cudzysłowami, bo czasem drukują się dosłownie; trzymaj islandzki przy paru słowach na blok. Polskie znaki diakrytyczne okazały się renderować poprawnie, co też warto było zapisać. Każdy wpis istnieje, bo najpierw jakiś obraz wyszedł źle. To też krótki plik i większość powstała w jednej sesji, więc to wczesny dowód, a nie ich zbiór.\n\nRubryka do oceny tekstów to uczciwe punktowanie, nie dowód rynkowy. Siedem wymiarów na trzydzieści pięć, stosowane przeze mnie, z progiem zaliczenia. W zestawie norweskim haki oparte na bólu i stracie dostały od 26 do 28, a hak prowadzony ofertą dostał 21 i został odrzucony. To mechanizm spójności i spisany zapis mojego rozumowania. To nie dowód, że odbiorcy się zgodzili.\n\nJedyny test, który może przeprowadzić ktokolwiek inny, to sprawdzenie samowystarczalności: zasłoń podpis i zobacz, czy obraz nadal mówi, co jest nie tak. Dekoracyjny mockup telefonu z ładnym nagłówkiem o korzyści go nie przechodzi. Podzielony kadr pokazujący tego samego fachowca bez strony i ze stroną go przechodzi. To sprawdzenie zabiło koncept, który moim zdaniem wyglądał dobrze, i jest teraz stałą regułą.\n\nCzego nie mogę twierdzić, to skuteczności. Część tych zestawów kreacji działała na Meta, kiedy ostatnio sprawdzałem konto reklamowe, a struktura per kraj jest zbudowana i wstrzymana. Nigdy nie przeprowadziłem opłaconego bezpośredniego porównania między kreacją z pipeline'u a kreacją promptowaną na zimno, więc nie mam liczby popartej wydatkiem.",
    limitations:
      "Uczciwy sufit to ten powyżej. Brak danych o skuteczności. Poprawiłem sposób, w jaki powstaje kreacja, i nigdy nie udowodniłem, że zarobiła pieniądze.\n\nWiększe niedopatrzenie to, co stało się po skończeniu kreacji. Potanienie kreacji nie sprawiło, że szybciej uruchamiałem kampanie. Przesunęło kolejkę. Mój własny cotygodniowy raport systemowy zgłaszał te same dziewięć skończonych, niewdrożonych kreacji w dziesięciu kolejnych raportach, a w pełni zbudowana struktura reklamowa per kraj na sześciu rynkach, z gorącym, ciepłym i zimnym poziomem odbiorców, nadal stoi w większości wstrzymana. Wąskim gardłem nigdy nie było generowanie. Rozwiązałem tę część, która mnie interesowała, a nie tę, która blokowała.\n\nCo gorsza, moje śledzenie tego zaległego stosu było błędne. Kiedy w końcu sprawdziłem konto reklamowe na żywo, zamiast ufać swoim notatkom, część tego zestawu działała już od jakiegoś czasu. Więc raport, który zbudowałem, żeby wyłapywać utknięte prace, sam przez tygodnie powtarzał nieaktualne twierdzenie.\n\nKształt wyjścia jest zły do pracy z wariantami. Wygenerowana reklama to płaski obraz, więc zmiana jednej linijki zlokalizowanego tekstu albo ceny oznacza generowanie od nowa i nadzieję, że reszta przetrwa. Do zestawu per rynek to było złe narzędzie i ta produkcja przeniosła się do edytowalnego projektu warstwowego, gdzie każdy element da się przesunąć niezależnie, a jeden wzorzec klonuje się per kraj. Teraz sięgnąłbym po to wcześniej, a generowanie zostawił na zdjęcie pod spodem.\n\nRenderowanie tekstu nadal jest twardym ograniczeniem. Dwa bloki tekstu to praktyczne maksimum, a ciągi muszą być krótkie. Kiedy tekst naprawdę ma znaczenie, generuję bez niego i wstawiam go programowo.\n\nNie nadaje się do druku. Próbowałem składać wygenerowane elementy w pracach do druku i wyniki były jakości webowej, więc mam teraz dla siebie stałą regułę, żeby nie iść tą drogą, tylko zdobyć na starcie jedno wizualne odniesienie.\n\nI całość opiera się na tym, jak odczytam odbiorcę. Wybierz zły profil zaufania, a pipeline pewny siebie wyprodukuje bardzo spójny zestaw źle wyglądających reklam, szybciej niż wcześniej. Nic w nim tego nie wyłapie oprócz mnie.",
    results:
      "Pipeline istnieje jako spisana procedura i działa od początku do końca. Wyprodukował zestawy kreacji dla trzech moich własnych przedsięwzięć: usług złotej rączki, kampanii kubków z nadrukiem i agencji internetowej sprzedającej na rynkach nordyckich i w Polsce. Trzy języki, z kolorami marki wziętymi z działającej strony zamiast przybliżonymi.\n\nZmianę czuję na poziomie szkicu. Wcześniej sesja oznaczała stos ładnych obrazów, pod którymi nie podpisałbym się własnym nazwiskiem. Teraz szkice są zwykle czymś, co bym uruchomił, a kiedy któryś jest zły, potrafię zwykle powiedzieć, który wcześniejszy krok wyprodukował tę złą rzecz.\n\nCzęść kreacji z kampanii kubkowej była aktywna na Meta przy ostatnim sprawdzeniu. Zestaw dla usług złotej rączki stoi wstrzymany razem z przedsięwzięciem. Reszta leżała skończona przez tygodnie, i to jest prawdziwy wynik, w dodatku nie pochlebny. Ograniczenie przesunęło się z tego, czy potrafię wyprodukować używalną reklamę, na to, czy ją uruchomię. Tylko to pierwsze kiedykolwiek było problemem technicznym.",
    principle:
      "Model generatywny odpowiada na taki brief, jaki potrafi wywnioskować, a jeśli niczego nie zdecydowałeś, decyduje za ciebie. Moje pierwsze reklamy wyglądały sztucznie, bo jedyną instrukcją w nich było zrób reklamę, a uczciwe odczytanie tego przez model to zdjęcia ze stocka. Kiedy sam podjąłem decyzje, które on podejmował domyślnie, ten sam model wyprodukował pracę, którą bym uruchomił.\n\nDrugiej połowy uczyłem się powoli. Potanienie drogiego kroku nie rusza tego, co naprawdę stało w miejscu. Pokazuje ci, gdzie była prawdziwa kolejka.",
    stack: [
      "Python",
      "Generative image model (photoreal)",
      "Site scraping for brand context",
      "ICP + visual trust profile method",
      "Human art-direction selection gate",
      "Meta ads",
    ],
  },
  {
    slug: "photo-to-3d-site-pipeline",
    title: "Starter 3D sterowany przewijaniem i specyfikacja, dzięki której da się to powtórzyć",
    resultsPreview:
      "Premium 3D zaczynało się wcześniej od pustego edytora i godziny szukania wersji bibliotek, które ze sobą działają. Teraz zaczyna się od spisanej specyfikacji, która wskazuje zweryfikowany, zgodny zestaw wersji i definicję ukończenia (definition of done), od startera zbudowanego pod tę specyfikację i od jednej komendy prowadzącej od zdjęcia produktu do zoptymalizowanego GLB. To starter i demo. Żadna strona klienta jeszcze na tym nie działa.",
    problem:
      "Pierwsza wersja mojego playbooka do stron 3D dawała jeden plik HTML z Three.js z CDN-a i listę promptów do generowania obrazów przez AI. Na demo wyglądało dobrze. Nie dało się tego zbudować, wersjonować ani nikomu przekazać.\n\nPrompty zdradzały problem. Strona produktu premium potrzebuje modelu 3D rzeczywistego produktu. Klient ma zdjęcia. Playbook omijał więc trudną część i generował obrazki.\n\nI każde zlecenie zaczynało się tak samo: które wersje three, fibera, drei i postprocessingu działają ze sobą w tym miesiącu. To szukanie zjadało początek każdej realizacji, a to, czego się nauczyłem, nie przechodziło do następnej.",
    context:
      "To dla Reykjawwwik, agencji webowej, którą prowadzę. Celuje w marki premium i luksusowe, które widziały stronę produktu Apple i chcą takiego wrażenia u siebie. Nikt jeszcze takiej strony nie zamówił, więc to grupa docelowa, a nie lista klientów.\n\nOgraniczenia zrobiły większość pracy projektowej. Buduję sam, więc nie ma grafika 3D, któremu można oddać brief na model. Klient ma zdjęcia produktu, a nie gotowe assety. A to wszystko pokazuje się na laptopie w sali konferencyjnej, gdzie wifi jest jakie jest, więc pobieranie HDRI albo web fonta w trakcie działania strony to dobry sposób, żeby wyjść na nieprzygotowanego przed kimś, kto ci płaci.\n\nTo musi też działać jako biznes. Jeśli druga realizacja kosztuje tyle co pierwsza, to hobby z dodatkowymi krokami.",
    myRole:
      "Sam. Napisałem specyfikację i definicję ukończenia, scenę w React Three Fiber, skrypt w Node, który zamienia zdjęcie w zoptymalizowany GLB, oraz regułę routingu decydującą, którą z trzech technik dostaje dany brief.\n\nŻadnych podwykonawców, żadnego grafika 3D. Zestaw wersji jest mój, tak samo jak decyzja, żeby najbardziej fotorealistyczną technikę zostawić opisaną, ale niezbudowaną.",
    decisions: [
      {
        decision:
          "Podzielić premium 3D na trzy poziomy (tiery) z regułą routingu spisaną z góry: wideo przewijane scrollem, strona z modelem w React Three Fiber albo skan Gaussian splat. Wybór przed napisaniem kodu.",
        why: "Właściwa technika zależy od budżetu, od tego, jaki materiał klient rzeczywiście ma, od wagi na mobile i od terminu, a nie od tego, która jest najprzyjemniejsza. Jeśli istnieje już dobre wideo produktowe, przewijanie go scrollem jest lżejsze i tańsze niż cokolwiek, co bym wymodelował. Splaty wyglądają najbardziej realnie i są najcięższą rzeczą, jaką można wrzucić na telefon. Spisanie wyboru oznacza, że dyskusja odbywa się raz, na etapie briefu, zamiast wychodzić w połowie realizacji.",
        rejected:
          "Kierowanie domyślnie każdego zlecenia premium na ścieżkę React Three Fiber, bo tę zbudowałem. Prościej zapamiętać i przez większość czasu byłoby dobrze.",
        tradeoff:
          "Trzy techniki, w których trzeba być na bieżąco, zamiast jednej, i decyzja, którą muszę podjąć, zanim powstanie jakikolwiek kod. Muszę też wcześnie powiedzieć klientowi, na który poziom naprawdę wystarcza jego budżet i jego materiały.",
      },
      {
        decision:
          "Spisać stack raz jako zweryfikowany, zgodny zestaw wersji (vite 6, react 19, three 0.184, fiber 9, drei 10, postprocessing 3) z zerojedynkową definicją ukończenia: czysta instalacja i npm run build kończący się kodem 0.",
        why: "Ekosystem React Three Fiber zmienia się szybko, a jego części są ze sobą powiązane. Three, fiber, drei i postprocessing oczekują od siebie nawzajem konkretnych wersji głównych, a pomyłka wyrzuca błędy wyglądające tak, jakby zepsuty był kod sceny, choć nie jest. Wskazanie zestawu, na którym naprawdę budowałem, zamienia najgorszy powracający pożeracz czasu w jedno sprawdzenie. Zielony build jest bramką, a nie miłym dodatkiem.",
        rejected:
          "Ustalanie działającej kombinacji od nowa na początku każdej realizacji. Tak właśnie robiłem i to zjadało pierwsze godziny za każdym razem.",
        tradeoff:
          "Zestaw podaje wersje główne w zakresach z daszkiem, a nie sztywne przypięcia, więc dryf wersji minor i patch nadal jest możliwy i zła wersja minor wciąż potrafi rozwalić świeżą instalację. Sztywne przypięcia by to zamknęły, ale kosztowałyby mnie świadomą pracę nad aktualizacjami. Nie zrobiłem tego, więc gwarancja jest słabsza, niż sugeruje słowo „zweryfikowany”. Zestaw dezaktualizuje się też we własnym tempie.",
      },
      {
        decision:
          "Oświetlić scenę proceduralnie i nie pobierać niczego w trakcie działania. Lightformery wewnątrz komponentu Environment z drei, bez presetu i bez pliku HDRI, systemowy stos czcionek, żadnego zewnętrznego modelu.",
        why: "Pokazuje się to w salach, w których sieć to rzut monetą, a sekcja hero ładująca się jako szara plama, bo nie doszło HDRI, to złe trzydzieści sekund przy kliencie. To usuwa też z podstrony najcięższy zasób. Cztery ręcznie ustawione światła (trzy prostokątne na światło główne, wypełniające i konturowe, plus pierścień na odbicie z góry) i jedno światło kierunkowe wystarczają, żeby dla pojedynczego szklanego obiektu podejść blisko studyjnego wyglądu.",
        rejected:
          "Environment z drei z presetem studyjnym albo prawdziwy plik HDRI. To jedna linijka, wygląda lepiej od razu i tak robi większość przykładów.",
        tradeoff:
          "Do każdego wyglądu ustawiam i stroję światła ręcznie, a efekt jest mniej fotorealistyczny niż przy zarejestrowanym otoczeniu. Dla jednego obiektu obracającego się pod efektem bloom taki sufit wystarcza. Dla sceny pełnej odbijających powierzchni już nie.",
      },
      {
        decision:
          "Wygenerować model 3D ze zdjęcia produktu przez model image-to-3D, a potem automatycznie zoptymalizować siatkę w tym samym skrypcie.",
        why: "Klient ma zdjęcie. Zlecenie modelu to tygodnie i realne pieniądze, i zabija transakcję, zanim strona w ogóle powstanie. Generowanie jest na tyle tanie, że nie trzeba o tym myśleć: mniej więcej pięć centów za przebieg na Tripo wobec około szesnastu na alternatywie z ostrzejszą geometrią, po którą sięgnąłbym w innym razie. A surowy wynik jest zawsze za ciężki, żeby go wypuścić, więc dedup, prune, weld i quantize wykonują się w tej samej komendzie i wypisują rozmiary w bajtach przed i po. Krok optymalizacji, o którym trzeba pamiętać, to krok, który zostaje pominięty.",
        rejected:
          "Zatrudnienie modelarza 3D albo kupienie stockowego modelu, który mniej więcej przypomina produkt. Oba dają lepszą geometrię. Żadne nie przechodzi przez budżet małego klienta ani przez dwutygodniowy termin.",
        tradeoff:
          "Dostajesz taką topologię i takie materiały, jakie model zdecyduje się dać. Nikt nie prowadził siatki od strony artystycznej. To wystarcza dla obiektu w hero, który łapie światło i obraca się przy przewijaniu. To zły wybór w momencie, gdy klient potrzebuje, żeby kształt był dokładnie taki, jak trzeba.",
      },
      {
        decision:
          "Zostawić wygenerowany model jako opcjonalny. Starter jest dostarczany z proceduralną szklaną siatką jako domyślnym obiektem hero.",
        why: "Scena musi działać i budować się na zielono z zerem assetów i zerem kluczy API, na świeżej maszynie, zanim ktokolwiek dotknie pipeline'u. Dzięki temu nowa realizacja działa od razu, a krok z assetem dokładasz wtedy, gdy masz zdjęcie warte dołożenia. Trzyma to też plik binarny poza repozytorium startera.",
        rejected:
          "Ustawienie wygenerowanego GLB jako domyślnego obiektu hero i wrzucenie go do repozytorium, żeby starter od pierwszego uruchomienia wyglądał jak prawdziwa strona produktu. Lepiej wypada na demo.",
        tradeoff:
          "Podmiana na prawdziwy model to ręczna edycja w App.jsx, opisana w README zamiast sterowana konfiguracją. Dla projektu, którego cały sens polega na tym, że następna realizacja jest powtórką, to zła strona granicy, i nie jedyne miejsce, w którym po tej stronie wylądowałem.",
      },
    ],
    build:
      "Najpierw powstała specyfikacja, przed jakimkolwiek kodem sceny, bo to dryf wersji raz po raz zabijał te realizacje. Wskazuje zestaw wersji, drzewo plików, stałe marki do podmiany i definicję ukończenia, która może tylko przejść albo nie przejść: czysta instalacja, build kończący się kodem 0, żadnego localStorage, żadnego pobierania z sieci w trakcie działania. Potem zbudowałem projekt pod własną specyfikację, żeby sprawdzić, czy da się według niej budować, czy jest tylko pobożnym życzeniem.\n\nPotem scena, bo to ona decyduje, czy całość czyta się jako premium, czy jako tutorial WebGL. Szklany dwudziestościan na materiale transmission z drei, proceduralne oświetlenie studyjne, cienie kontaktowe pod spodem, bloom i winieta na wierzchu. Choreografia przewijania wiąże obrót obiektu, jego położenie w pionie, skalę i niewielki dryf w bok z jedną wartością przesunięcia scrolla na przestrzeni czterech stron przewijania, więc obiekt wędruje i się odsłania, zamiast tylko kręcić się w miejscu.\n\nGSAP jest zadeklarowany w package.json do osi czasu na DOM-ie i do kinetycznej typografii. Starter nigdy go nie importuje. Obiekt działa na stanie przewijania z drei, a efekty na tekście są w CSS, więc ta zależność jest w obecnej wersji martwym balastem.\n\nDalej cztery sekcje HTML nałożone na canvas, na systemowym stosie czcionek, żeby nic nie było pobierane. Specyfikacja mówi, że nazwa marki, kolor akcentu i tło mają siedzieć jako stałe na górze App.jsx. Naprawdę siedzi tam tylko kolor akcentu. Nazwa marki jest zaszyta na sztywno w dwóch miejscach, a tło jest zaszyte inline i zduplikowane jako zmienna CSS, więc zmiana marki to wciąż szukaj-i-zamień.\n\nSkrypt generatora powstał na końcu, celowo. Chciałem, żeby scena działała i budowała się na zielono bez żadnej zewnętrznej usługi w obiegu, zanim którąkolwiek wpuszczę. Skrypt czyta klucz z lokalnego pliku env własnym, małym parserem zamiast przez zależność, wysyła obraz, uruchamia model image-to-3D, a potem znajduje GLB w odpowiedzi. Ta ostatnia część jest bardziej obronna, niż wygląda: sprawdza pięć znanych kształtów odpowiedzi, a potem przechodzi cały graf obiektu w poszukiwaniu czegokolwiek, co wygląda jak adres URL do GLB, bo nie chciałem, żeby zmiana nazwy jednego pola u dostawcy rozwaliła pipeline. Pobiera surowy model, optymalizuje go i wypisuje surowy wobec zoptymalizowanego razem z procentem oszczędności. Każda ścieżka błędu kończy się komunikatem mówiącym, co zrobić dalej: brakujący argument, brakujący klucz, brakujący plik, martwe pobieranie.\n\nReguła routingu trafiła do pliku skilla na końcu, gdy ścieżka Tier 1 już istniała naprawdę.",
    evals:
      "To nie jest projekt z metryką i nie zamierzam jej wymyślać. To, co ma, to bramka zdał/nie zdał i kilka uczciwych przybliżeń.\n\nBramką jest definicja ukończenia i jest zerojedynkowa: czysta instalacja i zielony build produkcyjny. To sprawdzenie wyłapuje tę awarię, której zapobieżeniu cała ta rzecz służy, bo niezgodność wersji ujawnia się właśnie tam i nigdzie indziej. Zweryfikowałem to, gdy budowałem starter, i zapisałem jako sprawdzony stan w skillu routingu. Ale nie mogę teraz wskazać logu builda, nie ma CI, które by go uruchamiało, i nic nie sprawdza tego ponownie, gdy ekosystem się przesuwa. To bramka, którą przeszedłem raz, a nie taka, która stale pozostaje zaliczona.\n\nWymóg działania offline sprawdzam, czytając kod źródłowy, a nie mierząc. Żadnego presetu i żadnych plików w Environment, żadnego web fonta, żadnego zewnętrznego modelu, żadnego pobierania w trakcie działania, żadnego zapisu danych. To, że jest to zapisane jako reguła, a nie jako preferencja, sprawia, że da się to w ten sposób sprawdzić. Nie przepuściłem tego przez narzędzie dławiące sieć.\n\nPipeline assetów sam się mierzy: każdy przebieg wypisuje bajty surowe wobec bajtów po optymalizacji i procent oszczędności. Nie podaję liczby, bo nie mam zakończonego przebiegu end-to-end, z którego mógłbym ją wziąć. W projekcie nie leży żaden wygenerowany model. Skrypt jest napisany, a jego ścieżki błędów obsłużone, ale „działa” znaczy tu napisany i przejrzany, a nie przećwiczony na prawdziwym zdjęciu.\n\nWizualna połowa to moje oko. To, czy szklany obiekt obracający się pod efektem bloom czyta się jako premium, czy jako wygaszacz ekranu, jest kwestią oceny, a ja podjąłem ją, patrząc i poprawiając. Żadnych automatycznych testów regresji wizualnej, żadnego budżetu wydajnościowego, żadnego laboratorium urządzeń.",
    limitations:
      "To starter i demo. README tak mówi i powiem to też tutaj: nie mogę wskazać działającej strony klienta premium opartej na tym silniku i nikt takiej nie zamówił.\n\nReguły dla urządzeń mobilnych są spisane i niewdrożone. Dokument routingu ma twarde wymagania: ograniczone 3D poniżej 768px, uszanowanie prefers-reduced-motion, preloader z prawdziwym postępem. Starter nie ma żadnego z nich. Jego obsługa responsywności to jedno zapytanie medialne poniżej 640px, które koryguje typografię i odstępy, a materiał transmission odpowiadający za szklany wygląd jest na tyle kosztowny, że słaby telefon to odczuje. Tę lukę zamknąłbym w pierwszej kolejności i to ona waży najwięcej, bo telefony to ta część odbiorców, która najpewniej otworzy stronę.\n\nTier 2, ścieżka Gaussian splat, jest opisany i niezbudowany. Technika, po którą sięgnąłbym, gdy klient chce prawdziwego fotorealizmu, to ta, przy której wciąż zaczynałbym od zera. Podjąłem tę decyzję celowo, bo Tier 1 pokrywa większość briefów, a splaty są najcięższą rzeczą, jaką można wrzucić na telefon. To i tak dziura w systemie trzech poziomów.\n\nPowtarzalność jest cieńsza niż to, co obiecuje opis. Specyfikacja opisuje silnik sceny konfigurowany dla każdego projektu przez obiekt konfiguracyjny, a starter takiego nie ma. Stałą jest tylko kolor akcentu; nazwa marki i tło są zaszyte na sztywno. Podmiana wygenerowanego modelu w scenie to ręczna edycja. Nowy klient to więc obecnie ostrożna edycja jednego pliku, a nie podmiana konfiguracji, co przeczy temu, po co ten projekt jest.\n\nGSAP to zadeklarowana zależność, której starter nigdy nie importuje. Drobiazg, ale dokładnie ten rodzaj dryfu, któremu zweryfikowany stack ma zapobiegać, a zauważyłem to dopiero, czytając kod na spokojnie.\n\nDystrybucja też jest niezgrabna. Wersja źródłowa skilla routingu to plik na moim komputerze, a zainstalowana kopia leży w cache'u wtyczek, którego nie edytuję. Nie ma czystej ścieżki instalacji.",
    results:
      "Zmieniło się to, od czego zaczyna się realizacja premium 3D. Kiedyś zaczynała się od pustego edytora i polowania na zgodne wersje, a dawała plik HTML z CDN-em, którego nie dało się zbudować, wersjonować ani przekazać. Teraz zaczyna się od decyzji routingowej, od spisanego stacku, na którym budowałem, i od projektu, który się instaluje i buduje na zielono, zanim powstanie jakikolwiek kod pod konkretnego klienta.\n\nModel 3D przestał być tym, co kończy rozmowę. Na wejściu zdjęcie produktu, na wyjściu zoptymalizowany GLB, jedną komendą, za mniej więcej pięć centów za przebieg. To różnica między powiedzeniem małemu klientowi, że jego budżet nie sięga 3D, a możliwością spróbowania.\n\nWielokrotnego użytku jest ta nudna część: specyfikacja, zestaw wersji, definicja ukończenia i scena, której oświetlenia i choreografii przewijania nie muszę wymyślać od nowa. Warstwa konfiguracji, która sprawiłaby, że nowy klient to faktyczna podmiana, nie jest zbudowana.\n\nWynik jest więc węższy niż wdrożenie i wolę podać go w jego rzeczywistej skali. Następna realizacja zaczyna się od decyzji i od zielonego projektu zamiast od pustego edytora. Nie udowodniłem tego jeszcze na drugiej realizacji ani na płacącym kliencie.",
    principle:
      "Powtarzalna część efektownej realizacji nigdy nie jest tą efektowną. Szklane hero odtworzę z pamięci. Działającego drzewa zależności z pamięci bym nie odtworzył, a to właśnie ono zjadało początek każdego projektu.\n\nArtefaktem, który uczynił to powtarzalnym, nie była więc scena. Była nim spisana specyfikacja: zestaw wersji, na którym naprawdę budowałem, i definicja ukończenia, która może tylko przejść albo nie przejść. Instalacja od zera przechodzi, build kończy się kodem 0, nic nie jest pobierane w trakcie działania. Trzy sprawdzenia i najdroższy powracający problem zamienia się w jedno zerknięcie zamiast w całe popołudnie.",
    stack: [
      "React Three Fiber",
      "three.js",
      "GSAP",
      "Vite",
      "AI image-to-3D (tripo3d)",
      "gltf-transform",
    ],
  },
  {
    slug: "sleipnir-glacier-tours-zero-to-one",
    title: "Budowa operatora wycieczek lodowcowych od zera, a potem przekazanie go dalej",
    resultsPreview:
      "Żadnej marki, żadnej strony rezerwacyjnej, żadnych kanałów sprzedaży. Kiedy odchodziłem, był to dobrze oceniany operator wycieczek lodowcowych z ponad 1000 pięciogwiazdkowych gości w czasie, w którym tam byłem. Decyzją, która to umożliwiła, było wynajęcie gotowego stacku rezerwacyjnego i dystrybucyjnego zamiast budowania własnego, dzięki czemu mogliśmy sprzedawać w trakcie sezonu, a nie po nim. Firma działała dalej po moim odejściu i o to właśnie chodziło.",
    problem:
      "Pierwszy sezon: stoję na lodowcu w rakach i prowadzę wycieczkę dla gości, którzy trafili do nas przez cudzą markę. W tym samym tygodniu siedzę przy laptopie i próbuję ustalić, dlaczego prawie nie mamy własnych rezerwacji.\n\nTo był cały problem w jednym obrazku. Kiedy zakładasz firmę turystyczną od zera, nie możesz najpierw zbudować popytu, a potem operacji, ani odwrotnie. Nie ma marki, której ktokolwiek ufa, ani strony, na której ktokolwiek może kupić. Nie ma kanału, który pcha do ciebie klientów. I nie ma opinii, które przekonałyby tych kilka osób, które jednak cię znajdą.\n\nGość szukający wycieczki na lodowiec ma do wyboru tuzin operatorów i żadnego powodu, żeby wybrać tego, o którym nikt nie słyszał. Więc wytwarzasz to wszystko naraz, przy trwającym sezonie, jednocześnie prowadząc wycieczki, które zarabiają na opinie, których jeszcze nie masz.",
    context:
      "Sleipnir Glacier Tours to była firma organizująca trekkingi lodowcowe na Islandii, prowadzona przez spółkę operacyjną Jöklaferðir ehf w Hafnarfjörður. Współtworzyłem ją od zera i byłem tam od 2022 do 2024 roku. Wszystko jest tu w czasie przeszłym celowo.\n\nKształt nadały temu cztery ograniczenia. Runway był krótki, bo każdy miesiąc bez sprzedaży pali pieniądze, których nowy operator nie ma. Deficyt zaufania był całkowity: w turystyce decyzja zakupowa opiera się przede wszystkim na opiniach, a my nie mieliśmy żadnych.\n\nResellerzy i internetowe biura podróży (OTA) obsługują dużą część wolumenu w islandzkiej turystyce i nie zauważają marki bez historii. A zespół był mały, więc to, co budowaliśmy, musiało w końcu działać bez mnie siedzącego naraz na każdym stanowisku: sprzedaż, marketing, lodowiec.",
    myRole:
      "Współzałożyciel i operator. Moje stanowisko w spółce operacyjnej nazywało się project and marketing manager, a uczciwy opis tej pracy jest taki, że współtworzyłem stronę komercyjną i samą operację, a potem częściowo sam ją realizowałem.\n\nTo znaczyło: sklep i konfiguracja rezerwacji w Bokun, model cenowy, umowy z resellerami i partnerami, reprezentowanie firmy na targach branżowych, współprace z influencerami, płatne pozyskiwanie ruchu w Meta i Google, newslettery sprzedażowe oraz same produkty wycieczkowe. Prowadziłem też wycieczki na lodowcu, z prawdziwymi gośćmi.\n\nChcę, żeby granica była jasna. To nie była robota jednej osoby i to nie była budowa oprogramowania, więc nikt nie powinien czytać tego jako dowodu na głębię techniczną. To, co ten projekt pokazuje, to doprowadzenie czegoś od zera do działającego biznesu i osobista odpowiedzialność zarówno za arkusz z cenami, jak i za linę.",
    decisions: [
      {
        decision:
          "Postawić sklep i rezerwacje na uznanej platformie rezerwacyjnej Bokun, zamiast budować własną.",
        why: "Wiążącym ograniczeniem był runway, nie kontrola. Musieliśmy przyjmować pieniądze i rozliczać płatności w ciągu tygodni, a nie budować przez kwartał logikę dostępności, koszyk i channel managera. Platforma podłączyła nas też do sieci resellerów i OTA, więc jednym ruchem rozwiązała problem sklepu i problem dystrybucji.",
        rejected:
          "Własny system rezerwacyjny na naszej domenie. Pełna kontrola, niższa prowizja od transakcji i bezpośrednia relacja z każdym klientem.",
        tradeoff:
          "Nigdy nie mieliśmy tego stacku na własność i z marży płaciliśmy prowizję platformy i kanału od każdej sprzedaży. Wynajęliśmy szybkość i dystrybucję, i płaciliśmy za to przy każdej rezerwacji tak długo, jak to działało. Przy przejściu od zera do jedynki to była właściwa strona tego kompromisu. Przy dojrzałej operacji rachunek się odwraca, a my nigdy nie doszliśmy do punktu, w którym by się odwrócił.",
      },
      {
        decision:
          "Rosnąć przez resellerów, partnerów i targi branżowe, a nie wyłącznie przez reklamy kierowane bezpośrednio do klienta.",
        why: "Nowa marka nie jest w stanie wytworzyć zaufania wystarczająco szybko własnymi siłami. Resellerzy i OTA użyczają ci swojej publiczności i swojej wiarygodności, a targi stawiały nas przed agentami, którzy naprawdę ruszają wolumen. Ta pożyczona dystrybucja to jedyna rzecz, której bezimienna marka nie kupi za budżet reklamowy.",
        rejected:
          "Model wyłącznie bezpośredni, oparty na własnych reklamach w Meta i Google. Czystsze marże i klient należy do ciebie.",
        tradeoff:
          "Wolumen od resellerów kosztuje prowizję i stawia cię o krok dalej od gościa. Masz mniej z tej relacji i mniej z tych pieniędzy. Wzięliśmy cieńszą ekonomię pojedynczej sprzedaży w zamian za zasięg i wiarygodność, których w pierwszym sezonie nie dało się zdobyć inaczej.",
      },
      {
        decision:
          "Ustandaryzować produkty wycieczkowe i cennik, zamiast wyceniać i prowadzić każdy wyjazd na miarę.",
        why: "Ograniczenie w postaci małego zespołu oznaczało, że biznes musiał przetrwać moją nieobecność. Stałe produkty, jasne progi cenowe i spisane szczegóły operacyjne są tym, co pozwala innemu przewodnikowi poprowadzić wyjazd, a innej osobie obsłużyć sprzedaż, bez uzależniania całości od tego, co siedzi w mojej głowie.",
        rejected:
          "Zostawić wycieczki szyte na miarę, a ceny negocjowane przypadek po przypadku. To wyciska więcej z rezerwacji, które zapłaciłyby więcej, i sprawia bardziej premium wrażenie.",
        tradeoff:
          "Produktyzacja spłaszcza górną półkę. Zostawiliśmy pieniądze na stole przy wyjazdach, które mogłyby unieść wyższą cenę, i straciliśmy część ręcznie robionego charakteru. Wymieniłem szczytowy przychód z wyjazdu na operację, która mnie przetrwa. Przekazanie firmy było tym, do czego zmierzaliśmy.",
      },
      {
        decision:
          "Wstrzymać płatne pozyskiwanie ruchu do czasu, aż będą istnieć strona rezerwacyjna, dystrybucja i pierwsze opinie.",
        why: "Reklamy prowadzące do marki bez opinii konwertują słabo, a pieniądze i tak znikają. Każdy dobrze poprowadzony wyjazd dawał opinię, a to opinie sprawiają, że za ruch warto płacić. Wydawanie najpierw spaliłoby runway, który kupował nam czas na ich zdobycie.",
        rejected:
          "Włączyć Meta i Google od pierwszego dnia, żeby kupić wczesny wolumen i szybciej nauczyć się kanału.",
        tradeoff:
          "W pierwszych miesiącach byliśmy bardziej zależni od partnerów i platform, niż bym chciał, i zaczęliśmy budować własną publiczność oraz listę mailingową później, niż powinniśmy. Ten koszt wraca w ograniczeniach.",
      },
    ],
    build:
      "Budowałem to w kolejności, która najszybciej eliminowała ryzyko. Pierwszą rzeczą, która musiała być prawdą, było to, że potrafimy przyjąć pieniądze za rezerwację, więc sklep w Bokun i model cenowy, którego umiałem bronić, były przed wszystkim innym. Nie ma sensu pchać ruchu do lejka, który nie potrafi zamknąć sprzedaży.\n\nKiedy mogliśmy już sprzedawać, poszedłem po dystrybucję, której nowa marka nie wygeneruje sama. Umowy z resellerami i partnerami oraz obecność w OTA przez sieć kanałów platformy, żeby oferta wystawiona raz pojawiała się tam, gdzie kupujący już byli. Równolegle szło reprezentowanie firmy na targach branżowych jako góra lejka skierowana do partnerów.\n\nDopiero wtedy włączyło się płatne pozyskiwanie ruchu. Meta i Google, do tego newsletter sprzedażowy i współprace z influencerami: dla zasięgu, którego zimna marka nie kupi razem z wiarygodnością.\n\nPod tym wszystkim szły same wycieczki. Każdy udany wyjazd był jednocześnie produktem i materiałem marketingowym, więc traktowałem prowadzenie wycieczek jako część silnika wzrostu, a nie coś osobnego.\n\nOstatni element był tym nudnym. Standaryzacja produktów wycieczkowych i spisanie, jak się je prowadzi, żeby wyjazd nie potrzebował mnie. Artefakty były mało efektowne: działająca strona rezerwacyjna, arkusz z cenami, podpisane umowy z resellerami, konta reklamowe i lista newsletterowa oraz wycieczki opisane na tyle dobrze, że inny przewodnik mógł je poprowadzić.",
    evals:
      "Nie było tu żadnego dashboardu z prawdziwego zdarzenia, więc powiem wprost, na co naprawdę patrzyłem. Jeden operacyjny wskaźnik zastępczy, jedna twarda liczba skumulowana i jeden test końcowy.\n\nWskaźnikiem zastępczym był miks kanałów. Ile wolumenu przychodziło przez resellerów i OTA, a nie od kogoś, z kim rozmawiałem osobiście. To odpowiadało na pierwsze pytanie: czy obca osoba może nas znaleźć, zaufać nam i zarezerwować, kiedy mnie nigdzie nie ma w tym przepływie. Kiedy ten udział zaczął mieć realną wagę, zakład o dystrybucję się sprawdził. Śledziłem to jako kształt, a nie jako mierzoną metrykę, i nie będę tego przedstawiał jako metryki.\n\nTwardą liczbą są opinie. Zaczęliśmy od zupełnego zera (żadnych opinii, niczego, czym można przekonać zimnego odwiedzającego) i doszliśmy do ponad 1000 pięciogwiazdkowych gości zebranych w czasie, w którym tam byłem. Celowo nie podaję aktualnej oceny ani liczby opinii. Odszedłem i ta liczba nie jest moja, żebym się nią chwalił.\n\nOstatnim testem było przekazanie firmy i to jedyny test, którego nie da się obgadać. Czy to działa, kiedy przestaję to podtrzymywać? Działało dalej po moim odejściu.",
    limitations:
      "To praca z przeszłości i to operacja turystyczna, nie projekt inżynierski. Kto szuka dowodu, że potrafię zaprojektować system, powinien sięgnąć po inne studium przypadku.\n\nWynajęcie stacku było słuszne przy zimnym starcie i na stałe ograniczyło to, jaką część relacji z klientem i marży mieliśmy na własność. Nigdy nie doszliśmy do dojrzałości, przy której zbudowanie własnego by się zwróciło, więc opisuję kompromis, który zawarłem, a nie wygraną, którą zainkasowałem.\n\nOpieranie się na resellerach i OTA to ta sama moneta. Kupiło nam zasięg i wiarygodność, których sami nie potrafiliśmy wytworzyć, kosztem prowizji i stania o krok za własnymi gośćmi. To czyni markę bardziej kruchą, niż wygląda z poziomu liczby rezerwacji.\n\nStandaryzacja wycieczek rzeczywiście zostawiła pieniądze na stole, a razem z nimi część charakteru szytego na miarę. Gdyby celem był maksymalny przychód z wyjazdu, a nie biznes, który przetrwa przekazanie, byłaby to zła decyzja.\n\nCo bym zmienił: wcześniej zacząłbym własny kanał. Bezpośrednia ścieżka rezerwacji i prawdziwa relacja mailowa z byłymi gośćmi, budowane równolegle od pierwszego miesiąca, a nie dopiero po tym, jak zadziałały kanały partnerskie. Skończyliśmy bardziej zależni od platform, których nie kontrolowaliśmy, niż musieliśmy być, a to był błąd kolejności, nie coś nieuniknionego.",
    results:
      "Doprowadziliśmy to od zera (bez marki, bez strony rezerwacyjnej, bez kanałów) do dobrze ocenianego operatora wycieczek lodowcowych z ponad 1000 pięciogwiazdkowych gości w czasie, w którym tam byłem. A potem działało to dalej po moim odejściu.\n\nTo ostatnie zdanie jest wynikiem. Momentem, który pamiętam, nie jest liczba przychodowa, której i tak nie mogę podać. To uświadomienie sobie, że tego ranka wyszedł wyjazd, z którym nie miałem nic wspólnego: sprzedany przez kanał, który ustawiłem, poprowadzony przez kogoś, kogo wyszkoliłem, na produkcie na tyle ustandaryzowanym, że nikt nie musiał do mnie dzwonić.\n\nTypowy sposób, w jaki nowy operator się wywraca, to bycie biznesem, który tak naprawdę jest jedną osobą. Więc kiedy ta osoba przestaje, przestaje wszystko. Zbudowaliśmy coś odwrotnego, a dowód przyszedł dopiero po moim odejściu.",
    principle:
      "Na starcie od zera szybkość i dystrybucja biją własność. Wynajmij stack, pożycz cudze zaufanie i ustandaryzuj produkt tak, żeby działał bez ciebie.\n\nPłacisz za to wszystko z marży, przy każdej sprzedaży, tak długo, jak biznes działa. To realny koszt i podjąłbym tę samą decyzję jeszcze raz, bo alternatywą jest posiadanie pięknego stacku, który zbudowałeś w sezonie, w którym nic nie sprzedałeś.\n\nA budowa od zera do jedynki jest testowana po tym, jak ją puścisz, a nie wtedy, gdy trzymasz ją w kupie.",
    stack: [
      "Bokun (booking platform and channel manager)",
      "Reseller / OTA distribution network",
      "Meta Ads",
      "Google Ads",
      "Email / sales newsletter",
      "Trade-fair partner sales",
      "Tour productization and pricing",
    ],
  },
  {
    slug: "spreadsheet-order-desk-apps-script",
    title: "Biuro zamówień, które działa w całości wewnątrz arkusza kalkulacyjnego",
    resultsPreview:
      "Konsumencki kanał importu części potrzebował wycen, faktur, SMS-ów i etykiet wysyłkowych, a osoba, która go prowadziła, pracowała w Google Sheets. Więc całym zapleczem został arkusz: system w Apps Script z panelem bocznym do wyceny, akceptacją ceny przez e-mail, fakturami VAT generowanymi na Drive i SMS-ami przez Twilio. W pierwszym kwartale, od stycznia do wiosny 2026, przeszło przez niego około dwudziestu prawdziwych zamówień od klientów. Hosting nie kosztował nic, a numer telefonu do wiadomości około dolara miesięcznie.",
    problem:
      "Platforma B2B, którą zbudowałem dla biznesu z częściami, to złe narzędzie do zapytań od klientów z ulicy. Klient prywatny wysyła z landing page'a jeden numer rejestracyjny i jedno zapytanie o część. Nie potrzebuje konta. Potrzebuje ceny, odpowiedzi tak/nie, faktury i SMS-a, kiedy część dotrze.\n\nObsługa tego w dużej platformie oznaczała wciskanie ciężkiego przepływu w lekki kanał. Obsługa ręczna oznaczała przepisywanie każdego zamówienia do maila, faktury składane w edytorze tekstu i to, że nikt nie pamięta, który klient zaakceptował którą cenę.\n\nA osoba, która prowadzi ten kanał na co dzień, nie jest programistą. Cały jej świat pracy to arkusz kalkulacyjny.",
    context:
      "To była konsumencka strona naszej islandzkiej działalności z częściami samochodowymi: lejek na landing page'u zasilał zapytaniami zaplecze, a części były sprowadzane z Polski, wyceniane w ISK i dostarczane lokalnie. Mały wolumen, prawdziwe pieniądze, biuro prowadzone przez osobę nietechniczną.\n\nOgraniczenia były dosadne. Zero budżetu na infrastrukturę: ten kanał musiał się najpierw obronić, zanim dostanie jakikolwiek. Operator musi widzieć i poprawiać wszystko beze mnie. Ceny wymagają przeliczenia PLN na ISK z wliczoną wysyłką i cłem. Faktury muszą zawierać islandzki VAT (VSK 24%). A klienci oczekują SMS-a, nie maila, którego nie przeczytają.\n\nWięc pytanie o architekturę nie brzmiało „jaki stack jest najlepszy”. Brzmiało „jaki jest najlepszy system, który mieszka tam, gdzie operator już pracuje”.",
    myRole:
      "Zbudowałem to wszystko: strukturę arkusza, siedem modułów Apps Script, panel boczny do wyceny, aplikację webową z linkiem akceptacji, generowanie PDF-ów, integrację SMS i automatyczne wyzwalacze (triggery) pilnujące higieny danych. Prowadziłem też stronę lejka: landing page, który zasilał arkusz.\n\nTo mały system i chcę być szczery co do jego skali: to kilkaset linii Apps Script, nie platforma. Warto o nim napisać ze względu na decyzję, a nie liczbę linii.",
    decisions: [
      {
        decision:
          "Użyć Google Sheets jako całego zaplecza (baza danych, panel administracyjny i przepływ pracy operatora w jednym) z Apps Script w roli serwera.",
        why: "Operator i tak żyje w Sheets. Każdy panel administracyjny, jaki mógłbym zbudować, byłby gorszą wersją siatki, której używa codziennie: filtrowanie, sortowanie, zbiorcze edycje, komentarze: wszystko za darmo. To, że baza danych jest widoczna, to zaleta, a nie wyciek: kiedy coś wygląda źle, operator to widzi i poprawia komórkę.",
        rejected:
          "Mała aplikacja webowa na zwykłym stacku (Supabase, hosting, uwierzytelnianie). Czystsza inżyniersko i kompletnie nietrafiona dla kanału z jednym nietechnicznym operatorem i zerowym potwierdzonym wolumenem.",
        tradeoff:
          "Brak realnej kontroli dostępu wewnątrz arkusza, współbieżność spięta na LockService i limity (quota) Apps Script jako sufit. Przyjąłem wszystkie trzy, bo wolumen to dziesiątki zamówień, nie tysiące. Jeśli kanał przerośnie arkusz, to dobry problem i zaplanowana migracja.",
      },
      {
        decision:
          "Zrobić z akceptacji ceny link na jedno kliknięcie w mailu z ofertą: kliknięcie trafia do aplikacji webowej w Apps Script, która przestawia status zamówienia i stempluje czas.",
        why: "Moment akceptacji to prawny i operacyjny punkt zwrotny: musi zostać zapisany przez system, a nie wywnioskowany z wątku mailowego. Jedno kliknięcie wpisuje do wiersza „Cennik zaakceptowany” plus znacznik czasu, a klient widzi stronę potwierdzenia w firmowej oprawie.",
        rejected:
          "Prosić klientów o odpowiedź na maila, a operatora o ręczne aktualizowanie arkusza. Tak właśnie zamówienia po cichu gniją: odpowiedź przychodzi, arkusz się nie zmienia.",
        tradeoff:
          "Link jest uwierzytelnieniem: każdy, kto go ma, może zaakceptować to jedno zamówienie. Przy tym profilu ryzyka (akceptacja wyceny, którą się samemu dostało) to proporcjonalne. Nie wypuściłbym tego samego kompromisu nigdzie, gdzie kliknięcie przesuwa pieniądze.",
      },
      {
        decision:
          "Generować dokumenty wewnątrz stacku Google: faktury VAT renderowane z HTML do PDF prosto na Drive, etykiety wysyłkowe z szablonu w Docs przez podmianę pól (placeholderów).",
        why: "Faktura potrzebuje VSK 24%, danych firmy i czytelnego układu; etykieta potrzebuje nazwiska, telefonu i numeru zamówienia w stałym formacie. Oba to problemy szablonu, a Drive daje za darmo wersjonowany magazyn plików i udostępnianie.",
        rejected:
          "SaaS do fakturowania. Koszt miesięczny przy zerowym budżecie, kolejny login dla operatora i zależność od API przy tak prostych dokumentach.",
        tradeoff:
          "Układ i reguły podatkowe zostały na mojej głowie. Kiedy zmieniały się one albo dane firmy, szablon poprawiałem ja, a nie dostawca. Przy tym wolumenie to były minuty.",
      },
      {
        decision:
          "Czyścić dane w punkcie wprowadzania, wyzwalaczem na edycję: numery telefonów normalizowane, a dane klienta uzupełniane automatycznie po kennitali w chwili zmiany komórki.",
        why: "Dostarczanie SMS-ów umiera na źle sformatowanych numerach, a ci sami powracający klienci wciąż byli wpisywani od nowa. Wyzwalacz naprawia jedno i drugie po cichu, zabezpieczony LockService, żeby dwie edycje nie kolidowały ze sobą.",
        rejected:
          "Walidacja przed wysyłką albo zaufanie, że operator sformatuje poprawnie, co tylko przesuwa awarię na moment, w którym najmniej można sobie na nią pozwolić.",
        tradeoff:
          "Logika ukryta w wyzwalaczach jest niewidoczna, dopóki nie wiesz, że tam jest, więc arkusz zachowuje się „magicznie”. Opisałem to w skrypcie i przyjąłem element zaskoczenia jako cenę czystych wierszy.",
      },
    ],
    build:
      "System to siedem modułów Apps Script schowanych za własnym menu w arkuszu zamówień: konfiguracja, funkcje pomocnicze, aplikacja webowa, wyzwalacze i UI, logika zamówień, integracje i szablon panelu bocznego.\n\nCodzienny przepływ biegnie od lewej do prawej. Zapytanie wpada z lejka. Operator otwiera panel boczny do wyceny, małą aplikację HTML wewnątrz Sheets, która czyta arkusz z bazą części, przelicza PLN na ISK z wysyłką i cłem, a wycenione pozycje zapisuje z powrotem w zamówieniu. Jeden przycisk wysyła maila z ofertą i linkiem akceptacji. Kliknięcie przestawia status i stempluje czas. Dalej: PDF faktury na Drive z VSK 24%, SMS przez Twilio na oczyszczony numer klienta i etykieta wysyłkowa wygenerowana z szablonu w Docs.\n\nNumeracja zamówień zaczyna się od 1000 i rośnie o jeden na wiersz: nudna, widoczna i nie do pomylenia. Wiersze testowe zostają w arkuszu, przekreślone, co jest dokładnie tym śladem audytowym, który arkusz daje za darmo.",
    evals:
      "Operacyjnie, tak samo jak oceniany jest tu każdy system: działał z prawdziwymi klientami, a operator nie potrzebował, żebym niańczył system. W pierwszym kwartale przeszło przez niego około dwudziestu prawdziwych zamówień (islandzcy klienci, realne dostawy), a tuż obok nich, w tym samym arkuszu, mniej więcej dziesięć przekreślonych wierszy testowych jako ręczny dziennik testów. Wolumen jest mały i wolę powiedzieć to wprost, niż to upiększać: celem tej budowy było tanie udowodnienie kanału.\n\nSMS-y to jedyna część, którą mogę policzyć z zewnątrz. W zapisie konta telefonicznego są 33 dostarczone od stycznia do kwietnia 2026, na najwyżej pięć numerów. Ten krok działał i był mało używany.\n\nNie ma zautomatyzowanego zestawu testów i nie zamierzam udawać, że jest. Uczciwym mechanizmem jakości jest widoczność: każdy wiersz, status i znacznik czasu operator może sprawdzić, a złą cenę albo zablokowane zamówienie wyłapuje osoba, o której pieniądze tu chodzi.",
    limitations:
      "Kompromisy są tu architekturą. Kontrola dostępu to udostępnianie na konto Google, nie role: kto ma prawo edycji, może edytować wszystko. Endpoint akceptacji uwierzytelnia niemożliwym do zgadnięcia linkiem, co tutaj jest proporcjonalne, a nie do przyjęcia wszędzie tam, gdzie kliknięcie przesuwa pieniądze. Limity Apps Script ograniczają dzienną przepustowość daleko poniżej prawdziwego backendu. A logika biznesowa w edytorze skryptów arkusza jest trudniejsza do wersjonowania i recenzji niż kod w repozytorium.\n\nTo wszystko jest w porządku przy dziesiątkach zamówień i jest błędem przy tysiącach. Zadaniem systemu jest tanio udowodnić kanał; jeśli przyjdzie wolumen, drogą wyjścia jest wchłonięcie go do głównej platformy, a arkusz staje się archiwum.",
    results:
      "Kanał konsumencki działał od początku do końca: zapytanie, wycena, akceptacja, faktura, SMS, etykieta, wszystko w narzędziu, w którym operator i tak pracował. W pierwszym kwartale przeszło przez niego około dwudziestu prawdziwych zamówień klientów, od pierwszego zapytania w styczniu 2026 do wiosny: wycenionych, zaakceptowanych i zafakturowanych beze mnie w obiegu. Później w tym samym roku oddałem firmę, więc nie powiem, co to biuro robi dziś.\n\nCicho cieszy mnie jedno: kiedy coś wyglądało nie tak, naprawą był człowiek edytujący komórkę i nikt nie musiał do mnie pisać.",
    principle:
      "Architektura to kwestia dopasowania. Ta sama firma miała z jednej strony 13-etapowy system zamówień w bazie danych, a z drugiej arkusz, i oba były słuszne. Pierwszy prowadził zespół sprzedaży przez zamówienia od firm. Drugi pozwalał jednej osobie obsługiwać mały kanał w narzędziu, któremu już ufała. Wybór nudnego systemu, który pasuje do operatora, wymaga więcej doświadczenia niż wybór tego efektownego.",
    stack: [
      "Google Apps Script",
      "Google Sheets",
      "Twilio SMS",
      "Google Drive + Docs (PDF)",
      "Apps Script web app (accept link)",
      "systeme.io funnel",
    ],
  },
  {
    slug: "engineered-learning-system",
    title: "Zbudowałem własny system treningowy, a potem kazałem mu mnie oceniać",
    resultsPreview:
      "Nauka przez oglądanie tutoriali nie zostawała mi w głowie, więc zbudowałem pętlę: agent, który przygotowuje jedną lekcję dziennie, aplikacja, która każe mi przewidzieć odpowiedź, zanim cokolwiek pokaże, i bank ćwiczeń, w których odpowiedzi pochodzą z naprawdę uruchomionego kodu. Maszyneria działała. Do 23 grudnia 2026 agent przygotował 158 lekcji, a zapis moich odpowiedzi urwał się dużo wcześniej. Dlatego wyłączyłem codzienne zadanie. Zostają lekcje, aplikacja i jedna przydatna nauka o automatyzacji.",
    problem:
      "Przerabiałem już to tutorialowe podejście. Obejrzeć film, pokiwać głową, poczuć się produktywnie, zapamiętać prawie nic. Błąd był oczywisty, kiedy go nazwałem: konsumowałem wyjaśnienia zamiast formułować przewidywania, więc nigdy nie dowiadywałem się, czego naprawdę nie wiem.\n\nDrugi błąd był gorszy. Mój plan nauki był zgadywaniem, czego chce rynek. Wybierałem tematy z intuicji, podczas gdy prawdziwe ogłoszenia o pracę leżały tuż obok, nieprzeczytane, i mówiły dokładnie, które umiejętności wracają raz za razem.\n\nI trzeci: cokolwiek udało mi się nauczyć, wyparowywało. Lekcja zdarzała się raz, lądowała w notatce i nigdy więcej jej nie widziałem. Zapominanie jest stanem domyślnym, a ja nie miałem przeciwko niemu nic zaprojektowanego.",
    context:
      "To moja własna infrastruktura do nauki, zbudowana pod konkretny cel: przejście od pracy przy automatyzacji i wdrożeniach AI w stronę solutions engineering, a docelowo roli forward-deployed. Działała na tych samych agentach co reszta moich automatyzacji.\n\nOgraniczenia są osobiste i bezlitosne. Czas na naukę to tyle, ile zostanie z dnia, a każdy system wymagający godziny konfiguracji zostaje porzucony w drugim tygodniu. Uczciwie przyznaję, że zapamiętuję przez robienie, nie przez czytanie. A motywacja jest z założenia zawodna, więc system musiał dawać wartość także w te dni, w których się nie pojawiam.\n\nJedna świadoma decyzja o zakresie ukształtowała wszystko: na tym etapie celem jest czytanie i rozumienie kodu, a nie pisanie go od zera. Przewidywanie jest tanie w sprawdzaniu i natychmiast obnaża fałszywą pewność siebie.",
    myRole:
      "Zaprojektowałem i zbudowałem całość: codziennego agenta, aplikację treningową, format banku ćwiczeń, reguły oceniania i harmonogramowania oraz most do sygnałów z rynku. Napisałem też zabezpieczenia (guardrails), które nie pozwalają systemowi zboczyć z kursu, i to one okazały się ważniejsze niż same funkcje.\n\nJestem jedynym użytkownikiem, więc jestem też tym, który każdą wadę odkrywa na własnej skórze.",
    decisions: [
      {
        decision:
          "Podzieliłem system na dwie części: agenta uruchamianego z harmonogramu, który tylko przygotowuje i podaje materiał, oraz aplikację, która jest właścicielem całego oceniania. Agentowi wprost nie wolno przyznawać postępu.",
        why: "Jeśli to samo, co pisze lekcję, przyznaje też punkty, może po cichu nagradzać mnie za samo pojawienie się, a nie za to, że coś wiem. Rozdzielenie ich oznacza, że postęp da się zdobyć tylko na żywo, wpisując odpowiedź, która zostanie oceniona. Agent może działać codziennie, niezależnie od tego, czy się pojawię; mój wynik rusza się dopiero wtedy, gdy naprawdę wykonam pracę.",
        rejected:
          "Jeden agent robiący wszystko. To prostsze i od tego zacząłem. Przez to serie i punkty straciły znaczenie, bo narastały z automatyzacji, a nie z przypominania sobie.",
        tradeoff:
          "Dwa komponenty, które muszą się zgadzać co do dokładnego formatu pliku, i parser, który się psuje, gdy któraś strona odpłynie. Trzymam format zamrożony i wersjonuję go, zamiast pozwalać każdej stronie improwizować. Na końcu ta zasada się opłaciła: skoro agent nie mógł przyznawać punktów, wynik jasno pokazał, że przestałem grać.",
      },
      {
        decision:
          "Nigdy nie pokazuj odpowiedzi przed przewidywaniem. Aplikacja wymusza pisemne zgadnięcie, a potem ocenia je modelem względem zweryfikowanego klucza.",
        why: "Rozpoznanie sprawia wrażenie wiedzy, a nią nie jest. Wymuszenie deklaracji na starcie zamienia każde ćwiczenie w prawdziwy test zrozumienia, a różnica między tym, co przewidziałem, a tym, co faktycznie się wykonało, to jedyny użyteczny sygnał w całym systemie.",
        rejected:
          "Czytanie skomentowanego kodu z wynikiem obok, tak jak działa większość tutoriali. Jest wygodniejsze i produkuje dokładnie tę iluzję kompetencji, przed którą uciekałem.",
        tradeoff:
          "Jest wolniej i boli. Sesje, w których mylę się trzy razy pod rząd, uczą najwięcej i są najgorsze w odczuciu, a nie da się mieć pierwszego bez drugiego.",
      },
      {
        decision:
          "Wykonuj każdy fragment kodu, zanim jego wynik będzie mógł zostać kluczem odpowiedzi, i co tydzień weryfikuj ponownie najstarsze ćwiczenia.",
        why: "System treningowy, który uczy błędnych odpowiedzi, jest gorszy niż żaden. Dlatego oczekiwany wynik nie jest wydedukowany, tylko wyprodukowany: kod się wykonuje, a zapisywany jest prawdziwy wynik. Cotygodniowy przebieg uruchamia ponownie najstarsze ćwiczenia i poprawia bank, jeśli rzeczywistość się rozjechała, zapisując każdą poprawkę.",
        rejected:
          "Zaufanie wynikowi przewidzianemu przez model. Modele są pewne siebie i błędne co do kolejności wykonania i przypadków brzegowych dokładnie tam, gdzie mieszkają ciekawe ćwiczenia.",
        tradeoff:
          "Każde ćwiczenie kosztuje jedno wykonanie przy tworzeniu i kolejne przy utrzymaniu, co ogranicza tempo, w jakim bank może rosnąć. Wolę mniejszy bank, któremu ufam, niż duży, któremu nie ufam.",
      },
      {
        decision:
          "Zapisuj każdą lekcję w banku jako obiekt o ustalonej strukturze, zamiast zostawiać ją w notatce z postępem, i codziennie dokładaj jedno dodatkowe ćwiczenie do najsłabszego tematu.",
        why: "Lekcja, która istnieje tylko w bieżącym logu, znika w chwili rotacji loga. Zapisana w banku jako dane może zostać podana ponownie w rundzie ćwiczeniowej, później ulepszona albo zamieniona w trudniejszy wariant. Codzienne dokładanie celuje w temat z najmniejszą liczbą ćwiczeń, więc pokrycie się wyrównuje, zamiast zbierać się wokół tego, co akurat w danym tygodniu wydało mi się ciekawe.",
        rejected:
          "Trzymanie lekcji wyłącznie w opisowym pliku postępu: tak robiłem na początku i dlatego wczesny materiał stał się bezużyteczny.",
        tradeoff:
          "Schemat do utrzymania i realne ryzyko uszkodzenia rosnącego pliku JSON. Zapisuję do niego tylko przez skrypt, który parsuje, dopisuje do właściwej tablicy, czyta ponownie i raportuje liczby, po incydencie, w którym lekcje wylądowały w niewłaściwym koszyku.",
      },
      {
        decision:
          "Pozwól prawdziwym ogłoszeniom o pracę edytować program nauki, ale wyłącznie przez twarde zabezpieczenia: nigdy temat z mojej jawnej listy wykluczeń, najwyżej jeden nowy temat tygodniowo, bramki opanowania nietykalne, zapis tylko przez dopisywanie.",
        why: "Mój plan to hipoteza o rynku; ogłoszenia to dowody. Osobny skaner czyta prawdziwe oferty i, kiedy ten sam wymóg wraca raz za razem, dodaje go do programu i zapisuje dlaczego. Zabezpieczenia istnieją, bo nieograniczona pętla sprzężenia zwrotnego goniłaby każdy trend i przepisywała plan co tydzień, co jest po prostu wolniejszym sposobem na nienauczenie się niczego.",
        rejected:
          "Samodzielne przeglądanie rynku co kilka miesięcy. Nie robię tego regularnie, a zanim zauważę zmianę, mam za sobą kwartał spędzony nie na tym, na czym trzeba.",
        tradeoff:
          "Program rośnie z dwóch stron, mojej i rynku, więc potrzebuje sędziego. Tym sędzią są reguły: kolejność „najsłabszy temat najpierw” i bramki opanowania zawsze wygrywają ze świeżym sygnałem z rynku. Skaner wstrzymałem 30 listopada 2026.",
      },
    ],
    build:
      "Każdego ranka agent czytał, na czym stoję, wybierał kolejne pojęcie, zaczynając od najsłabszego tematu, i budował jedno ćwiczenie: małą historię, dwa kawałki kodu, diagram, pytanie o przewidywanie i quiz z trzema pytaniami. Uruchamiał kod, żeby uchwycić prawdziwy wynik, i zapisywał wszystko w ustalonym formacie. Potem wkładał to samo ćwiczenie do banku i uzupełniał temat, który był najcieńszy.\n\nAplikacja to miejsce, w którym dzieje się właściwa sesja. Czyta przygotowaną lekcję, odmawia ujawnienia czegokolwiek, zanim nie zadeklaruję przewidywania, ocenia to, co wpisałem, i sama zapisuje wynik: punkty, poziom, serię i nowe karty rozplanowane przez powtórki rozłożone w czasie (spaced repetition). Sześć zakładek, pierścienie postępu, rangi i walki z bossami: bo nudną wersję przestaję otwierać.\n\nMiędzy fazami stoją bramki opanowania: co piąta ukończona sesja to mieszany punkt kontrolny, a nowa faza otwiera się dopiero po jego zaliczeniu. Wejście o szczebel wyżej na drabinie ról wymaga prawdziwego artefaktu (linku, repozytorium, czegoś, co istnieje), a nie deklaracji, że się czegoś nauczyłem.\n\nCotygodniowego cyklu ulepszeń broniłbym najmocniej. Weryfikuje ponownie trzy najstarsze ćwiczenia, przepisuje te słabe i awansuje wszystko, co zaliczyłem dwa razy, do trudniejszego wariantu, zachowując oryginał. Nic nigdy nie jest usuwane, tylko wersjonowane.",
    evals:
      "Każda lekcja została uruchomiona, zanim czegokolwiek uczyła. Do 23 grudnia 2026 było ich 158, po jednej dziennie, a bank miał blisko 390 ćwiczeń w JavaScripcie i Pythonie.\n\nOstrzejszy sprawdzian to ten, którego nie zaprojektowałem: awarie, które wyłapał. Jeden przebieg zapisał kiedyś plik postępu w trybie nadpisywania i zniszczył kilkaset linii archiwum. Stan gry dało się odtworzyć, zarchiwizowanych szczegółów już nie. Inny przebieg włożył nowe lekcje do niewłaściwej części banku, więc pojawiły się jako walki z bossami zamiast ćwiczeń. Oba dały trwałe zasady: do plików stanu tylko się dopisuje, a zapis idzie przez skrypt, który czyta plik jeszcze raz i podaje liczby.\n\nPotem przyszło porównanie, które znaczyło najwięcej. Lekcja była gotowa każdego dnia, a zapis ocenionych odpowiedzi urwał się dużo wcześniej. System, który liczyłby przygotowane lekcje, pokazałby mi idealne pół roku. Ten liczył odpowiedzi.",
    limitations:
      "Rozwiązał nie tę połowę. Przygotowanie lekcji nigdy nie było tym, co mnie zatrzymywało, a system zrobił się bardzo dobry w przygotowywaniu lekcji. Codzienne zadanie, które rusza o czasie, na każdym ekranie wygląda jak postęp.\n\nPierwszego dnia powinienem był dać mu zasadę zatrzymania: dwa tygodnie bez odpowiedzi i agent sam staje i pyta. Następny dostanie ją, zanim dostanie jakąkolwiek funkcję.\n\nReszta jest węższa. Ocenianie modelem wystarcza, żeby wyłapać błędne przewidywanie, ale egzaminatorem nie jest. A zakres był mały celowo: czytanie i przewidywanie kodu. Pisanie go od pustego pliku to inna umiejętność i tego system nie obejmuje.",
    results:
      "To, co zostało, jest publiczne. Lekcje są pod adresem github.com/kamiljan11/code-reading-quest, a trener, który działa bez internetu w dowolnej przeglądarce, pod adresem github.com/kamiljan11/predict-then-verify.\n\nCzęści tego projektu użyłbym jutro jeszcze raz: odpowiedzi z naprawdę uruchomionego kodu, przewidywanie przed każdą odpowiedzią i pliki stanu, do których wolno tylko dopisywać.\n\nDo innej pracy wziąłem stąd jedno pytanie. W firmach to samo dzieje się z raportami, pulpitami i newsletterami: wychodzą o czasie i często nikt nie sprawdza, czy ktoś je otwiera. Oddziel część, która produkuje, od części, która liczy użycie, i patrz najpierw na tę drugą. W grudniu zapytałem o to przy wszystkich moich zaplanowanych zadaniach i tego samego dnia wyłączyłem jeszcze dwa.",
    principle:
      "Automatyzacja może przygotować pracę. To, czy do niej usiądę, nadal zależy ode mnie.\n\nLicz użycie od pierwszego dnia i trzymaj licznik z dala od części, która produkuje. Weryfikuj, zanim zaczniesz uczyć, bo pewna siebie błędna odpowiedź jest gorsza niż żadna. I pisz swoje zabezpieczenia z incydentów, które naprawdę miałeś.",
    stack: [
      "Scheduled agent (daily lesson feeder)",
      "Self-built training app (in-app grading)",
      "Spaced repetition (SM-2)",
      "Structured exercise bank (JSON, versioned)",
      "Node / Python execution for verified outputs",
      "Job-market scanner feeding the curriculum",
      "Append-only state files with recovery rules",
    ],
  },
  {
    slug: "fleet-quality-pipeline",
    title:
      "Kontrole jakości dla trzydziestu projektów: jeden dzień wdrożenia, pięć miesięcy poprawek",
    resultsPreview:
      "W lipcu 2026 około trzydziestu moich projektów dostało w jeden dzień ten sam minimalny standard: automatyczne kontrole przed każdą zmianą, przegląd przez AI i blokadę, która nie wpuszcza zmiany z nieudaną kontrolą. Potem rzeczywistość poprawiła mnie trzy razy. Jedna zła linia we wspólnym szablonie zepsuła kontrole wszędzie naraz. Monitor, który miał zaglądać na moje strony co dziesięć minut, naprawdę zaglądał około trzech razy dziennie. A przegląd przychodził za późno, więc przeniosłem go do chwili, w której kod powstaje. Od listopada recenzenci zostawili tam 16 965 uwag.",
    problem:
      "Każde repozytorium miało własne pojęcie o tym, co znaczy „gotowe”. Część miała testy, część linter, większość tyle dyscypliny, ile akurat pamiętałem, żeby zastosować w tygodniu, w którym je budowałem. Jedna osoba utrzymująca tyle baz kodu nie robi przeglądu pull requestów o drugiej w nocy, więc jakość była tym, co akurat wyegzekwował mój dawny ja.\n\nA ryzyko nie było hipotetyczne. Na tych repozytoriach stoją prawdziwe firmy: strony klientów, platforma operacyjna, system warsztatowy. Zależność ze znanym CVE albo niechlujny commit nie ogłaszają się same. Po prostu tam siedzą, aż zaczną kosztować.\n\nZwykłe rozwiązanie to dyscyplina. Nie ufam dyscyplinie przy tej skali. Ufam ustawieniom domyślnym.",
    context:
      "Flota liczyła około trzydziestu repozytoriów (projektów z kodem) na jednym koncie GitHub: od platform produkcyjnych po małe wdrożenia dla klientów. W grudniu 2026 jest ich na koncie 68, z czego 57 czynnych. Jeden właściciel, prawie żadnych innych rąk i agenci, którzy dopisują kod codziennie. Żadnego standardu CI, żadnego wspólnego procesu przeglądu, żadnego monitoringu poza tym, co akurat miały pojedyncze projekty.\n\nOgraniczenia: musiało wejść na każde repozytorium bez tygodni pracy przy każdym z osobna, musiało trzymać się w repozytoriach, które otwieram rzadko, i musiało pilnować kodu wygenerowanego przez AI tak samo ostro jak mojego, bo większość nowego kodu pisze tu agent, a agent z przyjemnością doda trzysta linii tam, gdzie wystarczy trzydzieści.",
    myRole:
      "Zaprojektowałem pipeline, napisałem narzędzia wdrożeniowe i skrypty flotowe, a samo wdrożenie przeprowadziłem w całej flocie w jeden dzień. Szablony, bramki, zasada „netto na minus” i częstotliwość audytów to moje decyzje. Ciężką robotę w każdym przebiegu (skanowanie, przegląd, poprawki) wykonują agenci działający w ramach tych zasad.",
    decisions: [
      {
        decision:
          "Dostarczyć pipeline jako wersjonowane szablony plus skrypt wdrożeniowy uruchamiany jedną komendą, a nie jako ręczną robotę przy każdym repozytorium.",
        why: "Trzydzieści repozytoriów oznacza, że każdy ręczny krok wykonuje się trzydzieści razy i za każdym razem byle jak. Jedna komenda kopiuje pliki workflow, konfigurację przeglądu i szkielet dokumentacji do repozytorium oraz podpina ochronę gałęzi, więc nowe repozytorium dostaje pełny standard jedną komendą przed pierwszym pushem. To krok ręczny, zapisany w moich zasadach jako obowiązkowy, a nie automat. Standard żyje w jednym miejscu i stamtąd idzie dalej.",
        rejected:
          "Konfigurowanie każdego repozytorium ręcznie, kiedy stanie się „wystarczająco ważne”. Dokładnie tak flota stała się niespójna.",
        tradeoff:
          "Monokultura szablonu: jedna zła linia we wspólnym szablonie trafia od razu do każdego repozytorium. Przyjąłem to ryzyko świadomie i zapłaciłem za nie, z czego sekcja weryfikacji rozlicza się szczegółowo.",
      },
      {
        decision:
          "Nadać pętli samodoskonalenia twardą zasadę netto na minus: jej pull requesty muszą usuwać więcej kodu, niż dodają.",
        why: "Nieograniczony agent z zadaniem „regularnie poprawiaj kod” to maszyna do puchnięcia kodu: refaktoryzuje przez dodawanie, dosypuje funkcje pomocnicze, a flota z każdym przebiegiem robi się cięższa. Wymuszenie usuwania netto odwraca bodziec: jedyne dozwolone poprawki to uproszczenia, usuwanie martwego kodu i konsolidacja.",
        rejected:
          "Dowolna pętla poprawek oceniana po „jakości”. Jakość to dokładnie to, na co model będzie się powoływał, dodając 400 linii.",
        tradeoff:
          "Część naprawdę dobrych zmian dodających kod nie przechodzi przez bramkę i musi wyjść ze zmiany zainicjowanej przez człowieka. To w porządku. Zadaniem pętli jest zmniejszać entropię, a nie budować funkcje.",
      },
      {
        decision:
          "Egzekwować zasady po stronie serwera, czyli ochronę gałęzi i wymagane sprawdzenia (checks) na GitHubie, zamiast ufać lokalnym hookom i dobrym intencjom.",
        why: "Lokalne hooki da się pominąć jedną flagą, a agent albo spieszący się człowiek prędzej czy później je pominie. Ochrony po stronie serwera nie da się obejść z laptopa: przy czerwonym sprawdzeniu merge po prostu się nie dzieje. Sprawdziłem, że ochrona trzyma na każdym aktywnym repozytorium, które testowałem: dziesięć na dziesięć.",
        rejected:
          "Oparcie się wyłącznie na warstwie pre-commit. Zostaje jako coś, co daje szybką informację zwrotną lokalnie, ale to pas bezpieczeństwa, nie ściana.",
        tradeoff:
          "Czerwone CI naprawdę blokuje teraz pracę, także moją, także w najgorszym możliwym momencie. O to właśnie chodzi i dlatego awaria CI w całej flocie dwa tygodnie później faktycznie zabolała.",
      },
      {
        decision:
          "Zbudować monitor stron samemu, zamiast go kupować, i zabrać go z GitHuba, kiedy harmonogram okazał się fikcją.",
        why: "Padnięta strona klienta to ta awaria, o której osoba pracująca w pojedynkę dowiaduje się ostatnia. Potrzebowałem tylko czegoś, co otwiera każdą stronę według harmonogramu i pisze do mnie, kiedy któraś nie odpowiada. GitHub uruchamiał to za darmo, a alarm trafiał tam, gdzie i tak pracuję.",
        rejected:
          "Płatna usługa monitorowania. To następny dostawca, login i abonament do pilnowania, za coś, co mogłem mieć na własność od początku do końca.",
        tradeoff:
          "GitHub nie obiecuje, że darmowe zadania ruszą o czasie. Harmonogram mówił: co dziesięć minut. Zapis mówi: od jednego do sześciu razy dziennie, średnio około trzech. Od 23 grudnia mały zegar na moim laptopie otwiera siedem stron co dziesięć minut, a GitHub zostaje jako druga para oczu na czas, kiedy laptop śpi.",
      },
    ],
    build:
      "Dzień wdrożenia zaczął się od szablonów. Zmiana nie wejdzie, dopóki nie przejdzie sprawdzenie kodu, typów i testy, ani wtedy, gdy używana biblioteka ma poważną znaną dziurę albo licencję, która zmusiłaby mnie do otwarcia własnego kodu. Potem skrypt przeszedł przez projekty i wstawił to wszystko, jeden po drugim, za jednym posiedzeniem. Nowy projekt dostaje to samo jedną komendą.\n\nDo tego doszły trzy zadania dla całej floty: pętla, która może proponować tylko zmiany usuwające więcej kodu, niż dodają, monitor stron i skan wszystkiego, co agent mógłby uruchomić na moim komputerze, bo agenci instalują różne rzeczy.\n\nNajwiększa zmiana przyszła jesienią. Przegląd na GitHubie pojawia się wtedy, gdy praca jest już nazwana skończoną. Dlatego odbywa się teraz w tej samej sesji, w której powstaje kod. Kilku recenzentów, każdy z jednym zadaniem, na przykład kod, bezpieczeństwo, dane albo utrzymanie, czyta zmianę bez wiedzy, jak powstała. Uwaga bez polecenia, które pokazuje problem, się nie liczy, a osobny agent próbuje obalić te poważne. Zasady, recenzenci i lista awarii, z których się wzięli, są publiczne jako Higher Mind, pod adresem github.com/kamiljan11/coding-higher-mind.\n\nPrzestałem też wciskać zasady do starych projektów. Od października 2026 nowa zasada najpierw tylko patrzy, blokować może dopiero po prawdziwym wypadku, a do nowych projektów trafia przez szablon. Stare zmieniają się wtedy, kiedy o to poproszę.",
    evals:
      "W dniu wdrożenia sprawdziłem blokadę na dziesięciu czynnych projektach i wszystkie dziesięć trzymało. Skan przeszedł przez 1844 pliki i zgłosił 51 podejrzeń. Po przeglądzie żadne nie okazało się atakiem.\n\nPrawdziwy test przyszedł nieproszony. Dwa tygodnie później mój własny zaplanowany audyt zgłosił, że wszystkie sprawdzone projekty nie przechodzą kontroli. Przyczyna była moja: poprawka bezpieczeństwa we wspólnym szablonie była błędna, a skoro każdy projekt korzysta z tego samego szablonu, każdy odziedziczył ją naraz. Jeden poprawiony plik naprawił wszystkie.\n\nOd 1 listopada 2026 każda uwaga recenzentów jest zapisywana razem z tym, co się z nią stało. Do 24 grudnia było ich 16 965 z 2269 przeglądów. 12 207 zostało naprawionych. 298 było tak poważnych, że zatrzymały zmianę, i 282 z nich naprawiono. Agent, którego zadaniem jest obalanie uwag, odrzucił 247. Zapis prowadzi ten sam system, który mierzy. Liczy pracę i nic nie mówi o tym, co recenzenci przeoczyli.",
    limitations:
      "Jeden wspólny szablon oznacza, że jedna pomyłka trafia do wszystkich projektów naraz. To samo, dzięki czemu naprawa jest tania, sprawia, że błąd jest drogi. Wersje i audyty trzymają to ryzyko w ryzach, ale go nie usuwają.\n\nPętla, która zmniejsza kod, chodziła co tydzień tylko przez kilka tygodni. 9 sierpnia 2026 zdjąłem ją z harmonogramu, bo sprzątała także stare projekty, o które nikt jej nie prosił. Dziś uruchamiam ją ręcznie, po jednym projekcie naraz, więc nie powiem, ile oszczędziłaby na dłuższą metę.\n\nJest też kontrola samych kontroli, raz w tygodniu. W grudniu świeciła na czerwono trzy środy z rzędu, głównie z powodu drobiazgów. Kontrolka, która pali się zawsze, przestaje cokolwiek znaczyć.\n\nDo tego całość pilnuje jakości kodu. Czysta, przetestowana i bezpieczna funkcja nadal może być niewłaściwą funkcją.",
    results:
      "38 z 57 czynnych projektów ma dziś ten sam minimalny standard, a nowy startuje z niego po jednej komendzie. Pozostałe 19 to głównie opisy, pliki projektowe, prototypy i małe narzędzia.\n\nStrony otwiera co dziesięć minut monitor, którego jestem właścicielem. Skan wszystkiego, co agenci mogą uruchomić na moim komputerze, odbywa się od 23 grudnia co tydzień. A jedyną awarię, która trafiła we wszystkie projekty naraz, znalazł własny audyt systemu i naprawił ją jeden plik.\n\nJeśli prowadzisz więcej niż kilka projektów, zacznij od blokady na serwerze, bo zasada, którą da się pominąć w zabieganym dniu, zostanie pominięta. Potem porównaj swoje harmonogramy z zapisem. Mój mówił: co dziesięć minut, i miesiącami to nie była prawda.",
    principle:
      "Przy tylu projektach jakość musi być punktem startu, a nie decyzją. Umieść zasady na serwerze, gdzie nikt ich nie pominie. Rozsyłaj je z jednego miejsca, żeby jedna naprawa poprawiała wszystko. I wyceluj audyt we własne kontrole, bo to, co pilnuje twojego kodu, prędzej czy później samo wymaga pilnowania.",
    stack: [
      "GitHub Actions (CI quality gate)",
      "Claude Code reviewer agents (fresh context)",
      "Server-side branch protection",
      "Semgrep + dependency/license scanning",
      "Net-negative auto-improve loop (on demand)",
      "Self-built website monitor (laptop timer, GitHub as backup)",
      "Weekly scan of agent-executable code",
      "One-command repo bootstrap (fleet templates)",
    ],
  },
  {
    slug: "worktime-human-and-agent-hours",
    title: "Rozliczanie godzin, kiedy połowę pracy robią agenci",
    resultsPreview:
      "Narzędzie, które liczy godziny ludzi i ich agentów AI w podziale na projekty klientów, z danych, które każdy komputer już ma: zapisów sesji Claude Code i historii gita. Zakończone dni zamrażają się w rejestrze, w którym każdy wpis jest powiązany skrótem z poprzednim, z komputera wychodzą tylko dzienne sumy, a minuta, której nie da się przypisać do klienta z podanym powodem, nigdy nie trafia po cichu na fakturę. Publiczna wersja ma 764 testy, uruchamiane na Linuksie i Windowsie, oraz pokaz na wymyślonych danych, który trwa minutę.",
    problem:
      "Kiedy klient płaci za godziny, uczciwe pytanie brzmi: co się działo w tych godzinach? Z agentami AI część pracy idzie wtedy, gdy ja robię coś innego, a jedna sesja Claude Code potrafi w połowie przejść z kodu jednego klienta do kodu drugiego. Stoper włączany i wyłączany ręcznie nie widzi czasu agentów, za to łapie moje przerwy na kawę. Odtwarzanie tygodnia z pamięci w piątek jest jeszcze gorsze: daje dokładnie tę liczbę, której klient ufa najmniej.\n\nChciałem godzin, które same się tłumaczą: każda rozliczona minuta przypisana do projektu razem z powodem, dla którego tam trafiła.",
    context:
      "Prace dla klientów rozliczamy we dwóch: ja na Linuksie, mój wspólnik na Windowsie. Obaj pracujemy z agentami Claude Code. Zapisy, które zostawiają ci agenci, zawierają polecenia, ścieżki plików i dane klienta, więc nie mogą opuścić komputera, na którym powstały. Jeden opiekun kodu, zero budżetu na nowe serwery, a instalacja po stronie wspólnika ma się sprowadzać do jednego polecenia i skrótu na pulpicie.\n\nNarzędzie powstało 20 listopada 2026, na początku dla jednego projektu klienta, z miejscem na kolejne firmy od pierwszego dnia.",
    myRole:
      "Ustaliłem zasady: co liczy się jako praca, które sygnały decydują o kliencie, co nigdy nie może opuścić komputera i co rozliczona godzina musi umieć udowodnić. Każda z tych decyzji jest spisana jako osobny zapis decyzji: na razie jest ich 15, z tego 12 w publicznej wersji. Kod i testy napisały agenty Claude Code według tych zasad, a ja przeglądałem decyzje i sprawdzałem liczby na dniach, które pamiętałem.",
    decisions: [
      {
        decision:
          "Mierzyć z danych, które już istnieją, tylko do odczytu: zapisów sesji agentów, commitów w gicie, opcjonalnego dziennika obecności, a do tego ręcznych wpisów na spotkania i telefony.",
        why: "Nikt nie musi pamiętać o włączeniu stopera, a czas agentów w ogóle zostaje policzony. Zadanie w tle mierzy co 15 minut, niezależnie od tego, czy ktoś na nie patrzy.",
        rejected:
          "Ręczny stoper albo oznaczanie każdej sesji ręcznie. Jedno i drugie zależy od dyscypliny pod koniec długiego dnia. Ręczne oznaczanie zostało tylko jako poprawka dla sesji, którą reguły przypisały źle.",
        tradeoff:
          "Narzędzie zależy od formatu zapisów programu, nad którym nie mam kontroli. Dlatego kontrola stanu uruchamia dołączony przykładowy zapis ze znanym wynikiem i głośno zgłasza błąd, gdy zmieni się format albo reguły.",
      },
      {
        decision:
          "Przypisywać czas do projektu dla każdej wymiany w rozmowie, jako „pewny” albo „prawdopodobny”. Czas prawdopodobny jest pokazywany, ale trafia do rozliczenia dopiero po akceptacji człowieka.",
        why: "Jedna sesja może zmienić klienta w połowie, a sesje koordynujące innych agentów działają w folderze roboczym, który nie jest repozytorium żadnego klienta. Dowody z każdej wymiany (którego repozytorium dotknęło narzędzie, z domeny którego klienta pochodziła strona) kładą każdy odcinek tam, gdzie należy, razem z kodami powodów.",
        rejected:
          "Jeden projekt na sesję, wybierany po folderze roboczym. Proste i łatwe do wyjaśnienia, ale sesje koordynujące liczyłyby się jako nic, a każda zmiana klienta w trakcie sesji szłaby na konto złego klienta.",
        tradeoff:
          "Część czasu czeka na decyzję człowieka, zamiast liczyć się automatycznie. Przy fakturze to właściwe ustawienie domyślne.",
      },
      {
        decision:
          "Zamrażać zakończone dni w rejestrze, do którego można tylko dopisywać, a każdy wpis niesie skrót poprzedniego. Ręcznego wpisu nigdy się nie edytuje ani nie kasuje, tylko anuluje nowym wpisem.",
        why: "Pytanie o rozliczenie po kilku miesiącach wymaga pokazania, kto co dodał albo usunął i kiedy. Każda zmiana starego wpisu przerywa łańcuch, a kontrola wskazuje wpis, który go przerwał.",
        rejected:
          "Zwykły plik do edycji, w którym zmiana nie zostawia śladu, oraz baza SQLite, solidna, ale binarna i edytowalna wiersz po wierszu, chyba że sam zbuduję ślad zmian.",
        tradeoff:
          "To zabezpieczenie pokazuje ingerencję, ale jej nie uniemożliwia: ktoś z dostępem do pliku może przepisać cały łańcuch. A poprawki zbierają się jako nowe wpisy zamiast schludnych edycji.",
      },
      {
        decision:
          "Wymieniać między dwiema osobami tylko dzienne sumy, przez gałąź „data” prywatnego repozytorium git.",
        why: "Git daje za darmo historię, obsługę konfliktów i kontrolę dostępu, a obaj już go mamy. Eksportowane pliki są budowane z listy dozwolonych pól, więc ścieżka ani treść polecenia nie wyciekną przypadkiem.",
        rejected:
          "Wspólny folder na dysku sieciowym, baza danych w chmurze i pliki CSV wysyłane mailem. Każde z tych rozwiązań albo dokłada infrastrukturę, albo gubi historię.",
        tradeoff:
          "Druga osoba potrzebuje Gita i konta na GitHubie, a sumy przychodzą z opóźnieniem do 15 minut.",
      },
    ],
    build:
      "Narzędzie wiersza poleceń i małe lokalne okno „Czas pracy” (serwer WWW z biblioteki standardowej, otwierany jak aplikacja). Jedno polecenie konfiguruje komputer: na Linuksie instaluje timery systemd, na Windowsie zadanie w Harmonogramie zadań. Synchronizacja idzie co 15 minut, raport o 23:50: dzienne sumy, czas prawdopodobny czekający na decyzję i czytelne podsumowanie.\n\nWszystko, co doszło później, trzyma się jednej zasady: jest pokazywane obok godzin, nigdy od nich nie odejmowane i nigdy nie wysyłane na drugi komputer. Czas stracony przez zrywane połączenie, dodany po dniu, w którym Wi-Fi padało w środku sesji. Praca agentów wyceniona po cennikowych stawkach API i jako część tygodniowego limitu subskrypcji. Minuty GitHub Actions na projekt po cenie z cennika.\n\nW grudniu do mojej wersji doszły trzy rzeczy, których w publicznym kodzie jeszcze nie ma. Pierwsza to spotkania. Dwie rozmowy z klientem jednego dnia zostały zmierzone jako zero minut, bo rozmowa nie zostawia niczego, co narzędzie mogłoby przeczytać. Teraz bierze z notatki ze spotkania datę, długość i projekt, i nic poza tym. Druga to czas, w którym komputer pracuje sam: długi test idzie dalej, kiedy milczymy i ja, i agent, więc widać go obok naszych godzin. Trzecia to plik z dziennymi liczbami jednego projektu, który mogę dać klientowi. Narzędzie zapisuje go na prośbę i nigdy samo nie wysyła.\n\nAktualizacje są automatyczne: każda synchronizacja przesuwa kod do gałęzi „stable”, więc wspólnik nigdy nie musi niczego aktualizować ręcznie.",
    evals:
      "764 testy w publicznej wersji, uruchamiane na Linuksie i na Windowsie przy każdej zmianie, i 873 w mojej. Przypisywanie czasu jest sprawdzane na opisanym zestawie syntetycznych sesji: zmiana klienta w połowie sesji, sesje koordynujące, wklejony log wspominający innego klienta, sesja dla zupełnie innej firmy. Każda wymiana ma znaną poprawną odpowiedź, a test porównuje ją z tym, co zdecydowało narzędzie.\n\nPolecenie „doctor” sprawdza pokrycie źródeł, łańcuch rejestru, ostatni sygnał życia każdej osoby i przykładowy zapis.\n\nJedna liczba była błędna w pouczający sposób. Zadanie testowe, które dobę czekało w kolejce, a potem zostało anulowane, liczyło się jako 1440 minut pracy. Teraz zadanie liczy się dopiero od chwili, w której weźmie je maszyna.\n\nJedna kontrola przyszła gratis. Żeby opublikować kod, zamieniłem nazwę klienta, jego domeny i nazwisko wspólnika na neutralne zastępniki w kodzie, dokumentacji i testach, a cały zestaw testów nadal przeszedł. To dość mocny dowód, że żaden klient nie jest wpisany na sztywno w logikę.",
    limitations:
      "Trafność jest mierzona na syntetycznych sesjach, a nie na prawdziwym, ręcznie sprawdzonym miesiącu. To porównanie jest następnym uczciwym krokiem.\n\nStronę Windowsa pokrywa CI, ale na razie narzędzie działa codziennie tylko na moim komputerze. Prawdziwym testem odbioru będzie pierwszy dzień wspólnika na Windowsie.\n\nNarzędzie mierzy też czas, a nie wartość. Godzina agenta, który kręci się w kółko, liczy się tak samo jak godzina dobrej roboty, a ocena tego to dalej moja praca.",
    results:
      "W codziennym użyciu od końca listopada 2026: rejestr zapisuje się każdego dnia, a raport mówi dla każdego dnia klienta, ile czasu było pewne, ile czeka na decyzję i ile zjadło połączenie. Pytania w rodzaju „ile ten projekt kosztowałby na API?” to teraz sekcja raportu, a nie popołudnie z kalkulatorem.\n\nKod jest publiczny pod adresem github.com/kamiljan11/worktime-open, z zanonimizowanym klientem, więc każdy, kto rozlicza pracę agentów, może zobaczyć, jak to jest liczone. Pokaz korzysta z wymyślonych sesji i niczego nie zmienia na komputerze.",
    principle:
      "Liczba, która trafia na fakturę, powinna umieć się wytłumaczyć. Licz z dowodów, a nie z pamięci, niepewny czas zostaw do decyzji człowieka zamiast zgadywać i zrób tak, żeby historii nie dało się po cichu poprawić, bo ktoś zawsze pyta kilka miesięcy później.",
    stack: [
      "Python 3.11+ (standard library only)",
      "Claude Code transcripts (read-only)",
      "Git data branch for sync",
      "Hash-chained JSONL ledger",
      "systemd timers / Windows Task Scheduler",
      "GitHub Actions (Linux + Windows CI)",
    ],
  },
  {
    slug: "talking-head-video-pipeline",
    title: "Jedno nagranie na wejściu, długi film i shorty na wyjściu",
    resultsPreview:
      "Lokalny system montażu dla mojego kanału na YouTube: na wejściu jedno nagranie, na którym mówię do kamery, na wyjściu długi film i pionowe shorty. Zapisuje, co mówię, planuje cięcia, pilnuje twarzy w kadrze, dokłada animowane plansze i muzykę, a między krokami ma automatycznego krytyka. Film oceniam tak jak widz: zatrzymuję go i wpisuję, co jest nie tak w tej sekundzie, a następny short czeka, aż uwaga zostanie załatwiona. Najcenniejsza lekcja jak dotąd: pierwszy film wyszedł dobrze, a dokładanie kolejnych spisanych reguł pogorszyło następne.",
    problem:
      "Montaż filmu, w którym mówię do kamery, trwa dłużej niż samo nagranie, a każdy short wycięty z niego to kolejny mały montaż. Płacenie montażyście za każdy z nich nie pasuje do kanału, który dopiero startuje. Chciałem czegoś, co montuje tak, jak ja bym montował, na moim laptopie, i co po każdym wskazanym błędzie robi się lepsze, zamiast go powtarzać.",
    context:
      "Wszystko działa na moim laptopie z Linuksem, na darmowych narzędziach open source: whisper.cpp do transkrypcji, ffmpeg do renderu, Chrome bez okna do animowanych plansz. Nagrywam na własnym zestawie z teleprompterem i kamerą, który ma osobne case study. Oba repozytoria, system montażu i jego edytor, są publiczne na GitHubie na licencji MIT.",
    myRole:
      "Decyduję, jak filmy mają być zmontowane, i przeglądam każdy wynik. Każda moja uwaga trafia na listę, a następny short nie powstaje, dopóki nie ma ona swojej kontroli albo zapisanego powodu, dlaczego jej nie potrzebuje. Skrypty napisały agenty Claude Code i to one robią montaż. Moja część to decyzja, co znaczy „dobrze”, co krytyk musi wyłapać i kiedy reguła robi więcej szkody niż pożytku.",
    decisions: [
      {
        decision:
          "Trzymać montaż jako dane i renderować na końcu: cięcie to plan w JSON i lista decyzji montażowych (EDL), a ffmpeg zamienia je w film dopiero na samym końcu.",
        why: "Każda poprawka to zmiana w pliku, którą można przerenderować z wiersza poleceń albo z edytora. Nic nie jest schowane w pliku projektu jakiegoś programu do montażu.",
        rejected:
          "Eksport do klasycznego edytora. Sprawdziłem Kdenlive i przeglądarkowy OpenCut: żaden nie rozumie naszych najazdów, plansz ani reguł, a zmiany zrobione w nich nigdy nie wracają do planu.",
        tradeoff:
          "Musiałem zbudować własny panel montażowy nad plikami planu, zamiast użyć dojrzałego edytora.",
      },
      {
        decision:
          "Postawić między krokami automatycznego krytyka, z trybem, który sam poprawia to, co znajdzie.",
        why: "Krytyk wykonuje 13 kontroli: nieruchome fragmenty, nachodzące na siebie plansze, czas haczyka na początku, poszarpane ujęcia, długość napisów, głośność na poziomie, którego używa YouTube, ucięte słowa, liczby na ekranie bez źródła i inne. Większość problemów wychodzi, zanim cokolwiek się wyrenderuje.",
        rejected:
          "Oglądanie każdego renderu i ręczne notowanie problemów. Da się tak przy jednym filmie, ale nie przy długim filmie i zestawie shortów za każdym razem.",
        tradeoff:
          "Krytyk znajduje tylko to, co sprawdza. Raz wszystkie kontrole były zielone, a głos i tak spóźniał się względem ruchu ust, bo nic nie porównywało obrazu z dźwiękiem. Teraz synchronizacja ust jest mierzona i blokuje render.",
      },
      {
        decision:
          "Pilnować granicy z ffmpeg: plan może przekazać do polecenia renderu tylko liczby, lokalne ścieżki i filtry z listy dozwolonych.",
        why: "Plan pisze model. Bez tej bramki jeden dziwny ciąg znaków w pliku planu mógłby stać się wstrzyknięciem polecenia albo filtra na moim własnym komputerze.",
        rejected:
          "Zaufanie do planu, bo przecież sam go wygenerowałem. Wygenerowane przez model to nie to samo co sprawdzone.",
        tradeoff: "Każdy nowy efekt wizualny musi najpierw trafić na listę dozwolonych.",
      },
      {
        decision:
          "Najpierw shorty: najpierw wycinamy z nagrania shorty, a długi film składamy ze scen shortów, które już przeszły przegląd.",
        why: "Short to mała, szybka bramka jakości. Błąd znaleziony w 40-sekundowym klipie taniej poprawić niż ten sam błąd w środku 15-minutowego filmu.",
        rejected:
          "Montaż najpierw długiego filmu, a potem wycinanie z niego shortów, czyli to, jak system działał do grudnia 2026.",
        tradeoff:
          "To był zakład i następny film złamał tę kolejność. 14 grudnia jego jedenaście shortów i długa wersja powstawały w szkicach obok siebie, a długa była gotowa pierwsza, dwa dni później. Została mała bramka: to, co wytknę w shorcie, musi stać się kontrolą, zanim powstanie następny.",
      },
      {
        decision: "Mierzyć dźwięk, który słyszy widz, w gotowym filmie.",
        why: "Wersja robocza długiego filmu z 14 grudnia miała efekty dźwiękowe, a ja nie słyszałem ani jednego. Leżały około 40 decybeli pod moim głosem. Wszystkie kontrole były zielone, bo pytały, czy efekty są zaplanowane. Teraz program mierzy gotowy dźwięk: co najmniej 85% efektów musi być słychać obok głosu, a na jeden dźwięk może przypadać najwyżej 40% z nich.",
        rejected: "Liczenie efektów w planie, czyli to, co robiła pierwsza wersja.",
        tradeoff:
          "Granice zostały ustawione na słuch, na jednym mówiącym i na filmach po polsku. Inny głos potrzebowałby własnych.",
      },
    ],
    build:
      "Kolejne kroki. Mowa zostaje zapisana razem z czasem każdego słowa. Gramatyka montażu szuka momentów, które warto pokazać: haczyka, liczby, kontrastu, wyliczenia. Powstaje plan cięć, który zostawia słowa w całości i wycina martwe pauzy. Program śledzi moją twarz, więc głowa zostaje w kadrze w wersji szerokiej i w pionowej. Animowane plansze rysuje przeglądarka. Darmowe ujęcia przebitkowe wchodzą tam, gdzie nazywam coś konkretnego, muzyka gra cicho pod głosem, a na końcu jeden program składa wszystko w całość.\n\nNa górze siedzi edytor: odtwarzacz aktualnego planu na żywo, oś czasu ze znacznikami krytyka, transkrypcja, w której kliknięcie słowa wycina je albo przywraca, automatyczne poprawki pokazane, zanim wejdą, historia z cofaniem i kolejka renderu. Zmienia tylko plan, więc wszystko, co w nim zrobię, da się powtórzyć z wiersza poleceń.\n\nW grudniu publiczna wersja dostała więcej z tego, czego używam na co dzień. Kiedy mówię coś, co wymaga danych, film potrzebuje liczb z co najmniej dwóch źródeł, z ich nazwami na ekranie. Kiedy mówię o swoim narzędziu, potrzebuje prawdziwego nagrania tego narzędzia i nie przyjmie rysunku. Mały program czyta dziesięć kanałów z wiadomościami i pokazuje najpierw te tematy, o których pisze najwięcej redakcji: 24 grudnia z 268 nagłówków zrobił 217 tematów, bez żadnego modelu AI. A rejestr moich decyzji pokazuje, których z nich kod naprawdę pilnuje.\n\n24 grudnia dwie kolejne części zostały opublikowane jako propozycje zmian (pull requesty): strona do oceniania próbek i gotowych filmów oraz wysyłanie filmu na YouTube przez jego oficjalny interfejs. Kiedy to pisałem, żaden prawdziwy film jeszcze przez niego nie wyszedł.",
    evals:
      "Poza krytykiem gotowy film jest porównywany z tym, czym miał być. Jest jeszcze raz przepisywany na tekst i porównywany ze scenariuszem, więc ucięte słowo wychodzi od razu. Dźwięk jest sprawdzany względem miejsc zaplanowanych na napisy i plansze, a synchronizacja ust jest mierzona. Potem i tak oglądam całość sam.\n\nNajcenniejszym wynikiem była porażka. Pierwszy film z systemu wyszedł dobrze. Potem każdą moją uwagę zamieniałem w kolejną regułę, zestaw reguł rósł, a montaż robił się gorszy: model stosował reguły wybiórczo. Kierunek od tamtej pory: mniej reguł opisanych słowami, a więcej zamienionych w kontrole, które coś mierzą. Dwa zapisy decyzji są dokładnie o tym.\n\nMoje uwagi są teraz policzone. Na publicznej liście jest ich 235, od 31 października do 14 grudnia 2026. 196 ma swoją kontrolę. Pozostałe mają zapisany powód albo czekają na późniejszy etap.",
    limitations:
      "System jest zbudowany pod jeden kanał i styl jednej osoby. Długie filmy nadal wymagają ode mnie więcej uwagi niż shorty.\n\nPrzegląd już działa i pokazuje, jak bardzo system wciąż mnie potrzebuje: między 5 a 8 grudnia 2026 zostawiłem 109 uwag do dziewięciu shortów. Sprawdza to, co wytknąłem wcześniej. Nowy rodzaj błędu nadal musi zobaczyć człowiek.\n\nWedług stanu z 24 grudnia 2026 najnowsza publiczna wersja jest sprawdzona część po części i nie powstał z niej jeszcze żaden cały film. Moje robi kopia na laptopie.",
    results:
      "Filmy na moim kanale montuje ten system, między innymi ten o badaniu MIT, według którego 95% firm nie widzi zwrotu z AI. Do 24 grudnia 2026 na kanale było pięć długich filmów i ponad 40 shortów.\n\nSystem jest publiczny pod adresem github.com/kamiljan11/video-pipeline, razem z gramatyką montażu, krytykiem, spisanymi decyzjami i listą błędów, które nam się trafiły, każdy obok kontroli, która go teraz łapie.\n\nJeśli w kółko dajesz te same uwagi, ludziom albo maszynie, zapisz je raz i zapytaj, jak dałoby się to zmierzyć. Tego, co da się zmierzyć, przypilnuje program. Reszta zostaje twoją pracą.",
    principle:
      "Reguła, której nie da się zmierzyć, to życzenie. Kiedy wynik pogarsza się w miarę dokładania instrukcji, odpowiedzią rzadko jest kolejna instrukcja: lepiej mniej reguł, każda z kontrolą, która potrafi powiedzieć „nie”.",
    stack: [
      "Python",
      "ffmpeg",
      "whisper.cpp",
      "YuNet face tracking",
      "Headless Chrome (HTML motion cards)",
      "FastAPI + vanilla JS editor",
    ],
  },
  {
    slug: "voice-teleprompter-recording-setup",
    title: "Teleprompter, który słucha, i kamera, która pamięta ustawienia",
    resultsPreview:
      "Mój zestaw do nagrywania na laptopie z Linuksem, zbudowany wokół sprzętu, którego producenci nie wspierają Linuksa. Teleprompter przewija tekst, kiedy mówię, a rozpoznawanie polskiej mowy działa bez internetu. Panel kamery trzyma jeden zmierzony profil ustawień, a nagrywarka zapisuje obraz 1440p, który przetrwa awarię. Części rozmawiają ze sobą: jeden klawisz zaczyna ujęcie, a prompter pokazuje, kiedy kamera odjechała od swojego profilu. Między 4 a 14 grudnia 2026 nagrałem na nim 22 ujęcia, razem 4 godziny i 41 minut, a od 6 grudnia jest też instalator dla innych.",
    problem:
      "Nagrywanie w pojedynkę oznacza robienie też roboty ekipy. Prompter zwykle ktoś przewija. Ustawienia kamery rozjeżdżają się między sesjami, więc materiał z poniedziałku nie pasuje do czwartkowego. Nagranie, które wysypie się w dwunastej minucie, to stracone ujęcie. A aplikacja producenta Elgato Prompter w ogóle nie działa na Linuksie.",
    context:
      "Sprzęt: kamera Razer Kiyo Pro Ultra, Elgato Prompter, który działa jak mały monitor USB przed obiektywem, mikrofon RODE Wireless ME i laptop z Ubuntu 26.04. Teksty to skrypty, które piszę na swój kanał, po polsku. Gotowe nagrania trafiają do mojego systemu montażu.",
    myRole:
      "Zdecydowałem, jak każda część ma się zachowywać: co robi prompter, kiedy odchodzę od tekstu, które ustawienia kamery są właściwe, czego nie wolno stracić. Wszystko testowałem na prawdziwych nagraniach i zgłaszałem, co się psuło. Kod i testy napisały agenty Claude Code.",
    decisions: [
      {
        decision:
          "Rozpoznawać mowę lokalnie na laptopie (Vosk z małym polskim modelem), a nie w chmurze.",
        why: "Prompter musi reagować, kiedy mówię, bez zależności od sieci, a dźwięk nie musi opuszczać pokoju. Silnik mowy siedzi w jednym module, więc jego wymiana niczego więcej nie rusza.",
        rejected:
          "Rozpoznawanie mowy w chmurze. Lepsza trafność, ale opóźnienie i awaria sieci wyszłyby w połowie zdania.",
        tradeoff:
          "Mały model się myli i nie rozpoznaje liczb zapisanych cyframi, więc w skryptach piszę liczby słownie.",
      },
      {
        decision:
          "Dopasowywać mowę do tekstu według jawnych reguł: przesuwać słowo po słowie, kiedy czytam, stać w miejscu, kiedy improwizuję, szukać do 40 słów do przodu, żeby znaleźć miejsce, i cofać się, kiedy powtarzam mniej więcej 4 słowa lub więcej.",
        why: "Prawdziwe mówienie to nie czytanie. Dodaję słowa, pomijam niektóre i powtarzam zdanie, kiedy się potknę. Częste polskie słowa jak „nie” czy „jest” są wszędzie, więc nie liczą się jako dowód pozycji.",
        rejected:
          "Przewijanie ze stałą prędkością, które działa tylko wtedy, gdy nigdy się nie zatrzymujesz, oraz ufanie każdemu rozpoznanemu słowu z osobna.",
        tradeoff:
          "Dodane przeze mnie zdanie, które przypadkiem pasuje do dalszej linijki, nadal może pociągnąć tekst do przodu. Te przypadki sprawdzają testy zbudowane z syntetycznej polskiej mowy.",
      },
      {
        decision:
          "Trzymać jeden profil kamery, dobrany pomiarem, i wczytywać go automatycznie przy każdym podłączeniu kamery. Panel i nagrywarka ustawiają tylko format obrazu, nigdy ustawienia obrazu.",
        why: "Ocena jasności i ostrości na oko na ekranie laptopa wprowadza w błąd. Statystyki sygnału i wykrywanie rozmycia w ffmpeg dały liczby do porównania, a usługa przywraca profil przy podłączeniu, więc restart go nie kasuje.",
        rejected: "Ustawianie kamery na oko przed każdą sesją.",
        tradeoff:
          "Profil pasuje do jednego pokoju i jednego rodzaju światła. Nowe miejsce oznacza nowy pomiar.",
      },
      {
        decision:
          "Nagrywać najpierw do pliku odpornego na awarię i trzymać go, dopóki końcowy MP4 nie zostanie sprawdzony.",
        why: "MP4 ucięty przez awarię często nie da się otworzyć, a plik Matroska (MKV) tak. Po zatrzymaniu ujęcie jest przepakowywane do MP4, a MKV znika dopiero wtedy, gdy długości się zgadzają. Osobny proces-strażnik kończy plik, jeśli ffmpeg padnie, a osierocone ujęcia są odzyskiwane przy następnym starcie.",
        rejected: "Zapis prosto do MP4 i nadzieja, że nic się nie wysypie.",
        tradeoff:
          "Dodatkowe miejsce na dysku w trakcie nagrania i kilka sekund pracy po każdym ujęciu.",
      },
    ],
    build:
      "Teleprompter to mały lokalny serwer z oknem przeglądarki na ekranie Elgato. Wszystko obsługują klawisze: start słuchania, skok o słowo, lustro, wielkość czcionki, lista skryptów, edycja. Pasek stanu pokazuje wczytany skrypt, mikrofon i to, czy kamera nadal jest na swoim profilu, a czerwony przycisk nagrywania steruje nagrywarką.\n\nNagrywarka zapisuje H.264 w 1440p30 przez układ graficzny laptopa, w ustawieniach zalecanych przez YouTube. Po każdym ujęciu w dwóch przebiegach doprowadza głośność do -14 LUFS i sprawdza wynik. Ostrzega, kiedy kamera powtarza więcej niż 2% klatek. Dodałem to po tym, jak zmierzyłem, że przy słabym świetle kamera daje od 25 do 30 klatek na sekundę zamiast 30.\n\nMikrofon wybiera się sam, bezprzewodowy ma pierwszeństwo, a prompter przełącza się w kilka sekund po podłączeniu albo odłączeniu. Tryb czytania na głos czyta mi skrypt syntetycznym głosem, zanim go nagram.\n\n6 grudnia zestaw stał się czymś, co mogą uruchomić inni. Jeden skrypt instaluje części, drugi mówi, czego jeszcze brakuje, a spisany przewodnik pozwala Claude Code przeprowadzić człowieka krok po kroku. Od tego samego dnia prompter przyjmuje polecenia tylko z własnego okna, więc strona otwarta obok nie przesunie tekstu.",
    evals:
      "Dopasowanie w prompterze jest testowane na plikach z syntetyczną polską mową, więc testy działają bez mikrofonu. Nagrywarka przeszła sześć scenariuszy awarii, od zabitego ffmpeg po plik MKV bez zapisanej długości. Głośność sprawdziłem na prawdziwym nagraniu: z -37.7 LUFS do -15.0 LUFS w 2.7 sekundy dla 31-sekundowego ujęcia, blisko celu.\n\nPrawdziwym testem jest samo nagrywanie: na tym zestawie nagrywam swoje filmy na YouTube. Między 4 a 14 grudnia 2026 były to 22 ujęcia, wszystkie w 1440p przy 30 klatkach na sekundę. Najdłuższe pojedyncze nagranie ma 1 godzinę i 31 minut.",
    limitations:
      "Zestaw wyrósł wokół mojego sprzętu i jest sprawdzony tylko na Ubuntu 26.04. Nie działa na macOS ani na Windowsie, a rozpoznawanie mowy rozumie tylko polski.\n\nEkran Elgato potrzebuje sterownika DisplayLink w jądrze, który przebudowuje się przy każdej aktualizacji jądra, a nieudana przebudowa oznacza brak promptera, dopóki się tego nie naprawi. Głos do czytania na głos potrzebuje internetu. Część dodatków kamery, na przykład HDR, nie jest dostępna na Linuksie.",
    results:
      "Jedna osoba nagrywa ujęcie bez pomocy: tekst idzie za głosem, kamera za każdym razem startuje z tych samych ustawień, dźwięk ma głośność pod YouTube, a awaria nie oznacza już straconego ujęcia. Skrypty trafiają z mojego pisania prosto na listę w prompterze.\n\nKod jest publiczny pod adresem github.com/kamiljan11/recording-studio. Żeby go wypróbować, wystarczy laptop z Linuksem, kamera na USB i skrypt po polsku.",
    principle:
      "Kiedy jesteś całą ekipą, narzędzia muszą zauważać to, co zauważyłaby ekipa: gdzie jesteś w tekście, czy kamera odjechała, czy plik jest bezpieczny. Każda z tych rzeczy ma być kontrolą, a nie czymś do zapamiętania.",
    stack: [
      "Python",
      "Vosk (offline Polish speech recognition)",
      "Server-Sent Events",
      "GTK + cameractrls",
      "ffmpeg (VAAPI H.264)",
      "PipeWire",
      "systemd user services",
    ],
  },
  {
    slug: "ai-glossary-written-by-agents",
    title: "666 haseł napisanych z AI i 566 poprawek, których potrzebowały",
    resultsPreview:
      "Publiczny słowniczek trudnych słów o AI i IT, prostym językiem po polsku i po angielsku, dołączony do strony między 21 a 23 grudnia 2026. Napisali go agenci AI, a sprawdzili inni agenci, którzy nie napisali w nim ani słowa. W polskich hasłach zrobili 566 poprawek, w tym 233 dotyczące faktów. Druga wersja językowa wymagała kolejnych 1203. Te 566 poprawek jest wypisanych wiersz po wierszu w publicznym repozytorium.",
    problem:
      "Ludzie słyszą w pracy „token”, „RAG” albo „webhook” i kiwają głową. Wyjaśnienia, które znajdują, są pisane dla inżynierów albo tak uproszczone, że aż nieprawdziwe. Moja seria filmów tłumaczy po jednym takim słowie, a ja chciałem dać widzom miejsce, w którym sprawdzą resztę.\n\nRęczne napisanie kilkuset haseł to miesiące. Poproszenie o nie AI to jedno popołudnie i tekst, który wszędzie brzmi dobrze, a myli się tam, gdzie tego nie zauważysz. Firma, która chce, żeby AI napisało jej bazę pomocy albo opisy produktów, trafia na to samo pierwszego dnia.",
    context:
      "Jest dla ludzi, którzy trafią tu z filmu albo z kursu, który przygotowuję, nie mają technicznego zaplecza i często czytają w telefonie. Słowniczek ma działać bez internetu i w dwóch językach, a dodanie słowa nie może wymagać programisty.\n\nNad resztą stała jedna zasada: prosto, ale prawdziwie. Specjalista, który czyta prostą wersję, nie może powiedzieć „to nie jest to”.",
    myRole:
      "Ustaliłem zasadę, poziomy trudności, wygląd i układ hasła oraz to, co uznajemy za błąd. Agenci Claude Code napisali hasła, przetłumaczyli je i zbudowali strony. Recenzentami też byli agenci AI, każdy uruchomiony bez pamięci o tym, jak tekst powstał.",
    decisions: [
      {
        decision: "Zawsze oddzielać autora od recenzenta.",
        why: "Agent, który przed chwilą napisał zdanie, zwykle się z nim zgadza. Recenzenci, którzy nie znali historii tekstu i mieli szukać tego, do czego przyczepiłby się specjalista, zauważyli, że hasło o GPU opisywało całą kartę graficzną, a hasło o kontenerach obiecywało za dużo.",
        rejected:
          "Poprosić autora o sprawdzenie własnej pracy albo opublikować i czekać na skargi czytelników.",
        tradeoff:
          "Każde hasło jest czytane co najmniej dwa razy, a to kosztuje czas i limity użycia.",
      },
      {
        decision: "Spisać zasadę i zapisywać, co poprawiły recenzje.",
        why: "Zasada mówi, co upraszczać (słowa) i czego nie ruszać (faktów). Mówi też, że porównanie musi przyznać, gdzie przestaje pasować. Dzięki zapisowi powtarzający się błąd zamienia się w nowy wiersz zasady.",
        rejected:
          "Poprawiać po cichu. Tekst byłby ten sam, ale nikt nie umiałby powiedzieć, ile pierwszej wersji było błędne.",
        tradeoff:
          "Zapis jest publiczny, razem z pomyłkami. Moim zdaniem mówi o jakości więcej niż obietnica.",
      },
      {
        decision: "Po recenzji sprawdzić próbkę mocniejszym modelem.",
        why: "Wersja angielska przeszła jedną pełną recenzję. Potem mocniejszy model przeczytał 60 haseł i znalazł 49 problemów w 40 z nich, w tym pięć wprowadzających w błąd. Dlatego pozostałe 606 przeszło drugą recenzję, z tymi rodzajami błędów w instrukcji, i doszło 850 poprawek.",
        rejected: "Zaufać pierwszej recenzji, bo znalazła już 304 rzeczy.",
        tradeoff:
          "Drugiej kontroli próbki nie było, więc nie podam odsetka błędów w końcowej wersji.",
      },
      {
        decision: "Trzymać każde hasło w osobnym pliku, sprawdzanym przez schemat.",
        why: "Dodanie albo poprawienie słowa to jeden mały plik. Zepsuty zatrzymuje testy i nie dociera do czytelnika.",
        rejected:
          "Baza danych albo system do zarządzania treścią. To kolejna usługa do utrzymania dla kilku zmian w tygodniu.",
        tradeoff: "Kto zmienia hasło, musi to zrobić przez GitHuba.",
      },
    ],
    build:
      "Każde hasło ma znaczenie w jednym zdaniu, dłuższe wyjaśnienie, powód, dla którego warto je znać, uwagę, co to słowo zmienia w pracy z AI, i pary poleceń: słabsze i lepsze, z uzasadnieniem. Strony łączą słowa ze sobą, a mapa pokazuje wszystkie jako punkty. Mapa dała mi też zasadę, kiedy przestać: słowo dalej niż cztery kroki od codziennej rozmowy z AI jest poza zakresem.\n\nSłabsze polecenia były na początku zbyt gładkie, ich mediana to 4 słowa. W 1026 prawdziwych polskich wiadomościach z publicznego zbioru danych mediana wyniosła 10. Słabsze polecenie w każdej z 1420 par powstało więc od nowa, tak jak ktoś naprawdę by je wpisał.\n\nSłowniczek można zainstalować w telefonie i otwierać bez internetu. Przez formularz czytelnik może zaproponować słowo.",
    evals:
      "Poprawki są policzone z zapisów. 21 grudnia czterech recenzentów przeszło przez pierwsze 304 hasła i zrobiło 92 poprawki. Recenzje nowych haseł i uwag z następnego dnia dodały 474, z czego 157 dotyczyło faktów.\n\nCzy lepsze polecenia naprawdę działają lepiej? Na 20 wylosowanych hasłach jeden model odpowiedział dwa razy na obie wersje, a dwóch sędziów porównało odpowiedzi, nie wiedząc, która jest która. Lepsze polecenie wygrało 76 z 80 porównań, przegrało 3, a raz był remis. Test trochę mu sprzyjał: sędzia wiedział, czego potrzebuje pytający, a opis tej potrzeby powstał głównie z lepszej wersji. To też jeden model i 20 haseł z 666.\n\nTesty pilnują również budowy: długości tekstów, połączeń między hasłami i tej samej liczby poleceń w obu językach.",
    limitations:
      "Żaden specjalista nie przeczytał wszystkich 666 haseł. Recenzenci to modele AI i mogą przeoczyć to samo co autor. Hasła o prawie, na przykład o RODO i prawie autorskim, wciąż czekają na prawnika i odsyłają do niego czytelnika.\n\nKomplet haseł jest w sieci od 23 grudnia 2026. Nie mam jeszcze liczb o odwiedzinach, powracających czytelnikach ani o osobach, które trafiły z niego na kurs, więc nie mogę powiedzieć, że kogoś przyprowadza.\n\nPierwsza wersja powstała szybko, ale mniej więcej w co czwartym haśle z pierwszej partii było coś do poprawy. Zasadę spisałem dopiero, gdy pierwsze hasła już istniały. Następnym razem będzie pierwsza.",
    results:
      "Słowniczek działa pod adresem kamiljan.com/slowniczek i ma 666 haseł po polsku i po angielsku. Stoi na dotychczasowym hostingu strony, bez nowej usługi do opłacania. Zasada, zapisy poprawek i raport z tłumaczenia są w publicznym repozytorium.\n\nDla firmy, która ma do napisania bazę pomocy, katalog produktów albo podręcznik dla nowych pracowników, najbardziej przydaje się proporcja. Pierwsza wersja była szybkim krokiem. Zaplanuj sprawdzanie jako większą część pracy, oddaj je komuś, kto tekstu nie pisał, a gdy recenzja powie „gotowe”, sprawdź próbkę jeszcze raz.",
    principle:
      "Kiedy maszyna pisze szybciej, niż Ty czytasz, produktem jest sprawdzanie. Ustal, co znaczy „źle”, zanim powstanie pierwsze zdanie, i policz, ile trzeba było poprawić.",
    stack: [
      "Claude Code (writer and reviewer agents)",
      "JSON entries checked with Zod",
      "TanStack Start",
      "TypeScript",
      "Canvas map",
      "Service worker (offline use)",
      "Vitest",
    ],
  },
  {
    slug: "throwaway-machine-for-tests",
    title: "Testy kodu na jednorazowej maszynie. Pierwsza wersja była niebezpieczna",
    resultsPreview:
      "Każdą zmianę w moim kodzie sprawdza maszyna, a za te maszyny płaciłem GitHubowi od minuty: w listopadzie 2026 było to 110,94 dolara. Od 5 do 23 grudnia zapłaciłem 11,86, a w tych samych dniach miesiąc wcześniej 79,54. Około 36 dolarów tej różnicy dało przeniesienie najbardziej ruchliwego projektu na mój laptop, gdzie każde zadanie dostaje świeżą maszynę wirtualną, która potem znika. Reszta to głównie projekty, w których było mniej pracy albo które się skończyły. Pierwsza wersja uruchamiała testy bezpośrednio na laptopie, na którym pracuję. Po 24 minutach i jednym zadaniu wyłączyła ją recenzja.",
    problem:
      "Kiedy kod piszą agenci AI, proponują dużo małych zmian, a każda uruchamia pełny zestaw testów. W prywatnym repozytorium GitHub liczy za to minuty. Mój rachunek urósł z 13,58 dolara we wrześniu do 92,15 w październiku i 110,94 w listopadzie, i nic mnie nie ostrzegło.\n\nMniej testów nie wchodziło w grę. To dzięki nim mogę przyjąć kod, którego sam nie wpisałem. Chciałem tych samych kontroli bez licznika.",
    context:
      "Jedna osoba, kilka prywatnych repozytoriów i jeden laptop z Linuksem, na którym pracuję na co dzień i renderuję filmy.\n\nTo decyduje o wszystkim. Test uruchamia to, co jest w proponowanej zmianie, razem z każdym pakietem, który ona pobiera. Jeśli któryś z tych pakietów jest złośliwy, też się uruchomi.",
    myRole:
      "Wyznaczyłem cel, wybrałem jednorazową maszynę spośród innych rozwiązań i zdecydowałem, które kontrole mogą zejść z GitHuba. Zbudowali to agenci Claude Code. Osobny recenzent bezpieczeństwa, też agent AI, atakował każdą wersję, a dwa jego znaleziska zmieniły projekt.",
    decisions: [
      {
        decision: "Najpierw przeczytać rachunek, potem coś zmieniać.",
        why: "Dane rozliczeniowe GitHuba pokazują minuty dla każdego repozytorium i dnia. Od razu nas poprawiły: agent zapisał z pamięci, który projekt odpowiada za rachunek z października, a dane wskazały inny.",
        rejected: "Zacząć od projektu, który wydawał się najcięższy.",
        tradeoff:
          "Ktoś musi to dalej czytać. Robi to teraz mała codzienna kontrola, która wpisuje ostrzeżenie na moją tablicę zadań, gdy prywatny projekt zużyje w ciągu dnia więcej niż pięć płatnych minut. Od 23 grudnia jest też twardy hamulec: przy pięciu dolarach w miesiącu GitHub przestaje uruchamiać płatne zadania na Linuksie.",
      },
      {
        decision: "Dać każdemu testowi własną maszynę wirtualną i potem ją wyrzucić.",
        why: "Maszyna rusza z czystego obrazu, bierze jedno zadanie i znika razem ze wszystkim, co ono zapisało. Dla następnego nie zostaje nic, o co mogłoby się potknąć.",
        rejected:
          "Dwie prostsze wersje. Pierwsza to testy bezpośrednio na laptopie, włączone na 24 minuty: sprawdzany kod mógł sięgnąć po wszystko, co na nim jest. Druga to stała maszyna wirtualna: jedno złośliwe zadanie mogłoby przerobić program testujący i podrobić wyniki wszystkich następnych.",
        tradeoff:
          "Każde zadanie zaczyna od zera. Część dużych plików pobiera się za każdym razem od nowa.",
      },
      {
        decision: "Trzymać zabezpieczenia poza maszyną, której pilnują.",
        why: "Zapora poza maszyną wirtualną odcina laptop i sieć domową. Laptop odmawia też zadań z cudzych kopii repozytorium. Ta zasada stała kiedyś tylko w pliku z opisem testów, a proponowana zmiana może ten plik przerobić.",
        rejected:
          "Zasady wewnątrz maszyny albo w repozytorium, gdzie sprawdzany kod ma do nich dostęp.",
        tradeoff:
          "Testy muszą pobierać pakiety, więc maszyny nie da się całkiem odciąć od internetu. Dlatego te zadania nie dostają żadnych haseł ani kluczy.",
      },
      {
        decision: "Kilka zadań celowo zostawić na GitHubie.",
        why: "Nocna kopia nie powinna leżeć na laptopie, który ma chronić. Sprawdzanie, czy moje strony działają, musi iść także wtedy, gdy laptop śpi. Zostają tam też zadania, które używają haseł.",
        rejected: "Przenieść wszystko dla samego okrągłego zera.",
        tradeoff:
          "Trochę minut zostaje. Według mojego szacunku mieszczą się w darmowej puli mojego planu GitHuba.",
      },
    ],
    build:
      "Mały program na laptopie pyta GitHuba o czekające zadania, prosi o rejestrację, która działa jeden raz, i uruchamia maszynę. Gdy zadanie się kończy, maszyna się wyłącza, a jej zmiany na dysku przepadają. Obok pierwszej może działać druga.\n\nReszta dotyczy życia z inną pracą na tym samym komputerze. Ciężkie zadanie, na przykład render filmu, może poprosić o pamięć i wtedy jedna z maszyn testowych nie bierze nic nowego, dopóki ono się nie skończy. Jeśli laptop był wyłączony zbyt długo i GitHub anulował czekający test, skrypt uruchamia go ponownie. Jedno polecenie mówi zwykłymi słowami, dlaczego test czeka.",
    evals:
      "Koszt pochodzi z danych rozliczeniowych GitHuba, odczytanych ponownie 24 grudnia. Porównanie obejmuje te same dni obu miesięcy, od 5 do 23, bo maszyna ruszyła 5 grudnia, a rachunek był czytany 24., zanim ten dzień się skończył. Rachunek zmalał o 68 dolarów. Około 36 z nich dał jeden projekt, który korzysta z maszyny od początku, a jego testy ruszały trochę częściej niż w listopadzie. Pozostałe 32 to głównie projekty, w których było mniej pracy albo które się skończyły.\n\nPrzez te 19 dni laptop uruchomił świeżą maszynę 2311 razy.",
    limitations:
      "Pieniądze uciekały jeszcze przez dwa tygodnie. Testy uruchamiane po przyjęciu zmiany nadal szły na GitHubie, tak samo jak recenzje, które startowały, nie miały nic do zrobienia i kończyły pracę. Razem zużyły 1172 płatne minuty między 11 a 18 grudnia. Przeniosłem to, co oczywiste, i założyłem, że reszta poszła za tym.\n\nLaptop jest jeden. Kiedy śpi, testy czekają. W nocy z 23 na 24 grudnia renderował filmy i jeden długi zestaw testów w przeglądarce wpadał w kolejne limity czasu. Każda maszyna robi też jedno zadanie naraz, więc według szacunku zestaw, który na GitHubie trwa około 3 minut, u mnie zająłby około 20.\n\nJednego kosztu nie przewidziałem: 17 zadań zapisało na dysku laptopa 33 GB, a wszystko i tak szło potem do kosza. Teraz te zapisy trafiają najpierw do pamięci.\n\nNie zmierzyłem prądu ani własnego czekania.",
    results:
      "Za te same dziewiętnaście dni zamiast 79,54 dolara było 11,86. Około 36 dolarów to zasługa maszyny, a w projekcie, który z niej korzysta, testy nadal ruszają przy każdej zmianie. 24 grudnia przeszły na nią dwa kolejne projekty. Kiedy przejdzie reszta, spodziewam się zmieścić w darmowych minutach, najwcześniej w styczniu. To szacunek i zastąpię go prawdziwą liczbą.\n\nJeśli Twój zespół płaci za minuty testów, kolejność liczy się bardziej niż maszyna. Przeczytaj rachunek z podziałem na projekty. Poszukaj zadań, które startują i nic nie robią. Dopiero potem myśl o komputerze, który już masz. Jeśli leżą na nim hasła, testy nie mogą iść bezpośrednio na nim, tylko w odciętej maszynie, którą da się wyrzucić.",
    principle:
      "Kod w trakcie testów to kod, któremu jeszcze nie ufasz. Daj mu maszynę, którą możesz stracić, trzymaj zabezpieczenia poza jego zasięgiem i sprawdź oszczędność na fakturze.",
    stack: [
      "GitHub Actions (self-hosted, single-use runners)",
      "QEMU/KVM",
      "nftables",
      "Python and Bash",
      "systemd",
      "Ubuntu cloud image",
      "GitHub Billing API",
    ],
  },
  {
    slug: "waiting-for-you-decision-list",
    title: "Jedna lista wszystkiego, co czeka na moją decyzję",
    resultsPreview:
      "Pracuję naraz z wieloma agentami AI i w pewnym momencie najwolniejszą częścią całości byłem ja: ich pytania leżały rozrzucone po kilkudziesięciu rozmowach. Zebrałem je na jednej liście, prostym językiem, z możliwościami do wyboru i skutkiem każdej z nich. Pierwsza wersja pokazała 93 sprawy, a z 20 wybranych losowo tylko 8 było nadal otwartych. Zbudowanie listy poszło szybko. Dłużej trwało, zanim zaczęła mówić prawdę. Po południu 24 grudnia 2026, drugiego dnia, 168 spraw było zamkniętych, a 12 otwartych. Prostsza wersja jest publiczna, dla każdego, kto pracuje z Claude Code.",
    problem:
      "Agent, który potrzebuje decyzji, staje i pyta. Przy jednym agencie to żaden kłopot. Ja przez dwa tygodnie miałem kilkadziesiąt rozmów, a pytania zostawały tam, gdzie padły: w zamkniętej rozmowie, notatce albo ostatniej linii raportu.\n\nŻeby sprawdzić, co na mnie czeka, musiałem otworzyć wszystko. Kiedy program pierwszy raz zebrał pytania z notatek z dwóch tygodni, było ich 433. Nie umiałbym powiedzieć, które z nich liczyły się tego dnia.",
    context:
      "Lista działa na moim laptopie, obok agentów. Ukształtowały ją dwie zasady. Program może zbierać, układać i pokazywać, i to wszystko: niczego nie wysyła, nie płaci i nie kasuje. I nie ma w nim modelu AI, więc nie wymyśli pytania ani nie będzie zgadywać, o co w nim chodzi.",
    myRole:
      "Ustaliłem, które sprawy są zawsze moje, a które agent może rozstrzygnąć sam. Poprosiłem o karty, na które odpowie ktoś bez żadnego kontekstu, i jeszcze tego samego dnia przeszedłem całą listę, karta po karcie. Program i jego testy napisały agenty Claude Code.",
    decisions: [
      {
        decision: "Pokazywać tylko to, co nadal otwarte, i szukać dowodu.",
        why: "Z 433 pytań 310 zdążyły już wycofać nowsze notatki. Po kilku prostych regułach na pierwszej liście zostały 93, a kiedy sprawdzono 20 z nich, nadal otwartych było 8. Dlatego program szuka śladów, że sprawa jest zamknięta: przyjętej zmiany, istniejącego pliku, mojej odpowiedzi danej w innej rozmowie.",
        rejected:
          "Sprytne skróty. Szukanie w dzienniku słów w rodzaju „gotowe” myliło się w 4 z 5 przypadków, więc je wyrzuciłem. Wyczytywanie odpowiedzi z moich późniejszych wiadomości myliło się w 4 z 4, więc zostało zawężone tak, że prawie nigdy się nie odzywa.",
        tradeoff:
          "26 spraw trzeba było zamknąć ręcznie, każdą z dowodem. A karta bez dowodu zostaje, więc to, co załatwię przez telefon, muszę odhaczyć sam.",
      },
      {
        decision: "Pisać każdą kartę dla kogoś bez żadnego kontekstu.",
        why: "Pierwsze karty mówiły językiem agentów: numery, skróty, nazwy plików. Dziś karta ma pytanie, o co chodzi, czemu teraz, możliwości do wyboru ze skutkiem każdej z nich i rekomendację. Program sprawdza język i nie przyjmuje żargonu, pytania dłuższego niż 12 słów ani zdania dłuższego niż 25.",
        rejected: "Model AI, który sam objaśnia karty. Zgadywałby, co znaczy cudze pytanie.",
        tradeoff:
          "Ten, kto pyta, ma więcej do napisania, a karta bez objaśnienia czeka na końcu listy.",
      },
      {
        decision: "Pozwolić Claude'owi rozstrzygać drobiazgi, o ile jest droga powrotna.",
        why: "Pierwszego dnia 10 z 32 otwartych spraw zostało rozstrzygniętych za mnie. Każdą dało się cofnąć i każda stoi na osobnej liście z powodem i sposobem cofnięcia.",
        rejected:
          "Uznanie rekomendacji z karty za decyzję. Tego samego dnia wybrałem coś, co karta odradzała.",
        tradeoff:
          "Granica jest ostra. Pieniądze, umowy, klienci, wszystko, co wychodzi poza laptop, kasowanie, uprawnienia, dane osobowe i gust są moje, nawet kiedy odpowiedź wydaje się oczywista.",
      },
      {
        decision: "Trzymać kartę, dopóki nie ma dowodu, że coś się stało.",
        why: "Na początku karta znikała, kiedy kliknąłem odpowiedź, i nie wiedziałem, czy ktoś nad tym pracuje. Teraz zostaje i mówi, na czym stoi sprawa.",
        rejected:
          "Lista, która opróżnia się od kliknięcia. Wygląda porządnie i ukrywa przypadek, w którym nic nie zostało zrobione.",
        tradeoff:
          "Lista jest dłuższa, niż mogłaby być, a sprawa bez postępu wraca: pilna po 6 godzinach, pozostałe po dobie.",
      },
    ],
    build:
      "Program czyta miejsca, w których pytania już są: notatki, które zostawia każda rozmowa, okienka, w których agenci o coś mnie pytali, proponowane zmiany na GitHubie, raporty i stan laptopa, na przykład kopie, dyski i zadania, które się nie odbyły. Zagląda tam co dziesięć minut i po każdej zmianie. Wolno mu pokazać jedno powiadomienie dziennie, rano, i tylko wtedy, gdy coś jest pilne.\n\nKarty są ułożone według tego, ile kosztuje czekanie: liczy się termin, praca, która stoi za odpowiedzią, i to, ile minut mi to zajmie.\n\nStoją w panelu obok rozmowy. Wybieram odpowiedź albo piszę własną, trafia do pola wiadomości, a ja naciskam Enter. Sprawę przejmuje rozmowa, w której akurat jestem, więc nie muszę szukać tej, która pytała.\n\n23 grudnia prostsza wersja stała się publiczna pod nazwą Waiting for you, pod adresem github.com/kamiljan11/waiting-for-you. To dodatek do Claude Code, programu, w którym pracuję, na Windowsa, macOS i Linuksa, po angielsku i po polsku. Nie ma serwera i niczego sam nie wysyła.",
    evals:
      "Zmierzone najprościej, jak się dało: 20 kart zostało wybranych losowo, a agent porównał każdą z późniejszymi notatkami, kodem i samym laptopem. W pierwszej wersji nadal otwartych było 8 z 20. Po jednej poprawce reguł 11 z 20, a 8 z 9 błędów miało tę samą przyczynę: sprawa została załatwiona gdzie indziej.\n\nPo ręcznym zamykaniu żadna z następnych 20 nie okazała się już załatwiona. 14 było na pewno otwartych, a przy 6 nie było dowodu w żadną stronę.\n\nProgram ma 245 testów. Publiczny dodatek ma własne i uruchamia je na wszystkich trzech systemach.",
    limitations:
      "Widzi tylko to, co zostawia ślad na tym laptopie. Rozmowy w chmurze go nie zostawiają, telefoniczne też nie.\n\nDrugiego dnia panel był przez chwilę pusty, bo przez dwa identyczne wpisy odmówił narysowania czegokolwiek. Dla takiej listy to najgorszy rodzaj awarii: pusty panel wygląda dokładnie tak samo jak dzień, w którym nie ma o czym decydować. Takie same wpisy są teraz łączone.\n\nKiedy to pisałem, 24 grudnia 2026, lista miała dwa dni i jednego użytkownika. Publiczna wersja jest jeszcze młodsza. Została raz wypróbowana ręcznie i nie znam nikogo, kto używa jej na co dzień.",
    results:
      "Rano 23 grudnia zaczęła od 93 spraw. Przed południem zostało dla mnie 11 otwartych, a wieczorem przeszedłem wszystko, co było na liście, w 23 minuty. Po południu 24 grudnia 168 spraw było zamkniętych, a 12 otwartych, w tym 2 pilne.\n\nJeśli na twoje decyzje czekają ludzie albo programy, zacznij od policzenia. Zbierz pytania w jednym miejscu i sprawdź 20 z nich: czy to w ogóle jeszcze jest pytanie? U mnie w większości już nie było. Potem oddaj komuś te, które da się cofnąć.",
    principle:
      "Lista decyzji musi być najpierw prawdziwa, a dopiero potem krótka. Pisz ją dla kogoś, kto niczego nie pamięta, a dla siebie zostaw to, czego nie da się cofnąć.",
    stack: [
      "Python (standard library only)",
      "Plain-text notes as the source",
      "Claude Code add-on (side panel)",
      "systemd timers",
      "GitHub API (read-only)",
    ],
  },
  {
    slug: "memory-queue-for-heavy-jobs",
    title: "Jeden laptop, ciężkie zadania AI i kolejka do pamięci",
    resultsPreview:
      "Mój laptop jednocześnie składa filmy, robi muzykę i uruchamia modele AI i testy, a wszystko to dzieli jedną pamięć. Każde zadanie samo sprawdzało, czy jest miejsce, więc kilka ruszało naraz i część była zatrzymywana w połowie: 10 ze 173 w pięć dni, razem ponad jedenaście godzin straconej pracy. Od 15 grudnia 2026 każde ciężkie zadanie najpierw prosi o miejsce jeden mały program. Od 18 do 24 grudnia do końca doszły 264 zadania na układzie graficznym i żadne nie zostało zatrzymane z braku pamięci. 24 grudnia pamięci i tak zabrakło, i to też jest część tej historii.",
    problem:
      "Procesor i układ graficzny tego laptopa dzielą 107 GB pamięci. Brzmi to jak dużo, dopóki w tej samej minucie nie chcą jej film, model do muzyki, dwie maszyny testowe i kilkanaście rozmów z AI.\n\nKażde zadanie patrzyło na wolną pamięć, widziało, że wystarczy, i ruszało. Minutę później następne robiło to samo. Kiedy pamięci zaczynało brakować, program, który jej pilnuje, zatrzymywał zadanie na układzie graficznym i to, co zdążyło zrobić, przepadało: średnio 68 minut pracy. 11 grudnia system zamknął nawet cały pulpit, dwa razy, ze wszystkim, co było na nim otwarte.",
    context:
      "Pracuję z wieloma agentami, więc filmy, kurs i praca dla klientów idą na jednej maszynie, często przez noc. Zwykłe programy można odesłać na dysk, kiedy robi się ciasno. Tego, co trzyma model na układzie graficznym, nie można, więc brak pamięci kończy się zatrzymanym zadaniem.\n\nNajpierw były dwa ograniczenia. Kolejka miała działać na maszynie, którą mam, i nigdy nie zatrzymywać zadania, które już ruszyło.",
    myRole:
      "Wyznaczyłem cel: pamięć przechodzi z zadania na zadanie sama, a ja nie muszę o to pytać. Mówiłem też, kiedy kolejka zaczynała przeszkadzać. Program napisały agenty Claude Code, one go też zmierzyły i zapisały każdą decyzję. Kolejność ważności to mały plik, który mogę zmienić.",
    decisions: [
      {
        decision: "Każde ciężkie zadanie prosi o miejsce, zanim ruszy.",
        why: "Zadanie mówi, ile pamięci będzie potrzebować w szczycie. Program bierze to, co wolne, odejmuje to, co działające zadania mają obiecane, a jeszcze nie zużyły, i wpuszcza nowe, kiedy się zmieści. W przeciwnym razie zadanie czeka.",
        rejected:
          "Zostawić po staremu, żeby każde zadanie samo sprawdzało wolną pamięć. Liczba była prawdziwa w chwili odczytu, a minutę później już nie.",
        tradeoff:
          "Część zadań czeka. Z około 1600 wpuszczonych od 15 do 24 grudnia 2026 większość ruszyła od razu, 180 czekało dłużej niż minutę, a najdłuższe czekanie trwało 1 godzinę i 48 minut.",
      },
      {
        decision:
          "Kierować się tym, ile zadanie naprawdę zużyło, a jego własny szacunek traktować jako pierwsze przybliżenie.",
        why: "Jedno zadanie z muzyką poprosiło o 18 GB, a wzięło prawie 32. W drugą stronę: dwie maszyny testowe miały odłożone 44 GB, a używały 3. Dlatego każde skończone zadanie zostawia po sobie swój prawdziwy szczyt, a następne tego samego rodzaju dostaje miejsce tej wielkości, z małym zapasem.",
        rejected:
          "Brać na wszelki wypadek większą z dwóch liczb. Jeden przesadzony szacunek trzymałby wtedy to miejsce na stałe.",
        tradeoff:
          "Zadanie, które rusza pierwszy raz, nie ma historii i kolejka musi uwierzyć jego szacunkowi.",
      },
      {
        decision: "Kazać zadaniom czekać, a działające zostawić w spokoju.",
        why: "Zła decyzja kosztuje wtedy czas czekania, a nie zrobioną już pracę. W dzienniku widać, dlaczego zadanie czeka. Jeśli zepsuje się sama kolejka, zadania ruszają tak, jak ruszały, zanim powstała.",
        rejected:
          "Wstrzymywać działające zadanie, kiedy zaczyna brakować pamięci. Wstrzymane nadal może trzymać pamięć graficzną, więc niewiele by to dało.",
        tradeoff:
          "Kiedy pamięć kończy się z innego powodu, kolejka nie ma na to odpowiedzi. Tak było 24 grudnia.",
      },
    ],
    build:
      "15 grudnia pamięci zabrakło trzy razy jednego dnia. Pierwsza wersja kolejki ruszyła jeszcze tego samego wieczoru.\n\nNastępnego dnia system i tak trzy razy zamykał programy, raz 46 sekund po tym, jak kolejka wpuściła zadanie. Z tego dnia wzięły się trzy zasady: trzymać 4 GB zapasu, nie zaczynać niczego dużego, kiedy programy już czekają na pamięć, i dawać zadaniom w tle mniej procesora niż przeglądarce.\n\n18 grudnia kolejka zaczęła się uczyć z tego, ile zadania naprawdę zużyły. Tego samego wieczoru uznałem, że jest zbyt ostrożna: muzyka do filmów czekała nawet 65 minut za maszyną testową. Od tamtej pory ta maszyna robi przerwę między dwoma testami, najwyżej na godzinę, kiedy ważne zadanie czeka już pół godziny.",
    evals:
      "Liczby pochodzą z dziennika zadań, które używają układu graficznego.\n\nOd 11 do 15 grudnia, bez kolejki, ruszyły 173, 10 zostało zatrzymanych z braku pamięci i przepadło 677 minut pracy. Od 15 do 18 grudnia, z kolejką, która wierzyła szacunkom, ruszyło 87, 3 zostały zatrzymane i przepadło 19 minut. Od 18 do 24 grudnia, z kolejką, która kieruje się zmierzonym zużyciem, ruszyły 264 i żadne nie zostało zatrzymane.\n\nTo nie jest kontrolowany eksperyment. W tych samych dniach zmieniał się zestaw zadań, więc kolejka nie może przypisać sobie całej zasługi.",
    limitations:
      "Rano 24 grudnia pamięci i tak zabrakło. System zamknął najpierw mały program pomocniczy, a mniej więcej minutę później cały pulpit, razem z zadaniem, które właśnie działało. Kolejka wpuściła to zadanie niecałą minutę przed zamknięciem pierwszego programu. Według wszystkich liczb było miejsce, bo system podawał około 21 GB jako dostępne. Część z tego była zapasem, który system po cichu powiększył dla siebie, a reszty nie umiał zwolnić. Dlaczego nie umiał, nadal nie jest do końca wyjaśnione.\n\nKontrola, która rusza przed ciężką pracą, odejmuje teraz ten zapas. Puszczona na zapisie z tamtego ranka mówi „czekaj” mniej więcej minutę przed zamknięciem pierwszego programu, a to mało. Duże zadania w tle są też oznaczone jako pierwsze do zamknięcia, a pulpit jako ostatni. W małej próbie z prawdziwym brakiem pamięci właściwy program odpadł pierwszy 5 razy na 5.\n\nKolejka widzi też tylko te zadania, które ją pytają, a sam program nie jest publiczny.",
    results:
      "Laptop robi tę samą pracę na tym samym sprzęcie. Ciężkie zadanie albo rusza, albo mówi, na co czeka, i nie trzeba już ręcznie układać, co może iść obok czego.\n\nJeśli u ciebie maszyny padają, kiedy wszystko idzie naraz, przez tydzień zapisuj, ile każde zadanie naprawdę bierze w szczycie, i postaw przed nimi jedną kolejkę. Kosztuje to mniej niż większa maszyna, a potem wiesz, czy w ogóle jej potrzebujesz.",
    principle:
      "Kiedy wiele zadań dzieli jedną rzecz, musi ją wydawać jedno miejsce. Kieruj się tym, co zmierzone, pozwól zadaniom czekać, zanim zaczną padać, i ustal z góry, co odpada pierwsze, gdy i tak zabraknie.",
    stack: [
      "Python",
      "systemd (timers and resource groups)",
      "Linux memory and pressure statistics",
      "Append-only decision log (JSON lines)",
    ],
  },
];
