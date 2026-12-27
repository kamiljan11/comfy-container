# RUNBOOK — operacje i awarie

<!-- Ten plik czyta czlowiek o 3 w nocy — zero prozy, same komendy. -->

## Podstawy

- Produkcja: https://kamiljan.com (weryfikacja live: `curl -I https://kamiljan.com` -> `Server: Vercel`)
- Hosting: Vercel — panel projektu w koncie Vercel Kamila
- Domena: kamiljan.com — rejestrator **Name.com** (nie ISNIC — to domena .com, nie .is)
- Repo: github.com/kamiljan11/comfy-container (prywatne)
- Sekrety: Vercel Project Settings -> Environment Variables (nazwy w `.env.example`); zadnych
  sekretow w repo. Infisical "MAS Group" (localhost:8222) trzyma kopie/inne projekty floty, ale
  runtime tego serwisu czyta wylacznie ze zmiennych srodowiskowych Vercela.

## Deploy

- Standard: merge/push do `main` -> Vercel deployuje automatycznie (brak przycisku Publish, patrz
  `docs/adr/0001-lovable-to-vercel-hosting.md`).
- Reczny fallback: `npm run build` lokalnie tylko do weryfikacji builda — nie wgrywa niczego,
  produkcja idzie wylacznie przez Vercel.

### Okno po deployu (pliki strony 404)

- Objaw: zaraz po deployu strona bez stylow albo bez myszki; w konsoli 404 na `/assets/*.css|js`.
  Pomiar 2026-12-22 (curl co 2 s na kamiljan.com): #186 (maly diff) 3 s, #187 (201 hasel + 202 obrazki) ponad 20 s.
  HTML i pliki przychodza wtedy z roznych buildow; przyczyna lezy po stronie hosta, nie w kodzie.
- Trwale zepsuta strona u jednej osoby (bez stylow, bez skryptow, 404 na `/assets/*` takze dlugo po deployu):
  stare ciasteczko `__vdpl` (Skew Protection Vercela) przypina jej przegladarke do starego wdrozenia. Sprawdzenie w
  konsoli: `fetch(plik)` daje 404, `fetch(plik, { credentials: "omit" })` daje 200. Naprawa u tej osoby: wyczyscic dane
  witryny (klodka przy adresie) albo okno prywatne. Od 2026-12-22 build nie ustawia tego ciasteczka i kasuje stare
  (`vite.config.ts`); sprawdzenie buildu: `VERCEL_SKEW_PROTECTION_ENABLED=1 VERCEL_DEPLOYMENT_ID=dpl_x NITRO_PRESET=vercel npx vite build`,
  potem w `.vercel/output/config.json` pierwsza regula ma `Max-Age=0`, a `dpl_x` nie wystepuje.
- Co robi strona: `src/lib/assetReload.ts` (skrypt w `<head>`, `__root.tsx`) przeladowuje strone sama: po 2 s, 6 s,
  15 s i 30 s, najwyzej 4 razy na 2 minuty (licznik w `sessionStorage["asset-reload"]`). W konsoli: `[asset-reload] ...`.
- Czego to NIE usuwa: samego okna. Gosc widzi zla strone przez pierwsze 2 s; po 4 nieudanych probach zostaje
  ze strona bez stylow, bez komunikatu (tylko wpis w konsoli). Tekst wpisany w formularz przepada przy przeladowaniu.
  Brak metryki: przeladowan nie zliczamy (tylko konsola goscia).
  Gdy skrypty strony sa trwale zablokowane u goscia, strona przeladuje sie 4 razy w ok. minute i dopiero potem
  zostaje w wersji bez JS (na /kurs kazde przeladowanie zaczyna intro od nowa). Usuniecie okna = Skew Protection
  w ustawieniach projektu Vercel (zalezy od planu konta) + identyfikator deployu przy plikach; decyzja Kamila.
- Pomiar przy kolejnym deployu: petla `curl` na `/slowniczek`, wyciagnij `/assets/index-*.js` z HTML i sprawdz jego kod HTTP.

## Testy E2E (Playwright)

- CI: job `E2E smoke (Playwright)` w `.github/workflows/quality.yml` (wymagany check) -> `npx playwright test`
  z `playwright.config.ts`. Do 2026-09-15 w repo nie bylo configu, wiec job przechodzil bez uruchomienia testu.
- Od 2026-12-27 zestaw idzie w czterech czesciach naraz (`E2E part 1-3 of 3` i `guru`), bo w jednym jobie
  696 testow zajelo 27 min i limit 30 min ucial czesc guru. `E2E smoke (Playwright)` jest zielony tylko, gdy zielone
  sa wszystkie czesci. Slady porazki: artefakt `playwright-test-results-<czesc>`.
- Serwer testowy: `webServer` buduje z `NITRO_PRESET=node-server` i startuje `node .output/server/index.mjs`
  na porcie 4173. `vite preview` NIE dziala dla tego builda (plugin TanStack szuka `dist/server/server.js`,
  nitro pisze `.output/`).
- Lokalnie: `npx playwright install chromium` (raz), potem `npx playwright test`. Poza CI dzialajacy serwer
  na porcie testowym jest uzywany ponownie.
- **Windows: `Error: Process from config.webServer exited early` = port zarezerwowany przez system.** Hyper-V/WSL
  rezerwuje cale zakresy portow (na tej maszynie m.in. 4122-4221, wiec domyslny 4173 w srodku). Serwer nie moze
  zbindowac i konczy sie po cichu z kodem 0, a Playwright widzi tylko "exited early". Sprawdz zakresy:
  `netsh interface ipv4 show excludedportrange protocol=tcp`, potem odpal z wolnym portem:
  `E2E_PORT=5200 npx playwright test`. Na Linuksie (CI) problem nie wystepuje.
- `workers: 1` celowo: strona glowna renderuje scene Three.js, rownolegle przegladarki dawaly timeouty
  przy zamykaniu kontekstu (6/12 lokalnie); na jednym workerze 12/12.
