# ADR-0016 — Fakty czatu z danych strony, reszta z datą sprawdzenia

Data: 2026-12-23 | Status: przyjete

**Kontekst:** Cała wiedza czatu była jednym tekstem pisanym ręcznie. Strona się zmieniała, tekst nie: czat nazywał strony pokazowe stronami klientów, polecał film, którego jeszcze nie było, podawał martwy link i nie znał kursu, słowniczka ani Higher Mind.

**Decyzja:** `src/server/bot.facts.ts` składa fakty z tych samych plików, z których powstają strony (projekty, CV, usługi, obszary, realizacje, kurs, blog, kontakt). Lista projektów ze strony głównej to teraz `src/data/projects.json`, wspólna dla strony i czatu. Czego nie ma nigdzie indziej, stoi w `src/data/chatFacts.json` z polem `checked`; `node scripts/check-chat-facts.mjs` nazywa to, czego nikt nie potwierdził od 90 dni.

**Rozwazone alternatywy:** Wyszukiwanie w treści strony (RAG): więcej ruchomych części, a cała wiedza mieści się w jednym prompcie. Test wieku w `npm test`: po 90 dniach blokowałby każdy niezwiązany PR.

**Konsekwencje:** Limit pytań (15 na 10 minut z jednego adresu, 200 na godzinę od wszystkich) liczy każda instancja serwera osobno i od zera po restarcie: to hamulec, nie sufit rachunku. Zmiana w CV albo statusu projektu zmienia odpowiedzi czatu bez drugiej edycji. Błąd w danych strony też trafia do czatu, więc poprawia się go w danych, nie w prompcie.

**Koszt cykliczny:** bez zmian, jedno wywołanie modelu na pytanie; prompt ma ok. 58 tys. znaków, a test nie puszcza go ponad 62 tys.

**Pulapki dla przyszlego siebie:** `fixedWording` w `projects.json` = zdanie uzgodnione z właścicielem; nie zmieniaj go bez niego. Wycofany fakt po prostu znika z promptu (czat mówi, że nie wie) i to jest celowe. Teksty projektów na stronie głównej są w `i18n.ts` pod `id` projektu. Zakazy trzymaj w `bot.prompt.ts`, nie w faktach: fakt można wycofać. Pytania i odpowiedzi w prompcie są nadal ręczne: po zmianie statusu projektu przeczytaj je.
