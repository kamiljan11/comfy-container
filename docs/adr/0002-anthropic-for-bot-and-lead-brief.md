# ADR-0002 — AI provider for the chat bot and lead brief: Anthropic Claude Haiku direct

Date: 2026-08-09 | Status: accepted

**Kontekst:** The `/` chat bot (`src/server/bot.server.ts`) and the AI-written lead brief
(`src/server/lead.server.ts`) need an LLM call. Both went through two provider changes on the
same day, in order: Lovable AI Gateway -> Google Gemini direct -> Anthropic Claude direct.

**Decyzja:** Call Anthropic directly via the Vercel AI SDK (`@ai-sdk/anthropic` 3.x + `ai` 6.x),
model `claude-haiku-4-5` (`generateText`), reading `ANTHROPIC_API_KEY` server-side only.

**Rozwazone alternatywy:**
1. Lovable AI Gateway (`@ai-sdk/openai-compatible` through Lovable's proxy) — rejected first,
   same motivation as ADR-0001: remove the Lovable dependency (commit `e348883`).
2. Google Gemini direct (`@ai-sdk/google`, `GEMINI_API_KEY`, free tier) — shipped for less than a
   day (commit `e348883`), then replaced by this decision (commit `0e942a4`). **[NIEPEWNE]**: the
   commit message documents the *what* (provider swap, version pin `@ai-sdk/anthropic@3.0.14` for
   `ai@6` compatibility, confirmed the system prompt stays server-side and never reaches the
   client bundle) but not an explicit business *why* over Gemini — treat any cost/quality
   rationale as inference, not fact, until confirmed with Kamil.

**Konsekwencje:** Requires a paid `ANTHROPIC_API_KEY` in Vercel (Gemini's free tier is gone).
**[NIEPEWNE]** whether this key is actually set in the live Vercel project — the code degrades
gracefully to an "unconfigured" bot reply and a brief-less lead email if it's absent, so this
can't be confirmed from the repo alone. If it is set, this is a second live paid-Anthropic-API
consumer beyond `mas-warsztat-app` and should be reflected wherever that's tracked.

**Pulapki dla przyszlego siebie:** Don't reintroduce `@ai-sdk/google` here from an old brief or
memory note — the live code is Anthropic. The model and its settings live in
`src/server/model.ts` only (amendment below).

## Zmiana 2026-12-23: Claude Haiku 5.5, jedno miejsce

Powod: Anthropic wylacza Haiku 4.5 „nie wczesniej niz 15.10.2026”, wiec data moze przyjsc w kazdej chwili, a czat umilklby
bez ostrzezenia. `claude-haiku-5-5` to wskazany nastepca, w probie 12 pytan odpowiadal krocej i bez bledow w faktach.
Odrzucone: zostac na 4.5 do ogloszenia daty (gorsze odpowiedzi, zmiana pod presja czasu).
**Koszt cykliczny:** ok. 0,0024 USD za odpowiedz zamiast 0,0166 USD (proba 23.12.2026). Model, effort `low` i limit 4000 tokenow wyjscia (obejmuje myslenie modelu) stoja
w `src/server/model.ts`. Ten model odrzuca `temperature`, `top_p` i `top_k`. `@ai-sdk/anthropic` 3.0.107 go nie zna z nazwy
i przy braku `maxOutputTokens` przyjmuje 128000; jawny limit to zalatwia.

## Zmiana 2026-12-24: nazwa modelu moze przyjsc ze schowka konfiguracji

Nowszy model ma wchodzic i wracac bez wdrozenia i bez czlowieka (decyzja wlasciciela: cotygodniowe sprawdzenie poza repo samo
probuje i przelacza). Wybrane: wartosc w Vercel Global Config czytana przy kazdym pytaniu (`src/server/chatModel.ts`), bez nowej
zaleznosci. Odrzucone: zmiana w kodzie scalana automatycznie (powrot czekalby na testy i recenzje), Instant Rollback (cofa cala
strone i wstrzymuje publikowanie nowych wersji), zmienna srodowiskowa (dziala dopiero po wdrozeniu). Cena: przelaczenie nie
przechodzi przez chroniona galaz, dlatego liczy sie tylko rodzina `claude-haiku`, a awaria wraca sama do modelu z `model.ts`.