- Klucze API niepotrzebne. Jeden test (`e2e/mobile.spec.ts`, linki bledu w formularzu leada) wysyla formularz,
  ale przechwytuje `**/_serverFn/**` i zwraca 500, wiec zadanie nie dochodzi do `lead.server.ts`. W CI nie ma
  `RESEND_API_KEY`, a `sendLead()` i tak konczy sie wczesniej bez klucza.
- UWAGA przy recznym klikaniu formularza leada na lokalnym buildzie: jesli masz `RESEND_API_KEY` wyeksportowany
  w powloce, wyslanie formularza wysle PRAWDZIWEGO maila na `LEAD_TO` (domyslnie hello@kamiljan.com). Repo nie
  ma `.env`, wiec normalnie konczy sie to stanem bledu; do sprawdzania stanu bledu uzywaj przechwycenia jak w tescie.
- Nowy spec: `import { test, expect } from "./fixtures"`, nie z `@playwright/test` (pilnuje `e2e/fixtures.spec.ts`).
  Fixture przepuszcza fonty Google przez fetch z limitem 5 s, a po nim oddaje pusta odpowiedz: arkusz fontow
  blokuje `load`, a w CI raz wisial 28,8 s i test padal na limicie 30 s bez zadnej asercji (CI PR #153, run 50532621894).
  W logu CI `[e2e fonts] ... gave no answer` = Google nie odpowiedzial, test szedl na fontach zastepczych.
- Porazka: `test-results/<test>/error-context.md` (snapshot strony) + `npx playwright show-trace test-results/<test>/trace.zip`.
- W CI: przy porazce artefakt `playwright-test-results` (Summary runu, 7 dni) = ten sam `test-results/`;
  job ma `timeout-minutes: 20`. Decyzja o buildzie node-server: `docs/adr/0004-e2e-against-node-server-build.md`.
- Specy: `e2e/smoke.spec.ts` (strona glowna bez bledow konsoli), `e2e/palette.spec.ts` (paleta komend +
  regresja: drugi skok do case study na tej samej stronie otwiera wlasciwe studium; Ctrl+K w trakcie animacji
  zamykania startuje z pustym wyszukiwaniem), `e2e/mobile.spec.ts` (projekt `mobile`, Pixel 7: brak przewijania
  w bok, portret na /o-mnie, 44 px linki siostrzane i linki panelu czatu, 16 px pola formularza).
- Pomiar kontrolek panelu czatu tylko przy OTWARTYM panelu i po `expect(panel).toHaveCSS("transform", "none")`:
  zamkniety `.chatbot-panel` ma `scale(.97)`, wiec kazda kontrolka mierzy sie jako 43 px zamiast 44, a w trakcie
  animacji otwierania 43.7 px. To zrodlo falszywych alarmow w audytach mobile.

## Słowniczek (/slowniczek, ADR 0013)

- **Nowe hasło:** skopiuj plik z `src/content/slowniczek/hasla/`, nazwa pliku = `slug`, zmień pola, `npm test` (test schematu wskaże złe pole), PR. Link do filmu: pole `film` (null do publikacji).
- **Wersja angielska hasła (ADR 0014):** każde hasło ma plik o tej samej nazwie w `src/content/slowniczek/hasla-en/` z samymi tekstami po angielsku (`haslo`, `inaczej`, `krotko`, `dluzej`, `poCo`, `przyAi`, `prompty`, `glebiej`; ta sama liczba promptów i te same poziomy `glebiej` co w polskim). Nowe hasło bez tego pliku nie przejdzie `npm test` (`en.test.ts` wypisze brakujące). Zmiana polskiego tekstu = popraw też angielski. Teksty interfejsu: `pl.ts` i `en.ts` (typ `Texts` wymusza ten sam kształt).
- **Zmiana tekstu zgody** (`CONSENT_TEXT` w `src/content/slowniczek/pl.ts`): podbij `CONSENT_VERSION` i zaktualizuj politykę prywatności w tym samym PR.
- **Kto trafia na listę:** zgłoszenie z e-mailem -> mail do Ciebie (info) -> osoba klika „Potwierdzam” -> dostajesz mail „[slowniczek] Dodać do listy? …” -> Twój klik „Dodaj do listy” na /slowniczek/dodaj zapisuje kontakt. Bez Twojego kliknięcia nikt nie jest zapisany. Link działa 7 dni od potwierdzenia: po tym czasie strona /dodaj pokaże „Link wygasł”, a kontakt dodajesz ręcznie w Resend (dane są w mailu „Dodać do listy?”). Osoba nie dostaje informacji, gdy nie klikniesz albo odrzucisz zgłoszenie: strona po jej potwierdzeniu mówi „jeśli przyjmę zgłoszenie”. Powtórne kliknięcie „Potwierdzam” przez osobę daje najwyżej 1 mail do Ciebie na dobę na adres. Wypisanie z listy nie zmienia haseł w słowniczku.
- **Kontakty:** Resend → Contacts, filtr `slownik_zrodlo = slowniczek`; opcjonalnie segment `SLOWNIK_SEGMENT_ID`.
- **Formularz nie działa / brak maili:** Vercel → Functions → logi z prefiksem `[slowniczek]` (`rate-limited`, `RESEND_API_KEY missing`, `email rejected`, `contact request failed`). Logi nie zawierają e-maila ani słowa. Rotacja `RESEND_API_KEY` unieważnia wysłane linki potwierdzające (klucz podpisuje linki); osoba po prostu zgłasza słowo jeszcze raz.
- **Offline (przeglądarka):** DevTools → Application → Service workers (scope `/slowniczek`) i Cache storage `slw-*`; ostrzeżenia z prefiksem `[slowniczek-sw]` w konsoli.
- **Mapa słów stoi w miejscu:** w DevTools zobacz `data-motion` na `.slw-map-svg`: `light` = urządzenie nie nadąża, w ruchu nie widać siatki linii; `still` = urządzenie nie nadąża także wtedy, mapa się nie rusza; brak atrybutu = pełny ruch. Mapa stoi też przy włączonym „ogranicz ruch” w systemie. Ostrzeżenia w konsoli mają prefiks `[slowniczek]`. Mapa działa wtedy normalnie, tylko bez ruchu (ADR 0017).
- **PWA nie odświeża się / trzeba ją wyłączyć (kill switch):** zamień treść `public/slowniczek-sw.js` na
  `self.addEventListener("install",()=>self.skipWaiting());self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith("slw-")).map(n=>caches.delete(n)))).then(()=>self.registration.unregister())));`
  i wdroż. Zmiana reguł cache: podbij `VERSION` w tym pliku (stare cache znikają przy aktywacji).

## Blog: wpis, ktory czeka na swoj dzien (ADR 0021)

- `date` w `src/data/posts.ts` = dzien wyjscia. Do polnocy w Polsce wpisu nie ma: adres 404, brak na liscie, w mapie strony i w czacie. Potem stoi sam, bez deployu. Przesuniecie dnia = zmiana `date` i deploy przed starym dniem.
- **Zobacz wpis przed dniem** (lokalnie; na stronie nie zobaczy go nikt, takze my):

  ```bash
  NITRO_PRESET=node-server npx vite build
  SERVER_TIME=2027-01-14T12:00:00Z PORT=5392 node --import ./e2e/server-clock.mjs .output/server/index.mjs
  ```

  `PUBLIC_FILMS=<id>,<id>` dodaje filmy, ktore YouTube "juz pokazuje".

- **Ukryty jest tylko na stronie.** Repozytorium jest publiczne, wiec tekst widac na GitHubie od wypchniecia galezi, a obrazki z `public/blog/<slug>/` odpowiadaja pod swoim adresem od deployu.
- **Akapit z filmem sie nie pokazuje, choc film juz jest:** serwer pyta YouTube najwyzej co 5 minut; w logach Vercel szukaj `[blog] YouTube did not say whether a film is public`. Film na stale publiczny: usun `film` z akapitu, wtedy stoi bez pytania.
- **Wycofanie wpisu:** `date` na daleki dzien i deploy (adres wraca do 404), albo usuniecie z `POSTS`.

## Fakty czatu (ADR 0016)

Czat odpowiada tylko z promptu. Fakty sklada `src/server/bot.facts.ts` z danych strony, wiec poprawia sie dane:

- **Projekt:** `src/data/projects.json`. Strona glowna bierze stad nazwe, logo, rok i linki; `status`, `note`
  i `site` widzi tylko czat. Opisy projektow na stronie glownej (czat tez je cytuje) sa w `src/i18n.ts` pod `id` projektu.
  Po sprawdzeniu wpisu ustaw `checked` na dzis, skrypt nizej liczy tez wiek projektow.
  `year` konczy sie na `now` tylko przy `active`. Wpis z `fixedWording` ma zdanie uzgodnione z wlascicielem: nie zmieniaj
  bez niego.
- **Nowy projekt na stronie glownej:** wpis w `projects.json` z `home: "system"` (firmowy, potrzebuje `logo` i
  `caseStudy`) albo `home: "tool"` (publiczne narzedzie), jego `id` w `SystemId` lub `ToolId` (`projects.ts`) i tekst
  w `src/i18n.ts` › `projects` po polsku i angielsku. Narzedzie ma tez obrazek 960x540 w `public/work/`, osobny na jezyk (`-pl.webp`, `-en.webp`), i opis w
  `src/content/homeWork.ts`. Pilnuja tego `HomeWork.test.ts` i `bot.prompt.test.ts`. Projekt tylko dla czatu: `home: null`.
  Zmienia sie wtedy liczba projektow, a stoi ona slowami w `homeWork.ts`: `title`, `lead` i `tools.note` (osiem, cztery,
  trzy; PL i EN), oraz w tescie "shows four systems and four tools" w `HomeWork.test.ts` i w `home-flow.spec.ts`
  (cztery obrazki). System bez `logo` zatrzymuje testy i strone bledem z jego `id`.
- **Role, doswiadczenie, jezyki:** `src/data/cv.ts`. Po zmianie `openTo` popraw tez pierwsza gotowa odpowiedz
  w `src/lib/chatTexts.ts` (PL i EN); czerwony `chatTexts.test.ts` poda, czego brakuje.
- **Fakt, ktorego nie ma nigdzie indziej:** `src/data/chatFacts.json`. Porownaj ze zrodlem z pola `source`, popraw `text`
  i ustaw `checked` na dzis. Nie da sie potwierdzic = usun wpis; czat powie wtedy, ze nie wie.
  Dwa wpisy sa kopia tekstu strony: `consultation` powtarza /kontakt (`src/routes/kontakt.tsx`, `ConsultForm.tsx`, porownuje
  je test), `bigger-team` odpowiedzi na stronach /obszary (`src/data/areas.ts`, bez testu). Zmieniasz strone = zmien wpis.
- **Zasady (czego czat nie mowi):** `src/server/bot.prompt.ts`, nigdy w faktach, bo fakt mozna wycofac.

**Recznie w `bot.prompt.ts` zostaja** slowa dookola danych: zasady, wzorcowe pytania i odpowiedzi dla modelu (CANONICAL ANSWERS), opisy jak
HONEST GAPS czy STORY. Kazda sekcja promptu ma wpis na liscie `sections` w `chatFacts.json` z dniem, w ktorym ktos ja
przeczytal; test pilnuje, ze lista jest pelna i w tej samej kolejnosci. Po przeczytaniu sekcji ustaw `checked` na dzis.
Wpis z polem `file` dotyczy tekstow poza promptem: gotowych odpowiedzi okna czatu (`src/lib/chatTexts.ts`, EN i PL).
Adresy projektow ida tam z danych, a stan projektow i liczby (np. 13 etapow, 10 krajow) porownuje z danymi
`bot.prompt.test.ts`. Czerwony test po zmianie statusu = przeczytaj odpowiedzi o tym projekcie, popraw je, potem liste w tescie.
Reszty zdan zaden test nie sprawdza: czytaj je, gdy sekcja sie zestarzeje.

`node scripts/check-chat-facts.mjs [RRRR-MM-DD]` jest dla czlowieka: wypisuje to, czego nikt nie potwierdzil od 90 dni (kod
0 = wszystko swieze, 1 = cos jest za stare, 2 = sprawdzenie sie nie odbylo). Zadne zadanie go nie uruchamia, takze CI, bo
wiek faktu blokowalby niezwiazane PR-y. Wlasciciel ma osobne cotygodniowe sprawdzenie poza tym repozytorium: czyta
opublikowane dane i sprawdza ich wiek, linki i domeny. Kto przejmuje repo, nie dostaje go w spadku i planuje wlasne.

**Limit pytan:** 15 na 10 minut z jednego adresu IP i 200 na godzine od wszystkich razem (`BOT_MAX_PER_VISITOR`,
`BOT_MAX_PER_HOUR` w `src/server/bot.server.ts`). Licznik zyje w pamieci jednej instancji serwera: przy kilku instancjach
kazda liczy osobno, a po restarcie liczy od zera. Spowalnia wiec naduzycie, ale nie jest twardym sufitem kosztow; taki
ustawia sie jako limit wydatkow na koncie Anthropic. Ludzie za jednym adresem (biuro, siec komorkowa) dziela limit 15 pytan.

**Adres IP** (czat i formularze) znika z pamieci 10 minut po ostatnim policzonym zapytaniu, takze gdy nikt wiecej nie
przychodzi (`src/server/rateLimit.ts`). Wyjatek: instancja uspiona przez Vercel nie wykonuje kodu, wiec kasuje adres zaraz po
obudzeniu. Tak mowi polityka prywatnosci: zmiana okna = zmiana `src/data/privacy.ts`. Adres bierzemy z `x-forwarded-for`,
bo Vercel nadpisuje ten naglowek prawdziwym adresem i nie przepuszcza wartosci od klienta. Przeniesienie na inny hosting
albo proxy przed Vercel (np. pomaranczowa chmurka w Cloudflare) = sprawdz to od nowa, inaczej limit da sie obejsc albo
wszyscy wpadna w jeden adres.

**Model:** nazwa i ustawienia czatu i skrotu leada stoja tylko w `src/server/model.ts` (+ opis stacku i diagram w `docs/ARCHITECTURE.md`).
Zmiana: popraw ten plik i oczekiwane wartosci w `model.test.ts`, sprawdz na podgladzie 3 pytania. Powrot: `git revert` commita,
ktory zmienil model (sama nazwa nie wystarczy, jesli nowy model mial inne ustawienia). Przed powrotem sprawdz, czy stary
model jeszcze dziala: https://platform.claude.com/docs/en/about-claude/model-deprecations

**Model bez wdrozenia:** wartosc `chatModel` w schowku konfiguracji Vercel (Global Config, `czat-model`) zastepuje nazwe z
`model.ts` w ok. 10 s; usuniecie wartosci przywraca wbudowana. Liczy sie tylko `claude-haiku-<wersja>`. Gdy schowka nie ma,
jest pusty, wolny (ponad 0,5 s) albo zapisany model zawodzi, odpowiada model wbudowany. Kto odpowiedzial i czemu: naglowek
odpowiedzi `x-chat-model` i linia `[bot] model` w logach (`why`: store, no-store, empty, strange, slow, unreachable, failed, paused). Po dwoch wpadkach z rzedu (blad, pustka, urwana albo wolna odpowiedz) dana instancja
serwera nie pyta zapisanego modelu przez 10 minut (`paused`); blad z rodzajem i statusem: `[bot] stored model failed`.
Nowy schowek dziala dopiero od nastepnego wdrozenia (nowa zmienna `GLOBAL_CONFIG`).

**Awarie:** w Vercel Function Logs szukaj `[bot]`. `no answer` = wywolanie modelu (rodzaj bledu i status HTTP, bez tresci
rozmowy; limit czasu 25 s). `the prompt cannot be built` = zepsute dane strony, komunikat mowi ktore. `rate-limited` =
limit pytan. `answer cut` = odpowiedz urwana (limit dlugosci albo filtr modelu; `empty: true` = zanim padlo pierwsze slowo);
gosc dostaje dopisek z adresem. `[lead] AI brief failed` = skrot leada nie powstal (blad albo ponad 15 s), mail z leadem wychodzi bez niego.

## Ksiazki jako aplikacja w telefonie (ADR 0027)

- **Sprawdzenie:** DevTools → Application → Manifest (na `/ksiazki`), Service workers (scope `/ksiazki`), Cache storage `kjb-set-v1`: wpis
  `/ksiazki/-/set.json` = komplet obu ksiazek jest caly i wymienia swoje pliki. Ostrzezenia w konsoli: `[reader]`, `[ksiazki-sw]`.
- **Lista plikow** `/ksiazki-files.json` powstaje przy kazdym buildzie (`scripts/books/offline-list.ts`). Tekst, obraz i nowy deploy odswiezaja
  komplet same, przy nastepnym otwarciu z internetem. **Po kazdym deployu:** `node scripts/books/check-live-list.mjs https://kamiljan.com`
  pobiera cala liste, porownuje skrot kazdego pliku, znak wydania na kazdej stronie i naglowek listy; kod wyjscia 0 = wszystko sie zgadza.
- **Zmienilem reguly w `public/ksiazki-sw.js`:** nic wiecej nie trzeba. `VERSION` podbij tylko, gdy zmienia sie postac zapisanych plikow, bo
  czytelnicy traca wtedy zapisane rozdzialy.
- **Wylaczenie samych kompletow:** `KEEP_BOOKS = false` w `src/lib/reader/offline.ts` i deploy. Strony oddaja miejsce, przycisk znika, zwykle
  czytanie i zapisane rozdzialy dzialaja dalej.
- **Wylaczenie calego workera (kill switch):** zamien `public/ksiazki-sw.js` na
  `self.addEventListener("install",()=>self.skipWaiting());self.addEventListener("activate",e=>e.waitUntil((async()=>{for(const n of await caches.keys())if(n.startsWith("kjb-"))await caches.delete(n);await self.registration.unregister();})()));`
  i wdroz. Ksiazki czytaja sie dalej, tylko z internetem; strona widzi, ze nie ma workera, i niczego nie pobiera ani nie obiecuje.
- **Cofniecie wydania do wersji sprzed 0027:** worker tamtej wersji po cichu kasuje komplety, a zainstalowana aplikacja zostaje z tym, co
  ktos otworzy na nowo. Kolejnosc: najpierw `KEEP_BOOKS = false` i deploy, potem cofniecie. W pilnym przypadku cofnij od razu i licz sie z tym.
- **Nowa ikona:** `node scripts/books/cover/icon.mjs`. Zmienil sie rozmiar kompletu: popraw `PACK_MB` w `src/lib/reader/pack.ts` (pilnuje tego e2e).

## Guru przy ksiazkach (ADR 0020)

**Wlacz / wylacz bez wdrozenia:** w schowku konfiguracji Vercel (ten sam, co `chatModel`) wartosc `guru` = `"on"` wlacza, kazda
inna albo brak wylacza. Dziala do minuty. Wylaczony Guru znika ze stron, ksiazki dzialaja jak zwykle.

**Pierwsze wlaczenie:** magazyn juz jest (2026-12-25): Vercel Blob `kamiljan-guru`, dostep Private, region iad1, podlaczony tylko do
Production, gdzie ustawia `BLOB_READ_WRITE_TOKEN` (kod przyjmuje tez `BLOB_STORE_ID`). 1) Wdrozenie z tym kodem; 2) `guru` = `"on"`; 3) dwa
ROZNE pytania wymyslone na miejscu. Podpowiedzi z okna i pytanie zadane drugi raz nic nie sprawdzaja: odpowiedz jest gotowa, bez
licznikow i bez modelu. W logach maja byc dwie linie `[guru] answered` z `usd`, w Storage plik `guru/counters.json`, a w nim `guru:all:<dzien>` = 2. "Nie udalo mi sie odpowiedziec" + log `[guru] no counters: ...` = magazyn nie dziala, model nie byl pytany; powod stoi po dwukropku.

**Podglad (preview) nie ma Guru:** magazyn i `GLOBAL_CONFIG` sa tylko w Production, wiec na adresach podgladu przycisku nie ma i nic nie
kosztuje (test: "has no guru on a preview"). Nie podlaczaj tam tego samego magazynu: podglad liczylby do tych samych sufitow.

**Uszkodzony plik licznikow** (`no counters: the counters are no counters`, `a counter is no number` albo blad JSON): Guru stoi celowo.

1. `guru` = `"off"`.
2. Storage -> `kamiljan-guru` -> pobierz `guru/counters.json` jako kopie.
3. Popraw plik tak, zeby zostal wpis miesiaca, np. `{"guru:money:2027-01":[3200000,1900000000000]}` (milionowe dolara i termin
   waznosci w ms; kwote wez z konsoli Anthropic), i wgraj pod ta sama nazwa. Uwaga: kwota ujemna dziala jak kredyt, a termin w
   sekundach zamiast milisekund kasuje wpis po cichu i miesiac rusza od zera.
4. `guru` = `"on"`. Sam skasowany plik tez uruchomi Guru, ale z sufitem miesiaca od zera.

**Limity i pieniadze:** wszystkie liczby w `src/lib/guru/settings.ts` (zmiana = wdrozenie). 5 odpowiedzi dziennie na osobe, czyli przegladarke
(`visitor.day`, licza sie tylko udzielone; od nowa o polnocy UTC), 25 na siec (`network.answers`, przeciw czyszczeniu przegladarki;
telefony jednego operatora licza sie razem: gdy `network-answers` czesto stoi w logu, podnies te liczbe), siec 15 pytan/h i 50/dzien, wszyscy 60/h i 200/dzien. **Plan Vercela:** liczby sa dla Pro;
przed przejsciem na Hobby ustaw `PLAN = "hobby"` i wdroz, inaczej po 2000 zapisow magazyn jest zamkniety na 30 dni. Sufit liczy sie
przed wywolaniem, po najwyzszej cenie; poprawka trafia do pliku z nastepnym pytaniem tego
samego serwera, a gdy serwer zasnie, ginie. Licznik bywa wiec kilka razy wyzszy od rachunku; prawda jest w konsoli Anthropic. Zuzycie: `guru:money:<dzien>` i `guru:money:<miesiac>` w pliku `guru/counters.json` (Vercel Blob), w milionowych
dolara. **Nie kasuj tego pliku**: liczniki, takze miesieczny sufit, rusza od zera (log `no counters yet`). Miesiac
otwiera sie po kawalku (`monthSoFar` w `guru.guard.ts`): 1 USD od razu, reszta rowno na dni, wiec ktos zlosliwy zamknie Guru najwyzej do
polnocy UTC. **Maile na `LEAD_TO`**, najwyzej jeden dziennie kazdego rodzaju: dzien drozszy niz `tellKamilAt`; polowa pieniedzy miesiaca (raz
na miesiac); "Guru nie odpowiada": co najmniej trzy pytania bez odpowiedzi w ciagu 15 minut lub dluzej, z przerwami do godziny (magazyn, model albo pieniadze). Ten ostatni liczy jeden serwer w pamieci i tylko wtedy, gdy ktos pyta:
bez pytan albo gdy kazde budzi nowy serwer, maila nie bedzie. Maile wychodza tylko, gdy w Production sa `EMAIL_PROVIDER` = `resend` i
`RESEND_API_KEY` (sprawdzone 2026-12-25); inaczej w logu stoi `[guru] ALARM NOT SENT` i proba wraca przy pytaniu po 10 minutach, takze po
suficie. Drugi, niezalezny bezpiecznik: limit wydatkow w konsoli Anthropic.

**Logi:** `[guru] answered` (rodzaj, koszt, tokeny, ile cytatow odrzucono), `[guru] no answer` (rodzaj bledu), `[guru] refused` z
powodem `why`: `visitor-answers` (piec odpowiedzi wykorzystane), `network-answers` (25 z tej sieci), `visitor-tries`, `visitor-minute`, `visitor-loop`, `network-hour`,
`network-day`, `talk`, `everybody-hour`, `everybody-day`, `money-day`, `money-month`, `page-token`, `foreign-page`, `no-consent`, `empty`, `off`, `no-store`.
`[guru] the reader left` = czytelnik przerwal, to nie awaria. Tresci pytan ani adresow nie ma nigdzie.

**Sprawdzenie:** `npx playwright test -c playwright.guru.config.ts` (przegladarka, bez platnego modelu; chodzi tez w CI, `quality.yml`); `scripts/guru/attack.mjs`
(naduzycia, tylko lokalnie); `scripts/guru/eval.ts` (76 pytan do PLATNEGO modelu, ok. 0,11 USD; z `--set hard` 86 trudnych, ok. 0,22 USD); `scripts/guru/check-sources.mjs`
(cytaty zrodel). Po zmianie ksiazki albo zasad: `scripts/guru/make-ready.ts` i przeczytaj gotowe odpowiedzi.

**Domysly Guru** (pytania, ktorych ksiazka nie rozstrzyga): z czego mysli, stoi w `src/data/guru/mind.json`. Lista
pokrewienstw to `roots` w tym samym pliku ("sure" = ksiazka sama to nazywa, "likely" = ta sama mysl bez nazwy). Gdy Kamil skresli
pokrewienstwo, usun je z `roots` i, jesli trzeba, z `sources.json`, potem `npx vitest run src/server/guru`. Domysl ma nad soba napis "Domysł Guru, nie z książki"; gdyby zaczal zmyslac,
wylacz Guru albo usun rodzaj `thought` z `guru.prompt.ts`.

**Dwa razy w roku:** przeczytaj strony z `src/data/guru/help.ts` (telefony pomocy sie zmieniaja: Pieta ma nowy numer 1799) i popraw
`HELP_CHECKED`. 116 123 (Polska) sprawdzamy na pacjent.gov.pl, bo strona telefonu sie nie otwierala.

**Zmiana regul kryzysu** (`src/lib/guru/crisis.pl.ts`, `crisis.en.ts`): zadnych otwartych koncowek przy krotkich rdzeniach (`cia...` to
takze cialo). Po zmianie `npx vitest run src/lib/guru/crisis.test.ts`, a uczciwy pomiar tylko na nowych zdaniach kogos innego.

## Rollback (cel: <5 min)

```bash
git revert <sha-zlego-commita> && git push   # -> redeploy automatyczny na Vercel
# albo: Vercel dashboard -> Deployments -> poprzedni deploy -> "Promote to Production"
```

## Migawka skilli /claude?tab=skills

Opisy kart w obu jezykach (`summary_pl` / `summary_en`) pochodza z `pg/public/skills-i18n.json` w repo PG i trafiaja do `skills.json` przy eksporcie; nowy skill bez tlumaczenia = test `every snapshot entry translated` jest czerwony -> dopisz tlumaczenie po stronie PG i odswiez migawke. Odswiezac dopiero po merge'u PR eksportu w coding-higher-mind (inaczej `main` nie ma tlumaczen).

Dane zakladki to `src/data/higher-mind-skills.json`, kopia `skills.json` z publicznego repo `kamiljan11/coding-higher-mind` (generuje ja tam `bin/pg-export-public.py`). Odswiezenie po kazdym wydaniu tego repo:
`curl -fsSL --max-time 30 https://raw.githubusercontent.com/kamiljan11/coding-higher-mind/main/skills.json | jq 'del(.skills[].description, .agents[].description)' > src/data/higher-mind-skills.json && npx vitest run src/lib/skillsCatalog.test.ts src/components/claude/SkillsTab.test.ts` -> PR. Test odrzuca zly ksztalt (schemat, puste pola, sciezki spoza `skills/` i `agents/`); przy zlym pliku na produkcji zakladka pokazuje komunikat z linkiem do repo, reszta /claude dziala. Cofniecie: `git checkout -- src/data/higher-mind-skills.json`.

## Tresc /claude (po wydaniu coding-higher-mind albo zmianie liczb)

Najpierw `node scripts/check-higher-mind.mjs`: porownuje wersje, liczbe wydan i skilli na stronie z publicznym repo. Nowa wersja = `PUBLIC_VERSION` w `src/content/claude/release.ts` (wiersz w `RELEASES` i punkt paska musza juz istniec). Uruchamiaj po wydaniu i raz w tygodniu.

PG jest w trybie utrzymania od 2026-10-14 (ADR 0008), wiec artykul nie dostaje juz sekcji "aktualizacja X.Y.Z" — zmieniamy zdania tam, gdzie fakt sie zmienil.

1. Zrodla i komendy liczace kazdej liczby: `docs/CLAUDE-PAGE-NUMBERS.md` (publiczne repo `kamiljan11/coding-higher-mind`, laptop, GitHub, audyty). Po przeliczeniu zaktualizuj tam kolumne z wynikiem i date.
2. Tekst: `src/content/claude/en.ts` i `pl.ts` (ten sam uklad: `sections` z `id`, `part`, `figure`), dane wykresow w `figures` obu plikow. Liczby w wykresach musza byc identyczne w obu jezykach — pilnuje tego `src/content/claude/content.test.ts`. `versionLine` w obu jezykach.
3. Nowy wykres: komponent w `src/components/claude/charts.tsx`, typ i klucz w `types.ts` (`Figures`), galaz w `Figure` w `src/components/claude/Figure.tsx` (switch jest wyczerpujacy — brak galezi = blad tsc; `Figure.test.ts` renderuje kazdy wykres w obu jezykach), style w `src/site.css` (sekcja "/claude — page map"). Arytmetyke trzymaj w `src/lib/chartMath.ts` z testem. Zmiana tresci albo ukladu wykresu zmienia snapshot w `src/components/claude/__snapshots__/`: `npx vitest run -u`, przejrzyj diff `.snap` i commituj razem ze zmiana. Do `.github/mutation-exclude.txt` trafia tylko plik bez logiki (sama tresc), z powodem.
   Objasnienia elementow rysunkow (`src/content/claude/explain.en.ts` i `explain.pl.ts`) powtarzaja stan z artykulu
   (rutyna "wylaczona"/"wraca", "od 4 pazdziernika", liczby): zmieniasz fakt w artykule -> zmien go tez tam, w obu jezykach.
   `Explain.test.ts` pilnuje id i liczb, nie slow o stanie. Test e2e: `e2e/claude-explain.spec.ts`.
   To samo dotyczy ostatniej czesci (wersje 30 s / 3 min / 15 min, zasady w minute i pytania: `src/content/claude/tell.en.ts` i `tell.pl.ts`):
   opowiada artykul, wiec zmiana faktu albo stanu idzie tez tam. Wyjatek: sekcja `rules-in-a-minute` bierze tez reguly z plikow PG
   (planowanie: `pg/design.md`, `bin/plan-refs-check.js`; recenzenci: `hooks/lib/risk-tier.js`, `bin/pg-aggregate.js`;
   pomiar: `hooks/gate_effectiveness.py`, `bin/pg-outcome.js`, `bin/pg-escapes.py`), zrodla stoja w komentarzu naglowka `tell.*.ts`. `content.test.ts` pilnuje liczb, nie slow. Test e2e: `e2e/claude-faq.spec.ts`.
   Rysunki sekcji `ideas`, `guarding-the-guards` i `install` (`figures.ideas`, `.guards`, `.install`) powtarzaja tekst swojej sekcji:
   zmiana w liscie sekcji idzie tez do rysunku. `content.test.ts` pilnuje, ze ich liczby stoja w artykule. Test e2e: `e2e/claude-figures.spec.ts`.
4. `CHANGELOG.md` strony: wpis w `[Unreleased]`.
5. Gdy wydanie zmienilo skille lub agentow: odswiez migawke (sekcja wyzej) w tym samym PR, po merge'u PR eksportu.
6. Bramki: `npm run lint`, `npx tsc --noEmit`, `npm test`, `npm run build`, `npx playwright test e2e/page-map.spec.ts e2e/mobile.spec.ts e2e/claude-explain.spec.ts e2e/claude-faq.spec.ts e2e/claude-figures.spec.ts`, podglad PL i EN na desktopie i telefonie (`npx vite dev`), pg-review (code, ops, ux, product), merge przez `pg-merge-bezpieczny.py`.

## Obrazki do udostepniania (og:image)

Podglad linku na LinkedIn/Facebook/X to zrzut strony 1200x630 z `public/og/` (`home.png` = domyslny dla calej strony; `kurs.png`, `claude.png`, `case-studies.png` = wlasne, przez `pageMeta({ image })`).
Po widocznej zmianie gory tych stron (albo przed dodaniem linku na LinkedIn):

```bash
# zmiana jeszcze nie na produkcji (zwykly przypadek: zrzut idzie w tym samym PR co zmiana):
NITRO_PRESET=node-server npx vite build && PORT=5392 node .output/server/index.mjs &
node scripts/share-images.mjs http://localhost:5392
# wyglad juz na produkcji, tylko odswiezasz obrazki:
node scripts/share-images.mjs https://kamiljan.com
```

Nowa strona z wlasnym obrazkiem: wpis w `SHARE_PAGES` (`scripts/share-images.mjs`), `image: "https://kamiljan.com/og/<plik>.png"` w jej `pageMeta(...)`, wiersz w tescie `e2e/og-meta.spec.ts` ("pages shared on LinkedIn show a screenshot of themselves").

Tylko czesc obrazkow: drugi argument, np. `node scripts/share-images.mjs http://localhost:5392 uslugi` (pliki z "uslugi" w nazwie). Uslugi i obszary: `public/og/uslugi-<slug>.jpg`, `public/og/obszary-<slug>.jpg`.

Mapa slowniczka dla wyszukiwarek: po dodaniu lub usunieciu hasla `node scripts/slowniczek-sitemap.mjs` (pilnuje tego `src/data/sitemapXml.test.ts`).

Slowniczek ma karty, nie zrzuty: `public/og/slowniczek/<slug>.jpg` + `index.jpg`, rysowane z JSON hasel przez `scripts/slowniczek-og.mjs` (Playwright; czcionki Newsreader i Inter z Google Fonts, wiec potrzebny internet, bez niego skrypt sie zatrzymuje). Po dodaniu albo zmianie hasla:

```bash
node scripts/slowniczek-og.mjs index <slug>   # nowe/zmienione haslo + karta spisu (liczba hasel)
node scripts/slowniczek-og.mjs                # wszystkie (ok. 5 min)
```

Brak karty dla hasla wywala test `src/content/slowniczek/entries.test.ts`; nieaktualnej karty (stary `krotko`) test nie zlapie.

Commit `public/og/`, deploy, potem odswiez podglad w LinkedIn Post Inspector (`https://www.linkedin.com/post-inspector/`), bo LinkedIn trzyma stary obrazek w cache.

## Monitoring

- Bledy runtime: **brak APM/Sentry w tym repo** (Sentry pojawia sie w tresci case studies jako
  opis INNYCH projektow Kamila, nie tego serwisu) — jedyne zrodlo bledow to Vercel Function Logs
  w dashboardzie.
- Healthcheck: brak dedykowanego endpointu — strona glowna (`/`) zwracajaca 200 jest healthcheckiem.
- CI: zakladka Actions w repo (Quality Gate musi byc zielony).
- Awaria bota/leada: sprawdz, czy `ANTHROPIC_API_KEY`/`RESEND_API_KEY` sa ustawione w Vercel —
  bez nich system degraduje sie celowo (patrz `docs/ARCHITECTURE.md` -> Kill switch), nie pada.

## CI — bramka Mutation (`.github/workflows/mutation.yml`)

- Job "Mutation (zmienione pliki)" (wymagany): Stryker `@stryker-mutator/core` + `vitest-runner` 10.0.0 tylko na
  plikach `src/**/*.ts(x)` zmienionych w PR (bez testow/typow), `coverageAnalysis` perTest, `ignoreStatic`,
  prog `thresholds.break: 50`. Swiadome ominiecie = etykieta PR `allow-low-mutation`.
- Pliki bez logiki (tresc strony, dane) = `.github/mutation-exclude.txt`, jedna linia `<sciezka> # <powod>` (powod
  wymagany, dokladna sciezka). Krok „Zakres" pomija je z `::notice::`; PR zmieniajacy tylko takie pliki = job skipped.
- Blad „Zmienione pliki nie maja ZADNEGO testu" = dry run Strykera nie znalazl testu importujacego plik (vitest-runner
  odpala testy powiazane). To luka w testach, nie awaria narzedzia: dopisz test, a plik bez logiki dodaj do listy wyzej.
- Stryker liczy na **vitest@4.1.11** (`npm install --no-save` tylko w jobie; `package.json` zostaje na Vitest 5).
  Powod: runner 10.0.0 na Vitest 5 filtruje testy mutanta wzorcem "describe it", a Vitest 5 dopasowuje
  "describe > it" -> 0 testow na mutanta, wszystko "Survived" (PR #38: 0/24 i 0/80). Upstream: stryker-js#6210.
- Straznik po Strykerze: mutant "Survived" z `coveredBy` > 0 i `testsCompleted` 0 = FAIL
  "runner nie odpalil testow". Ten komunikat != slabe testy — sprawdz wersje vitest vs runner.
- Zdjecie pinu (gdy wyjdzie runner z fixem #6210): podbij runner w kroku Install, usun `vitest@4.1.11`, odpal
  reprodukcje nizej na Vitest 5 — straznik zielony i realne zabicia = mozna mergowac.

Reprodukcja lokalna 1:1 z CI (Git Bash, `pip install pyyaml`; wynik tez w `reports/mutation/mutation.json`):

```bash
npm ci
npm install --no-save --no-audit --no-fund @stryker-mutator/core@10.0.0 @stryker-mutator/vitest-runner@10.0.0 vitest@4.1.11
FILES=src/lib/caseStudyHash.ts,src/lib/palette.ts bash -eo pipefail <(python -c "import yaml; s = yaml.safe_load(open('.github/workflows/mutation.yml', encoding='utf-8'))['jobs']['mutation']['steps']; print(next(x for x in s if x.get('name', '').startswith('Stryker'))['run'])")
npm ci   # przywraca Vitest 5 z package-lock w node_modules
```

## Typowe awarie

| Objaw                            | Pierwszy krok                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| -------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Strona nie wstaje po deploy      | rollback (wyzej), potem debug na branchu                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| Bot odpowiada "unconfigured"     | `ANTHROPIC_API_KEY` brak/wygasl w Vercel — sprawdz i ustaw ponownie                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| Lead nie dociera mailem          | Leady (chat, `/kontakt`, formularze uslug) ida prosto do Resend w `lead.server.ts`, NIE przez stub z `email.server.ts`. W Vercel Function Logs szukaj `[lead]`: `RESEND_API_KEY missing` (brak klucza, formularz pokazuje „nie dziala”), `Resend rejected the email {status}` (klucz/nadawca), `Resend request failed` (siec), `rate-limited` (>5 zgloszen / 10 min z jednego IP), `service form refused` (formularz uslugi: odpowiedz nie pasuje do definicji w `serviceForms.ts`, formularz pokazuje blad). `AI brief failed` = mail poszedl bez podsumowania. Lead jest tez zapisywany jako kontakt w Resend (Contacts, wlasciwosci `lead_zrodlo`/`lead_strona`/`lead_imie`/`lead_data`, zawsze `unsubscribed`, ADR 0012); mail decyduje o wyniku, wiec brak kontaktu przy dostarczonym mailu widac tylko w logach: `[contacts] contact not saved {tag: "lead", status}`, `[contacts] contact request failed`, `contact budget spent` (>30 zapisow / h na instancje), `contact write slower than the deadline` (>4 s). Usuniecie na prosbe osoby: Resend -> Contacts -> wyszukaj adres -> Delete |
| Zapis na liste /kurs nie dociera | Dwa kroki (ADR 0011). 1) Formularz -> `waitlist.server.ts` wysyla do osoby mail z linkiem `/kurs/potwierdz?t=...` (nic nie zapisuje). 2) Klik przycisku na tej stronie -> kontakt w Resend (Contacts, wlasciwosci `kurs_cel`/`kurs_poziom`/`kurs_zrodlo`) + powiadomienie do LEAD_TO (temat `[kurs] zapis na liste (<cel>): <email>`). Vercel Function Logs: szukaj `[waitlist]` (`confirmation rejected`, `RESEND_API_KEY missing`) i `[contacts]` z `tag: "waitlist"` (`contact not saved`, `segment add failed`). Mail z linkiem odrzucony = nadawca `KURS_FROM` spoza zweryfikowanej domeny w Resend. Link wygasa po 7 dniach; zmiana `RESEND_API_KEY` uniewaznia wyslane linki. Na preview link prowadzi na produkcje, chyba ze ustawiono `KURS_SITE_URL`                                                                                                                                                                                                                                                                                                                                      |
| Blad 500 na dowolnej akcji       | Vercel Function Logs -> stack trace -> `systematic-debugging`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| Wygasly sekret/API key           | Vercel env vars -> zrotuj -> redeploy (push pusty commit lub Redeploy)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| Domena/DNS                       | panel Name.com (rejestrator) + Vercel Domains tab                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |

## Kontakty

- Wlasciciel: Kamil Jan, mountainallservice@gmail.com
- Klient: brak — to wlasna strona Kamila (portfolio/CV), nie projekt klienta
