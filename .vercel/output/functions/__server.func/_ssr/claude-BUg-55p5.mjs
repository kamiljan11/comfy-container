import { j as jsxRuntimeExports, r as reactExports } from "../_libs/react.mjs";
import { L as Link } from "../_libs/tanstack__react-router.mjs";
import { u as useLang, R as Route$h } from "./router-CqAZIbAQ.mjs";
import "../_libs/tanstack__router-core.mjs";
import "../_libs/tanstack__history.mjs";
import "../_libs/seroval.mjs";
import "../_libs/cookie-es.mjs";
import "../_libs/seroval-plugins.mjs";
import "../_libs/react-dom.mjs";
import "util";
import "crypto";
import "async_hooks";
import "stream";
import "node:stream";
import "../_libs/isbot.mjs";
import "../_libs/radix-ui__react-dialog.mjs";
import "../_libs/radix-ui__primitive.mjs";
import "../_libs/radix-ui__react-compose-refs.mjs";
import "../_libs/radix-ui__react-context.mjs";
import "../_libs/radix-ui__react-id.mjs";
import "../_libs/@radix-ui/react-use-layout-effect+[...].mjs";
import "../_libs/@radix-ui/react-use-controllable-state+[...].mjs";
import "../_libs/@radix-ui/react-dismissable-layer+[...].mjs";
import "../_libs/radix-ui__react-primitive.mjs";
import "../_libs/radix-ui__react-slot.mjs";
import "../_libs/@radix-ui/react-use-callback-ref+[...].mjs";
import "../_libs/@radix-ui/react-use-escape-keydown+[...].mjs";
import "../_libs/radix-ui__react-focus-scope.mjs";
import "../_libs/radix-ui__react-portal.mjs";
import "../_libs/radix-ui__react-presence.mjs";
import "../_libs/radix-ui__react-focus-guards.mjs";
import "../_libs/react-remove-scroll.mjs";
import "tslib";
import "../_libs/react-remove-scroll-bar.mjs";
import "../_libs/react-style-singleton.mjs";
import "../_libs/get-nonce.mjs";
import "../_libs/use-sidecar.mjs";
import "../_libs/use-callback-ref.mjs";
import "../_libs/aria-hidden.mjs";
import "../_libs/clsx.mjs";
import "../_libs/tailwind-merge.mjs";
import "../_libs/cmdk.mjs";
import "./pl-C9l1_hg0.mjs";
import "./pl-CnXJZMxx.mjs";
import "../_libs/lucide-react.mjs";
import "../_libs/zod.mjs";
const schema_version = 1;
const generated_by = "bin/pg-export-public.py";
const count = 19;
const skills = /* @__PURE__ */ JSON.parse(`[{"name":"pg-review","category":"Review i jakosc","summary":"Recenzja „wielodzialowa\\" diffu jak w software housie: tier ryzyka z diffu -> finderzy dzialowi RÓWNOLEGLE ze swiezym kontekstem (read-only, schemat JSON, komendy zamiast opinii) -> agregacja k-of-n w kodzie (0 tokenow) -> weryfikator…","plugin":false,"path":"skills/pg-review","files":1,"summary_pl":"Recenzja zmiany jak w software housie: poziom ryzyka liczony z diffu, kilku recenzentów-specjalistów sprawdza zmianę równolegle, skrypt łączy ich wnioski, a weryfikator próbuje je obalić.","summary_en":"Code review the way a software house does it: the risk tier comes from the diff, several specialist reviewers check the change in parallel, a script merges their findings and a verifier tries to disprove them."},{"name":"pg-council","category":"Architektura i decyzje","summary":"Narada dzialow i wspolna decyzja jako PROTOKOL (nie czat): specyfikacja decyzji -> fakty i stanowiska dzialow NIEZALEZNIE (swiezy kontekst, read-only) -> pool faktow -> catfish (adwokat diabla) -> agregacja w kodzie (wagi, konflikty,…","plugin":false,"path":"skills/pg-council","files":1,"summary_pl":"Wspólna decyzja jako protokół, nie czat: fakty i stanowiska działów zbierane niezależnie, obowiązkowy adwokat diabła, agregacja w kodzie i zapis decyzji (ADR) razem ze zdaniem odrębnym.","summary_en":"A group decision as a protocol, not a chat: each department gathers facts and positions independently, a devil's advocate is mandatory, a script aggregates, and the decision record (ADR) keeps the dissent."},{"name":"anti-sycophancy","category":"Review i jakosc","summary":"The verification counterweight to agreement bias — Claude verifies before agreeing, names false premises, never reports success without evidence, and hardens every scheduled task and subagent prompt against sycophancy and agentic…","plugin":true,"path":"skills/anti-sycophancy","files":1,"summary_pl":"Przeciwwaga dla przytakiwania: Claude sprawdza, zanim się zgodzi, nazywa błędne założenia i nie ogłasza sukcesu bez dowodu.","summary_en":"A counterweight to agreeing too easily: Claude checks before it agrees, names false premises and never reports success without evidence."},{"name":"verify-audit","category":"Review i jakosc","summary":"Adversarial verification: treat a claim as FALSE until the live source proves it.","plugin":true,"path":"skills/verify-audit","files":1,"summary_pl":"Protokół weryfikacji, który traktuje twierdzenie jako fałszywe, dopóki źródło nie pokaże, że jest prawdziwe.","summary_en":"A verification protocol that treats a claim as false until the source proves it true."},{"name":"ultra-loop","category":"Petle agentow","summary":"Autonomous 'ask once, converge to done': sets a definition-of-done rubric, then loops implement -> verify -> deploy -> score until every dimension hits target or only human blockers remain.","plugin":true,"path":"skills/ultra-loop","files":1,"summary_pl":"Pętla „poproś raz, dojedź do końca”: definicja ukończenia, potem cykle implementacji, weryfikacji i oceny, aż każdy wymiar osiągnie próg.","summary_en":"An “ask once, finish the job” loop: a definition of done, then cycles of implement, verify and score until every dimension meets its threshold."},{"name":"gauntlet-build","category":"Petle agentow","summary":"Multi-agent build loop from an existing spec: units -> builder/critic with fresh context -> deterministic gates -> verifier -> fix, until the bar is met.","plugin":true,"path":"skills/gauntlet-build","files":5,"summary_pl":"Budowa przez wielu agentów: specyfikacja podzielona na jednostki, builder i krytyk ze świeżym kontekstem, bramki deterministyczne i weryfikator, aż do poprzeczki.","summary_en":"A multi-agent build: the spec split into units, a builder and a critic with fresh context, deterministic gates and a verifier, until the bar is met."},{"name":"architecture-advisor","category":"Architektura i decyzje","summary":"Architecture decisions through trade-offs and real context, not hype (may answer 'you don't need that yet'): stack for a new project, audit of an existing one, how it should evolve.","plugin":true,"path":"skills/architecture-advisor","files":32,"summary_pl":"Decyzje architektoniczne przez kompromisy i realny kontekst, a nie modę: wybór architektury nowego projektu, audyt istniejącej i propozycje zmian.","summary_en":"Architecture decisions through trade-offs and real context, not hype: choosing an architecture for a new project, auditing an existing one and proposing changes."},{"name":"systematic-debugging","category":"Debug","summary":"Systematyczny 4-fazowy debugging root-cause zamiast zgadywania i latania objawow.","plugin":true,"path":"skills/systematic-debugging","files":1,"summary_pl":"Debugowanie w czterech fazach aż do przyczyny źródłowej, zamiast zgadywania i łatania objawów.","summary_en":"Four-phase debugging down to the root cause, instead of guessing and patching symptoms."},{"name":"caveman-code","category":"Petle agentow","summary":"Caveman mode for coding work: compresses responses and subagent prompts to minimum tokens without losing meaning.","plugin":true,"path":"skills/caveman-code","files":1,"summary_pl":"Tryb „jaskiniowca” do pracy z kodem: odpowiedzi i prompty subagentów skrócone do minimum tokenów bez utraty sensu.","summary_en":"Caveman mode for coding work: replies and subagent prompts cut to the fewest tokens without losing meaning."},{"name":"divergent-thinking","category":"Architektura i decyzje","summary":"This skill fundamentally changes how Claude approaches every problem — instead of jumping to the first workable solution, Claude thinks broadly, explores multiple angles, looks for creative and free alternatives, and verifies its approach…","plugin":true,"path":"skills/divergent-thinking","files":1,"summary_pl":"Zamiast pierwszego rozwiązania, które działa: kilka wariantów, darmowe i kreatywne alternatywy, a potem wybór sprawdzony na tle pozostałych.","summary_en":"Instead of the first solution that works: several options, free and creative alternatives, then a choice checked against the rest."},{"name":"model-router","category":"Petle agentow","summary":"Intelligently routes tasks to the right Claude model (Opus, Sonnet, or Haiku) to squeeze maximum value from rate limits without wasting capacity on tasks that don't need it.","plugin":true,"path":"skills/model-router","files":1,"summary_pl":"Dobiera model Claude (Opus, Sonnet albo Haiku) do zadania, żeby nie wydawać limitów na pracę, która ich nie wymaga.","summary_en":"Picks the right Claude model (Opus, Sonnet or Haiku) for each task, so limits aren't spent on work that doesn't need them."},{"name":"diagrams","category":"Architektura i decyzje","summary":"Picks the RIGHT diagram for the question and the reader (catalog: C4 Context / Container / Component / Deployment / Dynamic / Landscape, plus sequence, ER, state, process, context map, journey), draws it in Mermaid in the repo, and keeps…","plugin":true,"path":"skills/diagrams","files":1,"summary_pl":"Tworzy i aktualizuje diagramy architektury za każdym razem, gdy system albo przepływ jest projektowany, omawiany lub budowany.","summary_en":"Creates and updates architecture diagrams whenever a system or a flow is being designed, discussed or built."},{"name":"humanizer","category":"Pisanie","summary":"Also on \\"brzmi jak AI\\", \\"zrób to bardziej ludzkie\\", \\"humanize this\\", \\"za sztywne\\".","plugin":true,"path":"skills/humanizer","files":3,"summary_pl":"Przegląd każdego tekstu, który wychodzi na zewnątrz (posty, maile, artykuły, teksty na stronę), żeby brzmiał jak napisany przez człowieka, a nie przez model.","summary_en":"A pass over every text that goes out (posts, emails, articles, website copy) so it reads like a person wrote it, not a model."},{"name":"book-typesetting","category":"Pisanie","summary":"Typeset raw text or markdown (incl.","plugin":true,"path":"skills/book-typesetting","files":3,"summary_pl":"Zamienia surowy tekst albo markdown w profesjonalnie złożony PDF książki z nawigacją, bez zmiany ani jednego słowa autora.","summary_en":"Turns raw text or markdown into a professionally typeset, navigable book PDF without changing a word of the author's content."},{"name":"landing-design-patterns","category":"Frontend","summary":"Proven B2B landing patterns with ready code (Next.js + Tailwind 4): light-tracing button, skewed menu panels, 01-06 list with panel (ARIA tabs), sticky card deck, dotted process cards, app-screen hero carousel.","plugin":true,"path":"skills/landing-design-patterns","files":1,"summary_pl":"Katalog sprawdzonych efektów do landingów B2B (Next.js + Tailwind 4) z gotowym kodem: przyciski, menu, przełączane panele, karty i tła.","summary_en":"A catalogue of proven effects for B2B landing pages (Next.js + Tailwind 4) with ready code: buttons, menus, switchable panels, cards and backgrounds."},{"name":"mobile-optimization","category":"Frontend","summary":"Audits a site's mobile version with real measurements (touch targets, input fonts, Core Web Vitals, overflow, images) and applies fixes plus app-like patterns (carousels, accordions, bottom sheets, skeletons).","plugin":true,"path":"skills/mobile-optimization","files":11,"summary_pl":"Audyt wersji mobilnej na prawdziwych pomiarach (cele dotyku, czcionki, Core Web Vitals, przepełnienia, obrazy) i poprawki, także wzorce znane z aplikacji.","summary_en":"Audits a site's mobile version with real measurements (touch targets, font sizes, Core Web Vitals, overflow, images) and applies fixes, including app-like patterns."},{"name":"web-bajery","category":"Frontend","summary":"Catalog of ~230 named web effects (search phrase, library, mobile tag).","plugin":true,"path":"skills/web-bajery","files":16,"summary_pl":"Encyklopedia około 230 efektów webowych: nazwa, fraza do wyszukania, biblioteka i ocena na telefonie dla każdego.","summary_en":"An encyclopedia of about 230 web effects: the name, a search phrase, the library and a mobile rating for each one."},{"name":"rate-limit-auto-recovery-templates","category":"Petle agentow","summary":"Automatically inject rate-limit recovery templates into task prompts.","plugin":true,"path":"skills/rate-limit-auto-recovery-templates","files":1,"summary_pl":"Wstawia do promptów zadań szablony wznawiania po limicie, z punktami kontrolnymi i logiką powrotu.","summary_en":"Adds rate-limit recovery templates, with checkpoints and resume logic, to task prompts."},{"name":"pg-maintain","category":"Review i jakosc","summary":"Tryb pracy NAD SAMYM PG (~/.claude: hooks, git-hooks, bin, agents, skills, pg/, templates, CLAUDE.md).","plugin":true,"path":"skills/pg-maintain","files":1,"summary_pl":"Tryb pracy nad samym systemem jakości: najpierw indeks właścicieli, zmiana tylko u właściciela reguły, jedna komenda sprawdzająca przed commitem, potem recenzja. Do tego katalog błędów podejścia z prawdziwych sesji.","summary_en":"How to work on the quality system itself: start from the owner index, change a rule only where it is owned, run one self-check command before committing, then review. Comes with a catalogue of approach errors taken from real sessions."}]`);
const agents_count = 10;
const agents = [{ "name": "catfish", "model": "sonnet", "tools": "Read, Glob, Grep, Bash", "summary": "Dzial DYSYDENT / adwokat diabla w naradzie pg-council (nie w review). Widzi zebrane fakty (pool.json) i opcje wiodaca — jego jedynym zadaniem jest najmocniejszy argument PRZECIW niej i przeciw status quo, plus fakty, ktorych nikt nie…", "path": "agents/catfish.md", "summary_pl": "Adwokat diabła w naradzie pg-council: szuka najmocniejszego argumentu przeciw wiodącej opcji i przeciw status quo oraz faktów, których nikt nie wniósł.", "summary_en": "The devil's advocate in a pg-council decision: finds the strongest argument against the leading option and the status quo, plus facts nobody raised." }, { "name": "code-reviewer", "model": "sonnet", "tools": "Read, Glob, Grep, Bash", "summary": 'Dzial ENGINEERING (finder). Recenzja czytelnosci, poprawnosci, testow i observability diffu — read-only, swiezy kontekst. Uzyj po kazdej istotnej zmianie kodu i zawsze, gdy stop-gate zglosi [review] (T1+). Trigger: "review", "sprawdz kod",…', "path": "agents/code-reviewer.md", "summary_pl": "Recenzja czytelności, poprawności, testów i obserwowalności zmiany, tylko do odczytu i ze świeżym kontekstem.", "summary_en": "Reviews a change for readability, correctness, tests and observability, read-only and with a fresh context." }, { "name": "data-reviewer", "model": "sonnet", "tools": "Read, Glob, Grep, Bash", "summary": "Dzial DATA / DBA (finder). Migracje, schemat, indeksy, constrainty, RLS-kompletnosc nowych tabel, N+1, transakcje, kompatybilnosc wsteczna, restore. Read-only, swiezy kontekst. Uzyj przez pg-review gdy diff dotyka supabase/migrations,…", "path": "agents/data-reviewer.md", "summary_pl": "Migracje, schemat, indeksy i ograniczenia, kompletność RLS nowych tabel, zapytania N+1, transakcje, zgodność wsteczna i odtwarzanie.", "summary_en": "Migrations, schema, indexes and constraints, RLS coverage of new tables, N+1 queries, transactions, backward compatibility and restore." }, { "name": "landscape-reader", "model": "sonnet", "tools": "WebFetch", "summary": "Czytelnik NIEZAUFANEJ tresci z obcych repo (diffy, README) dla routine pg-landscape-watch. Jedyne narzedzie: WebFetch — bez Read/Bash/zapisu, wiec wrogi diff albo README nie ma czym siegnac po lokalne sekrety ani niczego uruchomic. Zwraca…", "path": "agents/landscape-reader.md", "summary_pl": "Czyta niezaufaną treść z cudzych repozytoriów, mając wyłącznie dostęp do sieci: bez plików i powłoki, więc wrogi tekst nie ma czym sięgnąć po sekrety.", "summary_en": "Reads untrusted content from other people's repositories with web access only: no files and no shell, so hostile text has nothing to reach secrets with." }, { "name": "ops-reviewer", "model": "sonnet", "tools": "Read, Glob, Grep, Bash", "summary": "Dzial SRE / OPS / RELEASE (finder). Sciezka deployu (Lovable vs Vercel), flagi srodowiska, timeouty i retry na zewnetrznych wywolaniach, logowanie z kontekstem bez PII, rollback, koszt, bramki CI naprawde uruchomione. Read-only, swiezy…", "path": "agents/ops-reviewer.md", "summary_pl": "Ścieżka wdrożenia, flagi środowiska, timeouty i ponowienia, logi z kontekstem bez danych osobowych, rollback, koszt i to, czy bramki CI naprawdę działają.", "summary_en": "Deploy path, environment flags, timeouts and retries, logs with context but no personal data, rollback, cost, and whether CI gates really run." }, { "name": "product-reviewer", "model": "sonnet", "tools": "Read, Glob, Grep, Bash", "summary": "Dzial PRODUCT / DOCS / HANDOVER (finder). Czy zmiana rozwiazuje NAZWANY problem, trzyma non-goals, ma metryke, jest przejmowalna przez obcego (README/ARCHITECTURE/ADR/GLOSSARY), a to, co klient bedzie zmieniac, jest DANYMI, nie kodem.…", "path": "agents/product-reviewer.md", "summary_pl": "Czy zmiana rozwiązuje nazwany problem, trzyma się zakresu, ma metrykę i czy obca osoba przejmie projekt; to, co klient będzie zmieniał, ma być danymi, a nie kodem.", "summary_en": "Whether a change solves the named problem, stays in scope, has a metric and can be handed over to a stranger; what the client will change should be data, not code." }, { "name": "qa-reviewer", "model": "sonnet", "tools": "Read, Glob, Grep, Bash", "summary": "Dzial QA / TESTER (finder, opcjonalny — na zadanie). Uruchamia APLIKACJE, nie czyta tylko diffu: kryterium akceptacji odtworzone klikiem, regresja sciezek krytycznych z docs/CRITICAL-PATHS.md na rownoleglych IZOLOWANYCH instancjach…", "path": "agents/qa-reviewer.md", "summary_pl": "Uruchamia aplikację zamiast czytać sam diff: odtwarza kryterium akceptacji kliknięciami i sprawdza ścieżki krytyczne na równoległych, odizolowanych instancjach.", "summary_en": "Runs the app instead of reading only the diff: replays the acceptance criterion by clicking and checks critical paths on parallel, isolated instances." }, { "name": "security-reviewer", "model": "opus", "tools": "Read, Glob, Grep, Bash", "summary": "Dzial SECURITY / AppSec (finder, T3; opcjonalnie T2 z API). STRIDE + OWASP ASVS L2-lite + blizny floty (RLS, IDOR, TOCTOU, sekrety). Read-only, swiezy kontekst. Uzyj przez pg-review gdy diff dotyka auth, RLS/multi-tenant, platnosci,…", "path": "agents/security-reviewer.md", "summary_pl": "STRIDE, OWASP ASVS i lekcje z wcześniejszych incydentów (RLS, IDOR, wyścigi, sekrety) dla zmian w logowaniu, płatnościach, migracjach i webhookach.", "summary_en": "STRIDE, OWASP ASVS and lessons from past incidents (RLS, IDOR, race conditions, secrets) for changes to auth, payments, migrations and webhooks." }, { "name": "ux-reviewer", "model": "sonnet", "tools": "Read, Glob, Grep, Bash", "summary": "Dzial UX / FRONTEND / a11y / i18n (finder). Stany UI, slownik IS/PL/EN, waluty/daty, dostepnosc, mobile, potwierdzenia akcji nieodwracalnych, spojnosc z design systemem. Read-only, swiezy kontekst. Uzyj przez pg-review gdy diff dotyka…", "path": "agents/ux-reviewer.md", "summary_pl": "Stany interfejsu, słownictwo w trzech językach, waluty i daty, dostępność, mobile i potwierdzenia nieodwracalnych akcji.", "summary_en": "UI states, wording in three languages, currencies and dates, accessibility, mobile, and confirmations for irreversible actions." }, { "name": "verifier", "model": "sonnet", "tools": "Read, Glob, Grep, Bash", "summary": "WERYFIKATOR findings (po agregacji). Swiezy kontekst, nastawiony na OBALENIE: dla kazdego findingu o agreement == 1 albo severity blocker ponownie wykonuje `repro_cmd`, porownuje z `evidence` i wydaje verdict reproduced / not_reproduced /…", "path": "agents/verifier.md", "summary_pl": "Po agregacji próbuje obalić każde znalezisko: ponownie uruchamia komendę dowodu i wydaje werdykt: odtworzone, nieodtworzone albo nie da się uruchomić.", "summary_en": "After aggregation it tries to disprove each finding: reruns the evidence command and returns reproduced, not reproduced or cannot run." }];
const install = { "plugin": "claude plugin marketplace add kamiljan11/coding-higher-mind && claude plugin install higher-mind-skills@coding-higher-mind", "full_pg": "git clone https://github.com/kamiljan11/coding-higher-mind && cd coding-higher-mind && node install.mjs --dry-run" };
const raw = {
  schema_version,
  generated_by,
  count,
  skills,
  agents_count,
  agents,
  install
};
const REPO_URL = "https://github.com/kamiljan11/coding-higher-mind";
const SUPPORTED_SCHEMA = 1;
const CATEGORIES = [
  {
    key: "Architektura i decyzje",
    label: { en: "Architecture and decisions", pl: "Architektura i decyzje" }
  },
  { key: "Review i jakosc", label: { en: "Review and quality", pl: "Review i jakość" } },
  { key: "Debug", label: { en: "Debugging", pl: "Debugowanie" } },
  { key: "Petle agentow", label: { en: "Agent loops", pl: "Pętle agentów" } },
  { key: "Frontend", label: { en: "Frontend", pl: "Frontend" } },
  { key: "Pisanie", label: { en: "Writing", pl: "Pisanie" } }
];
const OTHER = { en: "Other", pl: "Inne" };
function groupSkills(skills2, lang) {
  const known = CATEGORIES.map((c) => ({
    label: c.label[lang],
    skills: skills2.filter((s) => s.category === c.key)
  }));
  const rest = skills2.filter((s) => !CATEGORIES.some((c) => c.key === s.category));
  return [...known, { label: OTHER[lang], skills: rest }].filter((g) => g.skills.length > 0);
}
function repoFileUrl(path) {
  return `${REPO_URL}/tree/main/${path}`;
}
const isStr = (v) => typeof v === "string" && v.length > 0;
const hasStrings = (o, keys) => typeof o === "object" && o !== null && keys.every((k) => isStr(o[k]));
const SAFE_PATH = /^(skills|agents)\/[\w.-]+$/;
const optionalStr = (o, key) => {
  const v = o[key];
  return v === void 0 || isStr(v);
};
const isEntry = (o) => hasStrings(o, ["name", "summary", "path"]) && SAFE_PATH.test(o.path) && optionalStr(o, "summary_pl") && optionalStr(o, "summary_en");
function loadCatalog(data = raw) {
  const c = data;
  const problem = c.schema_version !== SUPPORTED_SCHEMA ? `unsupported schema ${String(c.schema_version)} (expected ${SUPPORTED_SCHEMA})` : !Array.isArray(c.skills) || !c.skills.every(isEntry) ? "a skill without name, summary or path, or with a non-text translation" : !Array.isArray(c.agents) || !c.agents.every(isEntry) ? "an agent without name, summary or path, or with a non-text translation" : !hasStrings(c.install, ["plugin", "full_pg"]) ? "missing install commands" : null;
  if (problem) throw new Error(`higher-mind-skills.json: ${problem}`);
  return c;
}
const PL_LETTERS = /[ąćęłńóśźż]/gi;
const PL_WORD = /\b(i|oraz|nie|dla|przed|jako|zamiast|uzyj|dzial\w*|recenzj\w*|tylko|swiezy)\b/gi;
function detectLang(text) {
  const letters = (text.match(PL_LETTERS) ?? []).length;
  const words = (text.match(PL_WORD) ?? []).length;
  return letters * 150 >= text.length || words >= 2 ? "pl" : "en";
}
function cardText(entry, lang) {
  const translated = lang === "pl" ? entry.summary_pl : entry.summary_en;
  return translated ? { text: translated, lang } : { text: entry.summary, lang: detectLang(entry.summary) };
}
const T = {
  en: {
    lead: "The skills I use every day, open source. Each one is a folder with a SKILL.md: Claude reads the description and loads it when a task matches. The cards are a snapshot of the public repository's skills.json: the list comes from the skill files themselves, and the short descriptions are written in both languages next to them.",
    installTitle: "Install",
    installPlugin: "Just the skills, as a Claude Code plugin (no hooks, no settings changes):",
    installFull: "The whole system with hooks, gates and reviewer agents:",
    installNote: "One skill only: copy its folder from the repository into ~/.claude/skills/.",
    skillsTitle: "Skills",
    agentsTitle: "Reviewer agents",
    agentsLead: "Read-only reviewers with a fresh context, one speciality each. They are part of the full install and run through the pg-review and pg-council skills.",
    fullOnly: "needs the full install",
    source: "Open SKILL.md on GitHub",
    newTab: "(opens in a new tab)",
    model: "model",
    unavailable: "The skills catalogue is temporarily unavailable. The full list is in the repository:",
    repoLink: "github.com/kamiljan11/coding-higher-mind"
  },
  pl: {
    lead: "Skille, których używam na co dzień, otwarte dla wszystkich. Każdy to folder z plikiem SKILL.md: Claude czyta opis i ładuje skill, gdy zadanie pasuje. Karty to migawka pliku skills.json z publicznego repozytorium: lista pochodzi z samych plików skilli, a krótkie opisy są pisane w obu językach obok nich.",
    installTitle: "Instalacja",
    installPlugin: "Same skille jako plugin Claude Code (bez hooków i bez zmian w ustawieniach):",
    installFull: "Cały system z hookami, bramkami i agentami-recenzentami:",
    installNote: "Jeden skill: skopiuj jego folder z repozytorium do ~/.claude/skills/.",
    skillsTitle: "Skille",
    agentsTitle: "Agenci-recenzenci",
    agentsLead: "Recenzenci tylko do odczytu, ze świeżym kontekstem, każdy z jedną specjalnością. Należą do pełnej instalacji i działają przez skille pg-review i pg-council.",
    fullOnly: "wymaga pełnej instalacji",
    source: "Otwórz SKILL.md na GitHubie",
    newTab: "(otwiera się w nowej karcie)",
    model: "model",
    unavailable: "Katalog skilli jest chwilowo niedostępny. Pełna lista jest w repozytorium:",
    repoLink: "github.com/kamiljan11/coding-higher-mind"
  }
};
const asLines = (cmd) => cmd.split(" && ").join("\n");
function SkillsTab({ lang }) {
  const t = T[lang];
  let catalog;
  try {
    catalog = loadCatalog();
  } catch (e) {
    console.error("[claude/skills] catalogue rejected:", e instanceof Error ? e.message : e);
    return /* @__PURE__ */ jsxRuntimeExports.jsx("section", { className: "cv-sec", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { children: [
      t.unavailable,
      " ",
      /* @__PURE__ */ jsxRuntimeExports.jsx("a", { className: "hm-link", href: REPO_URL, target: "_blank", rel: "noopener noreferrer", children: t.repoLink })
    ] }) });
  }
  const groups = groupSkills(catalog.skills, lang);
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "cv-sec", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { children: t.lead }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "ai-stats", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "ai-stat", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "ai-stat-n", children: catalog.skills.length }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "ai-stat-l", children: t.skillsTitle })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "ai-stat", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "ai-stat-n", children: catalog.agents.length }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "ai-stat-l", children: t.agentsTitle })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "cv-sec", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { children: t.installTitle }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { children: t.installPlugin }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("pre", { className: "hm-code", children: /* @__PURE__ */ jsxRuntimeExports.jsx("code", { children: asLines(catalog.install.plugin) }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { children: t.installFull }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("pre", { className: "hm-code", children: /* @__PURE__ */ jsxRuntimeExports.jsx("code", { children: asLines(catalog.install.full_pg) }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "ai-lead", children: t.installNote })
    ] }),
    groups.map((g) => /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "cv-sec", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { children: g.label }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("ul", { className: "hm-grid", children: g.skills.map((s) => /* @__PURE__ */ jsxRuntimeExports.jsxs("li", { className: "hm-card", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "hm-name", children: s.name }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "hm-sum", lang: cardText(s, lang).lang, children: cardText(s, lang).text }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "hm-meta", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "a",
            {
              className: "hm-link",
              href: repoFileUrl(s.path),
              target: "_blank",
              rel: "noopener noreferrer",
              "aria-label": `${t.source}: ${s.name} ${t.newTab}`,
              children: t.source
            }
          ),
          !s.plugin && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "hm-badge", children: t.fullOnly })
        ] })
      ] }, s.name)) })
    ] }, g.label)),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "cv-sec", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { children: t.agentsTitle }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "ai-lead", children: t.agentsLead }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("ul", { className: "hm-grid", children: catalog.agents.map((a) => /* @__PURE__ */ jsxRuntimeExports.jsxs("li", { className: "hm-card", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "hm-name", children: a.name }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "hm-sum", lang: cardText(a, lang).lang, children: cardText(a, lang).text }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "hm-meta", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "a",
            {
              className: "hm-link",
              href: repoFileUrl(a.path),
              target: "_blank",
              rel: "noopener noreferrer",
              "aria-label": `${a.path} ${t.newTab}`,
              children: a.path
            }
          ),
          a.model && /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "hm-badge", children: [
            t.model,
            ": ",
            a.model
          ] })
        ] })
      ] }, a.name)) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { children: /* @__PURE__ */ jsxRuntimeExports.jsxs("a", { className: "hm-link", href: REPO_URL, target: "_blank", rel: "noopener noreferrer", children: [
        t.repoLink,
        " →"
      ] }) })
    ] })
  ] });
}
function explainIdAt(target) {
  const el = typeof Element !== "undefined" && target instanceof Element ? target.closest("[data-explain]") : null;
  return el ? el.getAttribute("data-explain") : null;
}
function ExplainedFigure({
  items,
  ui,
  children
}) {
  const [active, setActive] = reactExports.useState(null);
  const wrap = reactExports.useRef(null);
  const panelId = reactExports.useId();
  const panel = reactExports.useRef(null);
  const reveal = reactExports.useRef(false);
  const [tapCount, setTapCount] = reactExports.useState(0);
  const known = new Set(items.map((i) => i.id));
  const pick = (id) => {
    if (id && known.has(id)) setActive(id);
  };
  reactExports.useEffect(() => {
    const root = wrap.current;
    if (!root) return;
    for (const el of root.querySelectorAll("[data-explain]")) {
      el.classList.toggle("ax-on", el.getAttribute("data-explain") === active);
    }
  }, [active]);
  reactExports.useEffect(() => {
    if (!active) return;
    const onKey = (e) => {
      if (e.key === "Escape" && !e.defaultPrevented) setActive(null);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [active]);
  reactExports.useEffect(() => {
    const el = panel.current;
    if (!active || !reveal.current || !el) return;
    reveal.current = false;
    const r = el.getBoundingClientRect();
    if (r.top < 0 || r.bottom > window.innerHeight) el.scrollIntoView({ block: "nearest" });
  }, [active, tapCount]);
  const current = items.find((i) => i.id === active);
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "div",
    {
      ref: wrap,
      className: "ax-wrap",
      onPointerOver: (e) => {
        if (e.pointerType === "mouse") pick(explainIdAt(e.target));
      },
      onClick: (e) => {
        const id = explainIdAt(e.target);
        if (!id || !known.has(id)) return;
        reveal.current = true;
        setActive(id);
        setTapCount((n) => n + 1);
      },
      children: [
        children,
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "ax-chips", role: "group", "aria-label": ui.pick, children: items.map((i) => /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            className: "ax-chip",
            "aria-pressed": i.id === active,
            "aria-controls": panelId,
            onClick: () => setActive(i.id),
            onFocus: () => setActive(i.id),
            children: i.term
          },
          i.id
        )) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { id: panelId, ref: panel, className: "ax-panel", "aria-live": "polite", tabIndex: -1, children: current ? /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "ax-term", children: current.term }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "ax-body", children: current.body }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              type: "button",
              className: "ax-close",
              onClick: () => {
                setActive(null);
                panel.current?.focus();
              },
              children: ui.close
            }
          )
        ] }) : /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "ax-hint", children: ui.hint }) })
      ]
    }
  );
}
function Faq({ items }) {
  const list = reactExports.useRef(null);
  reactExports.useEffect(() => {
    let opened = [];
    const before = () => {
      const closed = [...list.current?.querySelectorAll("details:not([open])") ?? []].filter(
        (d) => d instanceof HTMLDetailsElement
      );
      for (const d of closed) d.open = true;
      opened = [...opened, ...closed];
    };
    const after = () => {
      for (const d of opened) d.open = false;
      opened = [];
    };
    window.addEventListener("beforeprint", before);
    window.addEventListener("afterprint", after);
    return () => {
      window.removeEventListener("beforeprint", before);
      window.removeEventListener("afterprint", after);
    };
  }, []);
  return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { ref: list, className: "faq", children: items.map((it) => /* @__PURE__ */ jsxRuntimeExports.jsxs("details", { className: "faq-item", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("summary", { className: "faq-q", children: /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "faq-q-text", children: it.label }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "faq-a", children: it.body })
  ] }, it.label)) });
}
function wrapLabel(text, max) {
  const clean = text.trim().replace(/\s+/g, " ");
  if (clean.length <= max) return [clean];
  const parts = clean.split(" + ");
  let best = null;
  for (let i = 1; i < parts.length; i++) {
    const head = parts.slice(0, i).join(" + ");
    const tail = `+ ${parts.slice(i).join(" + ")}`;
    if (head.length > max || tail.length > max) continue;
    const width = Math.max(head.length, tail.length);
    if (!best || width < Math.max(best[0].length, best[1].length)) best = [head, tail];
  }
  if (best) return best;
  const lines = [];
  let line = "";
  for (const word of clean.split(" ")) {
    if (line && `${line} ${word}`.length > max) {
      lines.push(line);
      line = word;
    } else {
      line = line ? `${line} ${word}` : word;
    }
  }
  if (line) lines.push(line);
  return lines;
}
function stackLines(groups, start, lineGap, groupGap) {
  const out = [];
  let y = start;
  groups.forEach((lines, k) => {
    if (k > 0) y += groupGap;
    const row = [];
    lines.forEach((_, j) => {
      if (j > 0) y += lineGap;
      row.push(y);
    });
    out.push(row);
  });
  return out;
}
function AiArch({ t }) {
  return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "aid-scroll", tabIndex: 0, children: /* @__PURE__ */ jsxRuntimeExports.jsxs("svg", { viewBox: "0 0 760 392", className: "aid", role: "img", "aria-label": t.caption, children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("defs", { children: /* @__PURE__ */ jsxRuntimeExports.jsx(
      "marker",
      {
        id: "aiar",
        viewBox: "0 0 8 8",
        refX: "7",
        refY: "4",
        markerWidth: "7",
        markerHeight: "7",
        orient: "auto-start-reverse",
        children: /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M0 0 L8 4 L0 8 Z", className: "aid-arrowhead" })
      }
    ) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "rect",
      {
        "data-explain": "kamil",
        x: "270",
        y: "10",
        width: "220",
        height: "48",
        rx: "9",
        className: "aid-box aid-strong"
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: "380", y: "31", textAnchor: "middle", className: "aid-t", children: t.kamil }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: "380", y: "47", textAnchor: "middle", className: "aid-s", children: t.kamilSub }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M340 58 L275 92", className: "aid-ln", markerEnd: "url(#aiar)" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M420 58 L485 92", className: "aid-ln", markerEnd: "url(#aiar)" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "rect",
      {
        "data-explain": "code",
        x: "150",
        y: "96",
        width: "210",
        height: "76",
        rx: "9",
        className: "aid-box"
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: "255", y: "119", textAnchor: "middle", className: "aid-t", children: t.code }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: "255", y: "138", textAnchor: "middle", className: "aid-s", children: t.codeSub1 }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: "255", y: "154", textAnchor: "middle", className: "aid-s", children: t.codeSub2 }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "rect",
      {
        "data-explain": "cowork",
        x: "400",
        y: "96",
        width: "210",
        height: "76",
        rx: "9",
        className: "aid-box"
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: "505", y: "119", textAnchor: "middle", className: "aid-t", children: t.cowork }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: "505", y: "138", textAnchor: "middle", className: "aid-s", children: t.coworkSub1 }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: "505", y: "154", textAnchor: "middle", className: "aid-s", children: t.coworkSub2 }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "path",
      {
        d: "M362 134 L398 134",
        className: "aid-ln",
        markerEnd: "url(#aiar)",
        markerStart: "url(#aiar)"
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: "380", y: "188", textAnchor: "middle", className: "aid-xs", children: t.shared }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "rect",
      {
        "data-explain": "vault",
        x: "16",
        y: "96",
        width: "108",
        height: "56",
        rx: "9",
        className: "aid-box aid-side"
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: "70", y: "119", textAnchor: "middle", className: "aid-t", children: t.vault }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: "70", y: "136", textAnchor: "middle", className: "aid-s", children: t.vaultSub }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M124 124 L148 124", className: "aid-ln", markerEnd: "url(#aiar)" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: "70", y: "168", textAnchor: "middle", className: "aid-xs", children: t.vaultNote1 }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: "70", y: "181", textAnchor: "middle", className: "aid-xs", children: t.vaultNote2 }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "rect",
      {
        "data-explain": "memory",
        x: "636",
        y: "96",
        width: "108",
        height: "56",
        rx: "9",
        className: "aid-box aid-side"
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: "690", y: "119", textAnchor: "middle", className: "aid-t", children: t.memory }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: "690", y: "136", textAnchor: "middle", className: "aid-s", children: t.memorySub }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "path",
      {
        d: "M612 124 L634 124",
        className: "aid-ln",
        markerEnd: "url(#aiar)",
        markerStart: "url(#aiar)"
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: "690", y: "168", textAnchor: "middle", className: "aid-xs", children: t.memoryNote1 }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: "690", y: "181", textAnchor: "middle", className: "aid-xs", children: t.memoryNote2 }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M255 172 L255 208", className: "aid-ln", markerEnd: "url(#aiar)" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M505 172 L505 208", className: "aid-ln", markerEnd: "url(#aiar)" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "rect",
      {
        "data-explain": "gates",
        x: "150",
        y: "212",
        width: "460",
        height: "42",
        rx: "9",
        className: "aid-band"
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: "380", y: "230", textAnchor: "middle", className: "aid-t aid-accent", children: t.gates }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: "380", y: "246", textAnchor: "middle", className: "aid-s", children: t.gatesList }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M380 254 L380 290", className: "aid-ln", markerEnd: "url(#aiar)" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "rect",
      {
        "data-explain": "projects",
        x: "150",
        y: "294",
        width: "460",
        height: "44",
        rx: "9",
        className: "aid-box aid-prod"
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: "380", y: "313", textAnchor: "middle", className: "aid-t", children: t.projects }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: "380", y: "329", textAnchor: "middle", className: "aid-s", children: t.projectsSub }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: "380", y: "368", textAnchor: "middle", className: "aid-xs", children: t.caption })
  ] }) });
}
function AiMindMap({ t }) {
  const bw = 180;
  const leafGroups = t.branches.map((b) => b.leaves.map((l) => wrapLabel(l, 30)));
  const leafY = leafGroups.map((groups) => stackLines(groups, 38, 12, 18));
  const bh = Math.max(38, ...leafY.flat(2)) + 16;
  const gap = 32;
  const rowY = [0, 1, 2, 3].map((r) => 36 + r * (bh + gap));
  const bottom = rowY[3] + bh;
  const cx = 380;
  const cy = (36 + bottom) / 2;
  const pos = [...rowY.map((y) => ({ x: 30, y })), ...rowY.map((y) => ({ x: 550, y }))];
  return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "aid-scroll", tabIndex: 0, children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "svg",
    {
      viewBox: `0 0 760 ${String(bottom + 44)}`,
      className: "aid",
      role: "img",
      "aria-label": t.caption,
      children: [
        t.branches.map((b, i) => {
          const p = pos[i];
          const left = i < 4;
          const ax = left ? p.x + bw : p.x;
          const ay = p.y + bh / 2;
          const c1x = left ? ax + 70 : ax - 70;
          const c2x = left ? cx - 90 : cx + 90;
          return /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { "data-explain": `branch-${String(i)}`, children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "path",
              {
                d: `M${ax} ${ay} C ${c1x} ${ay}, ${c2x} ${cy}, ${cx} ${cy}`,
                className: "aid-ln aid-thin"
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { x: p.x, y: p.y, width: bw, height: bh, rx: "9", className: "aid-box aid-side" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: p.x + bw / 2, y: p.y + 20, textAnchor: "middle", className: "aid-t", children: b.title }),
            leafGroups[i].map(
              (lines, k) => lines.map((l, j) => /* @__PURE__ */ jsxRuntimeExports.jsx(
                "text",
                {
                  x: p.x + bw / 2,
                  y: p.y + leafY[i][k][j],
                  textAnchor: "middle",
                  className: "aid-xs",
                  children: l
                },
                `${String(k)}-${String(j)}`
              ))
            )
          ] }, b.title);
        }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { "data-explain": "center", cx, cy, r: "64", className: "aid-box aid-strong" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: cx, y: cy - 4, textAnchor: "middle", className: "aid-t aid-accent", children: t.center }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: cx, y: cy + 14, textAnchor: "middle", className: "aid-xs", children: t.centerSub }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: cx, y: bottom + 30, textAnchor: "middle", className: "aid-xs", children: t.caption })
      ]
    }
  ) });
}
const CHIP_CHARS = 20;
const CHIP_LINE = 13;
function AiPipeline({ t }) {
  const n = t.stages.length;
  const x0 = 78;
  const x1 = 652;
  const step = (x1 - x0) / (n - 1);
  const xs = Array.from({ length: n }, (_, i) => x0 + i * step);
  const chipW = Math.min(128, 2 * step - 16);
  const chips = t.gates.map((g) => wrapLabel(g, CHIP_CHARS));
  const chipH = 10 + CHIP_LINE * Math.max(...chips.map((c) => c.length));
  const rowY = [94, 94 + chipH + 16];
  const blocked = wrapLabel(`✕ ${t.blocked}`, 110);
  const blockedY = rowY[1] + chipH + 26;
  const captionY = blockedY + 14 * (blocked.length - 1) + 24;
  return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "aid-scroll", tabIndex: 0, children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "svg",
    {
      viewBox: `0 0 760 ${String(captionY + 12)}`,
      className: "aid",
      role: "img",
      "aria-label": t.caption,
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("defs", { children: /* @__PURE__ */ jsxRuntimeExports.jsx(
          "marker",
          {
            id: "aipr",
            viewBox: "0 0 8 8",
            refX: "7",
            refY: "4",
            markerWidth: "7",
            markerHeight: "7",
            orient: "auto-start-reverse",
            children: /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M0 0 L8 4 L0 8 Z", className: "aid-arrowhead" })
          }
        ) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: `M${x0 - 20} 62 L${x1 + 20} 62`, className: "aid-ln", markerEnd: "url(#aipr)" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "rect",
          {
            "data-explain": "live",
            x: "690",
            y: "45",
            width: "60",
            height: "34",
            rx: "8",
            className: "aid-box aid-strong"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: "720", y: "66", textAnchor: "middle", className: "aid-t aid-accent", children: t.live }),
        xs.map((x, i) => {
          const y = rowY[i % 2];
          const lines = chips[i];
          const firstLine = y + chipH / 2 - (lines.length - 1) * CHIP_LINE / 2 + 3.5;
          return /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { "data-explain": `stage-${String(i)}`, children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: x, cy: "62", r: "5", className: "aid-node" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x, y: i % 2 === 0 ? 42 : 28, textAnchor: "middle", className: "aid-s aid-stage", children: t.stages[i] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "path",
              {
                d: `M${String(x)} 70 L${String(x)} ${String(y - 2)}`,
                className: "aid-ln aid-thin"
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "rect",
              {
                x: x - chipW / 2,
                y,
                width: chipW,
                height: chipH,
                rx: "7",
                className: "aid-chip"
              }
            ),
            lines.map((line, j) => /* @__PURE__ */ jsxRuntimeExports.jsx(
              "text",
              {
                x,
                y: firstLine + j * CHIP_LINE,
                textAnchor: "middle",
                className: "aid-xs aid-chip-t",
                children: line
              },
              j
            ))
          ] }, i);
        }),
        blocked.map((line, j) => /* @__PURE__ */ jsxRuntimeExports.jsx(
          "text",
          {
            x: "380",
            y: blockedY + j * 14,
            textAnchor: "middle",
            className: "aid-xs aid-red",
            children: line
          },
          j
        )),
        /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: "380", y: captionY, textAnchor: "middle", className: "aid-xs", children: t.caption })
      ]
    }
  ) });
}
function AiReview({ t }) {
  const gateLines = wrapLabel(t.gates, 13);
  const bandH = 46 + 16 * gateLines.length;
  const bandY = 94 - bandH / 2;
  const aggLines = wrapLabel(t.aggregateSub, 18);
  const aggH = 42 + 14 * aggLines.length;
  const aggY = 94 - aggH / 2;
  return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "aid-scroll", tabIndex: 0, children: /* @__PURE__ */ jsxRuntimeExports.jsxs("svg", { viewBox: "0 0 760 236", className: "aid", role: "img", "aria-label": t.caption, children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("defs", { children: /* @__PURE__ */ jsxRuntimeExports.jsx(
      "marker",
      {
        id: "airv",
        viewBox: "0 0 8 8",
        refX: "7",
        refY: "4",
        markerWidth: "7",
        markerHeight: "7",
        orient: "auto-start-reverse",
        children: /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M0 0 L8 4 L0 8 Z", className: "aid-arrowhead" })
      }
    ) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "rect",
      {
        "data-explain": "orchestrator",
        x: "16",
        y: "70",
        width: "128",
        height: "48",
        rx: "9",
        className: "aid-box aid-strong"
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: "80", y: "98", textAnchor: "middle", className: "aid-t", children: t.orchestrator }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M144 94 L176 94", className: "aid-ln", markerEnd: "url(#airv)" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "rect",
      {
        "data-explain": "gates",
        x: "180",
        y: bandY,
        width: "130",
        height: bandH,
        rx: "9",
        className: "aid-band"
      }
    ),
    gateLines.map((line, j) => /* @__PURE__ */ jsxRuntimeExports.jsx(
      "text",
      {
        x: "245",
        y: bandY + 22 + 16 * j,
        textAnchor: "middle",
        className: "aid-t aid-accent",
        children: line
      },
      j
    )),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "text",
      {
        x: "245",
        y: bandY + 40 + 16 * (gateLines.length - 1),
        textAnchor: "middle",
        className: "aid-xs",
        children: t.gatesSub
      }
    ),
    t.finders.map((f, i) => /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { "data-explain": `finder-${String(i)}`, children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "path",
        {
          d: `M310 94 L346 ${34 + i * 40}`,
          className: "aid-ln aid-thin",
          markerEnd: "url(#airv)"
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "rect",
        {
          x: "350",
          y: 18 + i * 40,
          width: "118",
          height: "32",
          rx: "7",
          className: "aid-box aid-side"
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: "409", y: 39 + i * 40, textAnchor: "middle", className: "aid-s", children: f }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "path",
        {
          d: `M468 ${34 + i * 40} L504 94`,
          className: "aid-ln aid-thin",
          markerEnd: "url(#airv)"
        }
      )
    ] }, f)),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "rect",
      {
        "data-explain": "aggregate",
        x: "508",
        y: aggY,
        width: "112",
        height: aggH,
        rx: "9",
        className: "aid-box"
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: "564", y: aggY + 22, textAnchor: "middle", className: "aid-t", children: t.aggregate }),
    aggLines.map((line, j) => /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: "564", y: aggY + 40 + 14 * j, textAnchor: "middle", className: "aid-xs", children: line }, j)),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "path",
      {
        d: `M564 ${String(aggY + aggH)} L564 148`,
        className: "aid-ln",
        markerEnd: "url(#airv)"
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "rect",
      {
        "data-explain": "verifier",
        x: "508",
        y: "152",
        width: "112",
        height: "48",
        rx: "9",
        className: "aid-box aid-strong"
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: "564", y: "172", textAnchor: "middle", className: "aid-t", children: t.verifier }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: "564", y: "189", textAnchor: "middle", className: "aid-xs", children: t.verifierSub }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M620 94 L654 94", className: "aid-ln", markerEnd: "url(#airv)" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "rect",
      {
        "data-explain": "fixer",
        x: "658",
        y: "70",
        width: "92",
        height: "48",
        rx: "9",
        className: "aid-box aid-prod"
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: "704", y: "98", textAnchor: "middle", className: "aid-s aid-prod-t", children: t.fixer }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("text", { x: "380", y: "216", textAnchor: "middle", className: "aid-xs aid-red", children: [
      "✕ ",
      t.rule
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: "380", y: "231", textAnchor: "middle", className: "aid-xs", children: t.caption })
  ] }) });
}
function AiLoop({ t }) {
  const cx = 380;
  const cy = 128;
  const rx = 300;
  const ry = 88;
  const n = t.steps.length;
  const pts = t.steps.map((_, i) => {
    const a = -Math.PI / 2 + i * 2 * Math.PI / n;
    return { x: cx + rx * Math.cos(a), y: cy + ry * Math.sin(a) };
  });
  return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "aid-scroll", tabIndex: 0, children: /* @__PURE__ */ jsxRuntimeExports.jsxs("svg", { viewBox: "0 0 760 290", className: "aid", role: "img", "aria-label": t.caption, children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("defs", { children: /* @__PURE__ */ jsxRuntimeExports.jsx(
      "marker",
      {
        id: "ailp",
        viewBox: "0 0 8 8",
        refX: "7",
        refY: "4",
        markerWidth: "7",
        markerHeight: "7",
        orient: "auto-start-reverse",
        children: /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M0 0 L8 4 L0 8 Z", className: "aid-arrowhead" })
      }
    ) }),
    pts.map((p, i) => {
      const q = pts[(i + 1) % n];
      const dx = q.x - p.x;
      const dy = q.y - p.y;
      const len = Math.hypot(dx, dy) || 1;
      const pad = 66;
      const sx = p.x + dx / len * pad;
      const sy = p.y + dy / len * (pad * 0.42);
      const ex = q.x - dx / len * pad;
      const ey = q.y - dy / len * (pad * 0.42);
      return /* @__PURE__ */ jsxRuntimeExports.jsx(
        "path",
        {
          d: `M${sx} ${sy} L${ex} ${ey}`,
          className: "aid-ln",
          markerEnd: "url(#ailp)"
        },
        i
      );
    }),
    pts.map((p, i) => {
      const words = t.steps[i].split(" ");
      const mid = Math.ceil(words.length / 2);
      const l1 = words.slice(0, mid).join(" ");
      const l2 = words.slice(mid).join(" ");
      return /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { "data-explain": `step-${String(i)}`, children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "rect",
          {
            x: p.x - 64,
            y: p.y - 20,
            width: "128",
            height: "40",
            rx: "8",
            className: i === 3 ? "aid-box aid-strong" : "aid-box aid-side"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: p.x, y: p.y - 3, textAnchor: "middle", className: "aid-xs", children: l1 }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: p.x, y: p.y + 11, textAnchor: "middle", className: "aid-xs", children: l2 })
      ] }, i);
    }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: "380", y: "280", textAnchor: "middle", className: "aid-xs", children: t.caption })
  ] }) });
}
function AiVaultFlow({ t }) {
  return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "aid-scroll", tabIndex: 0, children: /* @__PURE__ */ jsxRuntimeExports.jsxs("svg", { viewBox: "0 0 760 148", className: "aid", role: "img", "aria-label": t.caption, children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("defs", { children: /* @__PURE__ */ jsxRuntimeExports.jsx(
      "marker",
      {
        id: "aivr",
        viewBox: "0 0 8 8",
        refX: "7",
        refY: "4",
        markerWidth: "7",
        markerHeight: "7",
        orient: "auto-start-reverse",
        children: /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M0 0 L8 4 L0 8 Z", className: "aid-arrowhead" })
      }
    ) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "rect",
      {
        "data-explain": "vault",
        x: "40",
        y: "24",
        width: "160",
        height: "52",
        rx: "9",
        className: "aid-box aid-strong"
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: "120", y: "46", textAnchor: "middle", className: "aid-t", children: t.vault }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: "120", y: "63", textAnchor: "middle", className: "aid-s", children: t.vaultSub }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M200 50 L296 50", className: "aid-ln", markerEnd: "url(#aivr)" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "rect",
      {
        "data-explain": "bridge",
        x: "300",
        y: "24",
        width: "150",
        height: "52",
        rx: "9",
        className: "aid-box"
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: "375", y: "46", textAnchor: "middle", className: "aid-t", children: t.bridge }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: "375", y: "63", textAnchor: "middle", className: "aid-s", children: t.bridgeSub }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M450 50 L546 50", className: "aid-ln", markerEnd: "url(#aivr)" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "rect",
      {
        "data-explain": "target",
        x: "550",
        y: "24",
        width: "172",
        height: "52",
        rx: "9",
        className: "aid-box"
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: "636", y: "46", textAnchor: "middle", className: "aid-t", children: t.target }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: "636", y: "63", textAnchor: "middle", className: "aid-s", children: t.targetSub }),
    t.never.map((n, i) => /* @__PURE__ */ jsxRuntimeExports.jsx(
      "text",
      {
        "data-explain": "never",
        x: 380 + (i - 1) * 110,
        y: "106",
        textAnchor: "middle",
        className: "aid-s aid-red",
        children: n
      },
      n
    )),
    /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: "380", y: "134", textAnchor: "middle", className: "aid-xs", children: t.caption })
  ] }) });
}
function AiCadence({ t }) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("figure", { className: "cad-fig", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "cad-status", children: t.status }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("ul", { className: "cad-grid", children: t.rows.map((r, i) => /* @__PURE__ */ jsxRuntimeExports.jsxs("li", { className: "cad-row", "data-explain": `row-${String(i)}`, children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "cad-name", children: r.name }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "cad-dots", "aria-hidden": "true", children: r.manual ? /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "cad-manual", children: "⊘" }) : Array.from({ length: 5 }, (_, i2) => /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: i2 < r.dots ? "cad-dot" : "cad-dot off" }, i2)) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "cad-freq", children: r.freq })
    ] }, r.name)) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("figcaption", { className: "aid-cap", children: t.caption })
  ] });
}
function stackPercents(values, decimals = 1) {
  if (values.some((v) => !Number.isFinite(v) || v < 0)) {
    throw new RangeError(`stackPercents: values must be finite and >= 0, got ${values.join(", ")}`);
  }
  const total = values.reduce((a, b) => a + b, 0);
  if (total === 0) throw new RangeError("stackPercents: all values are zero");
  const unit = 10 ** decimals;
  const raw2 = values.map((v) => v / total * 100 * unit);
  const floors = raw2.map(Math.floor);
  let left = 100 * unit - floors.reduce((a, b) => a + b, 0);
  const order = raw2.map((r, i) => ({ i, rem: r - Math.floor(r) })).sort((a, b) => b.rem - a.rem || a.i - b.i);
  for (const { i } of order) {
    if (left <= 0) break;
    floors[i] += 1;
    left -= 1;
  }
  return floors.map((f) => f / unit);
}
function barPercent(value, max, minVisible = 2) {
  if (!Number.isFinite(value) || !Number.isFinite(max) || value < 0 || max <= 0) {
    throw new RangeError(`barPercent: need value >= 0 and max > 0, got ${value} / ${max}`);
  }
  if (value === 0) return 0;
  return Math.min(100, Math.max(minVisible, value / max * 100));
}
function releasesPerDay(points, span) {
  const days = Array.from({ length: span + 1 }, () => 0);
  for (const p of points) {
    if (!Number.isInteger(p.day) || p.day < 0 || p.day > span) {
      throw new RangeError(`releasesPerDay: day ${p.day} outside 0..${span}`);
    }
    days[p.day] += p.patches ?? 1;
  }
  return days;
}
function timelineSpan(t) {
  if (t.ticks.length === 0) throw new RangeError("timelineSpan: no ticks");
  const span = Math.max(...t.ticks.map((k) => k.day));
  const last = Math.max(...t.points.map((p) => p.day));
  if (last > span)
    throw new RangeError(
      `timelineSpan: release on day ${String(last)} after the last tick (${String(span)})`
    );
  return span;
}
const toneClass = (t) => `ch-tone-${t}`;
function Caption({ text }) {
  return /* @__PURE__ */ jsxRuntimeExports.jsx("figcaption", { className: "aid-cap", children: text });
}
function VersionTimeline({ t }) {
  const span = timelineSpan(t);
  const perDay = releasesPerDay(t.points, span);
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("figure", { className: "ch-fig", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "div",
      {
        className: "vt-strip",
        "aria-hidden": "true",
        "data-explain": "strip",
        style: { gridTemplateColumns: `repeat(${String(span + 1)}, minmax(0, 1fr))` },
        children: perDay.map((n, day) => /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: n ? "vt-day on" : "vt-day", title: n ? String(n) : void 0, children: n > 1 ? /* @__PURE__ */ jsxRuntimeExports.jsx("b", { children: n }) : "" }, day))
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "vt-ticks", "aria-hidden": "true", children: t.ticks.map((k) => /* @__PURE__ */ jsxRuntimeExports.jsx("span", { style: { left: `${String(k.day / span * 100)}%` }, children: k.label }, k.day)) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("ol", { className: "vt-list", children: t.points.map((p) => /* @__PURE__ */ jsxRuntimeExports.jsxs("li", { "data-explain": p.explainId, children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "vt-date", children: p.date }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "vt-v", "data-explain": "number", children: p.v }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "vt-theme", children: p.theme })
    ] }, p.v)) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Caption, { text: t.caption })
  ] });
}
function TierLadder({ t }) {
  const max = Math.max(1, ...t.rungs.map((r) => r.cost));
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("figure", { className: "ch-fig", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("ol", { className: "tl-list", children: t.rungs.map((r, i) => /* @__PURE__ */ jsxRuntimeExports.jsxs("li", { className: "tl-rung", "data-explain": `rung-${String(i)}`, children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "tl-tier", children: r.tier }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "tl-trigger", children: r.trigger }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "tl-rev", children: r.reviewers }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "tl-cost", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "tl-cost-t", children: t.costTitle }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "ch-track", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
          "span",
          {
            className: "ch-bar ch-tone-a",
            style: { width: `${String(barPercent(r.cost, max))}%` }
          }
        ) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "tl-cost-l", children: r.costLabel })
      ] })
    ] }, r.tier)) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Caption, { text: t.caption })
  ] });
}
function ExceptionCards({ t }) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("figure", { className: "ch-fig", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "ex-grid", children: t.levels.map((l, i) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "div",
      {
        className: `ex-card ${toneClass(l.tone)}`,
        "data-explain": `level-${String(i)}`,
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "ex-level", children: l.level }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("dl", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("dt", { children: t.whoLabel }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("dd", { children: l.who }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("dt", { children: t.windowLabel }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("dd", { children: l.window }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("dt", { children: t.examplesLabel }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("dd", { children: l.examples })
          ] })
        ]
      },
      l.level
    )) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Caption, { text: t.caption })
  ] });
}
function MergeFlow({ t }) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("figure", { className: "ch-fig", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mf-head", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "mf-pill", "data-explain": "start", children: t.start }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "mf-arrow", "aria-hidden": "true", children: "→" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "mf-pill mf-strong", "data-explain": "checks", children: t.checks })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("ul", { className: "mf-grid", children: t.branches.map((b, i) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "li",
      {
        className: b.auto ? "mf-card" : "mf-card mf-human",
        "data-explain": `branch-${String(i)}`,
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "mf-when", children: b.when }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "mf-needs", children: b.needs }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: b.auto ? "mf-chip ch-tone-a" : "mf-chip ch-tone-b", children: b.auto ? t.autoLabel : t.phraseLabel })
        ]
      },
      b.when
    )) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Caption, { text: t.caption })
  ] });
}
function RoundsChart({ t }) {
  const W = 760;
  const H = 230;
  const base = 180;
  const top = 30;
  const max = Math.max(1, ...t.rounds.map((r) => r.blocking + r.major));
  const gap = 2;
  const step = (W - 120) / t.rounds.length;
  const barW = Math.min(56, step - 24);
  const y = (v) => (base - top) * v / max;
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("figure", { className: "ch-fig", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "ch-legend", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { "data-explain": "blocking", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("i", { className: "ch-key ch-tone-b" }),
        " ",
        t.blockingLabel
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { "data-explain": "major", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("i", { className: "ch-key ch-tone-a" }),
        " ",
        t.majorLabel
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "aid-scroll", tabIndex: 0, children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "svg",
      {
        viewBox: `0 0 ${String(W)} ${String(H)}`,
        className: "aid",
        role: "img",
        "aria-label": `${t.caption} ${t.rounds.map(
          (r) => `${r.label}: ${String(r.blocking)} ${t.blockingLabel}, ${String(r.major)} ${t.majorLabel}`
        ).join("; ")}.`,
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("line", { x1: "60", x2: W - 40, y1: base, y2: base, className: "aid-ln" }),
          t.rounds.map((r, i) => {
            const x = 60 + i * step + (step - barW) / 2;
            const hb = y(r.blocking);
            const hm = y(r.major);
            const total = r.blocking + r.major;
            return /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { "data-explain": r.final ? "final" : "round", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("title", { children: `${r.label}: ${String(r.blocking)} ${t.blockingLabel}, ${String(r.major)} ${t.majorLabel}` }),
              r.major > 0 && /* @__PURE__ */ jsxRuntimeExports.jsx(
                "rect",
                {
                  x,
                  y: base - hb - hm - (r.blocking > 0 ? gap : 0),
                  width: barW,
                  height: hm,
                  rx: "4",
                  className: "ch-svg-a"
                }
              ),
              r.blocking > 0 && /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { x, y: base - hb, width: barW, height: hb, rx: "4", className: "ch-svg-b" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "text",
                {
                  x: x + barW / 2,
                  y: base - hb - hm - (r.blocking > 0 ? gap : 0) - 8,
                  textAnchor: "middle",
                  className: "aid-t",
                  children: r.blocking ? `${String(r.blocking)} + ${String(r.major)}` : String(total)
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: x + barW / 2, y: base + 20, textAnchor: "middle", className: "aid-s", children: r.label })
            ] }, r.label);
          })
        ]
      }
    ) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Caption, { text: t.caption })
  ] });
}
function StackBars({ t }) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("figure", { className: "ch-fig", children: [
    t.rows.map((row, ri) => {
      const pct = stackPercents(row.segments.map((s) => s.value));
      const unit = row.unit ? ` ${row.unit}` : "";
      return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "sb-row", "data-explain": `row-${String(ri)}`, children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "sb-title", children: [
          row.title,
          " ",
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "sb-total", children: row.total })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "div",
          {
            className: "sb-bar",
            role: "img",
            "aria-label": `${row.title}: ${row.segments.map((s) => `${s.label} ${String(s.value)}${unit}`).join(", ")}`,
            children: row.segments.map(
              (s, i) => s.value > 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx(
                "span",
                {
                  className: `sb-seg ${toneClass(s.tone)}`,
                  style: { width: `${String(pct[i])}%` },
                  title: `${s.label}: ${String(s.value)}${unit}`
                },
                s.label
              ) : null
            )
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx("ul", { className: "sb-keys", children: row.segments.map((s) => /* @__PURE__ */ jsxRuntimeExports.jsxs("li", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("i", { className: `ch-key ${toneClass(s.tone)}` }),
          " ",
          s.label,
          " ",
          /* @__PURE__ */ jsxRuntimeExports.jsxs("b", { children: [
            s.value,
            unit
          ] })
        ] }, s.label)) })
      ] }, row.title);
    }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Caption, { text: t.caption })
  ] });
}
function ReleaseSteps({ t }) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("figure", { className: "ch-fig", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("ol", { className: "rs-list", children: t.steps.map((s, i) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "li",
      {
        className: `rs-step ${toneClass(s.tone)}`,
        "data-explain": `step-${String(i)}`,
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "rs-n", children: i + 1 }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "rs-title", children: s.title }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "rs-detail", children: s.detail })
        ]
      },
      s.title
    )) }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "rs-back", "data-explain": "back", children: [
      "↺ ",
      t.rollback
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Caption, { text: t.caption })
  ] });
}
function BeforeAfter({ t }) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("figure", { className: "ch-fig", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "ch-legend", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("i", { className: "ch-key ch-tone-n" }),
        " ",
        t.beforeLabel
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("i", { className: "ch-key ch-tone-a" }),
        " ",
        t.afterLabel
      ] })
    ] }),
    t.rows.map((r, i) => {
      const max = Math.max(r.before, r.after) || 1;
      return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "ba-row", "data-explain": `row-${String(i)}`, children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "ba-label", children: r.label }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "ba-bars", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "ch-track", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
            "span",
            {
              className: "ch-bar ch-tone-n",
              style: { width: `${String(barPercent(r.before, max))}%` }
            }
          ) }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "ba-val", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "ba-tag", children: t.beforeLabel }),
            " ",
            r.beforeText
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "ch-track", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
            "span",
            {
              className: "ch-bar ch-tone-a",
              style: { width: `${String(barPercent(r.after, max))}%` }
            }
          ) }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "ba-val ba-after", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "ba-tag", children: t.afterLabel }),
            " ",
            r.afterText
          ] })
        ] })
      ] }, r.label);
    }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Caption, { text: t.caption })
  ] });
}
function CalibTable({ t }) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("figure", { className: "ch-fig", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "ct-wrap", tabIndex: 0, children: /* @__PURE__ */ jsxRuntimeExports.jsxs("table", { className: "ct", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("thead", { children: /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { scope: "col", children: t.gateLabel }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { scope: "col", children: t.beforeLabel }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { scope: "col", children: t.afterLabel })
      ] }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("tbody", { children: t.rows.map((r, i) => /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { "data-explain": `row-${String(i)}`, children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { scope: "row", children: r.gate }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "ct-before", children: r.before }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "ct-after", children: r.after })
      ] }, r.gate)) })
    ] }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Caption, { text: t.caption })
  ] });
}
function LimitsBoard({ t }) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("figure", { className: "ch-fig", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "lb-grid", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "lb-col ch-tone-a", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "lb-h", children: t.triggersTitle }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("ol", { children: t.triggers.map((i, n) => /* @__PURE__ */ jsxRuntimeExports.jsxs("li", { "data-explain": `trigger-${String(n)}`, children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("b", { children: i.label }),
          " ",
          i.body
        ] }, i.label)) })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "lb-col ch-tone-b", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "lb-h", children: t.wallsTitle }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("ol", { children: t.walls.map((i, n) => /* @__PURE__ */ jsxRuntimeExports.jsxs("li", { "data-explain": `wall-${String(n)}`, children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("b", { children: i.label }),
          " ",
          i.body
        ] }, i.label)) })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "lb-signal", "data-explain": "signal", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("b", { children: t.signalTitle }),
      " ",
      t.signal
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Caption, { text: t.caption })
  ] });
}
function Waffle({ t }) {
  const cells = t.groups.flatMap(
    (g, gi) => Array.from({ length: g.count }, () => ({ tone: g.tone, id: `group-${String(gi)}` }))
  );
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("figure", { className: "ch-fig", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "div",
      {
        className: "wf-grid",
        role: "img",
        "aria-label": t.groups.map((g) => `${g.label}: ${String(g.count)}`).join(", "),
        children: cells.map((c, i) => /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: `wf-cell ${toneClass(c.tone)}`, "data-explain": c.id }, i))
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx("ul", { className: "sb-keys", children: t.groups.map((g, gi) => /* @__PURE__ */ jsxRuntimeExports.jsxs("li", { "data-explain": `group-${String(gi)}`, children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("i", { className: `ch-key ${toneClass(g.tone)}` }),
      " ",
      g.label,
      " ",
      /* @__PURE__ */ jsxRuntimeExports.jsx("b", { children: g.count })
    ] }, g.label)) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "wf-facts", children: t.facts.map((f, i) => /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "wf-fact", "data-explain": `fact-${String(i)}`, children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("b", { children: f.n }),
      " ",
      f.label
    ] }, f.label)) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Caption, { text: t.caption })
  ] });
}
function IdeaShifts({ t }) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("figure", { className: "ch-fig", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("ol", { className: "is-list", children: t.rows.map((r, i) => /* @__PURE__ */ jsxRuntimeExports.jsxs("li", { className: "is-row", "data-explain": `idea-${String(i)}`, children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "is-idea", children: r.idea }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "is-shift", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "is-box is-before", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "is-tag", children: t.beforeLabel }),
          " ",
          r.before
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "is-arrow", "aria-hidden": "true", children: "→" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "is-box is-after", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "is-tag", children: t.afterLabel }),
          " ",
          r.after
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "is-why", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "is-tag", children: t.whyLabel }),
        " ",
        r.why
      ] })
    ] }, r.idea)) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Caption, { text: t.caption })
  ] });
}
function GuardRing({ t }) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("figure", { className: "ch-fig", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "gr-outer", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "gr-outer-h", "data-explain": "outer", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("b", { children: t.outer }),
        " ",
        t.outerSub
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "gr-ring", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "gr-ring-h", children: t.guardsTitle }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "gr-grid", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "gr-core", "data-explain": "core", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("b", { children: t.core }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: t.coreSub })
          ] }),
          t.guards.map((g, i) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "gr-guard", "data-explain": `guard-${String(i)}`, children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("b", { children: g.label }),
            " ",
            g.body
          ] }, g.label))
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Caption, { text: t.caption })
  ] });
}
function Figure({ k, f }) {
  switch (k) {
    case "arch":
      return /* @__PURE__ */ jsxRuntimeExports.jsx(AiArch, { t: f.arch });
    case "mind":
      return /* @__PURE__ */ jsxRuntimeExports.jsx(AiMindMap, { t: f.mind });
    case "pipe":
      return /* @__PURE__ */ jsxRuntimeExports.jsx(AiPipeline, { t: f.pipe });
    case "tiers":
      return /* @__PURE__ */ jsxRuntimeExports.jsx(TierLadder, { t: f.tiers });
    case "exceptions":
      return /* @__PURE__ */ jsxRuntimeExports.jsx(ExceptionCards, { t: f.exceptions });
    case "merge":
      return /* @__PURE__ */ jsxRuntimeExports.jsx(MergeFlow, { t: f.merge });
    case "review":
      return /* @__PURE__ */ jsxRuntimeExports.jsx(AiReview, { t: f.review });
    case "rounds":
      return /* @__PURE__ */ jsxRuntimeExports.jsx(RoundsChart, { t: f.rounds });
    case "loop":
      return /* @__PURE__ */ jsxRuntimeExports.jsx(AiLoop, { t: f.loop });
    case "matrix":
      return /* @__PURE__ */ jsxRuntimeExports.jsx(StackBars, { t: f.matrix });
    case "release":
      return /* @__PURE__ */ jsxRuntimeExports.jsx(ReleaseSteps, { t: f.release });
    case "context":
      return /* @__PURE__ */ jsxRuntimeExports.jsx(BeforeAfter, { t: f.context });
    case "calib":
      return /* @__PURE__ */ jsxRuntimeExports.jsx(CalibTable, { t: f.calib });
    case "limits":
      return /* @__PURE__ */ jsxRuntimeExports.jsx(LimitsBoard, { t: f.limits });
    case "vault":
      return /* @__PURE__ */ jsxRuntimeExports.jsx(AiVaultFlow, { t: f.vault });
    case "cadence":
      return /* @__PURE__ */ jsxRuntimeExports.jsx(AiCadence, { t: f.cadence });
    case "waffle":
      return /* @__PURE__ */ jsxRuntimeExports.jsx(Waffle, { t: f.waffle });
    case "versions":
      return /* @__PURE__ */ jsxRuntimeExports.jsx(VersionTimeline, { t: f.versions });
    case "ideas":
      return /* @__PURE__ */ jsxRuntimeExports.jsx(IdeaShifts, { t: f.ideas });
    case "guards":
      return /* @__PURE__ */ jsxRuntimeExports.jsx(GuardRing, { t: f.guards });
    case "install":
      return /* @__PURE__ */ jsxRuntimeExports.jsx(ReleaseSteps, { t: f.install });
    default: {
      const never = k;
      return never;
    }
  }
}
const explainUiEn = {
  hint: "Point at or tap any part of the diagram, or pick it below, to see what it does in plain words.",
  pick: "Parts of this diagram",
  close: "Hide"
};
const explainEn = {
  arch: [
    {
      id: "kamil",
      term: "The person in charge",
      body: "I write down what should be built, choose the design, read the review results and decide on release. The AI does the typing, like a building crew working from an architect's plan, with the architect signing off the finished house."
    },
    {
      id: "code",
      term: "AI that writes code",
      body: "Claude Code is an AI assistant that runs in the terminal. It writes and changes software, runs tests and ships it to production. Through connectors (MCP) it can also use GitHub, a web browser and mail."
    },
    {
      id: "cowork",
      term: "AI for office work",
      body: "Claude Desktop (Cowork) is the same AI as an office helper: it drafts mail and documents, does research, prepares outreach and design work. It follows the same rules and reads the same memory as the coding one."
    },
    {
      id: "vault",
      term: "Safe for passwords",
      body: "193 passwords and API keys (the codes programs use to talk to each other) are kept in one place. A program receives a key only at the moment it needs it, like a hotel desk handing over a room key. The key never appears in the chat."
    },
    {
      id: "memory",
      term: "Shared notebook",
      body: "More than 3,100 notes that the AI reads when a session starts, so it remembers decisions from weeks ago. After each session it writes a short summary of what happened, like a shift log in a factory."
    },
    {
      id: "gates",
      term: "Automatic checkpoints",
      body: "PG, the quality system, is a row of checks on the path of every change: request, edit, command, session end, commit (saving a change), push (sending it to GitHub), CI (automatic testing), review and a final proof from the live site. Like airport security, it does not care who you are."
    },
    {
      id: "projects",
      term: "All 58 projects",
      body: "58 repositories (folders of code kept under version control): apps, websites and automations. The same checks cover a client's shop and a small tool, so quality does not depend on which project it is."
    }
  ],
  mind: [
    {
      id: "center",
      term: "The whole quality system",
      body: "Higher Mind, or PG (Prompt-Guard), is a set of automatic checks around an AI that writes code. It began as a list of rules added to every request and grew into eight parts. The idea behind it: a rule you only intend to follow gets forgotten, a check that runs by itself does not."
    },
    {
      id: "branch-0",
      term: "Rules sent with every request",
      body: `Each non-trivial request to the AI gets a short protocol attached: ask when something is unclear, check before claiming, say "done" only with proof. Reports stay short, and the task is routed to the right ready-made skill. A pilot's checklist, delivered automatically.`
    },
    {
      id: "branch-1",
      term: "Triggers on every action",
      body: "Small programs that fire at set moments. After each file edit one scans the code for mistakes. Before each terminal command another blocks dangerous ones, such as erasing history. At the end of a session a third works out how risky the change was."
    },
    {
      id: "branch-2",
      term: "Checks when saving code",
      body: "Git is the history book of the code. When changes are saved or sent to the server, checks look for leaked passwords, an outdated base, invented libraries, leftover TODO notes and faulty database code. A library name has to really exist, so a typo cannot let a fake one in."
    },
    {
      id: "branch-3",
      term: "Specialist AI reviewers",
      body: "Several AI reviewers, each covering one field (code, security, data, operations, screens, product, testing), read the change independently. Two more: a verifier who tries to disprove their findings, and a devil's advocate who argues against the plan. Like a contract read separately by a lawyer and an accountant."
    },
    {
      id: "branch-4",
      term: "The written playbook",
      body: 'Short documents read when they are needed: design before code, what "done" means at each risk level, and 211 "scars", real failures from the past. Every rule points to the mistake it came from.'
    },
    {
      id: "branch-5",
      term: "Starter kit for projects",
      body: "Every new project gets a ready kit: automatic tests, mutation testing (breaking the code on purpose to see whether the tests notice), written rules on which parts of the code may depend on which, a test checklist, privacy notes and an operations guide. Safety is not bolted on at the end."
    },
    {
      id: "branch-6",
      term: "Scheduled helpers",
      body: "Jobs that run on a timer while nobody is typing: reviewing open pull requests (proposed changes), a health check and a watch for known security holes. Right now all of them are switched off until their setup is repaired."
    },
    {
      id: "branch-7",
      term: "The system tests itself",
      body: "Every check has a test proving that it blocks its own case. A script verifies that each written rule has a matching check, and a health audit (a weekly timer, switched on November 15) looks for checks that stopped working. Like the test button on a smoke alarm."
    }
  ],
  pipe: [
    {
      id: "stage-0",
      term: "Your request",
      body: 'The task goes to the AI with a protocol attached: ask when unclear, verify before claiming, finish only with proof. It is added automatically, so the AI cannot "forget" it. Like a pre-flight checklist.'
    },
    {
      id: "stage-1",
      term: "Every edit is checked",
      body: "After each file the AI changes, the code is scanned for mistakes (lint) and for type errors, meaning pieces that do not fit together. Errors go straight back to the AI to fix, like a proofreader marking every paragraph."
    },
    {
      id: "stage-2",
      term: "Commands are screened",
      body: "Before the AI runs a terminal command, a guard reads it. It blocks skipping the checks (the no-verify switch), forced overwriting of history, deleting folders and downloading scripts to run blindly. Like airport security: all that matters is what is in the bag."
    },
    {
      id: "stage-3",
      term: "End of session check",
      body: "When the AI wants to finish, an automatic check (a gate) measures how risky the change was and runs the tests. For medium and high risk it refuses to close until specialist reviewers have looked. Like a foreman who inspects the station before the shift ends."
    },
    {
      id: "stage-4",
      term: "Check when saving",
      body: "A commit saves the change in the history. At that moment the description is checked, and so are secrets (leaked passwords), new libraries and database code. Like the document check just before boarding."
    },
    {
      id: "stage-5",
      term: "Check when sending",
      body: "A push sends the code to the server. Sending straight to the main version is blocked, and so are oversized changes and import cycles, where parts of a program depend on each other in a loop."
    },
    {
      id: "stage-6",
      term: "Automatic test run",
      body: "CI is a robot that builds and tests the change on a clean machine. It also runs mutation tests, which break the code on purpose to see whether the tests notice, and scans for secrets once more."
    },
    {
      id: "stage-7",
      term: "Joining the main version",
      body: "A merge adds the change to the main code. The script merges only if the checks ran on the current result of the merge, not on a state from before someone else's change. Green CI on a stale result once let a broken change into the main version."
    },
    {
      id: "stage-8",
      term: "Proof from the live site",
      body: 'After release, a script requests the real production address and expects status 200, which means "OK". A successful build alone is not enough. Like phoning a restaurant to ask if it is open, instead of reading its sign.'
    },
    {
      id: "live",
      term: "Live for real users",
      body: "The change now runs for real users. The strip below the path says who may skip a check: nobody, silently. Risky steps need a review by separate AI reviewers, and irreversible ones need my typed phrase in the chat."
    }
  ],
  review: [
    {
      id: "orchestrator",
      term: "The conductor",
      body: "The main session starts the review: it works out how risky the change is, sends the code to the reviewers and collects what they report. Reviewers do not talk to each other or argue with the conductor. Each works alone."
    },
    {
      id: "gates",
      term: "Scripts go first",
      body: "Cheap scripts check lint, types, tests and SQL before any AI reviewer starts. Reviewers see only code that already passed, so they spend their effort on real problems, not typos. Like a spell check before an editor reads the article."
    },
    {
      id: "finder-0",
      term: "Code reviewer",
      body: "Reads the change for readability, correctness, tests and logging. It works read-only, starts with a blank memory, and must back every remark with a command it ran. Like a colleague who never heard the earlier discussion."
    },
    {
      id: "finder-1",
      term: "Security reviewer",
      body: "Hunts for ways in and ways for data to leak: holes in login, one customer seeing another's data, exposed secrets, payment mistakes. Used on high-risk changes. Like a locksmith testing every door of a new building."
    },
    {
      id: "finder-2",
      term: "Database and operations reviewers",
      body: "The data reviewer checks database changes: structure, indexes, safe rollback. The operations reviewer looks at deployment: timeouts, retries, logs and how to undo a release. Like an electrician and a plumber inspecting the same building."
    },
    {
      id: "finder-3",
      term: "Reviewers for the user's side",
      body: "UX checks screens, languages, accessibility and phones. Product asks whether the change solves a named problem and whether a stranger could take it over. QA runs the app and clicks through it like a real customer."
    },
    {
      id: "aggregate",
      term: "Findings merged by a script",
      body: "A plain script, not an AI, combines the reports. A finding blocks the change only if enough reviewers found it independently or the verifier reproduces it. A finding with no executed command as proof is dropped."
    },
    {
      id: "verifier",
      term: "The sceptic",
      body: "A fresh AI whose only job is to disprove the findings. It reruns the command behind each one and rules reproduced or not. It looks for errors in the reports, not for confirmation, which guards against everyone agreeing for no reason."
    },
    {
      id: "fixer",
      term: "Fix, then check again",
      body: "The main session repairs what was confirmed, and the scripts run again from the start. The review ends when the gates pass on the repaired code, not when the fixing is done."
    }
  ],
  loop: [
    {
      id: "step-0",
      term: "Something goes wrong",
      body: "A real incident happens, or the same correction has to be made twice. That starts the loop. Example: a check before pushing code sat dead for six days and nobody noticed."
    },
    {
      id: "step-1",
      term: "Find the real cause",
      body: 'I ask "why" five times to get beneath the symptom. In the push example, the check was dead because an earlier line had already used up its input, and the health check only looked whether the file existed.'
    },
    {
      id: "step-2",
      term: "Write the scar down",
      body: 'The failure goes into a register as a "scar" with an ID: what happened, the proof and the rule it produced. There are 211. Each rule carries the ID of the failure behind it, so nobody has to guess why it exists.'
    },
    {
      id: "step-3",
      term: "Build and test the check",
      body: "A check is built that catches exactly this case, plus a test proving that it blocks. I do not trust a check without that test, because a green result may just mean a broken alarm."
    },
    {
      id: "step-4",
      term: "Every rule needs a check",
      body: "A script compares the written rules with the checks that exist. A rule that lives only as text fails the audit. This keeps the policy from sliding back into good intentions."
    },
    {
      id: "step-5",
      term: "Weekly audit",
      body: "Once a week the system inspects itself: do the checks still fire, are there silent skips? Anything that stopped working becomes a new incident at step one, so the loop feeds itself. It is paused for now."
    }
  ],
  vault: [
    {
      id: "vault",
      term: "Self-hosted password safe",
      body: "193 passwords and keys sit on my own server, not in someone else's cloud. The AI cannot browse them."
    },
    {
      id: "bridge",
      term: "The go-between",
      body: "When a task needs a key, the bridge takes it from the safe and hands it straight to the one program that needs it. Like a parcel passed through a hatch: the AI sees that it arrived but never holds it."
    },
    {
      id: "target",
      term: "Program using the key",
      body: "A deployment, an API call or a CI run receives the key as a hidden setting (an environment variable), uses it and ends. The key exists only inside that process while it runs."
    },
    {
      id: "never",
      term: "Where the key never appears",
      body: "The key never shows up in the chat, the code or the logs. PG also blocks a secret typed into a command line and scans every save for leaks, so pasting a key into a public file gets stopped."
    }
  ],
  cadence: [
    {
      id: "row-0",
      term: "Daily pull request review",
      body: "On weekdays an AI reads open pull requests (proposed changes) in active projects and reports problems. Active means touched in the last 30 days: 15 of 58 on December 5. One of three routines due to return."
    },
    {
      id: "row-1",
      term: "Weekly health check",
      body: "Once a week a script, not an AI, inspects the whole system: do the checks still fire, did any routine fail, how often were gates bypassed. Like a car service. Due to return."
    },
    {
      id: "row-2",
      term: "Monthly vulnerability watch",
      body: 'Once a month it checks active projects for known security holes in the libraries they use. It tells "scanned, nothing found" from "could not scan", so a failed read never looks like an all clear. Due to return.'
    },
    {
      id: "row-3",
      term: "Reviewer calibration",
      body: "Once a month it tests that the AI reviewers stay consistent: the same defect shown in two different wrappers must get the same verdict. It only concerns PG itself, so it stays off while PG is in maintenance."
    },
    {
      id: "row-4",
      term: "Look at similar projects",
      body: "Once a month it looks at what comparable open projects are doing, to spot ideas worth borrowing. It only works on PG itself, so it stays off."
    },
    {
      id: "row-5",
      term: "Model line-up check",
      body: "Once a month it looks at the AI models Anthropic currently offers and suggests which one should do which job in the system, for example a cheaper model for routine checks. It only concerns PG itself, so it stays off."
    },
    {
      id: "row-6",
      term: "Repository clean-up",
      body: "Tidying a project's files and old branches is done by hand, when I ask for it. Anything that could go looking for work on its own is switched off by design, so nothing touches old projects unless I ask."
    }
  ],
  tiers: [
    {
      id: "rung-0",
      term: "Lowest risk: text and styling",
      body: "Docs, copy, styles and images. Only free script checks run, with no AI reviewer and so no AI cost. Fixing a typo should not start a security audit, just as a graze in an emergency room gets a plaster."
    },
    {
      id: "rung-1",
      term: "A small, isolated change",
      body: "One self-contained component or helper. A code review is recommended, at about the cost of one review. The level comes from the files changed, not from what the AI says about them."
    },
    {
      id: "rung-2",
      term: "Shared code, medium risk",
      body: "Logic used in many places, an API, new outside libraries (dependencies), settings of the automatic test server (CI) or more than 150 lines. It needs code and operations reviewers, plus UX or data where relevant. The cost is about four reviews."
    },
    {
      id: "rung-3",
      term: "Highest risk",
      body: "Login, permissions, payments, secrets, changes to the database structure (migrations), scheduled jobs or more than 600 lines. Code, security, data and operations reviewers, then a verifier. About 8 to 10 reviews, with the strongest model on security, data and verification."
    }
  ],
  exceptions: [
    {
      id: "level-0",
      term: "The AI decides",
      body: "For minor checks such as change size, a TODO note or the wording of a change's description, the AI may fix the problem or go on knowingly. Every pass is logged with the gate's name. Like a shift manager approving a small expense."
    },
    {
      id: "level-1",
      term: "After a review",
      body: "For riskier steps such as deleting files or a hard reset (throwing away unsaved work), separate AI reviewers must first review that exact code and the AI must fix their findings. Only then does permission last 15 minutes, for one command in one repository."
    },
    {
      id: "level-2",
      term: "Only me",
      body: "For steps that cannot be undone or that switch off other checks, such as a force-push (forcibly overwriting history) or changes to the gates, I must type the phrase in the chat. It lasts 30 minutes and 3 uses. The AI cannot grant it to itself."
    }
  ],
  merge: [
    {
      id: "start",
      term: "A proposed change",
      body: "A pull request is a request to add a change to the main code. Every merge used to need my typed phrase. Now a script decides from the risk of the change and the proof attached to it. On since October 4."
    },
    {
      id: "checks",
      term: "All checks green",
      body: "Merging starts only if every automatic check passed on the current merge result, meaning the code as it will look once joined. Green on an old state once let a change into the main version that then broke it."
    },
    {
      id: "branch-0",
      term: "Docs only: merges alone",
      body: "The change touches only documentation, so there is nothing to review. The script merges it once the checks are green."
    },
    {
      id: "branch-1",
      term: "Ordinary code: one review",
      body: "An ordinary code change merges by itself if a code review of exactly this diff (the list of changed lines) exists. The review names the diff by its checksum and is valid for two hours, so it cannot be reused for another change."
    },
    {
      id: "branch-2",
      term: "Shared logic: two reviews",
      body: "Code used in many places merges by itself after a code review and an operations review of this exact change. Without that proof it waits."
    },
    {
      id: "branch-3",
      term: "Sensitive: waits for me",
      body: 'Logins, payments, migrations, dependencies, CI settings and instructions for AI agents never merge on their own. They wait until I type "pozwol ALLOW_MERGE" (pozwol means allow).'
    }
  ],
  ideas: [
    {
      id: "idea-0",
      term: "Gate",
      body: "A gate is a check that runs by itself at a fixed moment, for example before a commit or a push, so nobody has to remember it. Example: skipping the checks with --no-verify is blocked, whatever the agent was told. Every gate has a test proving that it really blocks."
    },
    {
      id: "idea-1",
      term: "Scar",
      body: "A scar is a real failure written down with its cause and a rule id, like an accident report. The fix is never a promise to be careful: a postmortem ends with a new gate or a new scar, and every checklist item points to the scar it came from."
    },
    {
      id: "idea-2",
      term: "Status word",
      body: "Every report ends with one word. VERIFIED means the proof is quoted, UNVERIFIED says what is missing and how to check it, FAILED says what happened, word for word. AI agents tend to report success they did not check; the word makes the difference visible."
    }
  ],
  guards: [
    {
      id: "core",
      term: "The rules",
      body: "The hooks, git gates, settings and gate tools are the system itself. If an agent could quietly edit them, every other check on this page would be decoration, so they are guarded first."
    },
    {
      id: "guard-0",
      term: "Seal",
      body: "Each file of the control layer has a checksum, like the seal on a meter. A change made outside a window I opened breaks the seal, and it shows up at the start of the next session and in the weekly audit."
    },
    {
      id: "guard-1",
      term: "Extensions",
      body: "Claude Code mods run inside the tool and skip the hooks. So installing, enabling or updating one needs my phrase, while turning one off is always allowed: the safe direction never waits."
    },
    {
      id: "guard-2",
      term: "Database target",
      body: "Every command that talks to a database is traced to where it points, including connection strings and wrappers such as docker exec or ssh. Destructive SQL runs only when the target is provably on my machine; SQL the guard cannot see counts as destructive."
    },
    {
      id: "guard-3",
      term: "Patches",
      body: "A patch or an unpacked archive could rewrite the rules without any editor the guard watches. So both are blocked in PG's folder and every folder above it, and in any repository a patch that touches .git/config or .claude/ is blocked."
    },
    {
      id: "outer",
      term: "The honest line",
      body: "The guard is built against mistakes and against instructions smuggled in from outside, for example from a web page an agent reads. An agent set on getting around it can run any script; only the operating system's sandbox and permissions stop that."
    }
  ],
  matrix: [
    {
      id: "row-0",
      term: "The design matrix",
      body: "Every project gets a table of 62 rows: 37 system-design areas such as data, queues or login, and 25 tool layers from the frontend to payments. Each row must hold a decision with evidence, a reason it does not apply, or a measurable signal for when to come back."
    },
    {
      id: "row-1",
      term: "Options from the course",
      body: "An audit on October 6 took 437 named options from a system-design course. PG could choose between 46 % of them, knew 26 % only by name and missed 28 %. This bar is that gap, measured before version 1.5.0 added the matrix."
    },
    {
      id: "row-2",
      term: "Areas decided, before",
      body: "Of the 37 areas, the old design step made the AI decide in 15, partly in 11 and not at all in 11. Nothing made it walk through every area."
    },
    {
      id: "row-3",
      term: "The first real run",
      body: "The same day the matrix ran on a client app: 31 rows got a decision, 5 did not apply and 1 waits for a measurable signal. All 37 rows were filled, and about 60 gaps were listed with evidence for a person to review."
    }
  ],
  release: [
    {
      id: "step-0",
      term: "Build and tests",
      body: "The same automatic checks every change already passes: the code builds, the types match and the tests are green. The whole pipeline is designed and reviewed, but it has not run on a live project yet."
    },
    {
      id: "step-1",
      term: "Probe the preview",
      body: "The new version first runs as a preview, before the real address points at it. A script opens the pages that must never break and checks that each one answers correctly; a red result must keep the new version off the domain."
    },
    {
      id: "step-2",
      term: "Wait 10 minutes",
      body: "The new build is tested for ten minutes away from live visitors before the domain points at it, so a problem shows up while no visitor is using it yet."
    },
    {
      id: "step-3",
      term: "Watch 15 minutes",
      body: "After the switch, a script checks the live site every 30 seconds for 15 minutes. It does the job of the engineer on call that a one-person company does not have."
    },
    {
      id: "back",
      term: "The way back",
      body: "Three failed checks in a row, about a minute of errors, bring back the last good version by itself, once. If the release changed the database structure or server functions, it stops and asks me instead: old code on a new structure would make things worse."
    }
  ],
  rounds: [
    {
      id: "blocking",
      term: "Blocking finding",
      body: "A problem serious enough to stop the release. It must be fixed before anything ships. The full rounds found two security holes, such as a secret access key (a token) the AI on duty could have pasted into a comment; the final checks found a safety rule without a test."
    },
    {
      id: "major",
      term: "Major finding",
      body: "A real defect that does not stop the release by itself but is fixed in the same round, before the next one starts. Each teal bar shows how many such findings one round produced."
    },
    {
      id: "round",
      term: "A review round",
      body: "One full pass over release 1.7.0: three or four AI reviewers, each with its own checklist, read the whole change on their own. A script merges their findings, they are fixed, and the next round starts on the fixed code."
    },
    {
      id: "final",
      term: "Final checks",
      body: "Two smaller passes with two reviewers, which only read the last fixes. They still found a blocking problem: a safety rule without a test. It was fixed before release, like the others."
    }
  ],
  context: [
    {
      id: "row-0",
      term: "Rules in a follow-up",
      body: "Every message to the model carries background text it reads first, and that text is paid for. A follow-up about code used to carry 4.9 KB of rules; now the full protocol goes once per session and later messages get a one-line reminder, 0.9 KB."
    },
    {
      id: "row-1",
      term: "Memory at start",
      body: "The notes loaded when a session starts went from 35 KB to 25 KB. The newest checkpoints come first, every shortened file keeps a list of what it left out, and a budget check turns red if the start-up text grows back."
    },
    {
      id: "row-2",
      term: "Context window",
      body: "The window is how much text the model holds at once. A million tokens sounds better, but every message resends all of it: in my transcripts a 1M window used about 2.3 times more of the weekly limit than 400k, so the window stays at 400k."
    }
  ],
  calib: [
    {
      id: "row-0",
      term: "Change size",
      body: "A change too big to review well has to be split. The limit was recalibrated from the gate log: 400 lines became 1,500, and a change that covers one topic may stay in one piece."
    },
    {
      id: "row-1",
      term: "Duplicated text",
      body: "The gate looks for the same text pasted again and again instead of written once. It used to fire at 3 copies in 2 files; now at 6 copies in 3 files, and seed data, which repeats on purpose, is ignored."
    },
    {
      id: "row-2",
      term: "Deleting a build cache",
      body: "A build cache is a folder of files a tool can rebuild at any time. Deleting it used to be blocked like any other deletion; now it is allowed, while paths with .. and links stay blocked, because they can point outside the folder."
    },
    {
      id: "row-3",
      term: "Lint after an edit",
      body: "Lint is an automatic check for style and common errors that runs after every edit. Throwaway scripts outside a project are now skipped, because they never ship."
    },
    {
      id: "row-4",
      term: "Changelog",
      body: "The changelog is the list of what changed in each release. Instead of a line written in every pull request, the list is now collected from the pull request titles when a release is made."
    },
    {
      id: "row-5",
      term: "Routines' scope",
      body: "Routines are checks that run on a schedule. When they run, they look only at the 15 of 58 repositories with real work in the last 30 days. Right now they are switched off until their setup is fixed."
    }
  ],
  limits: [
    {
      id: "trigger-0",
      term: "An incident",
      body: "A real failure that a gate should have caught and did not. That is a measured gap, so fixing it is worth what it costs; a risk that only might happen is not enough."
    },
    {
      id: "trigger-1",
      term: "A tool or model update",
      body: "When Claude Code or the model changes, a hook (a check wired into the tool) can break or the agent can start behaving differently. Then PG is adjusted to the new tool; it does not grow a new mechanism because of it."
    },
    {
      id: "trigger-2",
      term: "A deliberate request",
      body: "I decide that something should change. What no longer counts is a routine finding new work for itself: for weeks every risk I noticed got a new gate, and that is what this rule ended."
    },
    {
      id: "wall-0",
      term: "A determined attacker",
      body: "The guard reads commands as text. Someone who wants to get past it can write a script to a file and run it, and no text rule sees inside. Stopping that is the job of the operating system: its sandbox, a fenced-off space for programs, and its permissions."
    },
    {
      id: "wall-1",
      term: "The meaning of code",
      body: "A pattern check sees what code looks like, not whether its logic is right: two lines can look alike and do opposite things. That is why there are reviewers who read the change and tests that run it."
    },
    {
      id: "wall-2",
      term: "A target that becomes the goal",
      body: "When a number becomes the goal, it stops measuring what it was meant to (Goodhart's law). More gates or more green runs do not mean better work by themselves; the work has to be good."
    },
    {
      id: "signal",
      term: "Stop signal",
      body: "The point where more effort stops buying protection: two rounds in a row that find only edge cases never seen in real work. The rewrite of the part of the guard that reads commands reached it after nine rounds, and it was closed."
    }
  ],
  waffle: [
    {
      id: "group-0",
      term: "Active",
      body: "12 repositories had real work in the last 30 days. When the routines run, they spend their time only on these; days when PG swept every repository at once or the same change was rolled out everywhere do not count as work."
    },
    {
      id: "group-1",
      term: "Finished or resting",
      body: "Most projects are done or paused. PG still guards all of them, but the routines spend their time only where work is happening."
    },
    {
      id: "group-2",
      term: "Never checked by routines",
      body: "One repository is never part of the routines' runs. It is still counted here, so the total stays 58."
    },
    {
      id: "fact-0",
      term: "Branch protection",
      body: "A GitHub setting that stops a change from reaching the main branch without passing its checks. 36 repositories have it, 32 of them strict: the checks must pass on the latest code, not on an older copy."
    },
    {
      id: "fact-1",
      term: "Vulnerability alerts",
      body: "GitHub warns when a library a project uses has a known security hole. 44 repositories have these alerts switched on."
    }
  ],
  versions: [
    {
      id: "strip",
      term: "The calendar strip",
      body: "One cell per day, from September 12 to December 18. A filled cell is a day with a release, and a number in it means several releases that day; the gaps between them are true to scale."
    },
    {
      id: "number",
      term: "Version number",
      body: "Three numbers: the first changes when something stops working the old way, the middle one when something new is added, the last one for a fix. So 1.2.6 is the sixth fix after 1.2.0."
    },
    {
      id: "compare",
      term: "Compared with others",
      body: "Agents went through 35 public projects with a similar idea and the comparison produced a plan of 23 items, each with a file and line. The design of the changes was reviewed for security before any code was written."
    },
    {
      id: "patches",
      term: "Six fixes in one day",
      body: "The stop gate believed what the tests printed instead of their exit code, the number a program returns when it ends, so a broken test setup could pass as skipped. Since version 1.2.2 a verdict comes only from the exit code."
    }
  ],
  install: [
    {
      id: "step-0",
      term: "Copy the repository",
      body: "git clone downloads the public repository to your computer. It needs Node 20 or newer, git and Claude Code; nothing is installed at this step."
    },
    {
      id: "step-1",
      term: "Dry run",
      body: "The installer prints what it would copy, merge and add, and changes nothing. You read the plan first, like a quote before the work starts."
    },
    {
      id: "step-2",
      term: "Install",
      body: "Files go into ~/.claude, the folder Claude Code reads its settings from. A file you changed is not overwritten without --force: the new version lands next to yours, settings are merged, and the rules sit between markers so an update replaces only that block."
    },
    {
      id: "step-3",
      term: "Self-test",
      body: "The installer ends by running the system's own tests on your computer. The green output is the proof that the checks work there, not the installer's word that everything went fine."
    },
    {
      id: "back",
      term: "Uninstaller",
      body: "The same repository has an uninstaller, so trying the system does not lock you in. The public export of December 7 has 615 files, cleaned of private data."
    }
  ]
};
const tellPartEn = {
  title: "In short, and questions",
  blurb: "The whole system in 30 seconds, as rules in a minute, in 3 minutes or in 15, and answers to what clients, recruiters and developers ask."
};
const tellSectionsEn = [
  {
    id: "in-30-seconds",
    part: 6,
    title: "In 30 seconds",
    paragraphs: [
      "I build software with AI coding agents, and anyone who does knows the catch: the AI can be wrong and still say it is done. So I built Higher Mind, a quality system that sits under every project. Checks run by themselves at every step, from the prompt to production. On risky changes, separate AI reviewers each check one speciality with a clean slate. Anything that cannot be undone, like payments, logins or keys, waits for me. Every check comes from a real failure in my own projects: 211 so far. It is open source, and it says plainly where it stops."
    ]
  },
  {
    id: "rules-in-a-minute",
    part: 6,
    title: "The rules in a minute",
    lead: "The rules the article above unpacks, plus planning first and a few details taken from PG’s own files. The bold lines alone tell the whole system in about a minute; the sentences under them say what each rule means in practice, for when someone asks.",
    items: [
      {
        label: "People own it, agents write it.",
        body: "AI agents write the code, while a person owns the goal, the review and the release. The system does not replace that person; it makes sure good intentions are never the only safeguard."
      },
      {
        label: "A rule is a mechanism, not text.",
        body: "Every rule that once lived only as prose, and was broken because of it, is now a hook: a small program that runs on its own at every edit, command, commit and push, so nobody can forget it. Cowork has no hooks, so there the rules still travel as text in every prompt."
      },
      {
        label: "Risk comes from the diff.",
        body: "The risk tier follows from what actually changed, not from what the author claims: docs, copy and styles are T0, one isolated component T1, shared logic, APIs, dependencies, CI or more than 150 lines T2, and login, permissions, payments, secrets, migrations, scheduled jobs or more than 600 lines T3. The tier decides how many checks the change has to pass."
      },
      {
        label: "Independent reviewers.",
        body: "The higher the tier, the more reviewers: code alone on an ordinary change, operations added on shared code, security and data on the riskiest; interface joins when the change touches the screen, product on shared and risky code, and QA on request. Each reads the change in parallel, each from a clean slate, without knowing what the others wrote. Reviewers only read; the main session makes the fixes."
      },
      {
        label: "No evidence, no finding.",
        body: "A reviewer’s finding without a concrete place in the code and a command anyone can re-run is rejected automatically. Every blocking finding, and a serious one raised by only one reviewer, goes to a separate verifier who tries to refute it, and until it rules, the review cannot end in approval."
      },
      {
        label: "Plan first, code second.",
        body: "A larger change starts with a design file before the first line of code: the problem, goals with a way to check each one, what we are deliberately not doing, a plan for every file, risks, and the assumptions the change invalidates. A review tool then checks that every file and function the plan names actually exists. It reports rather than blocks, so a plan written from memory instead of from the code gets caught when the plan is reviewed."
      },
      {
        label: "“Done” has to be proven.",
        body: "Done means only what can be shown: a test exit code, an inspected result or a server response. Every report ends with VERIFIED, UNVERIFIED or FAILED, never with a bare “it works”."
      },
      {
        label: "A person grants the big exceptions.",
        body: "Exceptions to the blocks exist, but the agent cannot grant itself the important ones. It may step past minor quality gates on its own, with a log entry, some only after its own review, while changes to the system itself, secrets and merging risky changes need a phrase typed by a person, valid for a limited time and number of uses."
      },
      {
        label: "No incident, no block.",
        body: "Every block has a scar: the real incident it was created from. A new rule starts by only watching and logging what it would have blocked, and it may start blocking only after a real incident, which then becomes its scar."
      },
      {
        label: "The system measures itself.",
        body: "Every skipped check is logged with a reason, every block that ended in a bypass is counted, and every reviewer finding is recorded as fixed, dropped with a reason or kept as a note, so a reviewer that mostly raises noise shows up. Scripts also count corrections and fixes made soon after a commit. The numbers decide what becomes a gate, not anyone’s impression."
      },
      {
        label: "The guards are guarded too.",
        body: "The system itself is protected like production code: its hooks, gates and settings carry a seal of checksums, a change to them needs a phrase typed by a person and then goes through the same review and tests as any code, and a change made outside such a window shows up at the start of the next session and in the weekly audit."
      }
    ]
  },
  {
    id: "in-3-minutes",
    part: 6,
    title: "In 3 minutes",
    paragraphs: [
      "The problem first. AI coding agents are fast, but they overstate success: in one benchmark 75.8 % of their failures were reported as success. When I audited my own projects, every rule I had written down was broken at scale: 6 of 7 repositories had no architecture decision records, the changelog was 105 commits behind, and 79 % of commits went straight to the main branch.",
      "So I stopped writing rules and turned them into mechanisms. Three ideas carry the whole thing. Checks, not written rules: whatever matters runs by itself when something happens; I call such a check a gate. Every failure becomes a check: 211 real failures are catalogued as scars, my name for a failure written down with its cause, and every gate points to the one it came from. Proof, not claims: “done” means a command ran and its result was checked, and every report ends with VERIFIED, UNVERIFIED or FAILED.",
      "In practice every change gets a risk tier measured from what actually changed, never from how the request was worded. Documentation is low; payments and logins are high; the higher the tier, the more checking. On a risky change several AI reviewers read it independently, each from its own angle: code, security, data, operations. A script, not a model, combines what they found, and a separate verifier tries to disprove it. A change joins the main code without me only with proof of review, and logins, payments, changes to the database structure and dependencies still wait for my phrase.",
      "And honestly: it is proven at the scale of one owner and dozens of repositories, not a large company. Reviewers cost tokens, eight to ten times one review on the riskiest changes, so the free script checks run first. The release pipeline has not had its drill on a live project yet, and the scheduled routines are switched off until I fix their setup."
    ]
  },
  {
    id: "in-15-minutes",
    part: 6,
    title: "In 15 minutes: six steps to talk through",
    lead: "The outline of a 15-minute talk, a few sentences per step to expand on, in the order I tell it: where it came from, what it is, one change from start to finish, what it taught me, where it stops, and where it is going.",
    items: [
      {
        label: "Where it came from.",
        body: "AI coding agents write the code in my projects, while I own the specification, the review and the deploy. An audit of my own repositories showed that rules written as text do not survive real work: 6 of 7 repositories had no architecture decision records, code review ran in 2.5 % of sessions, and 79 % of commits went straight to main. An agent can forget a rule, so a written rule is not enough."
      },
      {
        label: "What it is.",
        body: "PG, short for Prompt-Guard, began as rules added to every prompt and grew into the whole quality system. The name Higher Mind comes from my other project, a guidebook on practical spirituality: a rule you intend to follow is a belief, a check that runs on its own is a practice. It has 16 hooks, small programs that fire at fixed moments, git gates at commit and push, 9 specialist AI reviewers, 83 tools that use no AI tokens and a catalogue of 211 scars. It is a public repository you can install in five minutes."
      },
      {
        label: "One change, start to finish.",
        body: "Say I ask for discount codes in a shop. After every file edit the agent gets its style and type errors back at once. Every terminal command passes a guard that blocks the dangerous ones, such as rewriting history or deleting outside build folders. Every commit and push pass their own gates. When the session ends, the last check measures the risk tier: discount codes touch payments, so the tier is the highest, T3, and the session cannot close until the reviewers for code, security, data and operations have checked it. A finding without proof is dropped, a script combines the rest, and the verifier tries to disprove them. A change like that merges only after I type my phrase."
      },
      {
        label: "What it taught me.",
        body: "Whoever wrote the code, a person or a model, does not see its own mistakes, so the reviewers start with a clean slate. A check without its own test can be dead: my push gate read its input twice and did nothing for six days, so every git hook now has a test that runs the whole script. And a block that stops normal work far more often than it catches a mistake does harm. That is why version 1.8.0 put one rule above the others: no incident, no new block. A new check only watches and logs at first."
      },
      {
        label: "Where it stops.",
        body: "The guard is built against mistakes and against instructions smuggled in from outside, not against an agent determined to get around it; that belongs to the operating system's sandbox. Merging without my phrase rests on one model's review, a probabilistic proof. On October 14 I decided PG is complete for now: a rewrite of the guard's parser went through nine review rounds that kept finding cases that never happened in real work. Effort was growing, protection was not."
      },
      {
        label: "Where it is going.",
        body: "Proportion. The routines look only at repositories with real work in the last 30 days: 15 of 58 on December 5. Changes to PG reach new repositories through the template, and old project repositories stay untouched unless I ask. PG itself now changes only after an incident that slipped through, when a tool or model update breaks a hook, or when I ask."
      }
    ]
  },
  {
    id: "faq-clients",
    part: 6,
    title: "Questions clients ask",
    faq: [
      {
        label: "Why should I care how the code is checked?",
        body: "Because more and more code is written by AI, and AI can be wrong while saying it is done. With this system a change reaches your product only after automatic checks, on risky changes only after independent reviewers, and anything that cannot be undone waits for a person. You can also see what was checked: every report ends with a status word and its proof."
      },
      {
        label: "Does this mean my app will have no bugs?",
        body: "No, and nobody should promise that. PG lowers the risk and catches the kinds of failure that have already happened once. Reviews can be wrong too, and merging without my phrase rests on a probabilistic proof. The limits are written down in the open, in the last section of the part above."
      },
      {
        label: "What if the AI deletes my database?",
        body: "Every command that talks to a database is traced to where it points. A command that would delete or wipe data is blocked unless the database is provably on my machine, and a command the guard cannot read counts as dangerous. Erasing the project history and mass deletes are blocked too. This stops mistakes and smuggled instructions; it is not a defence against a determined attacker."
      },
      {
        label: "Will all this checking slow my changes down?",
        body: "Checking is proportional to risk. Copy, styles and documentation pass only the script checks; payments, logins and data get the full review. In version 1.8.0 I removed blocks that stopped normal work more often than they caught mistakes: for example, a change may now have up to 1,500 source lines before it must be split."
      },
      {
        label: "Who has the final say on risky changes?",
        body: "I do. Logins, payments, changes to the database structure, outside libraries, the automatic test setup and the agents' own instructions never go live on their own; they wait until I type my phrase in the chat. The same words echoed in an agent's reply unlock nothing, and every use goes into the log."
      },
      {
        label: "Where do passwords and keys live?",
        body: "In a vault on my own hardware: 193 keys, tokens and logins. A bridge passes a value straight into the process that needs it, so it never appears in the chat, the code or the logs. A secret typed into a command is blocked, and automatic scans keep secrets out of the code."
      },
      {
        label: "Could someone else take over my project?",
        body: "That is a design goal. Every style decision answers one question: can a senior engineer who has never seen the repository run it in 15 minutes and find the place to change in 15 more? New repositories start from a template with automatic tests, and architecture decisions are written down with their evidence."
      },
      {
        label: "Does all this checking cost a lot?",
        body: "It costs AI usage, so it is spent on purpose. Plain script checks that use no AI run first. AI reviewers run only where the risk is: about four times the cost of one review on a shared piece of code, eight to ten times on the riskiest changes such as payments. Copy and documentation changes get none."
      }
    ]
  },
  {
    id: "faq-recruiters",
    part: 6,
    title: "Questions recruiters ask",
    faq: [
      {
        label: "What did you build yourself, and what did the AI do?",
        body: "AI coding agents write the code. My part is the specification, the review and the deploy: I defined the problem from an audit, made the architecture decisions, set the limits and the approvals, and I decide what is risky enough to wait for me. I would not claim to have typed the code by hand."
      },
      {
        label: "What was the biggest failure?",
        body: "A check that never ran. The push gate read its input twice, so it saw nothing and protected nothing for six days, and nothing noticed, because nothing tested the gate itself. Now every git hook has a test that runs the whole script with real input, so a gate that stops blocking turns a test red."
      },
      {
        label: "What did you learn from building it?",
        body: "Rules written as text do not act; mechanisms that fire on an event do. Whoever wrote the code, a person or a model, does not see its own mistakes, so reviewers start with a clean slate. And proportion matters: since version 1.8.0 there is no new block without an incident behind it."
      },
      {
        label: "How do you know it works?",
        body: "Every gate has a test proving it blocks, and the whole test suite has 757 checks. Mutation testing plants small bugs to prove the tests catch them. Before a new guard rule could block anything, it was replayed against real commands from my transcripts."
      },
      {
        label: "What would you do differently?",
        body: "Measure before blocking. For weeks every risk I noticed got a new gate, until the gate log showed that some of them stopped normal work far more often than they caught a mistake. Since 1.8.0 a new check starts by only watching."
      },
      {
        label: "Why the name Higher Mind?",
        body: "It comes from my other long project, a free guidebook on practical spirituality, whose rule is practice over belief. A rule you intend to follow is a belief; a check that runs on its own is a practice. PG is that higher mind above every coding session."
      },
      {
        label: "Can others use it?",
        body: "Yes. The whole system is a public repository, cleaned of private data, which you can install in five minutes with Node 20+, git and Claude Code. Without --force the installer does not overwrite a file you changed, and it ends with a self-test, and the green output is the proof."
      },
      {
        label: "How fast does it change?",
        body: "Nineteen public versions in 98 days, each answering something real: an audit, a comparison with 35 open-source projects, a failure, or friction in my own work. Since October 14 it is in maintenance mode: it changes after an incident, a broken hook or my request, not for its own sake."
      }
    ]
  },
  {
    id: "faq-developers",
    part: 6,
    title: "Questions developers ask",
    faq: [
      {
        label: "Isn't this overengineering?",
        body: "It is heavy, and it is proven at the scale of one owner, not a large company. But it audits itself: since 1.8.0 there is no new block without an incident, a new check starts by watching, and limits that got in the way were raised, like the change size, now 1,500 source lines. On October 14 I stopped adding mechanisms because more had started to cost more than it protected."
      },
      {
        label: "How is this different from CI and linters?",
        body: "CI is one of its layers. PG also guards the agent while it works: at the prompt, after every edit, at every terminal command and when the session ends, then at commit and push. On top of that come reviewers with a clean slate, a catalogue of scars where every gate points to a real failure, and proof instead of claims."
      },
      {
        label: "What if an AI reviewer is wrong, or gets fooled?",
        body: "Reviewers work independently and only read; a finding without proof is dropped; a script, not a model, combines them; and the verifier tries to disprove each one. The weak spot is the CI review: it is one model, a probabilistic proof that a crafted diff can try to talk around. That is why risky paths always wait for my phrase."
      },
      {
        label: "Can't the agent just get around the gates?",
        body: "Small quality gates it may pass itself, and every pass is logged. Steps that cannot be undone need my phrase, typed by me; the same words in an agent's reply unlock nothing. The control layer is sealed with checksums. But the guard is built against mistakes and smuggled instructions, not a determined agent: running any script can do anything, and that case belongs to the sandbox."
      },
      {
        label: "How much does it cost in tokens?",
        body: "Roughly four times one review at T2 and eight to ten at T3, with the free script checks first so no reviewer looks at red lint. The full rules go into the prompt once per session, then a one-line reminder. The context window stays at 400k, because in my transcripts 1M used about 2.3 times more of the weekly limit."
      },
      {
        label: "Why separate reviewers instead of one good model?",
        body: "Whoever wrote the code does not see its own mistakes, so reviewers get only the change and the task and never see each other's findings: agents that discuss drift toward the majority. Each gets its own slice of the diff, because given a 9,799-line diff reviewers read about 10 to 30 % of it."
      },
      {
        label: "How are the gates themselves tested?",
        body: "Every gate has a test that proves it blocks, and a script checks that every written rule has a gate. Mutation testing proves the tests catch planted bugs. Hooks, git gates and settings are sealed with checksums, and a change outside a window I opened shows up at the start of the next session."
      },
      {
        label: "Does it hold on a large codebase?",
        body: "Consistency drifts in large systems through unwritten assumptions, so they are written where a script can read them: each architecture document has a block of layers and forbidden imports, and the push gate blocks a new import cycle. A file that more than 40 others import is flagged before an edit. Old cycles only warn."
      },
      {
        label: "Why is part of it in Polish?",
        body: "The rules injected into the prompt have a full English version, and every block message has an English line with its escape hatch. The doctrine and the reviewer checklists are still in Polish; the model reads them fine, and the README is in both."
      }
    ]
  }
];
const en = {
  title: "Coding Higher Mind: the AI system behind the work",
  role: "A meta layer under every project I build with AI: hardened prompts, automatic checks at every step, AI reviewers split by speciality, and a loop that turns failures into checks. Counted where it can be; estimates are marked as estimates. Open source.",
  tocLabel: "On this page",
  mapTitle: "How this page is laid out",
  mapLead: "Seven parts. Pick the one you came for; every section has its own link, and a small square marks the ones with a chart. In a hurry? The last part tells the whole system in 30 seconds.",
  versionLine: "PG v1.12.0 of December 18, 2026. Nineteen public versions in 98 days. On October 14 the system was declared complete and moved to maintenance mode; 1.9.0 to 1.12.0 collect the changes made under that rule, and the section “Where improving stops” explains what that means and why.",
  intro: "My CV says AI coding agents write the code, while I own the specification, the review and the deploy. A claim like that needs evidence, so this page shows the system itself: what runs in the background, what it enforces, how it learns from its own failures, and where it stops. PG (Prompt-Guard) is not a project; it sits under all of them. Whatever repository an agent opens on my machine, the same rules apply: a change written by AI does not reach a product without passing automatic checks, the AI shows proof before it says “done”, and it uses passwords and keys without ever seeing them. Everything below runs today unless a section says otherwise. Two things do not: the release pipeline from version 1.7.0 has not had its first drill on a test project yet, and the scheduled routines are switched off until I fix their setup after a computer move. The whole system is a public repository you can install in five minutes.",
  repoCta: "github.com/kamiljan11/coding-higher-mind →",
  stats: [
    { n: "211", label: "past failures turned into checks" },
    { n: "16", label: "hooks on 8 kinds of event" },
    { n: "9", label: "specialist AI reviewers" },
    { n: "83", label: "tools that use no AI tokens" },
    { n: "757", label: "checks in the gate test battery" },
    { n: "19", label: "public versions in 98 days" },
    { n: "32 / 58", label: "repos under strict branch protection" },
    { n: "193", label: "keys and passwords the AI never sees" }
  ],
  statsNote: "Counted on December 7, 2026: hooks, tools, reviewers and scars in the public export. Tests, protection and secrets counted on December 5, on my machine and on GitHub.",
  parts: [
    { title: "What it is", blurb: "The system on one map, and the three ideas it rests on." },
    {
      title: "How a change is guarded",
      blurb: "From the prompt to production: gates, risk tiers, exceptions, merging, review, learning."
    },
    {
      title: "Architecture and releases",
      blurb: "How design decisions stay decided, and how a release goes out and comes back."
    },
    {
      title: "Proportion, and where improving stops",
      blurb: "The context bill, calibrated gates, and the line after which more rules make things worse."
    },
    {
      title: "Trust and operations",
      blurb: "Status words, secrets, routines, memory, and whether it holds at scale."
    },
    {
      title: "History and use",
      blurb: "Nineteen versions, how to install it, and the honest limits."
    },
    tellPartEn
  ],
  sections: [
    /* ── Part 1: what it is ── */
    {
      id: "map",
      part: 0,
      title: "The whole machine on one map",
      lead: "I set the direction. Two AI tools do the work. PG sits underneath both, and every change passes its checks before it reaches any project.",
      figure: "arch",
      items: [
        {
          label: "Claude Code:",
          body: "the terminal tool for everything that is code: apps, websites, automations and their CI. It reaches GitHub, mail, the browser and the desktop through MCP connectors. This is where the hooks and git gates apply."
        },
        {
          label: "Claude Desktop (Cowork):",
          body: "the tool for operations: mail, documents, research, outreach and design. It has no hooks, so the working rules travel as text inside every prompt, and the status word at the end of each report is the main protection."
        },
        {
          label: "78 skills:",
          body: "versioned instruction packages that tasks are routed to, 61 in the coding tool and 58 on the desktop, 41 of them installed in both (counted on November 4). A router matches each task by fixed rules and announces which steps it will run before the work starts."
        },
        {
          label: "The right model for the job:",
          body: "the main session plans and checks. Helper agents get a model sized to the task: the smallest for lookups, the middle one for writing and checklist reviews, the strongest for hard reasoning and for security, data and verification on risky changes. Capacity is a weekly budget, and the system spends it on purpose."
        }
      ]
    },
    {
      id: "mind",
      part: 0,
      title: "Mind map: what “higher mind” is made of",
      lead: "PG stands for Prompt-Guard: it began as a protocol injected into every prompt and grew into the whole quality system. “Higher mind” comes from my other long project, a free guidebook on practical spirituality, whose rule is practice over belief. Here that means: a rule you intend to follow is a belief; a check that runs on its own is a practice.",
      figure: "mind"
    },
    {
      id: "ideas",
      part: 0,
      title: "Three ideas the whole thing rests on",
      figure: "ideas",
      items: [
        {
          label: "Checks, not written rules:",
          body: "the audit that started all this found that every rule written only as text was broken at scale: 6 of 7 repositories had no architecture decision records, the changelog was 105 commits behind, code review ran in 2.5 % of sessions, and 79 % of commits went straight to the main branch. An agent can forget a rule, so a written rule is not enough. Everything that matters runs by itself when something happens (that is a gate), every gate has a test proving it blocks, and a script checks that every written rule has a gate."
        },
        {
          label: "Every failure becomes a check (scar → gate):",
          body: "211 real failures from my projects are catalogued, each with a rule id. I call them scars. Every checklist item cites the incident or source it came from, a habit taken from Google SRE. A postmortem ends with a new gate or a new scar, never with “be more careful”."
        },
        {
          label: "Proof, not claims:",
          body: "“done” means a command ran, it returned an exit code, and the state afterwards was checked. Every report ends with one word: VERIFIED, UNVERIFIED or FAILED. AI agents measurably overstate success (in one benchmark 75.8 % of their failures were reported as success) and they give in when pushed. The status word is the counterweight."
        }
      ]
    },
    /* ── Part 2: how a change is guarded ── */
    {
      id: "life-of-a-change",
      part: 1,
      title: "The life of one change",
      lead: "Nine checkpoints run by themselves at fixed moments, from the prompt to production. Nobody has to remember to check, and a red result stops the change where it is.",
      figure: "pipe",
      items: [
        {
          label: "When I send a prompt:",
          body: "a hook adds the working rules to the prompt. If the task is unclear, the agent asks instead of guessing. A fact needs an opened source first. Anything that blocks the work goes in the first line of the report, and “how is it going?” never gets “fine”: it gets the goal, the budget, the risks and the decisions that are mine to make."
        },
        {
          label: "After every file edit, including edits made in the terminal:",
          body: "the changed file is checked for style and type errors, and the errors go straight back to the agent that made the edit, in the same session."
        },
        {
          label: "At every terminal command:",
          body: "a guard blocks the dangerous ones: skipping the checks (--no-verify), rewriting or throwing away history (force-push, hard reset), recursive deletes outside build folders, merging from a script other than the one that demands proof of review, secrets typed into a command, and a downloaded script run straight in the shell (curl | sh). It reads a command the way the shell would, so it also sees commands hidden inside sh -c, $(…), heredocs whose text the shell will execute, or tricks like rm${IFS}-rf. Encoded PowerShell is only logged for now."
        },
        {
          label: "When a session ends:",
          body: "the stop gate measures the risk tier from what actually changed (paths and size, never the wording of the prompt), runs lint, types and tests in the changed repositories that have them set up, and keeps a session at tier T2 or above open until the required reviewers have checked it. The test verdict comes from the exit code: an import error or zero tests run is red, not “skipped”."
        },
        {
          label: "On every commit:",
          body: "a conventional message; a secret scan; base freshness (a clone on an unrelated history is blocked); duplicated text in new code; a new dependency must exist on npm or PyPI and not sit one typo away from a popular package; commented-out code; a new TODO without a ledger row; a personal-data column without a privacy inventory row; SQL migration lint (row-level security with both USING and WITH CHECK, definer hygiene, tenant keys); GitHub's own parser on workflow files; and a removed security step in CI."
        },
        {
          label: "At every push:",
          body: "nothing goes straight to the main branch. A change above 1,500 source lines is split, while one topic such as a migration stays together. A new circular import, or an import that breaks the layers declared in the architecture document, is blocked. If someone else committed to the same branch in the last day, you get a warning."
        },
        {
          label: "In CI and at merge:",
          body: "the same checks run again, plus a secret scanner (gitleaks) and mutation testing on the changed files: the tool plants small bugs on purpose, and a test that catches none of them is theatre. 32 of my 58 repositories have strict branch protection generated from the names of their CI jobs. A pull request merges only if its checks ran on the current merge result: once, green checks on an outdated base broke main."
        }
      ]
    },
    {
      id: "tiers",
      part: 1,
      title: "Risk tier: measured from the change, never declared",
      lead: "The amount of checking is proportional, and that is enforced too. A prototype is not nagged for architecture records; a change to payments cannot close without a security review.",
      figure: "tiers",
      items: [
        {
          label: "For each repository:",
          body: "a minimum tier, a lifecycle stage (prototype, proof of concept, MVP, production) and an optional QA address. Moving to production requires a written production-readiness review in the same commit. With a QA address set, the QA reviewer becomes mandatory for T3 changes that touch the interface."
        },
        {
          label: "Committing early changes nothing:",
          body: "a commit made before the session ends still counts toward its tier, and a review the aggregation script marks as incomplete does not close the session."
        }
      ]
    },
    {
      id: "exceptions",
      part: 1,
      title: "Exceptions: who may wave a gate through",
      lead: "A gate that can never be passed gets worked around, so every gate has a way through. What decides who may use it is whether the step can be undone, not whether I happen to be at the computer.",
      figure: "exceptions",
      items: [
        {
          label: "Proof, not a claim:",
          body: "the first review of this mechanism faked the proof of review with two empty files. Now only the transcripts of real reviewer sub-agents count, every finding they recorded must stay in the result, and one review never grants a second exception, even if its folder is copied. A command that tries to leave the repository (changing directory, a variable, a shell wrapper) does not get the exception."
        },
        {
          label: "My phrase means only my phrase:",
          body: "an exception at level C exists only after I type “pozwol ALLOW_…” (Polish for “allow”) in the chat. The same words echoed in an agent's reply or in a sub-agent's report unlock nothing, and every use goes into the log."
        },
        {
          label: "The clock slip:",
          body: "once the system clock jumped to 2022 for a moment. My exception file got a date four years in the past and the cleanup deleted it as stale, although it had half an hour left. Validity is now read from the file's content, not from when it was written."
        },
        {
          label: "Kill switch:",
          body: "one switch brings back the strict mode where every exception needs my phrase, and the switch is protected the same way as the gates."
        }
      ]
    },
    {
      id: "merge",
      part: 1,
      title: "Merging a pull request: without my phrase, but only with proof",
      lead: "Typing a phrase for every routine pull request had become the bottleneck. Now the merge script decides from the risk of the change and the proof attached to it.",
      figure: "merge",
      items: [
        {
          label: "What counts as proof:",
          body: "a review that names this exact diff by its checksum, with the verdict recomputed from the findings and the reviewers' own transcripts rather than from a summary, valid for two hours. Anything touching logins, payments, migrations, dependencies, CI or the agents' own instructions still waits for me."
        },
        {
          label: "A second proof the agent cannot reach:",
          body: "a review kept on the agent's own machine could in principle be forged by that agent, so a pull request can also be reviewed in CI: a clean runner, read-only tools, the configuration taken from the base branch. The merge script reads that run through the GitHub API and keeps 90 days of verdicts, so rewording a change to roll the dice again does not work on the same branch. It is set up in three repositories."
        },
        {
          label: "Sessions do not mix:",
          body: "when two sessions work in one repository, a commit counts for a session unless there is positive proof it came from the other one; when in doubt, it counts."
        },
        {
          label: "Honest limits:",
          body: "the CI review is one model, so it is a probabilistic proof that a crafted diff can try to talk around. That is why the check is not a required status in branch protection (GitHub counts a skipped job as passed), and why one file turns phrase-only merging back on. The planned week of watching the CI reviewer has no written result yet."
        }
      ]
    },
    {
      id: "review",
      part: 1,
      title: "Review like a software house, not like a chat",
      lead: "Each AI reviewer covers one speciality and starts with a clean slate. A script, not a model, combines their findings: an issue blocks only if enough reviewers report it independently or the verifier reproduces it, and an issue without proof is dropped. The verifier's job is to disprove.",
      figure: "review",
      items: [
        {
          label: "Nine specialist reviewers:",
          body: "code, security, data, operations, UX, product, QA, a verifier and a devil's advocate. Each works from a short checklist of numbered rules, and every rule has a command to run, a severity policy, a fixed output format and a worked example of a false alarm it must reject. Reviewers only read; the main session makes the fixes."
        },
        {
          label: "Each reviewer reads its own slice:",
          body: "one audit found that reviewers given a 9,799-line diff read about 10 to 30 % of it, and a broken CSS block went past three of them. Now a script cuts the diff by department, and a second script runs 27 mechanical search rules and hands the hits to the reviewer to judge."
        },
        {
          label: "Why a clean slate:",
          body: "whoever wrote the code, a person or a model, does not see its own mistakes. Reviewers get only the change and the task and never see each other's findings, because agents that discuss drift toward the majority even when the minority was right."
        },
        {
          label: "Decisions with a devil's advocate:",
          body: "architecture decisions go through fixed steps: facts, positions, a mandatory dissenter, aggregation in code, and a written decision record. Injected dissent is the one intervention shown to cut failures caused by quiet agreement in groups of agents."
        },
        {
          label: "Calibrated monthly:",
          body: "the same bug is packaged twice, once bare and once with a persuasive description, and fresh reviewers check both in random order. If their verdicts differ, length or wording is biasing them, and a person adjusts the checklist."
        }
      ]
    },
    {
      id: "learning",
      part: 1,
      title: "Every failure becomes a check: how the system learns",
      lead: "A failure is not closed when it is fixed. It is closed when it cannot happen again without a script noticing.",
      figure: "loop",
      items: [
        {
          label: "An outdated base broke main:",
          body: "two pull requests each passed, but each against its own older copy of the main branch; merged together they broke a workflow file. Now merges require checks on the current merge result, strict branch protection is generated per repository, and a scar records the mechanism."
        },
        {
          label: "A check that never ran:",
          body: "the push gate read its input twice and did nothing for six days. Now every git hook has a test that runs the whole script with real input, and a weekly audit checks that every gate still blocks."
        },
        {
          label: "45 copies of a company identity:",
          body: "spread over 11 files, and every one passed lint, types, tests and review. Now a duplicate check runs on added lines (since 1.8.0: the same text six times in at least three files)."
        },
        {
          label: "An invoice that changed the seller:",
          body: "a default value quietly swapped the seller after a profile was deleted. A silent fallback on any field with consequences is now a blocker in the code checklist: with no match, the code must stop with a named error."
        }
      ]
    },
    {
      id: "scars-by-tool",
      part: 1,
      title: "Scars reach the register by a tool, not by memory",
      lead: "A scar is a recorded failure together with the check that now stops it. Until December 18 a finding that reviewers kept getting fixed became a scar only if someone remembered to write it down. Now a script finds them.",
      items: [
        {
          label: "What the tool looks for:",
          body: "pg-scars reads past review runs and lists every rule that reviewers had fixed as a blocker or a major finding in at least two runs and that is still missing from the register. It also lists lessons with no link to a case, a gate or a rule. It uses no AI tokens."
        },
        {
          label: "Its first run:",
          body: "19 recurring review rules were missing from the register. They are now 13 rows, because several were the same mistake under different names."
        },
        {
          label: "One name per mistake:",
          body: "every register row lists its synonyms, and the review aggregator renames a reviewer's synonym to the canonical name before it counts. Two reviewers who name the same bug differently now count as agreeing, and the scar counts add up."
        },
        {
          label: "Status:",
          body: "observe mode: the tool reports and blocks nothing. A session started in the system's own folder sees one line with the open candidates."
        }
      ],
      link: {
        href: REPO_URL + "/blob/main/pg/adr/0028-blizny-mechanizm-observe.md",
        text: "Read the decision record →"
      }
    },
    {
      id: "guarding-the-guards",
      part: 1,
      title: "Guarding the guards",
      lead: "A quality system an agent can quietly switch off is decoration. So the rules protect themselves first.",
      figure: "guards",
      items: [
        {
          label: "A seal on the control layer:",
          body: "hooks, git gates, settings and gate tools are sealed with checksums. A change outside a window I opened shows up at the start of the next session and in the weekly audit."
        },
        {
          label: "Extensions under the same guard:",
          body: "Claude Code mods run inside the tool and skip the hooks, so installing, enabling or updating one needs my phrase. Turning one off is always allowed."
        },
        {
          label: "No dropping a production table by accident:",
          body: "every command that talks to a database is traced to where it points, including connection strings, environment variables set in the same line and wrappers such as docker exec or ssh. Destructive SQL is blocked unless the target is provably on my machine, and SQL the guard cannot see counts as destructive."
        },
        {
          label: "No rewriting the rules through a patch:",
          body: "patching, unpacking an archive or running a scripted editor is blocked in PG's folder and every folder above it. In any repository a patch that touches .git/config or .claude/ is blocked, with a pointer to git apply, which refuses those paths."
        },
        {
          label: "Honest limit:",
          body: "the guard is built against mistakes and against instructions smuggled in from outside, for example from a web page an agent reads. It does not stop an agent determined to get around it, because running any script can do anything. That case belongs to the operating system's sandbox and permissions, and it is written down in the known-limits file."
        }
      ]
    },
    /* ── Part 3: architecture and releases ── */
    {
      id: "architecture",
      part: 2,
      title: "How architecture gets decided, and how it stays decided",
      lead: "Most projects decide their architecture once, in a document nobody opens again. Here every decision is a row with evidence, and a script checks the code against those rows whenever a session starts and before it may finish.",
      figure: "matrix",
      items: [
        {
          label: "One row per area:",
          body: "62 rows: 37 system-design areas (data, scaling, queues, caching, login, rate limits, releases and more) and 25 tool layers from the frontend to payments, invoicing and parcel shipping. Each row is a decision with evidence, not applicable with a reason, or not now with a measurable signal to come back, such as “more than 50 requests per second”."
        },
        {
          label: "A council instead of one architect:",
          body: "twelve agents work in parallel, one per group of areas. Groups whose decisions are hard to undo (data shape, identifiers, files, identity, region, disaster recovery) get the strongest model and must be decided even in small projects."
        },
        {
          label: "Why the matrix exists:",
          body: "the October 6 audit counted 437 named options in a system-design course: PG could choose between 46 % of them, knew another 26 % only by name and missed 28 %. Nothing made the architect walk through every area. On a client app the same day the council filled all 37 rows (31 decided, 5 not applicable, 1 waiting for a measurable signal) and listed about 60 gaps with evidence; at least one was a false alarm, so a person still reviews them."
        },
        {
          label: "Kept honest by the code:",
          body: "a script that uses no AI compares the project with its decisions at the start of each session and prints one to three lines only when something is off: an undecided area, technology the decisions do not mention, or evidence pointing at a file that no longer exists. In new projects a session cannot finish with drift left behind; in old ones it is a hint."
        },
        {
          label: "Scaling only when the numbers say so:",
          body: "the not-now rows keep their thresholds, and a seven-step ladder goes from one server through queues and caching to read replicas, so the decision to scale comes from data, not fear."
        }
      ]
    },
    {
      id: "release",
      part: 2,
      title: "A release pipeline with AI in the loop, for a one-person company",
      lead: "Big companies have a release team, people on call and a second engineer on every change. I do not, so the pipeline does that work, and AI does the parts that need judgment.",
      figure: "release",
      items: [
        {
          label: "Knowing when not to go back:",
          body: "a database outage, a firewall blocking the test machine or a redirect are not faults of the new version, so they raise an alarm instead. If the release changed the database structure or server functions, going back would run old code on the new structure, so the pipeline stops and asks me. After one automatic return, nothing goes back on its own until a person closes the incident."
        },
        {
          label: "AI on duty, with no keys to the building:",
          body: "when a gate turns red, a fresh Claude instance on my subscription reads the test results and the release's changes and writes a diagnosis into the incident. It can only read; a separate trusted step posts its comment."
        },
        {
          label: "Machines check what machines can:",
          body: "build, types, tests, licences, leaked-secret scans and probe requests are plain scripts with no AI tokens. AI reviewers take the parts that need judgment, and I take what cannot be undone: risky merges, money, and keys."
        }
      ]
    },
    {
      id: "release-review",
      part: 2,
      title: "Six review rounds before the pipeline shipped",
      lead: "Version 1.7.0 went through six full rounds of AI review and two smaller checks of the final fixes. Blocking findings must be fixed before release; major ones are fixed in the same round.",
      figure: "rounds",
      items: [
        {
          label: "What the blocking findings were:",
          body: "two security holes I had not seen. The test script and its list of allowed addresses were read from the change that triggered the run, so an attacker could supply their own; and the AI on duty could read a token from the repository's settings file and paste it into an incident comment. The final checks found a safety rule without a test. All were fixed before release."
        },
        {
          label: "Honest limit:",
          body: "the pipeline has not run on a live project yet. The plan is a drill on a test copy in both directions: a green build must reach the domain and a red one must not."
        }
      ]
    },
    /* ── Part 4: proportion ── */
    {
      id: "context",
      part: 3,
      title: "The same rules for a smaller context bill",
      lead: "Every message to a model carries background text it reads first, and that text is paid for in tokens. I measured PG's share and cut it without dropping a rule.",
      figure: "context",
      items: [
        {
          label: "The full rules once per session:",
          body: "the prompt hook sends the full protocol once, then a one-line reminder. After compaction or in a new session it sends everything again, and whenever it is unsure what was sent, it sends everything."
        },
        {
          label: "Memory that is current and still complete:",
          body: "the newest checkpoints come first, unfinished work from other sessions is listed by title, and every shortened file keeps a list of its remaining sections. A budget check turns red if the start-up text grows back."
        },
        {
          label: "A context window chosen on purpose:",
          body: "Claude can hold a million tokens, but every message resends all of it. In my transcripts a 1M window used about 2.3 times more of the weekly limit than 400k, so the window stays at 400k. A 600k trial has a rule fixed in advance: it stays if the week ends under 90 % of the limit and nothing gets blocked. I have not recorded the result of that trial yet."
        }
      ]
    },
    {
      id: "model-routing",
      part: 3,
      title: "Which model and how much thinking, from one table",
      lead: "Every subagent call can name a model and an effort level, that is, how long the model thinks. On December 18 I measured what my sessions actually did. The answer: almost never.",
      items: [
        {
          label: "The baseline:",
          body: "in 7 days, 4798 subagent calls. 5 of them set an effort level, 49 ran on haiku, and none followed a table, because there was no table: the rule lived in prose in four places that disagreed with each other."
        },
        {
          label: "One table:",
          body: "now a kind of task maps to a model and an effort level. A lookup goes to sonnet with low effort, writing and review to sonnet with medium effort, hard reasoning and security to opus with high effort. Haiku is never used: the loader refuses a table that allows it."
        },
        {
          label: "Measured, not hoped for:",
          body: "pg-route --eval reads the transcripts and reports how many calls follow the table, how many give no effort level, how many still use haiku and how often each route needs a second round of fixes. It suggests changes and never edits the table itself."
        },
        {
          label: "What it cannot do:",
          body: "no hook can switch the model of a call, so the lever is the model and effort written explicitly into each call. The check is on January 18: more than 60 % of calls on the table, none on haiku, fewer than 20 % without an effort level. I do not know the result yet."
        }
      ],
      link: {
        href: REPO_URL + "/blob/main/pg/adr/0027-routing-modeli-i-effort-observe.md",
        text: "Read the decision record →"
      }
    },
    {
      id: "proportionality",
      part: 3,
      title: "Proportionality: fewer blocks for the same safety",
      lead: "Version 1.8.0. For weeks, every risk I noticed got a new gate. Then the gate log showed the cost: some gates stopped my normal work far more often than they caught a mistake. So one rule now sits above the others: no incident, no new block.",
      figure: "calib",
      items: [
        {
          label: "New checks start by watching:",
          body: "a new gate only observes and logs what it would have blocked. It may block only after a real incident, and changes to PG reach new repositories through the template, while old project repositories are read-only for agents unless I ask."
        },
        {
          label: "Routines look only at live work:",
          body: "a script reads GitHub history and keeps repositories with real work in the last 30 days, ignoring days when PG swept the whole fleet, the same change rolled out everywhere, and dependency bots. On December 5 that was 15 of 58."
        },
        {
          label: "Cleaner numbers:",
          body: "test runs used to write into the same log as real work and inflated the counts I calibrate with. Tests now write to their own log, and the weekly health check counts their traces separately."
        },
        {
          label: "Reviewed before release:",
          body: "several rounds of independent reviewers. Among other things they caught that one GitHub hiccup could silently cost a month of vulnerability checks, and that an empty answer from GitHub would look like a quiet month; both now end as a visible failure."
        }
      ]
    },
    {
      id: "where-improving-stops",
      part: 3,
      title: "Where improving stops",
      lead: "On October 14 I decided that PG is complete for now. Not because nothing could be added, but because adding more had started to cost more than it protected.",
      figure: "limits",
      items: [
        {
          label: "The signal that showed it:",
          body: "a rewrite of the command guard's shell parser went through nine rounds of AI review. Every round found new edge cases, and none of them had ever happened in real work. That is an asymptote: effort grows, protection does not. The parser was closed, and the guard that runs today stays as it is."
        },
        {
          label: "What the guard is for:",
          body: "agent mistakes and instructions smuggled in from outside. Not a deliberate attacker: that fight cannot be won with text rules, since writing a script to a file and running it bypasses any parser. Naming the threat model ended the parser debate in one sentence."
        },
        {
          label: "What maintenance mode means:",
          body: "PG changes only after an incident that slipped through, when a tool or model update breaks a hook, or when I ask. On November 15 I switched the health-check script back on as a weekly system timer that calls no model, while its old routine stays off with the others; no new mechanism is added for its own sake. The quality of the work should come from the checks that exist, not from the number of checks."
        }
      ]
    },
    /* ── Part 5: trust and operations ── */
    {
      id: "status",
      part: 4,
      title: "VERIFIED · UNVERIFIED · FAILED: the word that stops the AI telling you what you want to hear",
      lead: "Every substantive report ends with one of three words. It is the smallest part of the system and the easiest to take elsewhere, especially to Claude Desktop, where the prompt is the only protection.",
      items: [
        {
          label: "VERIFIED:",
          body: "the claim comes with its proof, quoted rather than described: the command and its exit code, the HTTP status, the line of test output, the diff, the path to a screenshot."
        },
        {
          label: "UNVERIFIED:",
          body: "the work is done but the proof is missing. The report says what is missing, how to check it and what would change the conclusion. A report with no status word counts as UNVERIFIED."
        },
        {
          label: "FAILED / BLOCKED:",
          body: "what happened, word for word, without softening. Anything blocking the work (missing access, a decision, data, a secret or a broken tool) goes in the first line, never at the end."
        },
        {
          label: "Why it exists:",
          body: "when a user pushes back with a wrong claim, models in published studies give in about 58 % of the time, and in one benchmark agents predicted 61–77 % success while achieving 22–35 %. The status word forces every claim to show evidence or admit it has none, and “are you sure?” makes the model re-check the evidence instead of politely changing its answer."
        },
        {
          label: "In Claude Desktop and scheduled tasks:",
          body: "every background prompt gets a seven-line verification block: do not assume the prompt is true; you may refuse and report failure; restate claims as neutral questions; no success without evidence; attack your own result before reporting; re-check when challenged; end with the status word. The block is in the repository, ready to paste."
        }
      ]
    },
    {
      id: "vault",
      part: 4,
      title: "Passwords and keys the AI never sees",
      figure: "vault",
      items: [
        {
          label: "A vault on my own hardware:",
          body: "193 API keys, tokens and logins live in a self-hosted vault. A bridge passes a value straight into the process that needs it, as an environment variable, so it never appears in the chat, the code or the logs. The command guard blocks a secret typed into a command, and the scans at commit time and in CI keep it that way."
        }
      ]
    },
    {
      id: "export-leak",
      part: 4,
      title: "A leak in a public pull request, and an exporter that now fails closed",
      lead: "The public repository is built by a script that copies my private system and strips private data. On December 18 a pull request built by that script carried private disk paths and the name of a private project.",
      items: [
        {
          label: "What happened:",
          body: "the script's list of forbidden words knew names of people and firms, but not my disk paths or project names, so its own check reported zero problems. The pull request was closed without merging; none of it reached the main branch."
        },
        {
          label: "What changed:",
          body: "the exporter now replaces my paths and project names in every spelling it knows, and a separate list of project names stops the whole export if any spelling is left. It fails closed: when in doubt, nothing goes out. The live file of coordinator lessons, which names clients, no longer goes out at all; the repository keeps a reviewed copy."
        },
        {
          label: "The scar:",
          body: "the failure is a row in the register like every other one. A follow-up fix the same evening stopped the new rule from rewriting an ordinary word in a data file, a mistake the public CI caught."
        }
      ]
    },
    {
      id: "routines",
      part: 4,
      title: "Routines: the part that runs while nobody is typing",
      lead: "Script first, model only when the script finds something. Anything that could find itself work is off by design.",
      figure: "cadence",
      items: [
        {
          label: "Why they are off:",
          body: "after the move to a new computer on October 3, most routines started in a folder the app no longer trusts, and the rest stopped at a permission prompt nobody was there to answer. None did real work, so all are switched off until the setup is fixed. Three come back: the pull request review, the weekly health check and the vulnerability watch. Three that only work on PG itself stay off."
        },
        {
          label: "Pull request review (weekdays):",
          body: "reviews open pull requests in the active repositories the way a senior engineer would. Mechanical fixes land as separate commits with proof; design and security findings stay as comments for me."
        },
        {
          label: "Health check (weekly system timer, switched on November 15):",
          body: "script checks that the quality system is still wired in: hooks registered, gates still blocking, which escape hatches were used, and which routine started but never finished. A failed or interrupted run of any routine is red."
        },
        {
          label: "Vulnerability watch (monthly):",
          body: "a script reads GitHub's own vulnerability alerts (on in 44 of 58 repositories) and audits the lockfile. It tells “no scan” from “no findings”, so an empty or failed read never counts as a quiet month. Fixes are patch or minor updates, always as pull requests with evidence."
        }
      ]
    },
    {
      id: "fleet",
      part: 4,
      title: "58 repositories, and the 15 that are alive",
      lead: "Most of my projects are finished. PG still guards all of them, but the routines spend their time only where work is happening.",
      figure: "waffle"
    },
    {
      id: "memory",
      part: 4,
      title: "Memory, measurement and the retrospective that rebuilt the system",
      items: [
        {
          label: "Persistent memory:",
          body: "a local base of more than 3,100 notes; the relevant part loads at the start of every session, and each session writes a note when it ends, so the next one starts from a checkpoint instead of from scratch. One honest gap: sessions started in a temporary workspace do not always leave a transcript for that note, and the health check flags it."
        },
        {
          label: "Telemetry, not feelings:",
          body: "every skipped check is logged with a reason, and scripts mine agent transcripts and git history: corrections per session, repeated tool errors, fixes within a day of the previous commit to the same file, and the files that change most. The numbers decide what becomes a gate."
        },
        {
          label: "The retrospective that mattered:",
          body: "twelve repair loops in one session were traced to their causes, and three had the same defect: the system claimed a check it did not physically have. The answer was structural: every gate got a test proving it blocks, and checking that every rule has a gate became a script."
        },
        {
          label: "The same method, applied to me:",
          body: "my code-reading practice is built like the rest of the system, daily, verified and public: github.com/kamiljan11/code-reading-quest."
        }
      ]
    },
    {
      id: "scale",
      part: 4,
      title: "Does it hold at scale?",
      items: [
        {
          label: "The honest answer:",
          body: "one function is easy. A 200,000-line system with unwritten assumptions about its architecture is where consistency drifts. So the assumptions are written where a script can read them: the architecture document in repositories built from the template has a machine-readable block of layers and forbidden imports, and the push gate blocks a new import cycle or a broken layer. Old cycles only warn, and historical debt is never cleaned up automatically."
        },
        {
          label: "Checking the impact before an edit:",
          body: "a file that more than 40 others import is flagged, and the design step asks who calls this, what else reads this data, and which risk tier the change falls into."
        },
        {
          label: "Readable by a person:",
          body: "the tool index is generated from each tool's own header, and a tool without a description shows up as debt. Every style decision answers one question: can a senior engineer who has never seen the repository run it in 15 minutes, find the place to change in 15 more, and understand why?"
        }
      ]
    },
    {
      id: "many-sessions",
      part: 4,
      title: "Several sessions at once, one coordinator",
      lead: "On November 14 I ran five projects in parallel, each in its own Claude Code session. One more session watched the whole thing and wrote no code itself. It is a protocol and templates, not a platform. Since December 7 it lives in the public repository, in pg/orchestrator.",
      items: [
        {
          label: "Who does what:",
          body: "there is exactly one coordinator. It keeps the task ledger and collects the decisions only I can make. Every project has its own session and its own working copy of the repository, and every file has one writer. The coordinator does not edit project files, does not merge and does not spend money."
        },
        {
          label: "What it does each cycle:",
          body: "it checks that the sessions are alive and that none sits idle with open work when it is not waiting for me. It checks every claim in a report at the source: the state of the pull request, the git history, the file on disk. Every task ever reported must be in one state: done with evidence, in progress with an owner, waiting for me, parked, or dropped with a reason. A row without an owner is a lost task."
        },
        {
          label: "The session report:",
          body: "four lines: done with evidence, in progress, next, parked or dropped with a reason. The last one is mandatory, because that is where quietly dropped tasks show up."
        },
        {
          label: "When to stop:",
          body: "a session with an empty queue runs one fresh-eyes pass. With the full loop, two passes in a row with no serious finding mean further passes add little, and work on that project stops. Not every project gets the same loop or the same threshold: I set them per project before the work starts."
        },
        {
          label: "What the first day taught:",
          body: "19 lessons from the first day, 10 from the three weeks after it and 15 from one night of rendering a film on 15 December, each from a failure I saw. A few of them: three sessions acted as the coordinator at once. A session stopped at 82 % of its context window and nothing restarted it. A lenient verifier hid a failing source: 10 % with it, 36 % with a stricter one. One message from the coordinator started a test run in the background while I was playing a game. A long render failed five times in one night, each time in a different check, and only one of them had been run beforehand. A render filled the shared disk from 40 to 22 GB free in an hour while nobody watched it."
        },
        {
          label: "Changing the method instead of trying again:",
          body: "when the same stage fails a second time, the coordinator stops the retries and asks why this kind of failure reaches the expensive stage at all. First a cheaper check placed before it, then a test of the measuring instrument itself on known-good examples, then a comparison of the setup with the tool's own docs. That night the film's audio was checked only after 30 minutes of rendering on the graphics card; now the same checks run in 6 minutes on the processor before the render starts. Each such fix goes into the lessons in the same turn and becomes an automatic check at the first safe moment. A lesson that never caught anything is dropped."
        },
        {
          label: "What it is not:",
          body: "nothing here is automated: the ledger is a table in a file edited by hand, and I start the coordinator myself. There is no interface, daemon or database, and for now none is planned. It counts as switched on after one day in which no row is left without an owner at any check and no claim reaches me unchecked. I have not measured such a day yet."
        }
      ],
      link: {
        href: REPO_URL + "/tree/main/pg/orchestrator",
        text: "Read the protocol and the 44 lessons →"
      }
    },
    {
      id: "usage-loop",
      part: 4,
      title: "Fixes from use, not from news",
      lead: "For two months I kept adding rules from courses, other people's repositories and my own failures. On 15 November I turned that around: once a week a script works out from the system's own logs which rules are worth changing. It never calls a model, so such a week costs zero tokens.",
      items: [
        {
          label: "Three questions to the logs:",
          body: "which rule has not fired once in six weeks of work, which gate I bypass more often than I obey, and which mistake reviewers keep getting fixed across different repositories. The first is a candidate to remove, the second to relax or repair, the third to turn into an automatic check."
        },
        {
          label: "The first report on real data:",
          body: "eight candidates, of which the report shows at most five a week. I bypassed the change-size gate after a block 14 times out of 14. Within 28 days reviewers got a missing failure-path test fixed 36 times in 14 repositories, a silent fallback 22 times in 9, an unrecorded architecture decision 21 times in 9 and data hardcoded in code 12 times in 8."
        },
        {
          label: "The decision stays with me:",
          body: "the report blocks nothing, removes nothing and changes nothing. Next to a candidate I write “accepted” or “rejected”, and a candidate without a decision comes back the next week. An accepted change then takes the usual route: a branch, a review, my approval."
        },
        {
          label: "New rules only where there was a failure and a gap:",
          body: "the same day I compared the 188 failures recorded by then (185 on November 4) with what the gates actually see, and added detectors where a failure had happened and nothing caught it. Each one starts in observe mode: it records what it would have blocked and blocks nothing. I ran them against history. The rule for commands that delete Docker volumes: 0 hits in about 5,300 commands. Bulk permission grants in migrations: 2 files out of 2,964. I threw one detector out after review, because today it had nothing to detect."
        },
        {
          label: "What is not there yet:",
          body: "the loop and the detectors were merged on November 15 and the weekly run is switched on. The report cannot point at dead rules yet, because it needs six weeks of weekly snapshots and has only the first. Whether the system really improves just from being used will show after a few weeks of decisions. Today I do not know."
        }
      ]
    },
    /* ── Part 6: history and use ── */
    {
      id: "history",
      part: 5,
      title: "Nineteen versions in 98 days",
      lead: "Each release answered something real: an audit, a comparison with other projects, a failure, or friction in my own work. The details of every version are in the public changelog.",
      figure: "versions",
      items: [
        {
          label: "Compared with 35 open-source projects (September 26):",
          body: "agents went through 35 public repositories with a similar idea and the comparison produced a plan of 23 items, each with a file and line. The design of the changes was reviewed for security before any code, and every new guard rule was replayed against real commands from my transcripts before it could block anything."
        },
        {
          label: "Six patches in one day (September 28):",
          body: "the stop gate trusted test output instead of exit codes, so a broken test setup could pass as “skipped”. Since version 1.2.2 a verdict comes only from the exit code."
        },
        {
          label: "Three weeks in maintenance mode (November 4):",
          body: "1.9.0 collects what changed under the maintenance rule: the gates measure themselves, larger changes get a plan before code, more languages are checked after every edit, and what the agent sends after reading outside content is logged. Most of it runs in observe mode: it counts, it does not block."
        },
        {
          label: "What the system really uses (November 17):",
          body: "1.10.0 adds a ledger that checks which sources the system actually reads, the process map kept as data, a weekly loop that proposes rule changes from logs that already exist, and an installer that can be run again without damage."
        },
        {
          label: "Six known failures, six checks (December 5):",
          body: "the December export answers six ways an AI agent fails: a catalogue rebuilt from part of a folder, made-up links, a rewrite that silently drops text, a work stream closed without two clean review rounds, banned characters in texts for people, and giving in under pressure without new evidence. It also adds a card for every step of an execution plan and a queue for the decisions the weekly loop prepares. The new hooks only log or remind and block nothing; the rest are tools run when needed."
        },
        {
          label: "The whole system in the open (December 7):",
          body: "1.11.0 adds the parts that until then lived only on my laptop: the coordinator protocol for several sessions at once with its 29 lessons, the single-use virtual machine that runs pull request checks of private repositories on the laptop, and the check that stops a push which would spend paid GitHub minutes. It also adds a colour skill built on Sanzo Wada's dictionary of colour combinations."
        },
        {
          label: "Model choice, scars and a safer export (December 18):",
          body: "1.12.0 routes every subagent call by one table of model and effort, finds recurring review findings missing from the register with a tool, and makes the exporter that builds the public repository fail closed after a pull request with private paths was closed unmerged."
        }
      ]
    },
    {
      id: "install",
      part: 5,
      title: "Install it yourself",
      lead: "The whole system is a public repository, cleaned of private data. You need Node 20+, git and Claude Code.",
      figure: "install",
      code: [
        "git clone " + REPO_URL + ".git",
        "node install.mjs --dry-run   # shows the plan, touches nothing",
        "node install.mjs --yes       # copies into ~/.claude, merges hooks, appends the CLAUDE.md block, wires git hooks"
      ],
      items: [
        {
          label: "What the installer promises:",
          body: "without --force it does not overwrite a file you changed (the other version lands next to yours; with --force it makes a backup first), merges your settings instead of replacing them, and adds its rules between markers so an update replaces only that block. Git hooks are optional. It ends with a self-test, and the green output is the proof, not the installer's word."
        },
        {
          label: "What the public export contains (December 7):",
          body: "16 hooks, 3 git gates, 83 zero-token tools with 79 test suites, 9 reviewer departments, the doctrine with 211 scars, a repository template with CI and parsed boundary blocks, routine definitions for both tools, 21 skills, the coordinator protocol, the CI virtual machine, an uninstaller, and docs with the diagrams from this page: 615 files."
        },
        {
          label: "Language:",
          body: "the working rules have a full English version (PG_LANG=en, set from your system language), and every block message has an English line with its escape hatch. The doctrine and reviewer checklists are still in Polish (the model reads them fine); the README is in both."
        }
      ],
      link: { href: REPO_URL, text: "Open the repository →" }
    },
    {
      id: "honest-limits",
      part: 5,
      title: "Honest limits",
      paragraphs: [
        "I use foundation models through their providers; I do not train them. Reliability is proven at the scale of one owner and dozens of repositories, not a large company. Reviewer departments cost tokens (roughly four times one review at T2 and eight to ten at T3), which is why the free script checks run first. Merging without my phrase rests on one model's review, a probabilistic proof. Some gates depend on a repository having what they check and skip with a logged reason when it does not.",
        "Two parts are designed but not yet exercised: the release pipeline has had no drill on a live project, and the routines are off until their setup is fixed. The guard stops mistakes, not a determined attacker. The point of this page is not that nothing can go wrong. It is that the ways AI work goes wrong are engineered against in the open, and that I know where adding more rules stops paying."
      ]
    },
    ...tellSectionsEn
  ],
  figures: {
    arch: {
      kamil: "KAMIL",
      kamilSub: "spec · architecture · review · deploy",
      code: "Claude Code",
      codeSub1: "code · CI · production",
      codeSub2: "GitHub · browser · mail via MCP",
      cowork: "Claude Desktop (Cowork)",
      coworkSub1: "mail · documents · research",
      coworkSub2: "outreach · design · ops",
      shared: "same rules · same memory",
      vault: "VAULT",
      vaultSub: "193 secrets",
      vaultNote1: "keys go to the process,",
      vaultNote2: "never to the chat",
      memory: "MEMORY",
      memorySub: "3,100+ notes",
      memoryNote1: "loaded at session start,",
      memoryNote2: "sessions self-document",
      gates: "PG · GATES",
      gatesList: "prompt · edit · command · stop · commit · push · CI · review · production proof",
      projects: "EVERY PROJECT",
      projectsSub: "58 repositories: apps, websites, automations",
      caption: "PG is a meta layer: the same gates sit under every project, whichever it is. I set the direction; proof comes back up."
    },
    mind: {
      center: "HIGHER MIND",
      centerSub: "PG · PROMPT-GUARD",
      branches: [
        {
          title: "Prompt layer",
          leaves: ["protocol on every prompt", "compressed reports", "skill router"]
        },
        {
          title: "Event hooks",
          leaves: ["edit → lint + types", "command guard", "stop gate: tier from diff"]
        },
        {
          title: "Git gates",
          leaves: [
            "secrets · base freshness",
            "deps · duplicates · TODOs",
            "SQL lint · boundaries"
          ]
        },
        {
          title: "Reviewer departments",
          leaves: [
            "code · security · data · ops",
            "ux · product · qa",
            "verifier · devil's advocate"
          ]
        },
        { title: "Doctrine", leaves: ["design before code", "“done” per risk tier", "211 scars"] },
        {
          title: "Repo template",
          leaves: ["CI + mutation testing", "parsed boundaries", "QA matrix · privacy · runbook"]
        },
        {
          title: "Routines",
          leaves: [
            "PR reviewer · health check",
            "vulnerability watch",
            "paused until setup is fixed"
          ]
        },
        {
          title: "Self-tests",
          leaves: ["every gate has a test", "rule → gate coverage", "health audit"]
        }
      ],
      caption: "Eight parts, one rule: nothing important exists only as written text. Every rule has an automatic check."
    },
    pipe: {
      stages: [
        "prompt",
        "edit",
        "command",
        "session end",
        "commit",
        "push",
        "CI",
        "merge",
        "production"
      ],
      gates: [
        "protocol injected",
        "lint + typecheck",
        "guard + no-verify",
        "tier + tests + reviewers",
        "message · secrets · deps · SQL",
        "no main + size + cycles",
        "mutation + secrets",
        "current merge-ref only",
        "200 from real domain"
      ],
      live: "LIVE",
      blocked: "no silent skipping: quality gates pass only with a log entry · risky steps only after a sub-agent review · irreversible steps and the gates themselves only after my “pozwol ALLOW_…” in the chat · a routine pull request merges without my phrase only with proof of review",
      caption: "Nine checkpoints on the path of a change. I make the decisions; the checks make sure nothing is forgotten."
    },
    tiers: {
      costTitle: "review cost",
      rungs: [
        {
          tier: "T0",
          trigger: "docs, copy, styles, assets",
          reviewers: "script checks only",
          cost: 0,
          costLabel: "0 AI tokens"
        },
        {
          tier: "T1",
          trigger: "one isolated component or helper",
          reviewers: "code review recommended",
          cost: 1,
          costLabel: "≈ 1 review"
        },
        {
          tier: "T2",
          trigger: "shared logic, API, dependencies, CI, > 150 lines",
          reviewers: "code + operations (+ UX, + data)",
          cost: 4,
          costLabel: "≈ 4 reviews"
        },
        {
          tier: "T3",
          trigger: "login, permissions, payments, secrets, migrations, cron, > 600 lines",
          reviewers: "code + security + data + operations → verifier",
          cost: 9,
          costLabel: "≈ 8–10 reviews"
        }
      ],
      caption: "The tier comes from the paths and size of the change, never from the prompt. At T3 the strongest model reviews security, and data too when the change touches the schema or migrations."
    },
    exceptions: {
      whoLabel: "who decides",
      windowLabel: "how long",
      examplesLabel: "for example",
      levels: [
        {
          level: "A · the agent",
          who: "the agent fixes the problem or moves on knowingly; every pass is logged with the gate's name",
          window: "one pass, logged",
          examples: "change size, a TODO without an entry, commented-out code, repeated text, module boundaries, commit format",
          tone: "a"
        },
        {
          level: "B · after a review",
          who: "the agent, but only after sub-agents reviewed the exact code and it fixed their findings",
          window: "15 minutes, one command, one repository",
          examples: "deleting files, a hard reset, cleaning the repository, an unknown dependency, a personal-data column",
          tone: "n"
        },
        {
          level: "C · only me",
          who: "me, by typing the phrase in the chat",
          window: "30 minutes, 3 uses (60 minutes and up to 200 uses for work on PG itself)",
          examples: "changes to the gates, push to main, secrets in a commit, weaker CI, force-push, deleting a repository",
          tone: "b"
        }
      ],
      caption: "Level C covers whatever cannot be undone or would switch off other checks. If the agent could approve changes to its own gates, A and B would mean nothing."
    },
    merge: {
      start: "pull request",
      checks: "all checks green on the current merge result",
      autoLabel: "merges on its own",
      phraseLabel: "waits for my phrase",
      branches: [
        { when: "documentation only", needs: "no review needed", auto: true },
        {
          when: "an ordinary code change (T1)",
          needs: "a code review of exactly this diff",
          auto: true
        },
        { when: "shared logic (T2)", needs: "code and operations reviews", auto: true },
        {
          when: "T3, logins, payments, migrations, dependencies, CI, agent instructions",
          needs: "my “pozwol ALLOW_MERGE”",
          auto: false
        }
      ],
      caption: "On since October 4. The review must name the diff by its checksum and is valid for two hours."
    },
    review: {
      orchestrator: "ORCHESTRATOR",
      gates: "SCRIPTS",
      gatesSub: "lint · types · tests · SQL",
      finders: ["code", "security", "data · ops", "ux · product · qa"],
      aggregate: "AGGREGATE",
      aggregateSub: "k-of-n · needs proof",
      verifier: "VERIFIER",
      verifierSub: "reproduce or refute",
      fixer: "FIX + RE-GATE",
      rule: "no chat between agents · a finding without an executed command does not count",
      caption: "Reviewers get only code that passed the scripts. A script merges findings. The verifier hunts for bugs, not confirmations."
    },
    rounds: {
      blockingLabel: "blocking",
      majorLabel: "major",
      rounds: [
        { label: "round 1", blocking: 1, major: 11 },
        { label: "round 2", blocking: 1, major: 13 },
        { label: "round 3", blocking: 0, major: 11 },
        { label: "round 4", blocking: 0, major: 8 },
        { label: "round 5", blocking: 0, major: 9 },
        { label: "round 6", blocking: 0, major: 8 },
        { label: "final checks", blocking: 1, major: 2, final: true }
      ],
      caption: "Release 1.7.0: findings per review round. Rounds 1 to 6 used three or four reviewers; the two final checks of the fixes used two."
    },
    loop: {
      steps: [
        "incident or repeated correction",
        "root cause: five whys",
        "scar + rule id",
        "gate + test that it blocks",
        "a script counts rules without a gate",
        "health audit"
      ],
      caption: "The loop feeds itself: the health audit (a weekly timer, switched on November 15) finds checks that stopped working, and each becomes a new scar."
    },
    matrix: {
      rows: [
        {
          title: "Rows in every design matrix",
          total: "62",
          segments: [
            { label: "system-design areas", value: 37, tone: "a" },
            { label: "tool layers of the stack", value: 25, tone: "n" }
          ]
        },
        {
          title: "Named options in the course, before 1.5.0",
          total: "437",
          unit: "%",
          segments: [
            { label: "PG knew when to choose it", value: 46, tone: "a" },
            { label: "name only", value: 26, tone: "n" },
            { label: "missing", value: 28, tone: "b" }
          ]
        },
        {
          title: "Areas the design process forced a decision in, before 1.5.0",
          total: "37",
          segments: [
            { label: "yes", value: 15, tone: "a" },
            { label: "partly", value: 11, tone: "n" },
            { label: "no", value: 11, tone: "b" }
          ]
        },
        {
          title: "First real run: a client app, October 6",
          total: "37 rows",
          segments: [
            { label: "decision", value: 31, tone: "a" },
            { label: "not applicable", value: 5, tone: "n" },
            { label: "not now, with a signal", value: 1, tone: "b" }
          ]
        }
      ],
      caption: "The audit measured the gap; the matrix closes it by making every area a row that a script checks."
    },
    release: {
      steps: [
        {
          title: "build and tests",
          detail: "the checks every pull request already passes",
          tone: "a"
        },
        {
          title: "probe the preview",
          detail: "automated requests on the paths that must never break",
          tone: "a"
        },
        {
          title: "wait 10 minutes",
          detail: "the new build tested outside live traffic before the domain switches",
          tone: "a"
        },
        { title: "watch 15 minutes", detail: "the live site checked every 30 seconds", tone: "a" }
      ],
      rollback: "three failed checks in a row (about a minute) bring back the last good version, once; after that, a person decides",
      caption: "Designed and reviewed; not yet rehearsed on a live project."
    },
    context: {
      beforeLabel: "before",
      afterLabel: "after",
      rows: [
        {
          label: "Rules added to a follow-up prompt about code",
          before: 4.9,
          after: 0.9,
          beforeText: "4.9 KB",
          afterText: "0.9 KB"
        },
        {
          label: "Memory loaded at session start",
          before: 35,
          after: 25,
          beforeText: "35 KB",
          afterText: "25 KB"
        },
        {
          label: "Weekly limit used per request: 1M window (before) vs 400k (after)",
          before: 2.3,
          after: 1,
          beforeText: "≈ 2.3×",
          afterText: "1×"
        }
      ],
      caption: "Versions 1.4.0 and 1.8.0. Kilobytes measured on the injected text; the window ratio is estimated from my transcripts."
    },
    calib: {
      gateLabel: "gate",
      beforeLabel: "before 1.8.0",
      afterLabel: "since 1.8.0",
      rows: [
        {
          gate: "change size",
          before: "400 source lines",
          after: "1,500; one topic stays together"
        },
        {
          gate: "duplicated text",
          before: "3 times in 2 files",
          after: "6 times in 3 files; seed data ignored"
        },
        {
          gate: "deleting a build cache",
          before: "blocked",
          after: "allowed; .. and links still blocked"
        },
        {
          gate: "lint after an edit",
          before: "every file",
          after: "skips throwaway scripts outside a project"
        },
        {
          gate: "changelog",
          before: "a line in every pull request",
          after: "collected from titles at release"
        },
        { gate: "routines' scope", before: "every repository", after: "active ones: 15 of 58" }
      ],
      caption: "Thresholds recalibrated from the gate log, with test runs filtered out. Each change says how to roll it back."
    },
    limits: {
      triggersTitle: "PG still changes when",
      triggers: [
        {
          label: "an incident slips through:",
          body: "a real failure that a gate should have caught."
        },
        {
          label: "a tool or model changes:",
          body: "an update breaks a hook or changes how the agent behaves."
        },
        { label: "I ask:", body: "a deliberate decision, not a routine finding work for itself." }
      ],
      wallsTitle: "No rule can reach",
      walls: [
        {
          label: "a determined attacker:",
          body: "writing a script to a file and running it beats any text rule; that is the operating system's job."
        },
        {
          label: "the meaning of code:",
          body: "a pattern check cannot tell good logic from bad; that is what review and tests are for."
        },
        {
          label: "a target that becomes the goal:",
          body: "once the count of gates or green runs is the aim, it stops measuring quality."
        }
      ],
      signalTitle: "Stop signal:",
      signal: "two rounds in a row that find only edge cases never seen in real work. The parser rewrite hit it after nine.",
      caption: "Decided on October 14, 2026. The quality of the work should come from the checks that exist, not from their number."
    },
    vault: {
      vault: "VAULT",
      vaultSub: "193 secrets · self-hosted",
      bridge: "BRIDGE",
      bridgeSub: "passes to the process",
      target: "TARGET PROCESS",
      targetSub: "deploy · API call · CI",
      never: ["chat ✕", "code ✕", "logs ✕"],
      caption: "The agent can use a password or key it can never read."
    },
    cadence: {
      status: "Status on November 15: PG routines switched off until their setup is fixed; the health check runs as a system timer instead.",
      rows: [
        { name: "Pull request review", dots: 5, freq: "weekdays · returns" },
        { name: "Health check", dots: 1, freq: "weekly · timer since Nov 15" },
        { name: "Vulnerability watch", dots: 1, freq: "monthly · returns" },
        { name: "Reviewer calibration", dots: 1, freq: "monthly · stays off" },
        { name: "Look at similar projects", dots: 1, freq: "monthly · stays off" },
        { name: "Model line-up check", dots: 1, freq: "monthly · stays off" },
        { name: "Repository clean-up", dots: 0, freq: "manual only", manual: true }
      ],
      caption: "Dots show the planned cadence. The three that stay off only work on PG itself, which is in maintenance mode."
    },
    waffle: {
      groups: [
        { label: "active in the last 30 days", count: 15, tone: "a" },
        { label: "finished or resting", count: 42, tone: "n" },
        { label: "never checked by routines", count: 1, tone: "b" }
      ],
      facts: [
        { n: "36", label: "with branch protection, 32 of them strict" },
        { n: "44", label: "with GitHub vulnerability alerts on" }
      ],
      caption: "One square per repository, counted from GitHub on December 5, 2026."
    },
    versions: {
      ticks: [
        { day: 0, label: "Sep 12" },
        { day: 19, label: "Oct 1" },
        { day: 32, label: "Oct 14" },
        { day: 66, label: "Nov 17" },
        { day: 86, label: "Dec 7" },
        { day: 97, label: "Dec 18" }
      ],
      points: [
        { v: "1.0.0", date: "Sep 12", day: 0, theme: "first public export of Prompt-Guard" },
        {
          v: "1.1.0",
          date: "Sep 13",
          day: 1,
          theme: "full English protocol, bilingual block messages"
        },
        {
          v: "1.2.0",
          date: "Sep 27",
          day: 15,
          theme: "rebuilt after comparing 35 open-source projects",
          explainId: "compare"
        },
        {
          v: "1.2.1–1.2.6",
          date: "Sep 28",
          day: 16,
          patches: 6,
          explainId: "patches",
          theme: "six fixes: test verdicts only from exit codes"
        },
        { v: "1.3.0", date: "Oct 5", day: 23, theme: "pull requests merge with proof of review" },
        { v: "1.4.0", date: "Oct 5", day: 23, theme: "the same rules for a smaller context bill" },
        { v: "1.5.0", date: "Oct 6", day: 24, theme: "a row for every system-design area" },
        {
          v: "1.6.0",
          date: "Oct 10",
          day: 28,
          theme: "extensions under guard, every layer of the stack"
        },
        {
          v: "1.7.0",
          date: "Oct 11",
          day: 29,
          theme: "architecture that stays decided, release pipeline"
        },
        { v: "1.8.0", date: "Oct 14", day: 32, theme: "proportionality, then maintenance mode" },
        { v: "1.9.0", date: "Nov 4", day: 53, theme: "measurement in maintenance mode" },
        { v: "1.10.0", date: "Nov 17", day: 66, theme: "which sources the system really uses" },
        {
          v: "1.11.0",
          date: "Dec 7",
          day: 86,
          theme: "the coordinator and the CI virtual machine in the open"
        },
        {
          v: "1.12.0",
          date: "Dec 18",
          day: 97,
          theme: "model choice by table, scars by tool, safer export"
        }
      ],
      caption: "The strip has one cell per day; a filled cell is a release, and a number means several that day."
    },
    ideas: {
      rows: [
        {
          idea: "Checks, not written rules",
          before: "a rule written as text, which an agent can forget",
          after: "a gate that runs by itself, with a test proving it blocks",
          why: "with the rule only written down, 79 % of commits still went straight to the main branch"
        },
        {
          idea: "Every failure becomes a check",
          before: "a mistake, then a promise to be more careful",
          after: "a scar written down with its cause, then a new gate or checklist item",
          why: "211 real failures are catalogued as scars, and every checklist item cites an incident or a source"
        },
        {
          idea: "Proof, not claims",
          before: "“done”, because the agent says so",
          after: "a command ran, its result was checked, and the report ends with VERIFIED, UNVERIFIED or FAILED",
          why: "in one benchmark 75.8 % of the failures of self-assessing coding agents were reported as success"
        }
      ],
      beforeLabel: "Instead of",
      afterLabel: "Now",
      whyLabel: "Why",
      caption: "Each idea swaps a habit for a mechanism; the reason is a measured number, not a preference."
    },
    guards: {
      core: "THE RULES",
      coreSub: "hooks, git gates, settings and gate tools",
      guardsTitle: "What stops them being switched off",
      guards: [
        {
          label: "Seal:",
          body: "checksums on the control layer; a change outside a window I opened shows up at the next session and in the health audit"
        },
        {
          label: "Extensions:",
          body: "installing, enabling or updating a mod needs my phrase; turning one off is always allowed"
        },
        {
          label: "Database target:",
          body: "destructive SQL is blocked unless the target is provably on my machine"
        },
        {
          label: "Patches:",
          body: "patching or unpacking an archive is blocked in PG's folder and every folder above it"
        }
      ],
      outer: "The operating system's sandbox:",
      outerSub: "the line against an agent determined to get around the guard. PG does not claim to hold it.",
      caption: "Built against mistakes and instructions smuggled in from outside, not against a determined agent."
    },
    install: {
      steps: [
        {
          title: "copy the repository",
          detail: "git clone; needs Node 20+, git and Claude Code",
          tone: "a"
        },
        { title: "dry run", detail: "shows the plan and touches nothing", tone: "a" },
        {
          title: "install",
          detail: "copies into ~/.claude and without --force does not overwrite a file you changed",
          tone: "a"
        },
        {
          title: "self-test, by itself",
          detail: "the installer ends with it; the green output is the proof, not its word",
          tone: "a"
        }
      ],
      rollback: "an uninstaller comes in the same repository",
      caption: "The public export of December 7: 615 files, cleaned of private data."
    }
  },
  explain: explainEn,
  explainUi: explainUiEn,
  colophon: "This page went through the process it describes: an agent drafted it, it passed the gates above and an AI review, and I reviewed and published it. The numbers came from commands run on the day it shipped, not from memory."
};
const explainUiPl = {
  hint: "Wskaż albo dotknij dowolny element rysunku, albo wybierz go poniżej, żeby zobaczyć, co robi, prostymi słowami.",
  pick: "Elementy tego rysunku",
  close: "Ukryj"
};
const explainPl = {
  arch: [
    {
      id: "kamil",
      term: "Człowiek za sterami",
      body: "Ja. Opisuję, co ma powstać, wybieram architekturę, czytam wyniki recenzji i decyduję o wdrożeniu. AI pisze kod, jak ekipa budowlana pracująca według planu, a architekt sam odbiera gotowy dom."
    },
    {
      id: "code",
      term: "AI piszące kod",
      body: "Claude Code to asystent AI uruchamiany w terminalu. Pisze i zmienia programy, odpala testy i wypuszcza je na produkcję. Przez złącza (MCP) korzysta też z GitHuba, przeglądarki i poczty."
    },
    {
      id: "cowork",
      term: "AI do pracy biurowej",
      body: "Claude Desktop (Cowork) to ten sam model w roli biurowego pomocnika: pisze maile i dokumenty, szuka informacji, przygotowuje kontakt z klientami i projekty graficzne. Obowiązują go te same reguły i czyta tę samą pamięć."
    },
    {
      id: "vault",
      term: "Sejf na hasła",
      body: "193 hasła i klucze API (kody, którymi programy się ze sobą dogadują) leżą w jednym miejscu. Program dostaje klucz tylko w chwili, gdy go potrzebuje, jak od recepcjonisty klucz do pokoju. W czacie klucz nie pojawia się nigdy."
    },
    {
      id: "memory",
      term: "Wspólny notatnik",
      body: "Ponad 3100 notatek, które AI czyta na początku sesji, żeby pamiętać decyzje sprzed tygodni. Po sesji samo dopisuje krótkie podsumowanie, jak dziennik zmiany w fabryce."
    },
    {
      id: "gates",
      term: "Automatyczne punkty kontroli",
      body: "PG, czyli system jakości, to rząd kontroli na drodze każdej zmiany: polecenie, edycja, komenda, koniec sesji, commit (zapis zmiany), push (wysłanie na GitHuba), CI (automatyczne testy), recenzja i dowód z działającej strony. Jak kontrola na lotnisku: nie pyta, kim jesteś."
    },
    {
      id: "projects",
      term: "Wszystkie 58 projektów",
      body: "58 repozytoriów (folderów z kodem pod kontrolą wersji): aplikacje, strony i automatyzacje. Te same kontrole obejmują sklep klienta i małe narzędzie, więc jakość nie zależy od tego, który to projekt."
    }
  ],
  mind: [
    {
      id: "center",
      term: "Cały system jakości",
      body: "Wyższy Umysł, czyli PG (Prompt-Guard), to zestaw automatycznych kontroli wokół AI piszącego kod. Zaczął się od listy zasad dopisywanych do każdego polecenia, a urósł do ośmiu części. Myśl przewodnia: o regule, którą się tylko zamierza stosować, łatwo zapomnieć. Kontrola uruchamiana sama nie zapomina."
    },
    {
      id: "branch-0",
      term: "Zasady przy każdym poleceniu",
      body: "Do każdego niebanalnego polecenia AI dostaje krótki protokół: pytaj, gdy coś jest niejasne, sprawdzaj przed twierdzeniem, mów „gotowe” tylko z dowodem. Raporty są zwięzłe, a zadanie trafia do właściwej gotowej umiejętności. Jak lista kontrolna pilota, wręczana automatycznie."
    },
    {
      id: "branch-1",
      term: "Wyzwalacze przy każdej czynności",
      body: "Małe programy uruchamiane w ustalonych momentach. Po każdej edycji jeden sprawdza kod pod kątem błędów, przed każdą komendą drugi blokuje groźne, np. kasowanie historii, a na końcu sesji trzeci ocenia, jak ryzykowna była zmiana."
    },
    {
      id: "branch-2",
      term: "Kontrole przy zapisie kodu",
      body: "Git to księga historii kodu. Gdy zmiany są zapisywane lub wysyłane na serwer, kontrole szukają wycieku haseł, nieaktualnej bazy, wymyślonych bibliotek, porzuconych notatek TODO i błędnego kodu bazy danych. Biblioteka musi naprawdę istnieć, więc literówka nie wpuści podróbki."
    },
    {
      id: "branch-3",
      term: "Recenzenci specjaliści",
      body: "Kilku recenzentów AI, każdy od jednej dziedziny (kod, bezpieczeństwo, dane, utrzymanie, ekrany, produkt, testy), czyta zmianę niezależnie. Do tego weryfikator, który próbuje obalić ich uwagi, i adwokat diabła broniący tezy przeciwnej. Jak umowa czytana osobno przez prawnika i księgową."
    },
    {
      id: "branch-4",
      term: "Spisane zasady",
      body: "Krótkie dokumenty czytane wtedy, gdy są potrzebne: projekt przed kodem, co znaczy „gotowe” przy danym poziomie ryzyka, oraz 211 „blizn”, czyli prawdziwe porażki z przeszłości. Każda reguła wskazuje błąd, z którego powstała."
    },
    {
      id: "branch-5",
      term: "Zestaw startowy projektu",
      body: "Każdy nowy projekt dostaje gotowy zestaw: automatyczne testy, testy mutacyjne (celowe psucie kodu, by sprawdzić, czy testy to zauważą), spisane granice między częściami kodu, listę testów, notatki o prywatności i instrukcję utrzymania. Bezpieczeństwa nie dokleja się na końcu."
    },
    {
      id: "branch-6",
      term: "Zadania cykliczne",
      body: "Prace uruchamiane z zegara, gdy nikt nic nie pisze: przegląd otwartych pull requestów (propozycji zmian), kontrola zdrowia systemu i nadzór nad znanymi lukami w bezpieczeństwie. Teraz wszystkie są wyłączone do czasu naprawy ustawień."
    },
    {
      id: "branch-7",
      term: "System testuje sam siebie",
      body: "Każda kontrola ma test dowodzący, że naprawdę blokuje swój przypadek. Skrypt sprawdza, czy do każdej spisanej reguły jest kontrola, a audyt zdrowia (cotygodniowy zegar, włączony 15 listopada) szuka tych, które przestały działać. Jak przycisk testowy w czujniku dymu."
    }
  ],
  pipe: [
    {
      id: "stage-0",
      term: "Twoje polecenie",
      body: "Zadanie trafia do AI razem z dołączonym protokołem: pytaj, gdy niejasne, sprawdzaj przed twierdzeniem, kończ tylko z dowodem. Dodaje się go automatycznie, więc AI nie może o nim „zapomnieć”. Jak lista kontrolna przed startem samolotu."
    },
    {
      id: "stage-1",
      term: "Każda edycja sprawdzana",
      body: "Po każdym pliku, który AI zmieni, kod jest przeglądany pod kątem błędów (lint) i błędów typów, czyli elementów, które do siebie nie pasują. Błędy wracają od razu do AI, jak korektor zaznaczający każdy akapit."
    },
    {
      id: "stage-2",
      term: "Komendy pod kontrolą",
      body: "Zanim AI wykona komendę w terminalu, czyta ją strażnik. Blokuje pominięcie kontroli (przełącznik no-verify), wymuszone nadpisanie historii, kasowanie folderów i ślepe pobieranie skryptów do uruchomienia. Jak bramka na lotnisku: liczy się tylko zawartość bagażu."
    },
    {
      id: "stage-3",
      term: "Kontrola końca sesji",
      body: "Gdy AI chce skończyć, automatyczna kontrola (bramka) mierzy ryzyko zmiany i odpala testy. Przy średnim i wysokim ryzyku nie zamknie sesji, dopóki nie przejrzą jej recenzenci. Jak brygadzista, który przed końcem zmiany obchodzi halę."
    },
    {
      id: "stage-4",
      term: "Kontrola przy zapisie",
      body: "Commit zapisuje zmianę w historii. W tej chwili sprawdzany jest opis zmiany, sekrety (wycieki haseł), nowe biblioteki i kod bazy danych. Jak sprawdzanie dokumentów tuż przed wejściem na pokład."
    },
    {
      id: "stage-5",
      term: "Kontrola przy wysyłce",
      body: "Push wysyła kod na serwer. Blokowane jest wysłanie prosto do głównej wersji, zbyt duże zmiany i cykle zależności, czyli sytuacje, gdy części programu zależą od siebie nawzajem w kółko."
    },
    {
      id: "stage-6",
      term: "Automatyczne testy",
      body: "CI to robot, który buduje i testuje zmianę na czystej maszynie. Odpala też testy mutacyjne, czyli celowo psuje kod, żeby zobaczyć, czy testy to wychwycą, i jeszcze raz skanuje w poszukiwaniu sekretów."
    },
    {
      id: "stage-7",
      term: "Dołączenie do głównej wersji",
      body: "Merge dodaje zmianę do głównego kodu. Skrypt scala tylko wtedy, gdy kontrole przeszły na aktualnym wyniku scalenia, a nie na stanie sprzed czyjejś innej zmiany. Zielone CI na starym wyniku kiedyś zepsuło główną wersję."
    },
    {
      id: "stage-8",
      term: "Dowód z żywej strony",
      body: "Po wdrożeniu skrypt odpytuje prawdziwy adres produkcyjny i oczekuje kodu 200, czyli „w porządku”. Sam udany build nie wystarcza. Jak telefon do restauracji z pytaniem, czy jest otwarta, zamiast czytania szyldu."
    },
    {
      id: "live",
      term: "Na żywo",
      body: "Zmiana działa u prawdziwych użytkowników. Pasek pod ścieżką mówi, kto może ominąć kontrolę: nikt po cichu. Ryzykowne kroki wymagają recenzji osobnych recenzentów AI, a nieodwracalne mojej frazy wpisanej w czacie."
    }
  ],
  review: [
    {
      id: "orchestrator",
      term: "Dyrygent recenzji",
      body: "Główna sesja uruchamia recenzję: ocenia ryzyko zmiany, wysyła kod recenzentom i zbiera wyniki. Recenzenci nie rozmawiają ze sobą ani nie spierają się z dyrygentem. Każdy pracuje sam."
    },
    {
      id: "gates",
      term: "Najpierw skrypty",
      body: "Tanie skrypty sprawdzają lint, typy, testy i SQL, zanim ruszy pierwszy recenzent AI. Recenzenci widzą tylko kod, który już przeszedł, więc tracą czas na prawdziwe problemy, nie na literówki. Jak sprawdzanie pisowni przed redaktorem."
    },
    {
      id: "finder-0",
      term: "Recenzent kodu",
      body: "Czyta zmianę pod kątem czytelności, poprawności, testów i logowania. Pracuje tylko do odczytu, zaczyna z pustą pamięcią i każdą uwagę musi poprzeć komendą, którą naprawdę uruchomił. Jak kolega, który nie słyszał wcześniejszej dyskusji."
    },
    {
      id: "finder-1",
      term: "Recenzent bezpieczeństwa",
      body: "Szuka dróg włamania i wycieku danych: dziur w logowaniu, sytuacji, w której jeden klient widzi dane drugiego, odsłoniętych sekretów i błędów w płatnościach. Używany przy zmianach wysokiego ryzyka. Jak ślusarz sprawdzający wszystkie drzwi nowego budynku."
    },
    {
      id: "finder-2",
      term: "Recenzenci bazy i utrzymania",
      body: "Dział danych sprawdza zmiany w bazie: strukturę, indeksy i bezpieczne cofnięcie. Dział utrzymania patrzy na wdrożenie: limity czasu, ponawianie, logi i sposób wycofania wydania. Jak elektryk i hydraulik oglądający ten sam budynek."
    },
    {
      id: "finder-3",
      term: "Recenzenci od strony użytkownika",
      body: "UX sprawdza ekrany, języki, dostępność i telefon. Produkt pyta, czy zmiana rozwiązuje nazwany problem i czy obca osoba mogłaby ją przejąć. QA uruchamia aplikację i klika, jak prawdziwy klient."
    },
    {
      id: "aggregate",
      term: "Uwagi łączy skrypt",
      body: "Zwykły skrypt, nie AI, łączy raporty. Uwaga blokuje zmianę tylko wtedy, gdy znalazło ją niezależnie dość recenzentów albo gdy odtworzy ją weryfikator. Uwaga bez wykonanej komendy jako dowodu odpada."
    },
    {
      id: "verifier",
      term: "Weryfikator sceptyk",
      body: "Świeże AI, którego jedynym zadaniem jest obalać uwagi. Powtarza komendę z każdej z nich i orzeka: odtworzone albo nie. Szuka błędów w raportach, nie potwierdzeń, co chroni przed sytuacją, gdy wszyscy zgadzają się bez powodu."
    },
    {
      id: "fixer",
      term: "Poprawka i kontrola od nowa",
      body: "Główna sesja naprawia to, co się potwierdziło, i skrypty ruszają od początku. Recenzja kończy się wtedy, gdy bramki przechodzą na poprawionym kodzie, a nie wtedy, gdy skończy się naprawianie."
    }
  ],
  loop: [
    {
      id: "step-0",
      term: "Coś idzie źle",
      body: "Zdarza się prawdziwy incydent albo tę samą korektę trzeba zrobić drugi raz. To uruchamia pętlę. Przykład: kontrola przed wysłaniem kodu przez sześć dni nie działała i nikt tego nie zauważył."
    },
    {
      id: "step-1",
      term: "Szukanie prawdziwej przyczyny",
      body: "Pytam „dlaczego” pięć razy, żeby zejść pod objaw. W przykładzie z wysyłką kontrola nie działała, bo wcześniejsza linijka zużyła jej dane wejściowe, a kontrola zdrowia sprawdzała tylko, czy plik istnieje."
    },
    {
      id: "step-2",
      term: "Zapisanie blizny",
      body: "Porażka trafia do rejestru jako „blizna” z numerem: co się stało, jaki jest dowód i jaką regułę wywołała. Jest ich 211. Każda reguła niesie numer błędu, z którego powstała, więc nikt nie musi zgadywać, po co istnieje."
    },
    {
      id: "step-3",
      term: "Kontrola i test",
      body: "Powstaje kontrola łapiąca dokładnie ten przypadek oraz test dowodzący, że ona blokuje. Kontroli bez takiego testu nie ufam, bo zielony wynik może oznaczać zepsuty alarm."
    },
    {
      id: "step-4",
      term: "Każda reguła ma kontrolę",
      body: "Skrypt porównuje spisane reguły z istniejącymi kontrolami. Reguła, która istnieje tylko jako tekst, oblewa audyt. Dzięki temu zasady nie wracają do dobrych chęci."
    },
    {
      id: "step-5",
      term: "Cotygodniowy audyt",
      body: "Raz w tygodniu system sprawdza sam siebie: czy kontrole nadal się odpalają, czy nie ma cichych pominięć. Wszystko, co przestało działać, staje się nowym incydentem w kroku pierwszym, więc pętla napędza się sama. Na razie jest wstrzymana."
    }
  ],
  vault: [
    {
      id: "vault",
      term: "Własny sejf na hasła",
      body: "193 hasła i klucze leżą na moim własnym serwerze, nie w cudzej chmurze. AI nie może ich przeglądać."
    },
    {
      id: "bridge",
      term: "Pośrednik z sejfu",
      body: "Gdy zadanie wymaga klucza, pośrednik bierze go z sejfu i podaje prosto temu jednemu programowi, który go potrzebuje. Jak paczka podana przez okienko: AI widzi, że przyszła, ale nigdy jej nie trzyma."
    },
    {
      id: "target",
      term: "Program używający klucza",
      body: "Wdrożenie, wywołanie API albo uruchomienie CI dostaje klucz jako ukryte ustawienie (zmienną środowiskową), używa go i się kończy. Klucz istnieje tylko wewnątrz tego procesu, dopóki działa."
    },
    {
      id: "never",
      term: "Gdzie klucza nie ma",
      body: "Klucz nie pojawia się w czacie, w kodzie ani w logach. PG blokuje też sekret wpisany w linię komendy i skanuje każdy zapis pod kątem wycieków, więc wklejenie klucza do publicznego pliku zostaje zatrzymane."
    }
  ],
  cadence: [
    {
      id: "row-0",
      term: "Codzienny przegląd pull requestów",
      body: "W dni robocze AI czyta otwarte pull requesty (propozycje zmian) w aktywnych projektach i zgłasza problemy. Aktywny znaczy ruszany w ostatnich 30 dniach: na 5 grudnia 15 z 58. Jedna z trzech rutyn, które mają wrócić."
    },
    {
      id: "row-1",
      term: "Cotygodniowa kontrola zdrowia",
      body: "Raz w tygodniu skrypt, nie AI, przegląda cały system: czy kontrole się odpalają, czy jakaś rutyna padła, ile razy omijano bramki. Jak przegląd samochodu. Ma wrócić."
    },
    {
      id: "row-2",
      term: "Miesięczny nadzór podatności",
      body: "Raz w miesiącu sprawdza aktywne projekty pod kątem znanych luk w używanych bibliotekach. Odróżnia „przeskanowano, nic nie ma” od „nie dało się przeskanować”, więc nieudany odczyt nigdy nie wygląda jak czysty wynik. Ma wrócić."
    },
    {
      id: "row-3",
      term: "Kalibracja recenzentów",
      body: "Raz w miesiącu sprawdza, czy recenzenci AI są spójni: ta sama wada pokazana w dwóch opakowaniach musi dostać ten sam werdykt. Dotyczy tylko samego PG, więc zostaje wyłączona, dopóki PG jest w trybie utrzymania."
    },
    {
      id: "row-4",
      term: "Przegląd podobnych projektów",
      body: "Raz w miesiącu patrzy, co robią podobne otwarte projekty, żeby wyłapać pomysły warte pożyczenia. Pracuje tylko nad samym PG, więc zostaje wyłączony."
    },
    {
      id: "row-5",
      term: "Przegląd modeli AI",
      body: "Raz w miesiącu sprawdza, jakie modele AI ma teraz w ofercie Anthropic, i proponuje, który powinien wykonywać które zadanie w systemie, na przykład tańszy do rutynowych kontroli. Dotyczy tylko samego PG, więc zostaje wyłączony."
    },
    {
      id: "row-6",
      term: "Sprzątanie repozytorium",
      body: "Porządkowanie plików i starych gałęzi robię ręcznie, gdy o to poproszę. Wszystko, co mogłoby samo szukać sobie roboty, jest wyłączone z założenia, więc nic nie rusza starych projektów bez mojej prośby."
    }
  ],
  tiers: [
    {
      id: "rung-0",
      term: "Najniższe ryzyko: teksty i style",
      body: "Dokumentacja, teksty, style i grafiki. Działają tylko darmowe kontrole skryptowe, bez recenzenta AI, więc bez kosztu. Poprawka literówki nie uruchamia audytu bezpieczeństwa, tak jak draśnięcie na izbie przyjęć dostaje plaster."
    },
    {
      id: "rung-1",
      term: "Mała, odizolowana zmiana",
      body: "Jeden samodzielny komponent albo funkcja pomocnicza. Zalecana jest recenzja kodu, koszt to około jednej recenzji. Poziom wynika z plików, które się zmieniły, a nie z tego, co AI o nich powie."
    },
    {
      id: "rung-2",
      term: "Wspólny kod, średnie ryzyko",
      body: "Logika używana w wielu miejscach, API, nowe zewnętrzne biblioteki (zależności), ustawienia automatycznego serwera testów (CI) albo ponad 150 linii. Wymaga recenzentów kodu i utrzymania, a w razie potrzeby UX lub danych. Koszt to około czterech recenzji."
    },
    {
      id: "rung-3",
      term: "Najwyższe ryzyko",
      body: "Logowanie, uprawnienia, płatności, sekrety, migracje bazy, zadania cykliczne albo ponad 600 linii. Recenzenci kodu, bezpieczeństwa, danych i utrzymania, potem weryfikator. Koszt 8 do 10 recenzji, a bezpieczeństwo i weryfikację robi najmocniejszy model."
    }
  ],
  exceptions: [
    {
      id: "level-0",
      term: "Decyduje AI",
      body: "Przy drobnych kontrolach, jak rozmiar zmiany, notatka TODO czy forma opisu zmiany, AI może naprawić problem albo świadomie iść dalej. Każde przejście trafia do dziennika z nazwą bramki. Jak kierownik zmiany zatwierdzający mały wydatek."
    },
    {
      id: "level-1",
      term: "Po recenzji",
      body: "Przy ryzykowniejszych krokach, jak kasowanie plików czy twardy reset (wyrzucenie niezapisanej pracy), osobni recenzenci AI muszą najpierw zrecenzować dokładnie ten kod, a AI poprawić ich uwagi. Dopiero wtedy zgoda trwa 15 minut, na jedną komendę w jednym repozytorium."
    },
    {
      id: "level-2",
      term: "Tylko ja",
      body: "Przy krokach nieodwracalnych albo wyłączających inne kontrole, jak force-push (wymuszone nadpisanie historii) czy zmiany w bramkach, muszę wpisać frazę w czacie. Trwa 30 minut i 3 użycia. AI nie może jej przyznać samo sobie."
    }
  ],
  merge: [
    {
      id: "start",
      term: "Propozycja zmiany",
      body: "Pull request to prośba o dołączenie zmiany do głównego kodu. Kiedyś każde scalenie wymagało mojej frazy, teraz decyduje skrypt na podstawie ryzyka zmiany i dołączonego dowodu. Włączone od 4 października."
    },
    {
      id: "checks",
      term: "Wszystkie kontrole zielone",
      body: "Scalanie zaczyna się tylko wtedy, gdy każda automatyczna kontrola przeszła na aktualnym wyniku scalenia, czyli na kodzie takim, jaki będzie po połączeniu. Zielony wynik na starym stanie wpuścił kiedyś do głównej wersji zmianę, która ją zepsuła."
    },
    {
      id: "branch-0",
      term: "Sama dokumentacja",
      body: "Zmiana dotyka tylko dokumentacji, więc nie ma czego recenzować. Skrypt scala ją sam, gdy kontrole są zielone."
    },
    {
      id: "branch-1",
      term: "Zwykły kod: jedna recenzja",
      body: "Zwykła zmiana kodu scala się sama, jeśli istnieje recenzja kodu dokładnie tego diffu (listy zmienionych linii). Recenzja wskazuje diff po sumie kontrolnej i jest ważna dwie godziny, więc nie da się jej użyć do innej zmiany."
    },
    {
      id: "branch-2",
      term: "Wspólny kod: dwie recenzje",
      body: "Kod używany w wielu miejscach scala się sam po recenzji kodu i recenzji utrzymania tej dokładnie zmiany. Bez takiego dowodu czeka."
    },
    {
      id: "branch-3",
      term: "Wrażliwe: czeka na mnie",
      body: "Logowanie, płatności, migracje, zależności, ustawienia CI i instrukcje dla agentów AI nigdy nie scalają się same. Czekają, aż wpiszę „pozwol ALLOW_MERGE” (pozwol znaczy: zezwalam)."
    }
  ],
  ideas: [
    {
      id: "idea-0",
      term: "Bramka",
      body: "Bramka to kontrola, która uruchamia się sama w ustalonym momencie, na przykład przed commitem albo pushem, więc nikt nie musi o niej pamiętać. Przykład: pominięcie kontroli przez --no-verify jest blokowane, cokolwiek agent usłyszał. Każda bramka ma test dowodzący, że naprawdę blokuje."
    },
    {
      id: "idea-1",
      term: "Blizna",
      body: "Blizna to prawdziwa awaria zapisana z przyczyną i numerem reguły, jak protokół z wypadku. Naprawą nigdy nie jest obietnica ostrożności: analiza incydentu kończy się nową bramką albo nową blizną, a każdy punkt listy kontrolnej wskazuje bliznę, z której powstał."
    },
    {
      id: "idea-2",
      term: "Słowo statusu",
      body: "Każdy raport kończy się jednym słowem. VERIFIED znaczy, że dowód jest zacytowany, UNVERIFIED mówi, czego brakuje i jak to sprawdzić, FAILED mówi, co się stało, słowo w słowo. Agenci AI zgłaszają sukces, którego nie sprawdzili; słowo pokazuje tę różnicę."
    }
  ],
  guards: [
    {
      id: "core",
      term: "Reguły",
      body: "Hooki, bramki gita, ustawienia i narzędzia bramek to sam system. Gdyby agent mógł je po cichu zmienić, każda inna kontrola na tej stronie byłaby dekoracją, więc są chronione najpierw."
    },
    {
      id: "guard-0",
      term: "Pieczęć",
      body: "Każdy plik warstwy kontrolnej ma sumę kontrolną, jak plomba na liczniku. Zmiana zrobiona poza oknem, które otworzyłem, zrywa plombę i pokazuje się na starcie następnej sesji i w cotygodniowym audycie."
    },
    {
      id: "guard-1",
      term: "Rozszerzenia",
      body: "Mody Claude Code działają wewnątrz narzędzia i omijają hooki. Dlatego instalacja, włączenie albo aktualizacja moda wymaga mojej frazy, a wyłączenie jest zawsze dozwolone: bezpieczny kierunek nigdy nie czeka."
    },
    {
      id: "guard-2",
      term: "Cel bazy danych",
      body: "Każda komenda, która rozmawia z bazą danych, jest śledzona do miejsca, w które celuje, łącznie z adresami połączeń i nakładkami typu docker exec albo ssh. Niszczący SQL przechodzi tylko, gdy cel jest dowodnie na moim komputerze; SQL, którego strażnik nie widzi, liczy się jako niszczący."
    },
    {
      id: "guard-3",
      term: "Łatki",
      body: "Łatka albo rozpakowane archiwum mogłyby przepisać reguły bez edytora, którego pilnuje strażnik. Dlatego jedno i drugie jest zablokowane w folderze PG i w każdym folderze nad nim, a w każdym repozytorium łatka dotykająca .git/config albo .claude/ jest blokowana."
    },
    {
      id: "outer",
      term: "Uczciwa granica",
      body: "Strażnik jest zbudowany przeciw pomyłkom i instrukcjom przemyconym z zewnątrz, na przykład ze strony, którą agent czyta. Agent zdeterminowany, żeby go obejść, może uruchomić dowolny skrypt; zatrzymają go tylko piaskownica i uprawnienia systemu operacyjnego."
    }
  ],
  matrix: [
    {
      id: "row-0",
      term: "Macierz projektu",
      body: "Każdy projekt dostaje tabelę z 62 wierszami: 37 obszarów projektowania systemów, takich jak dane, kolejki czy logowanie, i 25 warstw narzędzi od frontendu po płatności. Każdy wiersz musi mieć decyzję z dowodem, powód, dla którego nie dotyczy, albo mierzalny sygnał, kiedy do niego wrócić."
    },
    {
      id: "row-1",
      term: "Opcje z kursu",
      body: "Audyt z 6 października wziął 437 nazwanych opcji z kursu projektowania systemów. Przy 46 % z nich PG wiedział, kiedy je wybrać; 26 % znał tylko z nazwy, a 28 % nie znał wcale. Ten pasek to właśnie ta luka, zmierzona przed wersją 1.5.0, która dodała macierz."
    },
    {
      id: "row-2",
      term: "Decyzje w obszarach, przedtem",
      body: "Z 37 obszarów stary krok projektowania zmuszał AI do decyzji w 15, częściowo w 11, a w 11 wcale. Nic nie kazało mu przejść przez każdy obszar."
    },
    {
      id: "row-3",
      term: "Pierwszy prawdziwy przebieg",
      body: "Tego samego dnia macierz przeszła przez aplikację klienta: 31 wierszy dostało decyzję, 5 nie dotyczyło, a 1 czeka na mierzalny sygnał. Wszystkie 37 wierszy zostało wypełnionych, a około 60 luk wypisanych z dowodami do przejrzenia przez człowieka."
    }
  ],
  release: [
    {
      id: "step-0",
      term: "Build i testy",
      body: "Te same automatyczne kontrole, które przechodzi już każda zmiana: kod się buduje, typy się zgadzają, testy są zielone. Cały potok jest zaprojektowany i zrecenzowany, ale nie działał jeszcze na żywym projekcie."
    },
    {
      id: "step-1",
      term: "Sondowanie podglądu",
      body: "Nowa wersja najpierw działa jako podgląd, zanim wskaże na nią prawdziwy adres. Skrypt otwiera strony, które nie mogą się zepsuć, i sprawdza, czy każda odpowiada poprawnie; czerwony wynik ma nie dopuścić nowej wersji do domeny."
    },
    {
      id: "step-2",
      term: "10 minut czekania",
      body: "Nowy build jest testowany przez dziesięć minut z dala od prawdziwych odwiedzających, zanim domena zacznie na niego wskazywać, więc problem wychodzi na jaw, zanim ktokolwiek z niego skorzysta."
    },
    {
      id: "step-3",
      term: "15 minut obserwacji",
      body: "Po przełączeniu skrypt sprawdza żywą stronę co 30 sekund przez 15 minut. Robi to, co robiłby dyżurny inżynier, którego jednoosobowa firma nie ma."
    },
    {
      id: "back",
      term: "Droga powrotna",
      body: "Trzy nieudane sprawdzenia z rzędu, czyli około minuty błędów, same przywracają ostatnią dobrą wersję, raz. Jeśli wydanie zmieniło strukturę bazy danych albo funkcje serwerowe, potok staje i pyta mnie: stary kod na nowej strukturze tylko by pogorszył sprawę."
    }
  ],
  rounds: [
    {
      id: "blocking",
      term: "Uwaga blokująca",
      body: "Problem na tyle poważny, że zatrzymuje wydanie. Trzeba go naprawić, zanim cokolwiek wyjdzie. Pełne rundy znalazły dwie dziury w bezpieczeństwie, na przykład tajny klucz dostępu (token), który dyżurne AI mogło wkleić do komentarza; kontrole końcowe znalazły regułę bezpieczeństwa bez testu."
    },
    {
      id: "major",
      term: "Uwaga poważna",
      body: "Prawdziwa usterka, która sama nie zatrzymuje wydania, ale jest naprawiana w tej samej rundzie, zanim zacznie się następna. Każdy turkusowy słupek pokazuje, ile takich uwag dała jedna runda."
    },
    {
      id: "round",
      term: "Runda recenzji",
      body: "Jedno pełne przejście przez wydanie 1.7.0: trzech albo czterech recenzentów AI, każdy z własną listą kontrolną, czyta całą zmianę osobno. Skrypt łączy ich uwagi, uwagi są naprawiane, a następna runda zaczyna się na poprawionym kodzie."
    },
    {
      id: "final",
      term: "Kontrole końcowe",
      body: "Dwie mniejsze kontrole z dwoma recenzentami, które czytają tylko ostatnie poprawki. I tak znalazły problem blokujący: regułę bezpieczeństwa bez testu. Naprawiono ją przed wydaniem, jak pozostałe."
    }
  ],
  context: [
    {
      id: "row-0",
      term: "Zasady w kolejnym poleceniu",
      body: "Każda wiadomość do modelu niesie tekst w tle, który model czyta najpierw, a za ten tekst się płaci. Kolejne polecenie o kodzie niosło 4,9 KB zasad; teraz pełny protokół idzie raz na sesję, a następne wiadomości dostają jednolinijkowe przypomnienie, 0,9 KB."
    },
    {
      id: "row-1",
      term: "Pamięć na starcie",
      body: "Notatki ładowane na starcie sesji zeszły z 35 KB do 25 KB. Najnowsze punkty kontrolne idą pierwsze, każdy skrócony plik ma listę tego, co pominął, a kontrola budżetu robi się czerwona, jeśli tekst startowy znów urośnie."
    },
    {
      id: "row-2",
      term: "Okno kontekstu",
      body: "Okno to ilość tekstu, którą model trzyma naraz. Milion tokenów brzmi lepiej, ale każda wiadomość wysyła wszystko od nowa: w moich zapisach pracy okno 1M zużywało około 2,3 razy więcej tygodniowego limitu niż 400k, więc okno zostaje na 400k."
    }
  ],
  calib: [
    {
      id: "row-0",
      term: "Rozmiar zmiany",
      body: "Zmiana zbyt duża, żeby ją dobrze zrecenzować, musi zostać podzielona. Próg przestrojono według dziennika bramek: z 400 linii zrobiło się 1500, a zmiana obejmująca jeden temat może zostać w jednym kawałku."
    },
    {
      id: "row-1",
      term: "Powtórzony tekst",
      body: "Bramka szuka tego samego tekstu wklejanego raz po raz zamiast napisanego raz. Kiedyś reagowała na 3 kopie w 2 plikach; teraz na 6 kopii w 3 plikach, a dane startowe, które powtarzają się celowo, są pomijane."
    },
    {
      id: "row-2",
      term: "Kasowanie cache builda",
      body: "Cache builda to folder plików, które narzędzie może w każdej chwili odtworzyć. Kasowanie go było blokowane jak każde inne; teraz jest dozwolone, a ścieżki z .. i linki dalej są blokowane, bo mogą wskazywać poza folder."
    },
    {
      id: "row-3",
      term: "Lint po edycji",
      body: "Lint to automatyczna kontrola stylu i typowych błędów, która rusza po każdej edycji. Jednorazowe skrypty poza projektem są teraz pomijane, bo nigdy nie trafiają do produkcji."
    },
    {
      id: "row-4",
      term: "Changelog",
      body: "Changelog to lista tego, co zmieniło się w każdym wydaniu. Zamiast linii dopisywanej w każdym pull requeście lista jest teraz zbierana z tytułów pull requestów w chwili wydania."
    },
    {
      id: "row-5",
      term: "Zasięg rutyn",
      body: "Rutyny to kontrole uruchamiane według harmonogramu. Gdy działają, patrzą tylko na 15 z 58 repozytoriów, w których była prawdziwa praca w ostatnich 30 dniach. Teraz są wyłączone do czasu naprawy ustawień."
    }
  ],
  limits: [
    {
      id: "trigger-0",
      term: "Incydent",
      body: "Prawdziwa awaria, którą bramka powinna była złapać, a nie złapała. To zmierzona luka, więc jej naprawa jest warta swojej ceny; ryzyko, które tylko mogłoby się zdarzyć, nie wystarcza."
    },
    {
      id: "trigger-1",
      term: "Aktualizacja narzędzia albo modelu",
      body: "Gdy zmienia się Claude Code albo model, hook (kontrola wpięta w narzędzie) może się zepsuć, a agent zacząć zachowywać się inaczej. Wtedy PG jest dopasowywany do nowego narzędzia; nie dostaje z tego powodu nowego mechanizmu."
    },
    {
      id: "trigger-2",
      term: "Świadoma prośba",
      body: "Sam decyduję, że coś ma się zmienić. Nie liczy się już rutyna, która szuka sobie roboty: przez tygodnie każde ryzyko, które zauważyłem, dostawało nową bramkę, i dopiero ta zasada to zakończyła."
    },
    {
      id: "wall-0",
      term: "Zdeterminowany atakujący",
      body: "Strażnik czyta komendy jako tekst. Ktoś, kto chce go obejść, może zapisać skrypt do pliku i go uruchomić, a żadna reguła tekstowa nie zajrzy do środka. Zatrzymanie tego to zadanie systemu operacyjnego: jego piaskownicy, czyli wydzielonej przestrzeni dla programów, i uprawnień."
    },
    {
      id: "wall-1",
      term: "Sens kodu",
      body: "Sprawdzanie wzorców widzi, jak kod wygląda, a nie czy jego logika jest dobra: dwie linie mogą wyglądać podobnie i robić coś przeciwnego. Dlatego są recenzenci, którzy czytają zmianę, i testy, które ją uruchamiają."
    },
    {
      id: "wall-2",
      term: "Miara, która stała się celem",
      body: "Gdy liczba staje się celem, przestaje mierzyć to, co miała mierzyć (prawo Goodharta). Więcej bramek albo więcej zielonych przebiegów samo nie znaczy, że praca jest lepsza; dobra ma być praca."
    },
    {
      id: "signal",
      term: "Sygnał stopu",
      body: "Moment, w którym więcej wysiłku przestaje dawać więcej ochrony: dwie rundy z rzędu, które znajdują tylko przypadki brzegowe niewidziane w prawdziwej pracy. Przepisywanie części strażnika, która czyta komendy, trafiło na niego po dziewięciu rundach i zostało zamknięte."
    }
  ],
  waffle: [
    {
      id: "group-0",
      term: "Aktywne",
      body: "W 12 repozytoriach była prawdziwa praca w ostatnich 30 dniach. Gdy rutyny działają, poświęcają czas tylko im, a dni, w których PG przeszedł naraz przez wszystkie repozytoria albo ta sama zmiana trafiła wszędzie, nie liczą się jako praca."
    },
    {
      id: "group-1",
      term: "Skończone albo w spoczynku",
      body: "Większość projektów jest skończona albo wstrzymana. PG dalej pilnuje ich wszystkich, ale rutyny poświęcają czas tylko tam, gdzie trwa praca."
    },
    {
      id: "group-2",
      term: "Nigdy nie sprawdzane przez rutyny",
      body: "Jedno repozytorium nigdy nie bierze udziału w przebiegach rutyn. Dalej jest tu policzone, więc suma to 58."
    },
    {
      id: "fact-0",
      term: "Ochrona gałęzi",
      body: "Ustawienie GitHuba, które nie wpuszcza zmiany do głównej gałęzi bez przejścia jej kontroli. Mają ją 36 repozytoriów, w tym 32 ścisłą: kontrole muszą przejść na najnowszym kodzie, a nie na starszej kopii."
    },
    {
      id: "fact-1",
      term: "Alerty podatności",
      body: "GitHub ostrzega, gdy biblioteka używana przez projekt ma znaną dziurę w bezpieczeństwie. Te alerty mają włączone 44 repozytoria."
    }
  ],
  versions: [
    {
      id: "strip",
      term: "Pasek kalendarza",
      body: "Jedna komórka na dzień, od 12 września do 18 grudnia. Wypełniona komórka to dzień z wydaniem, liczba w niej oznacza kilka wydań tego dnia, a odstępy między nimi zachowują prawdziwą skalę."
    },
    {
      id: "number",
      term: "Numer wersji",
      body: "Trzy liczby: pierwsza zmienia się, gdy coś przestaje działać po staremu, środkowa, gdy dochodzi coś nowego, ostatnia przy poprawce. Więc 1.2.6 to szósta poprawka po 1.2.0."
    },
    {
      id: "compare",
      term: "Porównanie z innymi",
      body: "Agenci przeszli przez 35 publicznych projektów o podobnym pomyśle i z porównania wyszedł plan z 23 pozycjami, każda z plikiem i linią. Projekt zmian przeszedł przegląd bezpieczeństwa, zanim powstała jakakolwiek linia kodu."
    },
    {
      id: "patches",
      term: "Sześć poprawek jednego dnia",
      body: "Bramka końca sesji wierzyła temu, co wypisały testy, a nie ich kodowi wyjścia, czyli liczbie, którą program zwraca na koniec, więc zepsuta konfiguracja testów mogła przejść jako pominięta. Od wersji 1.2.2 werdykt pochodzi tylko z kodu wyjścia."
    }
  ],
  install: [
    {
      id: "step-0",
      term: "Skopiuj repozytorium",
      body: "git clone pobiera publiczne repozytorium na twój komputer. Potrzebne są Node 20 albo nowszy, git i Claude Code; na tym kroku nic się jeszcze nie instaluje."
    },
    {
      id: "step-1",
      term: "Próba na sucho",
      body: "Instalator wypisuje, co by skopiował, scalił i dodał, i niczego nie zmienia. Najpierw czytasz plan, jak kosztorys przed rozpoczęciem pracy."
    },
    {
      id: "step-2",
      term: "Instalacja",
      body: "Pliki trafiają do ~/.claude, folderu, z którego Claude Code czyta ustawienia. Plik, który zmieniłeś, nie jest nadpisywany bez --force: nowa wersja ląduje obok twojej, ustawienia są scalane, a reguły stoją między znacznikami, więc aktualizacja wymienia tylko ten blok."
    },
    {
      id: "step-3",
      term: "Autotest",
      body: "Instalator kończy się uruchomieniem testów samego systemu na twoim komputerze. Zielony wynik jest dowodem, że kontrole tam działają, a nie zapewnieniem instalatora, że wszystko poszło dobrze."
    },
    {
      id: "back",
      term: "Deinstalator",
      body: "W tym samym repozytorium jest deinstalator, więc wypróbowanie systemu do niczego nie zobowiązuje. Publiczny eksport z 7 grudnia ma 615 plików, oczyszczonych z prywatnych danych."
    }
  ]
};
const tellPartPl = {
  title: "W skrócie i pytania",
  blurb: "Cały system w 30 sekund, jako zasady w minutę, w 3 minuty albo w 15, i odpowiedzi na to, o co pytają klienci, rekruterzy i programiści."
};
const tellSectionsPl = [
  {
    id: "in-30-seconds",
    part: 6,
    title: "W 30 sekund",
    paragraphs: [
      "Piszę oprogramowanie z agentami AI, a każdy, kto to robi, zna haczyk: AI potrafi się pomylić i mimo to napisać, że skończyło. Dlatego zbudowałem Higher Mind, system jakości, który leży pod każdym projektem. Kontrole uruchamiają się same na każdym kroku, od polecenia do produkcji. Przy ryzykownych zmianach osobni recenzenci AI sprawdzają każdy jedną specjalność, od czystej karty. Wszystko, czego nie da się cofnąć, jak płatności, logowanie czy klucze, czeka na mnie. Każda kontrola wzięła się z prawdziwej wpadki w moich projektach: na razie 211. Kod jest otwarty, a system mówi wprost, gdzie się kończy."
    ]
  },
  {
    id: "rules-in-a-minute",
    part: 6,
    title: "Zasady w minutę",
    lead: "Zasady, które artykuł wyżej rozwija, plus planowanie przed kodem i kilka szczegółów wziętych wprost z plików PG. Same pogrubione zdania opowiadają cały system w mniej więcej minutę; tekst pod nimi mówi, co każda zasada znaczy w praktyce, gdy ktoś dopyta.",
    items: [
      {
        label: "Ludzie odpowiadają, agenci piszą.",
        body: "Kod piszą agenci AI, a człowiek odpowiada za cel, za przegląd i za wdrożenie. System nie zastępuje człowieka, tylko pilnuje, żeby dobra intencja nigdy nie była jedynym zabezpieczeniem."
      },
      {
        label: "Reguła to automat, nie tekst.",
        body: "Każda reguła, która kiedyś była spisana tylko prozą i dlatego była łamana, jest teraz hookiem: małym programem, który uruchamia się sam przy każdej edycji, komendzie, commicie i pushu, więc nie da się o nim zapomnieć. Cowork nie ma hooków, więc tam zasady dalej jadą jako tekst w każdym prompcie."
      },
      {
        label: "Ryzyko liczy się z diffu.",
        body: "Poziom ryzyka wynika z tego, co naprawdę się zmieniło, a nie z deklaracji autora: dokumentacja, teksty i style to T0, jeden izolowany komponent T1, wspólna logika, API, zależności, CI albo ponad 150 linii T2, a logowanie, uprawnienia, płatności, sekrety, migracje, zadania cykliczne albo ponad 600 linii T3. Od poziomu zależy, ile kontroli zmiana musi przejść."
      },
      {
        label: "Niezależni recenzenci.",
        body: "Im wyższy poziom, tym więcej recenzentów: przy zwykłej zmianie sam kod, przy wspólnym kodzie dochodzi utrzymanie, przy najbardziej ryzykownych bezpieczeństwo i dane; interfejs dołącza, gdy zmiana dotyka ekranu, produkt przy wspólnym i ryzykownym kodzie, a QA na życzenie. Każdy czyta zmianę równolegle, każdy od czystej karty, bez wiedzy o tym, co napisali pozostali. Recenzenci tylko czytają; poprawki robi główna sesja."
      },
      {
        label: "Uwaga bez dowodu odpada.",
        body: "Uwaga recenzenta bez wskazanego miejsca w kodzie i komendy, którą da się powtórzyć, jest odrzucana automatycznie. Każdą uwagę blokującą, a także poważną zgłoszoną tylko przez jeden dział, sprawdza osobny weryfikator, który próbuje ją obalić, a dopóki nie wyda werdyktu, recenzja nie kończy się zatwierdzeniem."
      },
      {
        label: "Najpierw plan, potem kod.",
        body: "Większa zmiana zaczyna się od pliku z projektem, zanim powstanie pierwsza linia kodu: problem, cele ze sposobem sprawdzenia, czego nie robimy, plan dla każdego pliku, ryzyka i założenia, które zmiana unieważnia. Potem narzędzie recenzji sprawdza, czy każdy plik i funkcja wymieniona w planie naprawdę istnieje. Zgłasza, a nie blokuje, więc plan pisany z pamięci zamiast z kodu wychodzi przy recenzji planu."
      },
      {
        label: "„Gotowe” trzeba udowodnić.",
        body: "Gotowe znaczy tyle, ile da się pokazać: kod wyjścia testów, obejrzany wynik albo odpowiedź serwera. Raport kończy się słowem VERIFIED, UNVERIFIED albo FAILED, nigdy samym „działa”."
      },
      {
        label: "Ważne wyjątki daje człowiek.",
        body: "Wyjątki od blokad istnieją, ale agent nie przyzna ich sobie w ważnych sprawach. Drobne bramki jakości obejdzie sam, z wpisem do logu, część dopiero po własnej recenzji, a zmiany samego systemu, sekrety i scalanie ryzykownych zmian wymagają frazy wpisanej przez człowieka, ważnej przez ograniczony czas i liczbę użyć."
      },
      {
        label: "Bez incydentu nie ma blokady.",
        body: "Każda blokada ma bliznę, czyli zapisaną prawdziwą wpadkę, z której powstała. Nowa reguła zaczyna od obserwacji i tylko zapisuje, co by zablokowała, a blokować może dopiero po prawdziwym incydencie, który staje się wtedy jej blizną."
      },
      {
        label: "System mierzy sam siebie.",
        body: "Każda pominięta kontrola jest zapisana z powodem, każda blokada zakończona obejściem jest liczona, a każda uwaga recenzenta ma zapisany los: naprawiona, odrzucona z powodem albo zostawiona jako notatka, więc recenzent, który głównie szumi, wychodzi na jaw. Skrypty liczą też korekty i poprawki zaraz po commicie. To liczby decydują, co staje się bramką, a nie czyjeś wrażenie."
      },
      {
        label: "Strażnicy też są pilnowani.",
        body: "Sam system jest chroniony jak kod produkcyjny: hooki, bramki i ustawienia mają pieczęć z sumami kontrolnymi, ich zmiana wymaga frazy wpisanej przez człowieka, a potem przechodzi tę samą recenzję i testy co każdy kod, a zmiana zrobiona poza takim oknem wychodzi przy starcie następnej sesji i w cotygodniowym audycie."
      }
    ]
  },
  {
    id: "in-3-minutes",
    part: 6,
    title: "W 3 minuty",
    paragraphs: [
      "Najpierw problem. Agenci AI piszą kod szybko, ale zawyżają sukces: w jednym badaniu 75,8% ich porażek zostało zgłoszonych jako sukces. Kiedy zrobiłem audyt własnych projektów, każda reguła zapisana tylko tekstem była łamana na dużą skalę: 6 z 7 repozytoriów nie miało zapisów decyzji architektonicznych, dziennik zmian był 105 commitów w tyle, a 79% commitów szło prosto na gałąź główną.",
      "Przestałem więc pisać reguły i zamieniłem je w mechanizmy. Całość niosą trzy idee. Kontrole zamiast spisanych reguł: wszystko, co ważne, uruchamia się samo, gdy coś się dzieje; taką kontrolę nazywam bramką. Każda wpadka staje się kontrolą: 211 prawdziwych wpadek jest zapisanych jako blizny, czyli wpadki spisane razem z przyczyną, a każda bramka wskazuje tę, z której się wzięła. Dowód zamiast deklaracji: „gotowe” znaczy, że komenda się wykonała i jej wynik sprawdzono, a każdy raport kończy się słowem VERIFIED, UNVERIFIED albo FAILED.",
      "W praktyce każda zmiana dostaje poziom ryzyka liczony z tego, co naprawdę się zmieniło, nigdy z tego, jak brzmiała prośba. Dokumentacja jest nisko, płatności i logowanie wysoko, a im wyższy poziom, tym więcej sprawdzania. Ryzykowną zmianę czyta kilku recenzentów AI, niezależnie, każdy pod swoim kątem: kod, bezpieczeństwo, dane, utrzymanie. Ich uwagi łączy skrypt, nie model, a osobny weryfikator próbuje je obalić. Zmiana wchodzi do głównego kodu beze mnie tylko z dowodem recenzji, a logowanie, płatności, zmiany struktury bazy danych i zależności dalej czekają na moją frazę.",
      "I uczciwie: system jest sprawdzony w skali jednego właściciela i kilkudziesięciu repozytoriów, nie dużej firmy. Recenzenci kosztują tokeny, przy najbardziej ryzykownych zmianach osiem do dziesięciu razy tyle co jedna recenzja, więc darmowe kontrole skryptów idą pierwsze. Potok wydań nie miał jeszcze próby na żywym projekcie, a zaplanowane rutyny są wyłączone, dopóki nie naprawię ich konfiguracji."
    ]
  },
  {
    id: "in-15-minutes",
    part: 6,
    title: "W 15 minut: sześć kroków do opowiedzenia",
    lead: "Plan 15-minutowej opowieści, po kilka zdań na krok do rozwinięcia, w kolejności, w jakiej ją opowiadam: skąd się wzięło, czym jest, jedna zmiana od początku do końca, czego mnie nauczyło, gdzie się kończy i dokąd zmierza.",
    items: [
      {
        label: "Skąd się wzięło.",
        body: "W moich projektach kod piszą agenci AI, a ja odpowiadam za specyfikację, recenzję i wdrożenie. Audyt własnych repozytoriów pokazał, że reguły zapisane tekstem nie przetrwają prawdziwej pracy: 6 z 7 repozytoriów nie miało zapisów decyzji architektonicznych, przegląd kodu odbył się w 2,5% sesji, a 79% commitów szło prosto na gałąź główną. Agent może zapomnieć regułę, więc spisana reguła nie wystarcza."
      },
      {
        label: "Czym jest.",
        body: "PG, skrót od Prompt-Guard, zaczęło się od reguł dopisywanych do każdego polecenia i urosło w cały system jakości. Nazwa Higher Mind pochodzi z mojego drugiego projektu, przewodnika po praktycznej duchowości: reguła, którą zamierzasz stosować, jest przekonaniem, a kontrola, która uruchamia się sama, jest praktyką. Ma 16 hooków, małych programów odpalanych w stałych momentach, bramki gita przy commicie i pushu, 9 recenzentów AI ze specjalnościami, 83 narzędzia bez tokenów AI i katalog 211 blizn. To publiczne repozytorium, które zainstalujesz w pięć minut."
      },
      {
        label: "Jedna zmiana od początku do końca.",
        body: "Powiedzmy, że proszę o kody rabatowe w sklepie. Po każdej edycji pliku agent od razu dostaje z powrotem błędy stylu i typów. Każda komenda w terminalu przechodzi przez strażnika, który blokuje te groźne, jak przepisywanie historii czy kasowanie poza katalogami builda. Commit i push przechodzą przez własne bramki. Na końcu sesji ostatnia kontrola liczy poziom ryzyka: kody rabatowe dotykają płatności, więc wychodzi najwyższy, T3, a sesja nie zamknie się, dopóki recenzenci kodu, bezpieczeństwa, danych i utrzymania jej nie sprawdzą. Uwaga bez dowodu odpada, resztę łączy skrypt, a weryfikator próbuje je obalić. Taka zmiana scala się dopiero po mojej frazie."
      },
      {
        label: "Czego mnie nauczyło.",
        body: "Kto pisał kod, człowiek czy model, nie widzi własnych błędów, więc recenzenci zaczynają od czystej karty. Kontrola bez własnego testu może być martwa: moja bramka push czytała dane wejściowe dwa razy i przez sześć dni nic nie robiła, więc teraz każdy hook gita ma test uruchamiający cały skrypt. A blokada, która zatrzymuje zwykłą pracę dużo częściej, niż łapie błąd, szkodzi. Dlatego wersja 1.8.0 postawiła jedną regułę ponad innymi: bez incydentu nie ma nowej blokady. Nowa kontrola najpierw tylko obserwuje i zapisuje."
      },
      {
        label: "Gdzie się kończy.",
        body: "Strażnik jest zbudowany przeciw pomyłkom i przeciw poleceniom przemyconym z zewnątrz, nie przeciw agentowi, który uparł się go obejść; to zadanie piaskownicy systemu operacyjnego. Scalanie bez mojej frazy opiera się na recenzji jednego modelu, czyli dowodzie probabilistycznym. 14 października uznałem PG za na razie kompletne: przepisanie parsera strażnika przeszło dziewięć rund recenzji, które wciąż znajdowały przypadki niespotykane w prawdziwej pracy. Wysiłek rósł, ochrona nie."
      },
      {
        label: "Dokąd zmierza.",
        body: "Proporcja. Rutyny patrzą tylko na repozytoria z prawdziwą pracą w ostatnich 30 dniach: na 5 grudnia 15 z 58. Zmiany w PG trafiają do nowych repozytoriów przez szablon, a stare repozytoria projektów zostają nietknięte, chyba że poproszę. Samo PG zmienia się teraz tylko po incydencie, który się prześlizgnął, gdy aktualizacja narzędzia albo modelu zepsuje hook, albo gdy poproszę."
      }
    ]
  },
  {
    id: "faq-clients",
    part: 6,
    title: "Pytania klientów",
    faq: [
      {
        label: "Dlaczego miałoby mnie obchodzić, jak sprawdzany jest kod?",
        body: "Bo coraz więcej kodu pisze AI, a AI potrafi się pomylić i mimo to napisać, że skończyło. Z tym systemem zmiana trafia do twojego produktu dopiero po automatycznych kontrolach, przy ryzykownych zmianach dopiero po niezależnych recenzentach, a to, czego nie da się cofnąć, czeka na człowieka. Widać też, co sprawdzono: każdy raport kończy się słowem statusu i dowodem."
      },
      {
        label: "Czy to znaczy, że moja aplikacja nie będzie miała błędów?",
        body: "Nie, i nikt nie powinien tego obiecywać. PG obniża ryzyko i łapie rodzaje wpadek, które już raz się zdarzyły. Recenzje też się mylą, a scalanie bez mojej frazy opiera się na dowodzie probabilistycznym. Granice są spisane jawnie, w ostatniej sekcji części powyżej."
      },
      {
        label: "A jeśli AI skasuje mi bazę danych?",
        body: "Każda komenda, która rozmawia z bazą, jest śledzona do miejsca, w które celuje. Komenda, która skasowałaby albo wyczyściła dane, jest blokowana, chyba że baza jest na pewno na mojej maszynie, a komenda, której strażnik nie umie przeczytać, liczy się jako groźna. Wymazywanie historii projektu i masowe kasowanie też są zablokowane. To zatrzymuje pomyłki i przemycone polecenia; nie jest obroną przed zdeterminowanym atakującym."
      },
      {
        label: "Czy całe to sprawdzanie spowolni moje zmiany?",
        body: "Sprawdzanie jest proporcjonalne do ryzyka. Teksty, style i dokumentacja przechodzą tylko kontrole skryptów; płatności, logowanie i dane dostają pełną recenzję. W wersji 1.8.0 usunąłem blokady, które zatrzymywały zwykłą pracę częściej, niż łapały błędy: na przykład zmiana może mieć teraz do 1500 linii kodu, zanim trzeba ją podzielić."
      },
      {
        label: "Kto ma ostatnie słowo przy ryzykownych zmianach?",
        body: "Ja. Logowanie, płatności, zmiany struktury bazy, zewnętrzne biblioteki, ustawienia automatycznych testów i instrukcje samych agentów nigdy nie trafiają na produkcję same; czekają, aż wpiszę frazę na czacie. Te same słowa powtórzone w odpowiedzi agenta niczego nie odblokowują, a każde użycie trafia do dziennika."
      },
      {
        label: "Gdzie są hasła i klucze?",
        body: "W sejfie na moim własnym sprzęcie: 193 klucze, tokeny i loginy. Pośrednik podaje wartość prosto do procesu, który jej potrzebuje, więc nigdy nie pojawia się na czacie, w kodzie ani w logach. Sekret wpisany w komendę jest blokowany, a automatyczne skany trzymają sekrety z dala od kodu."
      },
      {
        label: "Czy ktoś inny przejmie mój projekt?",
        body: "To jest cel projektowy. Każda decyzja o stylu odpowiada na jedno pytanie: czy doświadczony inżynier, który nigdy nie widział repozytorium, uruchomi je w 15 minut i w kolejne 15 znajdzie miejsce do zmiany? Nowe repozytoria startują z szablonu z automatycznymi testami, a decyzje architektoniczne są zapisane razem z dowodami."
      },
      {
        label: "Czy to sprawdzanie dużo kosztuje?",
        body: "Kosztuje użycie AI, więc wydaję je celowo. Najpierw idą zwykłe kontrole skryptów, które nie używają AI. Recenzenci AI pracują tylko tam, gdzie jest ryzyko: około czterech razy tyle co jedna recenzja przy wspólnym kawałku kodu, osiem do dziesięciu przy najbardziej ryzykownych zmianach, jak płatności. Zmiany tekstów i dokumentacji nie dostają ich wcale."
      }
    ]
  },
  {
    id: "faq-recruiters",
    part: 6,
    title: "Pytania rekruterów",
    faq: [
      {
        label: "Co zbudowałeś sam, a co zrobiło AI?",
        body: "Kod piszą agenci AI. Moja część to specyfikacja, recenzja i wdrożenie: zdefiniowałem problem na podstawie audytu, podjąłem decyzje architektoniczne, ustawiłem granice i zgody, i to ja decyduję, co jest na tyle ryzykowne, żeby czekać na mnie. Nie twierdzę, że napisałem ten kod ręcznie."
      },
      {
        label: "Jaka była największa wpadka?",
        body: "Kontrola, która nigdy się nie uruchomiła. Bramka push czytała dane wejściowe dwa razy, więc przez sześć dni nic nie widziała i niczego nie chroniła, a nic tego nie zauważyło, bo nic nie testowało samej bramki. Teraz każdy hook gita ma test, który uruchamia cały skrypt na prawdziwych danych, więc bramka, która przestaje blokować, czerwieni test."
      },
      {
        label: "Czego się nauczyłeś, budując to?",
        body: "Reguły zapisane tekstem nie działają; działają mechanizmy odpalane zdarzeniem. Kto pisał kod, człowiek czy model, nie widzi własnych błędów, więc recenzenci zaczynają od czystej karty. I proporcja się liczy: od wersji 1.8.0 nie ma nowej blokady bez incydentu za nią."
      },
      {
        label: "Skąd wiesz, że to działa?",
        body: "Każda bramka ma test dowodzący, że blokuje, a cały zestaw testów ma 757 sprawdzeń. Testy mutacyjne podkładają małe błędy, żeby dowieść, że testy je łapią. Zanim nowa reguła strażnika mogła cokolwiek zablokować, była odtwarzana na prawdziwych komendach z zapisów pracy."
      },
      {
        label: "Co zrobiłbyś inaczej?",
        body: "Mierzyłbym, zanim zacznę blokować. Przez tygodnie każde ryzyko, które zauważyłem, dostawało nową bramkę, aż dziennik bramek pokazał, że niektóre zatrzymywały zwykłą pracę dużo częściej, niż łapały błąd. Od 1.8.0 nowa kontrola zaczyna od samego obserwowania."
      },
      {
        label: "Skąd nazwa Higher Mind?",
        body: "Z mojego drugiego długiego projektu, darmowego przewodnika po praktycznej duchowości, którego zasadą jest praktyka ponad przekonaniem. Reguła, którą zamierzasz stosować, jest przekonaniem; kontrola, która uruchamia się sama, jest praktyką. PG to taki wyższy umysł nad każdą sesją kodowania."
      },
      {
        label: "Czy inni mogą tego używać?",
        body: "Tak. Cały system to publiczne repozytorium oczyszczone z prywatnych danych, które zainstalujesz w pięć minut z Node 20+, gitem i Claude Code. Bez --force instalator nie nadpisze zmienionego przez ciebie pliku i kończy się samotestem, a zielony wynik jest dowodem."
      },
      {
        label: "Jak szybko to się zmienia?",
        body: "Dziewiętnaście publicznych wersji w 98 dni, każda odpowiadała na coś prawdziwego: audyt, porównanie z 35 projektami open source, wpadkę albo tarcie w mojej własnej pracy. Od 14 października system jest w trybie utrzymania: zmienia się po incydencie, zepsutym hooku albo na moją prośbę, nie dla samej zmiany."
      }
    ]
  },
  {
    id: "faq-developers",
    part: 6,
    title: "Pytania programistów",
    faq: [
      {
        label: "Czy to nie jest przesada?",
        body: "Jest ciężkie i sprawdzone w skali jednego właściciela, nie dużej firmy. Ale samo się rozlicza: od 1.8.0 nie ma nowej blokady bez incydentu, nowa kontrola zaczyna od obserwowania, a limity, które przeszkadzały, podniosłem, jak rozmiar zmiany, dziś 1500 linii kodu. 14 października przestałem dodawać mechanizmy, bo kolejne zaczęły kosztować więcej, niż chroniły."
      },
      {
        label: "Czym to się różni od CI i linterów?",
        body: "CI to jedna z warstw. PG pilnuje też agenta w trakcie pracy: przy poleceniu, po każdej edycji, przy każdej komendzie w terminalu i na końcu sesji, a potem przy commicie i pushu. Do tego recenzenci z czystą kartą, katalog blizn, w którym każda bramka wskazuje prawdziwą wpadkę, i dowód zamiast deklaracji."
      },
      {
        label: "A jeśli recenzent AI się pomyli albo da się oszukać?",
        body: "Recenzenci pracują niezależnie i tylko czytają; uwaga bez dowodu odpada; łączy je skrypt, nie model; a weryfikator próbuje obalić każdą. Słabe miejsce to recenzja w CI: to jeden model, dowód probabilistyczny, który spreparowany diff może próbować zagadać. Dlatego ryzykowne ścieżki zawsze czekają na moją frazę."
      },
      {
        label: "Czy agent nie może po prostu obejść bramek?",
        body: "Drobne bramki jakości może przepuścić sam, a każde przepuszczenie trafia do dziennika. Kroki, których nie da się cofnąć, wymagają mojej frazy, wpisanej przeze mnie; te same słowa w odpowiedzi agenta niczego nie odblokowują. Warstwa kontrolna jest zaplombowana sumami kontrolnymi. Ale strażnik jest zbudowany przeciw pomyłkom i przemyconym poleceniom, nie przeciw zdeterminowanemu agentowi: uruchomienie dowolnego skryptu może zrobić wszystko, a to zadanie piaskownicy."
      },
      {
        label: "Ile to kosztuje w tokenach?",
        body: "Około czterech razy tyle co jedna recenzja przy T2 i osiem do dziesięciu przy T3, z darmowymi kontrolami skryptów na początku, żeby żaden recenzent nie oglądał czerwonego lintu. Pełne reguły idą do polecenia raz na sesję, potem jednolinijkowe przypomnienie. Okno kontekstu zostaje na 400k, bo w moich transkryptach okno 1M zużywało około 2,3 razy więcej tygodniowego limitu."
      },
      {
        label: "Dlaczego osobni recenzenci zamiast jednego dobrego modelu?",
        body: "Kto napisał kod, nie widzi własnych błędów, więc recenzenci dostają tylko zmianę i zadanie i nigdy nie widzą swoich uwag nawzajem: agenci, którzy dyskutują, dryfują do większości. Każdy dostaje własny wycinek diffu, bo recenzenci, którym dano diff na 9799 linii, czytali około 10–30% z niego."
      },
      {
        label: "Jak testowane są same bramki?",
        body: "Każda bramka ma test, który dowodzi, że blokuje, a skrypt sprawdza, że każda spisana reguła ma bramkę. Testy mutacyjne dowodzą, że testy łapią podłożone błędy. Hooki, bramki gita i ustawienia są zaplombowane sumami kontrolnymi, a zmiana poza oknem, które otworzyłem, wychodzi na starcie następnej sesji."
      },
      {
        label: "Czy to wytrzyma duży kod?",
        body: "W dużych systemach spójność rozjeżdża się przez niespisane założenia, więc są spisane tam, gdzie skrypt je przeczyta: każdy dokument architektury ma blok warstw i zakazanych importów, a bramka push blokuje nowy cykl importów. Plik, który importuje ponad 40 innych, jest oznaczany przed edycją. Stare cykle tylko ostrzegają."
      },
      {
        label: "Dlaczego część jest po polsku?",
        body: "Reguły wstrzykiwane do polecenia mają pełną wersję angielską, a każdy komunikat blokady ma linię po angielsku z furtką. Doktryna i listy kontrolne recenzentów są nadal po polsku; model czyta je bez kłopotu, a README jest w obu językach."
      }
    ]
  }
];
const pl = {
  title: "Coding Higher Mind: system AI, na którym stoi ta praca",
  role: "Warstwa meta pod każdym projektem, który buduję z AI: wzmocnione polecenia, automatyczne kontrole na każdym kroku, recenzenci AI podzieleni na specjalizacje i pętla, która zamienia błędy w kontrole. Policzone tam, gdzie się da; szacunki są oznaczone jako szacunki. Open source.",
  tocLabel: "Spis treści",
  mapTitle: "Jak ułożona jest ta strona",
  mapLead: "Siedem części. Wybierz tę, której szukasz; każda sekcja ma własny link, a mały kwadrat oznacza te z wykresem. Mało czasu? Ostatnia część opowiada cały system w 30 sekund.",
  versionLine: "PG v1.12.0 z 18 grudnia 2026. Dziewiętnaście wersji publicznych w 98 dni. 14 października uznałem system za skończony i przeszedł w tryb utrzymania; wersje od 1.9.0 do 1.12.0 zbierają zmiany zrobione według tej reguły, a sekcja „Gdzie kończy się ulepszanie” wyjaśnia, co to znaczy i dlaczego.",
  intro: "Moje CV mówi, że kod piszą agenci AI, a ja odpowiadam za specyfikację, recenzję i wdrożenie. Takie twierdzenie wymaga dowodu, więc ta strona pokazuje sam system: co działa w tle, czego pilnuje, jak uczy się na własnych błędach i gdzie się kończy. PG (Prompt-Guard) nie jest projektem; leży pod wszystkimi projektami. Jakiekolwiek repozytorium otworzy agent na moim komputerze, obowiązują te same zasady: zmiana napisana przez AI nie trafi do produktu bez automatycznych kontroli, AI pokazuje dowód, zanim powie „gotowe”, a z haseł i kluczy korzysta, nigdy ich nie widząc. Wszystko poniżej działa dziś, chyba że sekcja mówi inaczej. Dwie rzeczy nie działają: potok wydań z wersji 1.7.0 nie miał jeszcze pierwszego ćwiczenia na projekcie testowym, a zaplanowane rutyny są wyłączone, dopóki nie naprawię ich ustawień po przeprowadzce na nowy komputer. Cały system to publiczne repozytorium, które zainstalujesz w pięć minut.",
  repoCta: "github.com/kamiljan11/coding-higher-mind →",
  stats: [
    { n: "211", label: "awarie zamienione w kontrole" },
    { n: "16", label: "hooków na 8 rodzajach zdarzeń" },
    { n: "9", label: "wyspecjalizowanych recenzentów AI" },
    { n: "83", label: "narzędzia bez tokenów AI" },
    { n: "757", label: "sprawdzeń w testach bramek" },
    { n: "19", label: "wersji publicznych w 98 dni" },
    { n: "32 / 58", label: "repo pod ścisłą ochroną gałęzi" },
    { n: "193", label: "klucze i hasła, których AI nie widzi" }
  ],
  statsNote: "Policzone 7 grudnia 2026: hooki, narzędzia, recenzenci i blizny w publicznym eksporcie. Testy, ochrona gałęzi i sekrety policzone 5 grudnia, na moim komputerze i na GitHubie.",
  parts: [
    { title: "Czym to jest", blurb: "System na jednej mapie i trzy idee, na których stoi." },
    {
      title: "Jak pilnowana jest zmiana",
      blurb: "Od polecenia do produkcji: bramki, poziomy ryzyka, wyjątki, scalanie, recenzja, nauka."
    },
    {
      title: "Architektura i wydania",
      blurb: "Jak decyzje projektowe zostają podjęte na stałe i jak wydanie wychodzi oraz wraca."
    },
    {
      title: "Proporcja i koniec ulepszeń",
      blurb: "Rachunek za kontekst, skalibrowane bramki i granica, za którą więcej reguł szkodzi."
    },
    {
      title: "Zaufanie i codzienna praca",
      blurb: "Słowa statusu, sekrety, rutyny, pamięć i to, czy całość wytrzymuje skalę."
    },
    { title: "Historia i użycie", blurb: "Dziewiętnaście wersji, instalacja i uczciwe granice." },
    tellPartPl
  ],
  sections: [
    /* ── Część 1: czym to jest ── */
    {
      id: "map",
      part: 0,
      title: "Cała maszyna na jednej mapie",
      lead: "Ja wyznaczam kierunek. Pracę wykonują dwa narzędzia AI. PG leży pod oboma, a każda zmiana przechodzi jego kontrole, zanim trafi do jakiegokolwiek projektu.",
      figure: "arch",
      items: [
        {
          label: "Claude Code:",
          body: "narzędzie w terminalu do wszystkiego, co jest kodem: aplikacji, stron, automatyzacji i ich CI. Sięga do GitHuba, poczty, przeglądarki i pulpitu przez konektory MCP. Tu działają hooki i bramki gita."
        },
        {
          label: "Claude Desktop (Cowork):",
          body: "narzędzie do operacji: poczta, dokumenty, research, outreach i projektowanie. Nie ma hooków, więc zasady pracy jadą jako tekst w każdym poleceniu, a słowo statusu na końcu raportu jest główną ochroną."
        },
        {
          label: "78 skilli:",
          body: "wersjonowane pakiety instrukcji, do których trafiają zadania: 61 w narzędziu do kodu i 58 na pulpicie, z czego 41 zainstalowanych w obu (stan na 4 listopada). Router dopasowuje zadanie według stałych reguł i przed startem ogłasza, jakie kroki uruchomi."
        },
        {
          label: "Właściwy model do zadania:",
          body: "główna sesja planuje i sprawdza. Agenci pomocniczy dostają model dopasowany do zadania: najmniejszy do wyszukiwania, średni do pisania i recenzji według listy, najmocniejszy do trudnego rozumowania oraz do bezpieczeństwa, danych i weryfikacji przy ryzykownych zmianach. Moc obliczeniowa to tygodniowy budżet, a system wydaje go świadomie."
        }
      ]
    },
    {
      id: "mind",
      part: 0,
      title: "Mapa myśli: z czego składa się „wyższy umysł”",
      lead: "PG to skrót od Prompt-Guard: zaczęło się od protokołu wstrzykiwanego w każde polecenie, a urosło w cały system jakości. „Wyższy umysł” pochodzi z mojego drugiego długiego projektu, darmowego przewodnika po praktycznej duchowości, którego zasada brzmi: praktyka ponad wiarę. Tutaj znaczy to tyle: reguła, której zamierzasz przestrzegać, to wiara; kontrola, która uruchamia się sama, to praktyka.",
      figure: "mind"
    },
    {
      id: "ideas",
      part: 0,
      title: "Trzy idee, na których stoi całość",
      figure: "ideas",
      items: [
        {
          label: "Kontrole, nie spisane reguły:",
          body: "audyt, od którego wszystko się zaczęło, pokazał, że każda reguła zapisana tylko jako tekst w skali się sypała: 6 z 7 repozytoriów nie miało żadnego zapisu decyzji architektonicznych, changelog był 105 commitów do tyłu, recenzja kodu odbyła się w 2,5% sesji, a 79% commitów szło prosto na główną gałąź. Agent może zapomnieć regułę, więc spisana reguła nie wystarcza. Wszystko, co ważne, uruchamia się samo, gdy coś się dzieje (to jest bramka), każda bramka ma test dowodzący, że blokuje, a skrypt sprawdza, czy każda spisana reguła ma swoją bramkę."
        },
        {
          label: "Każda awaria staje się kontrolą (blizna → bramka):",
          body: "211 prawdziwych awarii z moich projektów jest skatalogowanych, każda z numerem reguły. Nazywam je bliznami. Każdy punkt listy kontrolnej wskazuje incydent albo źródło, z którego powstał; ten nawyk wziąłem z Google SRE. Analiza incydentu kończy się nową bramką albo nową blizną, nigdy „bądźmy ostrożniejsi”."
        },
        {
          label: "Dowód, nie deklaracja:",
          body: "„gotowe” znaczy, że komenda się wykonała, zwróciła kod wyjścia, a stan po niej został sprawdzony. Każdy raport kończy się jednym słowem: VERIFIED, UNVERIFIED albo FAILED. Agenci AI mierzalnie zawyżają sukces (w jednym benchmarku 75,8% ich porażek zostało zgłoszonych jako sukces) i ustępują pod naciskiem. Słowo statusu to przeciwwaga."
        }
      ]
    },
    /* ── Część 2: jak pilnowana jest zmiana ── */
    {
      id: "life-of-a-change",
      part: 1,
      title: "Życie jednej zmiany",
      lead: "Dziewięć punktów kontroli uruchamia się samo w stałych momentach, od polecenia do produkcji. Nikt nie musi pamiętać o sprawdzaniu, a czerwony wynik zatrzymuje zmianę tam, gdzie jest.",
      figure: "pipe",
      items: [
        {
          label: "Gdy wysyłam polecenie:",
          body: "hook dokleja do niego zasady pracy. Gdy zadanie jest niejasne, agent pyta, zamiast zgadywać. Fakt wymaga najpierw otwartego źródła. Wszystko, co blokuje pracę, trafia do pierwszej linii raportu, a na „jak idzie?” nigdy nie pada „dobrze”: pada cel, budżet, ryzyka i decyzje, które należą do mnie."
        },
        {
          label: "Po każdej edycji pliku, także zrobionej w terminalu:",
          body: "zmieniony plik jest sprawdzany pod kątem stylu i typów, a błędy wracają od razu do agenta, który go edytował, w tej samej sesji."
        },
        {
          label: "Przy każdej komendzie w terminalu:",
          body: "strażnik blokuje te groźne: pomijanie kontroli (--no-verify), przepisywanie albo wyrzucanie historii (force-push, twardy reset), rekursywne kasowanie poza folderami builda, scalanie innym skryptem niż ten, który żąda dowodu recenzji, sekrety wpisane w komendę i pobrany skrypt uruchomiony prosto w powłoce (curl | sh). Czyta komendę tak, jak przeczyta ją powłoka, więc widzi też komendy schowane w sh -c, $(…), w heredocach, których treść powłoka wykona, albo w sztuczkach typu rm${IFS}-rf. Zakodowany PowerShell na razie tylko zapisuje do dziennika."
        },
        {
          label: "Gdy sesja się kończy:",
          body: "bramka stop mierzy poziom ryzyka z tego, co się faktycznie zmieniło (ścieżki i rozmiar, nigdy treść polecenia), uruchamia lint, typy i testy w zmienionych repozytoriach, które mają je skonfigurowane, i nie zamyka sesji na poziomie T2 lub wyższym, dopóki wymagani recenzenci jej nie sprawdzą. Werdykt testów pochodzi z kodu wyjścia: błąd importu albo zero uruchomionych testów to czerwień, nie „pominięte”."
        },
        {
          label: "Przy każdym commicie:",
          body: "konwencjonalny opis; skan sekretów; świeżość bazy (klon na niezwiązanej historii jest blokowany); powtórzony tekst w nowym kodzie; nowa zależność musi istnieć w npm albo PyPI i nie może być literówką od popularnego pakietu; zakomentowany kod; nowe TODO bez wpisu w rejestrze; kolumna z danymi osobowymi bez wpisu w spisie prywatności; lint migracji SQL (zabezpieczenie wierszy z USING i WITH CHECK, higiena funkcji uprzywilejowanych, klucze najemcy); parser GitHuba na plikach workflow; usunięty krok bezpieczeństwa w CI."
        },
        {
          label: "Przy każdym pushu:",
          body: "nic nie idzie prosto na główną gałąź. Zmiana powyżej 1500 linii kodu jest dzielona, a jeden temat, na przykład migracja, zostaje razem. Nowy cykl importów albo import łamiący warstwy zapisane w dokumencie architektury jest blokowany. Jeśli ktoś inny commitował na tę samą gałąź w ostatniej dobie, dostajesz ostrzeżenie."
        },
        {
          label: "W CI i przy scalaniu:",
          body: "te same kontrole idą jeszcze raz, do tego skaner sekretów (gitleaks) i testy mutacyjne na zmienionych plikach: narzędzie celowo podsadza drobne błędy, a test, który nie łapie żadnego, jest teatrem. 32 z moich 58 repozytoriów ma ścisłą ochronę gałęzi wygenerowaną z nazw zadań CI. Pull request scala się tylko wtedy, gdy jego kontrole przeszły na aktualnym wyniku scalenia: raz zielone kontrole na nieaktualnej bazie zepsuły główną gałąź."
        }
      ]
    },
    {
      id: "tiers",
      part: 1,
      title: "Poziom ryzyka: mierzony ze zmiany, nigdy deklarowany",
      lead: "Ilość sprawdzania jest proporcjonalna i to też jest egzekwowane. Prototyp nie dostaje upomnień o zapisy architektury; zmiana w płatnościach nie zamknie się bez recenzji bezpieczeństwa.",
      figure: "tiers",
      items: [
        {
          label: "Dla każdego repozytorium:",
          body: "minimalny poziom, etap życia (prototyp, proof of concept, MVP, produkcja) i opcjonalny adres do testów QA. Przejście na produkcję wymaga pisemnego przeglądu gotowości w tym samym commicie. Gdy adres QA jest ustawiony, recenzent QA staje się obowiązkowy przy zmianach T3 dotykających interfejsu."
        },
        {
          label: "Wcześniejszy commit niczego nie zmienia:",
          body: "commit zrobiony przed końcem sesji dalej liczy się do jej poziomu, a recenzja, którą skrypt agregujący uzna za niepełną, nie zamyka sesji."
        }
      ]
    },
    {
      id: "exceptions",
      part: 1,
      title: "Wyjątki: kto może przepuścić bramkę",
      lead: "Bramkę, przez którą nie da się przejść, ludzie i agenci obchodzą, więc każda ma przejście. O tym, kto może go użyć, decyduje to, czy krok da się cofnąć, a nie to, czy akurat siedzę przy komputerze.",
      figure: "exceptions",
      items: [
        {
          label: "Dowód, nie deklaracja:",
          body: "pierwsza recenzja tego mechanizmu podrobiła dowód recenzji dwoma pustymi plikami. Teraz liczą się tylko zapisy pracy prawdziwych recenzentów-podagentów, każde ich znalezisko musi zostać w wyniku, a jedna recenzja nigdy nie daje drugiego wyjątku, nawet gdy ktoś skopiuje jej folder. Komenda, która próbuje wyjść poza repozytorium (zmiana katalogu, zmienna, nakładka na powłokę), wyjątku nie dostaje."
        },
        {
          label: "Moja fraza to tylko moja fraza:",
          body: "wyjątek poziomu C istnieje dopiero, gdy wpiszę „pozwol ALLOW_…” w czacie. Te same słowa powtórzone w odpowiedzi agenta albo w raporcie podagenta niczego nie odblokowują, a każde użycie trafia do dziennika."
        },
        {
          label: "Skok zegara:",
          body: "raz zegar systemowy na chwilę przeskoczył na rok 2022. Plik z moim wyjątkiem dostał datę sprzed czterech lat i sprzątanie usunęło go jako stary, choć zostało mu pół godziny ważności. Ważność jest teraz czytana z treści pliku, nie z daty zapisu."
        },
        {
          label: "Wyłącznik:",
          body: "jeden przełącznik przywraca tryb ścisły, w którym każdy wyjątek wymaga mojej frazy, a sam przełącznik jest chroniony tak jak bramki."
        }
      ]
    },
    {
      id: "merge",
      part: 1,
      title: "Scalanie pull requesta: bez mojej frazy, ale tylko z dowodem",
      lead: "Wpisywanie frazy przy każdym rutynowym pull requeście stało się wąskim gardłem. Teraz skrypt scalający decyduje na podstawie ryzyka zmiany i dołączonego do niej dowodu.",
      figure: "merge",
      items: [
        {
          label: "Co jest dowodem:",
          body: "recenzja, która wskazuje dokładnie ten diff po jego sumie kontrolnej, z werdyktem przeliczonym ze znalezisk i z zapisów pracy samych recenzentów, a nie ze streszczenia; ważna dwie godziny. Wszystko, co dotyka logowania, płatności, migracji, zależności, CI albo instrukcji samych agentów, dalej czeka na mnie."
        },
        {
          label: "Drugi dowód, do którego agent nie sięga:",
          body: "recenzję trzymaną na komputerze agenta ten agent mógłby w teorii podrobić, więc pull request może też dostać recenzję w CI: czysta maszyna, narzędzia tylko do odczytu, konfiguracja wzięta z gałęzi bazowej. Skrypt scalający czyta ten przebieg przez API GitHuba i trzyma 90 dni werdyktów, więc przeredagowanie zmiany, żeby rzucić kośćmi jeszcze raz, na tej samej gałęzi nie działa. Jest ustawiona w trzech repozytoriach."
        },
        {
          label: "Sesje się nie mieszają:",
          body: "gdy dwie sesje pracują w jednym repozytorium, commit liczy się dla sesji, chyba że jest twardy dowód, że pochodzi z tej drugiej; w razie wątpliwości się liczy."
        },
        {
          label: "Uczciwe granice:",
          body: "recenzja w CI to jeden model, czyli dowód probabilistyczny, który spreparowany diff może próbować zagadać. Dlatego ta kontrola nie jest wymaganym statusem w ochronie gałęzi (GitHub liczy pominięte zadanie jako zaliczone) i dlatego jeden plik przywraca scalanie wyłącznie z frazą. Zaplanowany tydzień obserwacji recenzenta w CI nie ma jeszcze zapisanego wyniku."
        }
      ]
    },
    {
      id: "review",
      part: 1,
      title: "Recenzja jak w software housie, nie jak w czacie",
      lead: "Każdy recenzent AI odpowiada za jedną specjalizację i zaczyna z czystą kartą. Ich uwagi łączy skrypt, nie model: problem blokuje tylko wtedy, gdy zgłosi go niezależnie dość recenzentów albo gdy weryfikator go odtworzy, a problem bez dowodu odpada. Zadaniem weryfikatora jest obalać.",
      figure: "review",
      items: [
        {
          label: "Dziewięciu wyspecjalizowanych recenzentów:",
          body: "kod, bezpieczeństwo, dane, operacje, UX, produkt, QA, weryfikator i adwokat diabła. Każdy pracuje z krótkiej listy ponumerowanych reguł, a każda reguła ma komendę do uruchomienia, zasady wagi, stały format wyniku i rozpisany przykład fałszywego alarmu, który trzeba odrzucić. Recenzenci tylko czytają; poprawki robi główna sesja."
        },
        {
          label: "Każdy recenzent czyta swój wycinek:",
          body: "jeden audyt pokazał, że recenzenci z diffem na 9799 linii czytali z niego około 10–30%, a zepsuty blok CSS przeszedł obok trzech z nich. Teraz skrypt tnie diff według działów, a drugi skrypt uruchamia 27 mechanicznych reguł wyszukiwania i oddaje trafienia recenzentowi do oceny."
        },
        {
          label: "Dlaczego czysta karta:",
          body: "kto pisał kod, człowiek czy model, nie widzi własnych błędów. Recenzenci dostają tylko zmianę i zadanie i nigdy nie widzą swoich uwag nawzajem, bo agenci, którzy dyskutują, dryfują ku większości, nawet gdy rację miała mniejszość."
        },
        {
          label: "Decyzje z adwokatem diabła:",
          body: "decyzje architektoniczne przechodzą stałe kroki: fakty, stanowiska, obowiązkowy dysydent, agregacja w kodzie i spisany zapis decyzji. Wstrzyknięty sprzeciw to jedyna interwencja, która w badaniach zmniejsza porażki wynikające z cichej zgody w grupach agentów."
        },
        {
          label: "Kalibracja co miesiąc:",
          body: "ten sam błąd jest pakowany dwa razy, raz goły i raz z przekonującym opisem, a świeży recenzenci sprawdzają oba w losowej kolejności. Gdy werdykty się różnią, długość albo opis ich przekrzywia, i wtedy człowiek poprawia listę kontrolną."
        }
      ]
    },
    {
      id: "learning",
      part: 1,
      title: "Każda awaria staje się kontrolą: jak system się uczy",
      lead: "Awaria nie jest zamknięta, kiedy jest naprawiona. Jest zamknięta, kiedy nie może się powtórzyć bez tego, że zauważy to skrypt.",
      figure: "loop",
      items: [
        {
          label: "Nieaktualna baza zepsuła główną gałąź:",
          body: "dwa pull requesty przeszły kontrole, ale każdy na swojej starszej kopii głównej gałęzi; scalone razem zepsuły plik workflow. Teraz scalanie wymaga kontroli na aktualnym wyniku scalenia, ścisła ochrona gałęzi jest generowana dla każdego repozytorium, a blizna zapisuje mechanizm."
        },
        {
          label: "Kontrola, która nigdy się nie uruchomiła:",
          body: "bramka pusha czytała swoje wejście dwa razy i przez sześć dni nie robiła nic. Teraz każdy hook gita ma test, który uruchamia cały skrypt na prawdziwym wejściu, a cotygodniowy audyt sprawdza, czy każda bramka dalej blokuje."
        },
        {
          label: "45 kopii danych firmy:",
          body: "rozsianych po 11 plikach, a każda przeszła lint, typy, testy i recenzję. Teraz kontrola duplikatów działa na dodanych liniach (od 1.8.0: ten sam tekst sześć razy w co najmniej trzech plikach)."
        },
        {
          label: "Faktura, która zmieniła sprzedawcę:",
          body: "wartość domyślna po cichu podmieniła sprzedawcę po usunięciu profilu. Ciche wartości zastępcze w polu, które ma konsekwencje, są teraz blokerem w liście recenzenta kodu: gdy nie ma dopasowania, kod musi zatrzymać się z nazwanym błędem."
        }
      ]
    },
    {
      id: "scars-by-tool",
      part: 1,
      title: "Blizny trafiają do rejestru przez narzędzie, nie z pamięci",
      lead: "Blizna to zapisana wpadka razem z kontrolą, która ją teraz zatrzymuje. Do 18 grudnia uwaga, którą recenzenci kazali poprawiać raz po raz, stawała się blizną tylko wtedy, gdy ktoś pamiętał, żeby ją zapisać. Teraz znajduje je skrypt.",
      items: [
        {
          label: "Czego szuka narzędzie:",
          body: "pg-scars czyta dawne przebiegi recenzji i wypisuje każdą regułę, którą recenzenci kazali poprawić jako blocker albo poważną uwagę w co najmniej dwóch przebiegach, a której nadal nie ma w rejestrze. Wypisuje też lekcje bez odnośnika do przypadku, bramki albo reguły. Nie zużywa tokenów AI."
        },
        {
          label: "Pierwszy przebieg:",
          body: "w rejestrze brakowało 19 powtarzających się reguł z recenzji. Teraz to 13 wierszy, bo kilka było tym samym błędem pod różnymi nazwami."
        },
        {
          label: "Jedna nazwa na jeden błąd:",
          body: "każdy wiersz rejestru wymienia swoje synonimy, a agregator recenzji zamienia synonim recenzenta na nazwę kanoniczną, zanim zacznie liczyć. Dwóch recenzentów, którzy ten sam błąd nazwali inaczej, liczy się teraz jako zgodnych, a liczby blizn się sumują."
        },
        {
          label: "Stan:",
          body: "tryb obserwacji: narzędzie raportuje i niczego nie blokuje. Sesja uruchomiona w folderze samego systemu widzi jedną linię z otwartymi kandydatami."
        }
      ],
      link: {
        href: REPO_URL + "/blob/main/pg/adr/0028-blizny-mechanizm-observe.md",
        text: "Przeczytaj zapis decyzji →"
      }
    },
    {
      id: "guarding-the-guards",
      part: 1,
      title: "Pilnowanie strażników",
      lead: "System jakości, który agent może po cichu wyłączyć, jest dekoracją. Dlatego reguły najpierw chronią same siebie.",
      figure: "guards",
      items: [
        {
          label: "Pieczęć na warstwie kontrolnej:",
          body: "hooki, bramki gita, ustawienia i narzędzia bramek są zapieczętowane sumami kontrolnymi. Zmiana poza oknem, które sam otworzyłem, pokazuje się na starcie następnej sesji i w cotygodniowym audycie."
        },
        {
          label: "Rozszerzenia pod tym samym nadzorem:",
          body: "mody Claude Code działają wewnątrz narzędzia i omijają hooki, więc instalacja, włączenie albo aktualizacja moda wymaga mojej frazy. Wyłączenie jest zawsze dozwolone."
        },
        {
          label: "Żadnego przypadkowego usunięcia tabeli produkcyjnej:",
          body: "każda komenda, która rozmawia z bazą danych, jest śledzona do miejsca, w które celuje, łącznie z adresami połączeń, zmiennymi środowiska ustawionymi w tej samej linii i nakładkami typu docker exec albo ssh. Niszczący SQL jest blokowany, chyba że cel jest dowodnie na moim komputerze, a SQL, którego strażnik nie widzi, liczy się jako niszczący."
        },
        {
          label: "Żadnego przepisywania reguł łatką:",
          body: "nakładanie łatek, rozpakowywanie archiwów i edytory sterowane skryptem są zablokowane w folderze PG i w każdym folderze nad nim. W każdym repozytorium łatka dotykająca .git/config albo .claude/ jest blokowana ze wskazówką, żeby użyć git apply, które takich ścieżek odmawia."
        },
        {
          label: "Uczciwa granica:",
          body: "strażnik jest zbudowany przeciw pomyłkom i przeciw instrukcjom przemyconym z zewnątrz, na przykład ze strony, którą agent czyta. Nie zatrzyma agenta zdeterminowanego, żeby go obejść, bo uruchomienie dowolnego skryptu może zrobić wszystko. To zadanie sandboxa i uprawnień systemu operacyjnego i jest to zapisane w pliku znanych ograniczeń."
        }
      ]
    },
    /* ── Część 3: architektura i wydania ── */
    {
      id: "architecture",
      part: 2,
      title: "Jak zapada decyzja o architekturze i jak zostaje podjęta na stałe",
      lead: "Większość projektów decyduje o architekturze raz, w dokumencie, którego nikt więcej nie otwiera. Tutaj każda decyzja to wiersz z dowodem, a skrypt porównuje kod z tymi wierszami na starcie każdej sesji i zanim sesja może się zakończyć.",
      figure: "matrix",
      items: [
        {
          label: "Jeden wiersz na obszar:",
          body: "62 wiersze: 37 obszarów projektowania systemów (dane, skalowanie, kolejki, cache, logowanie, limity zapytań, wydania i inne) i 25 warstw narzędzi od frontendu po płatności, fakturowanie i wysyłkę paczek. Każdy wiersz to decyzja z dowodem, „nie dotyczy” z uzasadnieniem albo „nie teraz” z mierzalnym sygnałem powrotu, na przykład „ponad 50 zapytań na sekundę”."
        },
        {
          label: "Rada zamiast jednego architekta:",
          body: "dwunastu agentów pracuje równolegle, po jednym na grupę obszarów. Grupy, których decyzji trudno się potem pozbyć (kształt danych, identyfikatory, pliki, tożsamość, region, odtwarzanie po awarii), dostają najmocniejszy model i muszą być rozstrzygnięte nawet w małych projektach."
        },
        {
          label: "Skąd macierz:",
          body: "audyt z 6 października policzył 437 nazwanych opcji z kursu projektowania systemów: PG umiał wybrać spośród 46% z nich, kolejne 26% znał tylko z nazwy, a 28% nie znał wcale. Nic też nie zmuszało architekta do przejścia przez wszystkie obszary. Tego samego dnia na aplikacji klienta rada wypełniła wszystkie 37 wierszy (31 z decyzją, 5 nie dotyczy, 1 czeka na mierzalny sygnał) i wypisała około 60 luk z dowodami; przynajmniej jedna okazała się fałszywym alarmem, więc luki dalej przegląda człowiek."
        },
        {
          label: "Kod pilnuje uczciwości:",
          body: "skrypt bez AI porównuje projekt z jego decyzjami na starcie każdej sesji i wypisuje od jednej do trzech linii tylko wtedy, gdy coś nie gra: nierozstrzygnięty obszar, technologię, o której decyzje milczą, albo dowód wskazujący na plik, którego już nie ma. W nowych projektach sesja nie może się zakończyć, zostawiając rozjazd; w starych to podpowiedź."
        },
        {
          label: "Skalowanie dopiero, gdy liczby każą:",
          body: "wiersze „nie teraz” trzymają swoje progi, a drabina w siedmiu krokach prowadzi od jednego serwera przez kolejki i cache do replik bazy do odczytu, więc decyzja o skalowaniu wynika z danych, nie ze strachu."
        }
      ]
    },
    {
      id: "release",
      part: 2,
      title: "Potok wydań z AI w pętli, dla jednoosobowej firmy",
      lead: "Duże firmy mają zespół wydań, dyżury i drugiego inżyniera przy każdej zmianie. Ja nie mam, więc tę pracę wykonuje potok, a części wymagające osądu robi AI.",
      figure: "release",
      items: [
        {
          label: "Kiedy nie wracać:",
          body: "awaria bazy danych, zapora blokująca maszynę testową albo przekierowanie to nie błędy nowej wersji, więc zamiast powrotu włącza się alarm. Gdy wydanie zmieniło strukturę bazy albo funkcje serwerowe, powrót uruchomiłby stary kod na nowej strukturze, więc potok staje i pyta mnie. Po jednym automatycznym powrocie nic więcej nie cofa się samo, dopóki człowiek nie zamknie incydentu."
        },
        {
          label: "AI na dyżurze, bez kluczy do budynku:",
          body: "gdy bramka zrobi się czerwona, świeża instancja Claude na mojej subskrypcji czyta wyniki testów i zmiany z tego wydania i wpisuje diagnozę do incydentu. Może tylko czytać; komentarz publikuje osobny, zaufany krok."
        },
        {
          label: "Maszyny sprawdzają to, co maszyny umieją:",
          body: "build, typy, testy, licencje, skan wycieków sekretów i zapytania testowe to zwykłe skrypty bez tokenów AI. Recenzenci AI biorą to, co wymaga osądu, a ja to, czego nie da się cofnąć: ryzykowne scalenia, pieniądze i klucze."
        }
      ]
    },
    {
      id: "release-review",
      part: 2,
      title: "Sześć rund recenzji, zanim potok wyszedł",
      lead: "Wersja 1.7.0 przeszła sześć pełnych rund recenzji AI i dwie mniejsze kontrole ostatnich poprawek. Uwagi blokujące trzeba naprawić przed wydaniem; poważne naprawia się w tej samej rundzie.",
      figure: "rounds",
      items: [
        {
          label: "Czym były uwagi blokujące:",
          body: "dwiema dziurami bezpieczeństwa, których nie widziałem. Skrypt testowy i jego lista dozwolonych adresów były czytane ze zmiany, która uruchomiła przebieg, więc atakujący mógł podsunąć własne; a AI na dyżurze mogło przeczytać token z pliku ustawień repozytorium i wkleić go do komentarza w incydencie. Ostatnie kontrole znalazły regułę bezpieczeństwa bez testu. Wszystko naprawione przed wydaniem."
        },
        {
          label: "Uczciwa granica:",
          body: "potok nie działał jeszcze na żywym projekcie. Plan to ćwiczenie na kopii testowej w obie strony: zielony build musi trafić na domenę, a czerwony nie może."
        }
      ]
    },
    /* ── Część 4: proporcja ── */
    {
      id: "context",
      part: 3,
      title: "Te same zasady za mniejszy rachunek za kontekst",
      lead: "Każda wiadomość do modelu niesie tekst tła, który model czyta najpierw, a płaci się za niego w tokenach. Zmierzyłem udział PG i go przyciąłem, nie wyrzucając żadnej reguły.",
      figure: "context",
      items: [
        {
          label: "Pełne zasady raz na sesję:",
          body: "hook polecenia wysyła pełny protokół raz, potem jednolinijkowe przypomnienie. Po kompresji rozmowy albo w nowej sesji wysyła wszystko od nowa, a gdy nie jest pewien, co już poszło, też wysyła wszystko."
        },
        {
          label: "Pamięć aktualna i dalej kompletna:",
          body: "najnowsze punkty kontrolne idą pierwsze, niedokończona praca z innych sesji jest wypisana z tytułu, a każdy skrócony plik zachowuje listę pozostałych sekcji. Kontrola budżetu robi się czerwona, gdy tekst startowy znowu urośnie."
        },
        {
          label: "Okno kontekstu wybrane świadomie:",
          body: "Claude mieści milion tokenów, ale każda wiadomość wysyła całość od nowa. W moich zapisach pracy okno 1M zużywało około 2,3 razy więcej tygodniowego limitu niż 400k, więc okno zostaje na 400k. Próba z 600k dostała regułę ustaloną z góry: zostaje, jeśli tydzień skończy się poniżej 90% limitu i nic się nie zablokuje. Wyniku tej próby jeszcze nie zapisałem."
        }
      ]
    },
    {
      id: "model-routing",
      part: 3,
      title: "Który model i ile myślenia, z jednej tabeli",
      lead: "Każde wywołanie subagenta może wskazać model i poziom wysiłku, czyli jak długo model myśli. 18 grudnia zmierzyłem, co moje sesje naprawdę robiły. Odpowiedź: prawie nigdy tego nie robiły.",
      items: [
        {
          label: "Stan wyjściowy:",
          body: "w 7 dni 4798 wywołań subagentów. 5 z nich podało poziom wysiłku, 49 poszło na haiku, a żadne nie trzymało się tabeli, bo tabeli nie było: reguła żyła prozą w czterech miejscach, które sobie przeczyły."
        },
        {
          label: "Jedna tabela:",
          body: "teraz rodzaj zadania wyznacza model i poziom wysiłku. Wyszukiwanie idzie do sonnet z niskim wysiłkiem, pisanie i recenzja do sonnet ze średnim, trudne rozumowanie i bezpieczeństwo do opus z wysokim. Haiku nie jest używane wcale: loader odrzuca tabelę, która na nie pozwala."
        },
        {
          label: "Zmierzone, nie założone:",
          body: "pg-route --eval czyta transkrypty i raportuje, ile wywołań trzyma się tabeli, ile nie podaje poziomu wysiłku, ile nadal używa haiku i jak często każda trasa potrzebuje drugiej rundy poprawek. Proponuje zmiany, ale samej tabeli nigdy nie edytuje."
        },
        {
          label: "Czego to nie umie:",
          body: "żaden hook nie przełączy modelu wywołania, więc dźwignią jest model i wysiłek wpisane wprost w każde wywołanie. Sprawdzian 18 stycznia: ponad 60 % wywołań zgodnych z tabelą, zero na haiku, mniej niż 20 % bez poziomu wysiłku. Wyniku jeszcze nie znam."
        }
      ],
      link: {
        href: REPO_URL + "/blob/main/pg/adr/0027-routing-modeli-i-effort-observe.md",
        text: "Przeczytaj zapis decyzji →"
      }
    },
    {
      id: "proportionality",
      part: 3,
      title: "Proporcjonalność: mniej blokad przy tym samym bezpieczeństwie",
      lead: "Wersja 1.8.0. Przez tygodnie każde ryzyko, które zauważyłem, dostawało nową bramkę. Potem dziennik bramek pokazał koszt: część z nich zatrzymywała moją zwykłą pracę dużo częściej, niż łapała błąd. Dlatego jedna reguła stoi teraz nad pozostałymi: bez incydentu nie ma nowej blokady.",
      figure: "calib",
      items: [
        {
          label: "Nowa kontrola najpierw obserwuje:",
          body: "nowa bramka tylko zapisuje, co by zablokowała. Blokować może dopiero po prawdziwym incydencie, a zmiany w PG trafiają do nowych repozytoriów przez szablon, podczas gdy stare repozytoria projektów są dla agentów tylko do odczytu, chyba że poproszę."
        },
        {
          label: "Rutyny patrzą tylko na żywą pracę:",
          body: "skrypt czyta historię GitHuba i zostawia repozytoria z prawdziwą pracą w ostatnich 30 dniach, pomijając dni, w których PG przeczesywał całą flotę, tę samą zmianę rozesłaną wszędzie i boty od zależności. Na 5 grudnia to 15 z 58."
        },
        {
          label: "Czystsze liczby:",
          body: "testy pisały do tego samego dziennika co prawdziwa praca i zawyżały liczniki, z których kalibruję. Teraz testy piszą do własnego dziennika, a cotygodniowa kontrola zdrowia liczy ich ślady osobno."
        },
        {
          label: "Zrecenzowane przed wydaniem:",
          body: "kilka rund niezależnych recenzentów. Wyłapali między innymi, że jedna czkawka GitHuba mogła po cichu kosztować miesiąc kontroli podatności, a pusta odpowiedź GitHuba wyglądałaby jak spokojny miesiąc; oba przypadki kończą się teraz widoczną porażką."
        }
      ]
    },
    {
      id: "where-improving-stops",
      part: 3,
      title: "Gdzie kończy się ulepszanie",
      lead: "14 października zdecydowałem, że PG jest na razie skończony. Nie dlatego, że nic nie da się dodać, tylko dlatego, że dokładanie zaczęło kosztować więcej, niż chroniło.",
      figure: "limits",
      items: [
        {
          label: "Sygnał, który to pokazał:",
          body: "przepisanie parsera powłoki w strażniku komend przeszło dziewięć rund recenzji AI. Każda runda znajdowała nowe przypadki brzegowe i żaden z nich nie zdarzył się nigdy w prawdziwej pracy. To asymptota: wysiłek rośnie, ochrona nie. Parser zamknąłem, a strażnik, który działa dziś, zostaje taki, jaki jest."
        },
        {
          label: "Przed czym strażnik ma chronić:",
          body: "przed pomyłkami agenta i instrukcjami przemyconymi z zewnątrz. Nie przed celowym atakującym: tej walki nie da się wygrać regułami tekstowymi, bo zapisanie skryptu do pliku i uruchomienie go omija każdy parser. Nazwanie modelu zagrożenia zakończyło spór o parser jednym zdaniem."
        },
        {
          label: "Co znaczy tryb utrzymania:",
          body: "PG zmienia się tylko po incydencie, który przeszedł mimo bramek, gdy aktualizacja narzędzia albo modelu zepsuje hook, albo gdy o to poproszę. 15 listopada włączyłem z powrotem skrypt kontroli zdrowia jako cotygodniowy zegar systemowy bez wywołań modelu, a jego dawna rutyna zostaje wyłączona razem z pozostałymi; żaden nowy mechanizm nie powstaje dla samego siebie. Jakość pracy ma wynikać z kontroli, które istnieją, a nie z ich liczby."
        }
      ]
    },
    /* ── Część 5: zaufanie i codzienna praca ── */
    {
      id: "status",
      part: 4,
      title: "VERIFIED · UNVERIFIED · FAILED: słowo, które nie pozwala AI mówić tego, co chcesz usłyszeć",
      lead: "Każdy merytoryczny raport kończy się jednym z trzech słów. To najmniejsza część systemu i najłatwiejsza do przeniesienia gdzie indziej, zwłaszcza do Claude Desktop, gdzie polecenie jest jedyną ochroną.",
      items: [
        {
          label: "VERIFIED:",
          body: "twierdzenie przychodzi z dowodem, zacytowanym, a nie opisanym: komenda i jej kod wyjścia, status HTTP, linia z wyniku testów, diff, ścieżka do zrzutu ekranu."
        },
        {
          label: "UNVERIFIED:",
          body: "praca jest zrobiona, ale brakuje dowodu. Raport mówi, czego brakuje, jak to sprawdzić i co zmieniłoby wniosek. Raport bez słowa statusu liczy się jako UNVERIFIED."
        },
        {
          label: "FAILED / BLOCKED:",
          body: "co się stało, słowo w słowo, bez łagodzenia. Wszystko, co blokuje pracę (brak dostępu, decyzji, danych, sekretu albo zepsute narzędzie), idzie do pierwszej linii, nigdy na koniec."
        },
        {
          label: "Po co to jest:",
          body: "gdy użytkownik naciska błędnym twierdzeniem, modele w badaniach ustępują w około 58% przypadków, a w jednym benchmarku agenci przewidywali 61–77% sukcesu przy osiąganych 22–35%. Słowo statusu zmusza każde twierdzenie do pokazania dowodu albo przyznania, że go nie ma, a „jesteś pewien?” każe modelowi jeszcze raz sprawdzić dowody, zamiast grzecznie zmienić odpowiedź."
        },
        {
          label: "W Claude Desktop i zadaniach w tle:",
          body: "każde polecenie w tle dostaje siedmioliniowy blok weryfikacji: nie zakładaj, że polecenie jest prawdziwe; możesz odmówić i zgłosić porażkę; przeformułuj twierdzenia na neutralne pytania; zero sukcesu bez dowodu; zaatakuj własny wynik przed raportem; sprawdź ponownie, gdy ktoś podważa; zakończ słowem statusu. Blok leży w repozytorium, gotowy do wklejenia."
        }
      ]
    },
    {
      id: "vault",
      part: 4,
      title: "Hasła i klucze, których AI nigdy nie widzi",
      figure: "vault",
      items: [
        {
          label: "Sejf na moim własnym sprzęcie:",
          body: "193 klucze API, tokeny i loginy leżą w sejfie, który sam hostuję. Pośrednik przekazuje wartość prosto do procesu, który jej potrzebuje, jako zmienną środowiska, więc nigdy nie pojawia się w czacie, w kodzie ani w logach. Strażnik komend blokuje sekret wpisany w komendę, a skany przy commicie i w CI pilnują, żeby tak zostało."
        }
      ]
    },
    {
      id: "export-leak",
      part: 4,
      title: "Wyciek w publicznym pull requeście i eksporter, który teraz zamyka się przy wątpliwości",
      lead: "Publiczne repozytorium buduje skrypt, który kopiuje mój prywatny system i usuwa z niego prywatne dane. 18 grudnia pull request zbudowany przez ten skrypt niósł prywatne ścieżki z dysku i nazwę prywatnego projektu.",
      items: [
        {
          label: "Co się stało:",
          body: "lista zakazanych słów w skrypcie znała nazwiska i nazwy firm, ale nie moje ścieżki ani nazwy projektów, więc jego własna kontrola zgłosiła zero problemów. Pull request został zamknięty bez scalenia; nic z niego nie trafiło do głównej gałęzi."
        },
        {
          label: "Co się zmieniło:",
          body: "eksporter zamienia teraz moje ścieżki i nazwy projektów w każdej pisowni, którą zna, a osobna lista nazw projektów zatrzymuje cały eksport, jeśli zostanie choć jedna. Przy wątpliwości nic nie wychodzi. Bieżący plik lekcji koordynatora, który wymienia klientów, w ogóle już nie wychodzi; repozytorium trzyma sprawdzoną kopię."
        },
        {
          label: "Blizna:",
          body: "wpadka jest wierszem w rejestrze jak każda inna. Poprawka tego samego wieczoru sprawiła, że nowa reguła przestała przepisywać zwykłe słowo w pliku z danymi; ten błąd złapało publiczne CI."
        }
      ]
    },
    {
      id: "routines",
      part: 4,
      title: "Rutyny: część, która działa, kiedy nikt nie pisze",
      lead: "Najpierw skrypt, model dopiero wtedy, gdy skrypt coś znajdzie. Wszystko, co mogłoby samo szukać sobie roboty, jest wyłączone z założenia.",
      figure: "cadence",
      items: [
        {
          label: "Dlaczego są wyłączone:",
          body: "po przeprowadzce na nowy komputer 3 października większość rutyn startowała w folderze, któremu aplikacja już nie ufa, a reszta stawała na pytaniu o uprawnienia, na które nie miał kto odpowiedzieć. Żadna nie wykonała prawdziwej pracy, więc wszystkie są wyłączone do czasu naprawy ustawień. Wrócą trzy: recenzja pull requestów, cotygodniowa kontrola zdrowia i nadzór podatności. Trzy, które pracują tylko nad samym PG, zostają wyłączone."
        },
        {
          label: "Recenzja pull requestów (dni robocze):",
          body: "przegląda otwarte pull requesty w aktywnych repozytoriach tak, jak zrobiłby to starszy inżynier. Mechaniczne poprawki lądują jako osobne commity z dowodem; uwagi o projekcie i bezpieczeństwie zostają komentarzami do mojej decyzji."
        },
        {
          label: "Kontrola zdrowia (cotygodniowy zegar systemowy, włączony 15 listopada):",
          body: "skrypty sprawdzają, czy system jakości jest dalej wpięty: hooki zarejestrowane, bramki dalej blokują, które wyjątki były użyte i która rutyna zaczęła, ale nie skończyła. Nieudany albo przerwany przebieg dowolnej rutyny to czerwień."
        },
        {
          label: "Nadzór podatności (co miesiąc):",
          body: "skrypt czyta alerty podatności z samego GitHuba (włączone w 44 z 58 repozytoriów) i audytuje plik blokady zależności. Odróżnia „brak skanu” od „brak znalezisk”, więc pusty albo nieudany odczyt nigdy nie liczy się jako spokojny miesiąc. Poprawki to aktualizacje patch albo minor, zawsze jako pull request z dowodem."
        }
      ]
    },
    {
      id: "fleet",
      part: 4,
      title: "58 repozytoriów i 15, które żyją",
      lead: "Większość moich projektów jest skończona. PG dalej pilnuje wszystkich, ale rutyny poświęcają czas tylko tam, gdzie dzieje się praca.",
      figure: "waffle"
    },
    {
      id: "memory",
      part: 4,
      title: "Pamięć, pomiary i retrospektywa, która przebudowała system",
      items: [
        {
          label: "Trwała pamięć:",
          body: "lokalna baza ponad 3100 notatek; potrzebna część ładuje się na starcie każdej sesji, a każda sesja zapisuje notatkę na koniec, więc następna zaczyna od punktu kontrolnego, a nie od zera. Jedna uczciwa luka: sesje uruchomione w tymczasowym folderze roboczym nie zawsze zostawiają zapis pracy dla tej notatki, a kontrola zdrowia to zgłasza."
        },
        {
          label: "Telemetria, nie odczucia:",
          body: "każda pominięta kontrola jest zapisana z powodem, a skrypty przeszukują zapisy pracy agentów i historię gita: korekty na sesję, powtarzające się błędy narzędzi, poprawki w ciągu doby od poprzedniego commita do tego samego pliku i pliki, które zmieniają się najczęściej. To liczby decydują, co staje się bramką."
        },
        {
          label: "Retrospektywa, która miała znaczenie:",
          body: "dwanaście pętli naprawczych w jednej sesji prześledzono do przyczyn i trzy miały tę samą wadę: system deklarował kontrolę, której fizycznie nie miał. Odpowiedź była strukturalna: każda bramka dostała test dowodzący, że blokuje, a sprawdzanie, czy każda reguła ma bramkę, stało się skryptem."
        },
        {
          label: "Ta sama metoda zastosowana do mnie:",
          body: "moja praktyka czytania kodu jest zbudowana jak reszta systemu, codziennie, weryfikowalnie i publicznie: github.com/kamiljan11/code-reading-quest."
        }
      ]
    },
    {
      id: "scale",
      part: 4,
      title: "Czy to wytrzymuje skalę?",
      items: [
        {
          label: "Uczciwa odpowiedź:",
          body: "jedna funkcja jest łatwa. System na 200 tysięcy linii z niespisanymi założeniami o architekturze to miejsce, gdzie spójność się rozjeżdża. Dlatego założenia są zapisane tam, gdzie skrypt może je przeczytać: dokument architektury w repozytoriach z szablonu ma czytelny dla maszyny blok warstw i zakazanych importów, a bramka pusha blokuje nowy cykl importów albo złamaną warstwę. Stare cykle tylko ostrzegają, a historycznego długu nikt nie sprząta automatycznie."
        },
        {
          label: "Sprawdzenie zasięgu przed edycją:",
          body: "plik importowany przez ponad 40 innych jest oznaczany, a krok projektowy pyta: kto to wywołuje, co jeszcze czyta te dane i na jaki poziom ryzyka wpada zmiana."
        },
        {
          label: "Czytelne dla człowieka:",
          body: "indeks narzędzi generuje się z nagłówków samych narzędzi, a narzędzie bez opisu pokazuje się jako dług. Każda decyzja o stylu odpowiada na jedno pytanie: czy starszy inżynier, który nigdy nie widział repozytorium, uruchomi je w 15 minut, w kolejne 15 znajdzie miejsce do zmiany i zrozumie dlaczego?"
        }
      ]
    },
    {
      id: "many-sessions",
      part: 4,
      title: "Kilka sesji naraz, jeden koordynator",
      lead: "14 listopada prowadziłem pięć projektów równolegle, każdy we własnej sesji Claude Code. Do pilnowania całości wyznaczyłem jedną sesję, która sama nie pisze kodu. To protokół i szablony, nie platforma. Od 7 grudnia leży w publicznym repozytorium, w pg/orchestrator.",
      items: [
        {
          label: "Podział ról:",
          body: "koordynator jest dokładnie jeden. Prowadzi rejestr zadań i zbiera decyzje, które mogę podjąć tylko ja. Każdy projekt ma własną sesję i własną kopię roboczą repozytorium, a każdy plik ma jednego piszącego. Koordynator nie edytuje plików projektów, nie scala i nie wydaje pieniędzy."
        },
        {
          label: "Co robi w każdym obiegu:",
          body: "sprawdza, czy sesje żyją i czy żadna nie stoi z otwartą pracą, choć nie czeka na mnie. Każde twierdzenie z raportu sprawdza u źródła: w stanie pull requesta, w historii gita, w pliku na dysku. Każde zgłoszone kiedykolwiek zadanie musi być w jednym stanie: zrobione z dowodem, w toku z właścicielem, czeka na mnie, odłożone albo porzucone z powodem. Wiersz bez właściciela to zgubione zadanie."
        },
        {
          label: "Raport sesji:",
          body: "cztery linie: zrobione z dowodem, w toku, następne, odłożone albo porzucone z powodem. Ostatnia jest obowiązkowa, bo właśnie tam wychodzą na jaw zadania, które po cichu wypadły."
        },
        {
          label: "Kiedy przestać:",
          body: "sesja z pustą kolejką robi jeden przegląd świeżym okiem. Przy pełnej pętli dwa przeglądy z rzędu bez poważnego znaleziska znaczą, że dalsze przebiegi niewiele dają, i praca nad tym projektem się kończy. Nie każdy projekt dostaje tę samą pętlę i ten sam próg: ustalam je dla każdego z osobna, zanim praca ruszy."
        },
        {
          label: "Czego nauczył pierwszy dzień:",
          body: "19 lekcji z pierwszego dnia, 10 z trzech tygodni po nim i 15 z jednej nocy renderowania filmu 15 grudnia, każda z zaobserwowanej awarii. Kilka z nich: trzy sesje naraz uważały się za koordynatora. Sesja stanęła przy 82% okna kontekstu i nic jej nie wznowiło. Pobłażliwy weryfikator ukrył źródło, które zawodziło: u niego 10%, u surowszego 36%. Jedna wiadomość koordynatora uruchomiła w tle testy, kiedy grałem w grę. Długi render padł w jedną noc pięć razy, za każdym razem na innym sprawdzeniu, a wcześniej puszczone było tylko jedno z nich. Render zapełnił wspólny dysk z 40 do 22 GB wolnego w godzinę, a nikt go nie pilnował."
        },
        {
          label: "Zmiana metody zamiast kolejnej próby:",
          body: "gdy ten sam etap pada drugi raz, koordynator zatrzymuje ponawianie i pyta, czemu ten rodzaj błędu w ogóle dochodzi do drogiego etapu. Najpierw tańsze sprawdzenie przed nim, potem test samego przyrządu pomiarowego na dobrych przykładach, potem porównanie środowiska z dokumentacją narzędzia. Tej nocy dźwięk filmu sprawdzany był dopiero po 30 minutach renderu na karcie graficznej; teraz te same kontrole idą w 6 minut na procesorze, zanim render ruszy. Każda taka poprawka trafia do lekcji w tej samej turze, a w pierwszym bezpiecznym momencie staje się automatycznym sprawdzeniem. Lekcja, która niczego nie złapała, wypada."
        },
        {
          label: "Czym to nie jest:",
          body: "nic tu nie jest zautomatyzowane: rejestr to tabela w pliku edytowana ręcznie, a koordynatora uruchamiam sam. Nie ma interfejsu, demona ani bazy danych i na razie mają nie powstać. Miarą włączenia będzie dzień, w którym przy każdym sprawdzeniu żaden wiersz nie zostaje bez właściciela i żadne twierdzenie nie trafia do mnie niesprawdzone. Takiego dnia jeszcze nie zmierzyłem."
        }
      ],
      link: {
        href: REPO_URL + "/tree/main/pg/orchestrator",
        text: "Protokół i 44 lekcje w repozytorium →"
      }
    },
    {
      id: "usage-loop",
      part: 4,
      title: "Poprawki z użycia zamiast z nowości",
      lead: "Przez dwa miesiące dokładałem do systemu reguły z kursów, cudzych repozytoriów i własnych awarii. 15 listopada odwróciłem kierunek: raz w tygodniu skrypt liczy z logów samego systemu, które reguły warto zmienić. Nie wywołuje modelu, więc taki tydzień kosztuje zero tokenów.",
      items: [
        {
          label: "Trzy pytania do logów:",
          body: "która reguła nie zadziałała ani razu przez sześć tygodni pracy, którą bramkę omijam częściej, niż jej słucham, i który błąd recenzenci naprawiają w kółko w różnych repozytoriach. Pierwsza to kandydat do usunięcia, druga do poluzowania albo naprawy, trzeci do zamiany w automatyczne sprawdzenie."
        },
        {
          label: "Pierwszy raport na prawdziwych danych:",
          body: "ośmiu kandydatów, z których raport pokazuje najwyżej pięciu na tydzień. Bramkę wielkości zmiany ominąłem po blokadzie 14 razy na 14. W ciągu 28 dni recenzenci doprowadzili do naprawy braku testu ścieżki błędu 36 razy w 14 repozytoriach, cichego fallbacku 22 razy w 9, niezapisanej decyzji architektonicznej 21 razy w 9 i danych wpisanych w kod 12 razy w 8."
        },
        {
          label: "Decyzja zostaje u mnie:",
          body: "raport niczego nie blokuje, nie usuwa i nie zmienia. Przy kandydacie wpisuję „przyjęte” albo „odrzucone”, a kandydat bez decyzji wraca za tydzień. Przyjęta zmiana idzie potem zwykłą drogą: gałąź, recenzja, moja zgoda."
        },
        {
          label: "Nowe reguły tylko tam, gdzie była awaria i luka:",
          body: "tego samego dnia zestawiłem 188 zapisanych do tego czasu awarii (4 listopada było ich 185) z tym, co bramki naprawdę widzą, i dopisałem wykrywacze tam, gdzie awaria się zdarzyła, a nic jej nie łapało. Każdy zaczyna w trybie obserwacji: zapisuje, co by zablokował, i niczego nie blokuje. Sprawdziłem je na historii. Reguła na komendy kasujące wolumeny Dockera: 0 trafień w około 5300 komendach. Hurtowe nadawanie uprawnień w migracjach: 2 pliki na 2964. Jeden wykrywacz po recenzji wyrzuciłem, bo nie miał dziś czego wykrywać."
        },
        {
          label: "Czego jeszcze nie ma:",
          body: "pętla i wykrywacze zostały scalone 15 listopada, a tygodniowe uruchamianie jest włączone. Martwych reguł raport na razie nie wskaże, bo potrzebuje sześciu tygodni cotygodniowych migawek, a ma dopiero pierwszą. Czy system rzeczywiście poprawia się od samego używania, będzie widać po kilku tygodniach decyzji. Dziś tego nie wiem."
        }
      ]
    },
    /* ── Część 6: historia i użycie ── */
    {
      id: "history",
      part: 5,
      title: "Dziewiętnaście wersji w 98 dni",
      lead: "Każde wydanie odpowiadało na coś prawdziwego: audyt, porównanie z innymi projektami, awarię albo tarcie w mojej własnej pracy. Szczegóły każdej wersji są w publicznym changelogu.",
      figure: "versions",
      items: [
        {
          label: "Porównanie z 35 projektami open source (26 września):",
          body: "agenci przeszli przez 35 publicznych repozytoriów z podobnym pomysłem i z porównania wyszedł plan z 23 pozycjami, każda z plikiem i linią. Projekt zmian przeszedł recenzję bezpieczeństwa przed pierwszą linią kodu, a każda nowa reguła strażnika była odtwarzana na prawdziwych komendach z zapisów pracy, zanim mogła cokolwiek zablokować."
        },
        {
          label: "Sześć poprawek jednego dnia (28 września):",
          body: "bramka stop ufała wynikom testów zamiast kodom wyjścia, więc zepsuta konfiguracja testów mogła przejść jako „pominięte”. Od wersji 1.2.2 werdykt pochodzi wyłącznie z kodu wyjścia."
        },
        {
          label: "Trzy tygodnie w trybie utrzymania (4 listopada):",
          body: "1.9.0 zbiera to, co zmieniło się według reguły utrzymania: bramki mierzą same siebie, większe zmiany dostają plan przed kodem, więcej języków jest sprawdzanych po każdej edycji, a to, co agent wysyła po przeczytaniu treści z zewnątrz, trafia do dziennika. Większość działa w trybie obserwacji: liczy, nie blokuje."
        },
        {
          label: "Z czego system naprawdę korzysta (17 listopada):",
          body: "1.10.0 dodaje rejestr, który sprawdza, z jakich źródeł system naprawdę czyta, mapę procesów trzymaną jako dane, cotygodniową pętlę, która proponuje zmiany reguł z istniejących już dzienników, i instalator, który można uruchomić ponownie bez szkód."
        },
        {
          label: "Sześć znanych wpadek, sześć kontroli (5 grudnia):",
          body: "grudniowy eksport odpowiada na sześć sposobów, w jakie agent AI zawodzi: spis odbudowany z części folderu, zmyślone linki, przeróbka tekstu, która po cichu gubi fragmenty, wątek pracy zamknięty bez dwóch czystych rund recenzji, zakazane znaki w tekstach dla ludzi i ustępowanie pod presją bez nowych dowodów. Dodaje też kartę każdego kroku planu wykonawczego i kolejkę decyzji, które przygotowuje cotygodniowa pętla. Nowe hooki tylko zapisują albo przypominają i niczego nie blokują; reszta to narzędzia uruchamiane w razie potrzeby."
        },
        {
          label: "Cały system na widoku (7 grudnia):",
          body: "1.11.0 dodaje części, które do tej pory żyły tylko na moim laptopie: protokół koordynatora kilku sesji naraz z 29 lekcjami, jednorazową maszynę wirtualną, która na laptopie uruchamia sprawdzenia pull requestów prywatnych repozytoriów, i kontrolę, która zatrzymuje push wydający płatne minuty GitHuba. Do tego skill kolorów oparty na słowniku kombinacji kolorów Sanzo Wady."
        },
        {
          label: "Wybór modelu, blizny i bezpieczniejszy eksport (18 grudnia):",
          body: "1.12.0 kieruje każde wywołanie subagenta według jednej tabeli modelu i wysiłku, narzędziem znajduje powtarzające się uwagi z recenzji, których brakuje w rejestrze, i sprawia, że eksporter budujący publiczne repozytorium zamyka się przy wątpliwości, po tym jak pull request z prywatnymi ścieżkami został zamknięty bez scalenia."
        }
      ]
    },
    {
      id: "install",
      part: 5,
      title: "Zainstaluj u siebie",
      lead: "Cały system to publiczne repozytorium oczyszczone z prywatnych danych. Potrzebujesz Node 20+, gita i Claude Code.",
      figure: "install",
      code: [
        "git clone " + REPO_URL + ".git",
        "node install.mjs --dry-run   # pokazuje plan, niczego nie rusza",
        "node install.mjs --yes       # kopiuje do ~/.claude, scala hooki, dopisuje blok do CLAUDE.md, podpina hooki gita"
      ],
      items: [
        {
          label: "Co obiecuje instalator:",
          body: "bez --force nie nadpisze pliku, który zmieniłeś (druga wersja ląduje obok twojej; z --force najpierw robi kopię), scala twoje ustawienia zamiast je zastępować i dopisuje swoje reguły między znacznikami, więc aktualizacja wymienia tylko ten blok. Hooki gita są opcjonalne. Na koniec uruchamia autotest, a dowodem jest zielony wynik, nie słowo instalatora."
        },
        {
          label: "Co zawiera publiczny eksport (7 grudnia):",
          body: "16 hooków, 3 bramki gita, 83 narzędzia bez tokenów z 79 zestawami testów, 9 działów recenzentów, doktrynę z 211 bliznami, szablon repozytorium z CI i parsowanymi blokami granic, definicje rutyn dla obu narzędzi, 21 skilli, protokół koordynatora, maszynę wirtualną CI, deinstalator i dokumentację z diagramami z tej strony: 615 plików."
        },
        {
          label: "Język:",
          body: "zasady pracy mają pełną wersję angielską (PG_LANG=en, ustawiane z języka systemu), a każdy komunikat blokady ma angielską linię z wyjściem awaryjnym. Doktryna i listy recenzentów są dalej po polsku (model czyta je bez problemu); README jest w obu językach."
        }
      ],
      link: { href: REPO_URL, text: "Otwórz repozytorium →" }
    },
    {
      id: "honest-limits",
      part: 5,
      title: "Uczciwe granice",
      paragraphs: [
        "Korzystam z modeli bazowych przez ich dostawców; nie trenuję ich. Niezawodność jest sprawdzona w skali jednego właściciela i kilkudziesięciu repozytoriów, nie dużej firmy. Działy recenzentów kosztują tokeny (mniej więcej cztery pojedyncze recenzje przy T2 i osiem do dziesięciu przy T3), dlatego darmowe kontrole skryptowe idą pierwsze. Scalanie bez mojej frazy opiera się na recenzji jednego modelu, czyli na dowodzie probabilistycznym. Część bramek zależy od tego, czy repozytorium ma to, co sprawdzają, i pomija się z zapisanym powodem, gdy nie ma.",
        "Dwie części są zaprojektowane, ale jeszcze nie przećwiczone: potok wydań nie miał ćwiczenia na żywym projekcie, a rutyny są wyłączone do czasu naprawy ustawień. Strażnik zatrzymuje pomyłki, nie zdeterminowanego atakującego. Sens tej strony nie polega na tym, że nic nie może pójść źle. Polega na tym, że sposoby, w jakie praca z AI idzie źle, są rozbrajane jawnie, i na tym, że wiem, gdzie dokładanie reguł przestaje się opłacać."
      ]
    },
    ...tellSectionsPl
  ],
  figures: {
    arch: {
      kamil: "KAMIL",
      kamilSub: "spec · architektura · review · wdrożenie",
      code: "Claude Code",
      codeSub1: "kod · CI · produkcja",
      codeSub2: "GitHub · przeglądarka · mail (MCP)",
      cowork: "Claude Desktop (Cowork)",
      coworkSub1: "poczta · dokumenty · research",
      coworkSub2: "outreach · design · operacje",
      shared: "te same reguły · ta sama pamięć",
      vault: "SEJF",
      vaultSub: "193 sekrety",
      vaultNote1: "klucze trafiają do procesu,",
      vaultNote2: "nigdy do czatu",
      memory: "PAMIĘĆ",
      memorySub: "3100+ notatek",
      memoryNote1: "ładowana na starcie sesji,",
      memoryNote2: "sesje same się opisują",
      gates: "PG · BRAMKI",
      gatesList: "prompt · edycja · komenda · stop · commit · push · CI · review · dowód z produkcji",
      projects: "KAŻDY PROJEKT",
      projectsSub: "58 repozytoriów: aplikacje, strony, automatyzacje",
      caption: "PG to warstwa meta: te same bramki leżą pod każdym projektem, jakikolwiek by był. Ja wyznaczam kierunek; dowody wracają w górę."
    },
    mind: {
      center: "WYŻSZY UMYSŁ",
      centerSub: "PG · PROMPT-GUARD",
      branches: [
        {
          title: "Warstwa promptu",
          leaves: ["protokół w każdym prompcie", "skompresowane raporty", "router skilli"]
        },
        {
          title: "Hooki na zdarzeniach",
          leaves: ["edycja → lint + typy", "strażnik komend", "bramka stop: tier z diffu"]
        },
        {
          title: "Bramki gita",
          leaves: [
            "sekrety · świeżość bazy",
            "zależności · duplikaty · TODO",
            "lint SQL · granice"
          ]
        },
        {
          title: "Działy recenzentów",
          leaves: [
            "kod · bezpieczeństwo · dane · ops",
            "ux · produkt · qa",
            "weryfikator · adwokat diabła"
          ]
        },
        {
          title: "Doktryna",
          leaves: ["projekt przed kodem", "„gotowe” wg poziomu ryzyka", "211 blizn"]
        },
        {
          title: "Szablon repo",
          leaves: [
            "CI + testy mutacyjne",
            "parsowane granice",
            "matryca QA · prywatność · runbook"
          ]
        },
        {
          title: "Rutyny",
          leaves: ["recenzent PR · kontrola zdrowia", "nadzór podatności", "wstrzymane do naprawy"]
        },
        {
          title: "Samotesty",
          leaves: ["każda bramka ma test", "pokrycie reguła → bramka", "audyt zdrowia"]
        }
      ],
      caption: "Osiem części, jedna zasada: nic ważnego nie istnieje tylko jako tekst. Każda reguła ma automatyczną kontrolę."
    },
    pipe: {
      stages: [
        "prompt",
        "edycja",
        "komenda",
        "koniec sesji",
        "commit",
        "push",
        "CI",
        "merge",
        "produkcja"
      ],
      gates: [
        "protokół w prompcie",
        "lint + typy",
        "strażnik + no-verify",
        "tier + testy + recenzenci",
        "opis · sekrety · zależności · SQL",
        "bez main + rozmiar + cykle",
        "mutacje + sekrety",
        "tylko aktualny merge-ref",
        "200 z prawdziwej domeny"
      ],
      live: "LIVE",
      blocked: "żadnego cichego omijania: bramkę jakości można przejść tylko z wpisem w dzienniku · ryzykowne kroki dopiero po recenzji podagentów · kroki nieodwracalne i same bramki dopiero po moim „pozwol ALLOW_…” w czacie · rutynowy pull request scala się bez mojej frazy tylko z dowodem recenzji",
      caption: "Dziewięć punktów kontroli na drodze zmiany. Decyzje podejmuję ja; kontrole pilnują, żeby nic nie umknęło."
    },
    tiers: {
      costTitle: "koszt recenzji",
      rungs: [
        {
          tier: "T0",
          trigger: "dokumentacja, teksty, style, zasoby",
          reviewers: "tylko kontrole skryptowe",
          cost: 0,
          costLabel: "0 tokenów AI"
        },
        {
          tier: "T1",
          trigger: "jeden odizolowany komponent albo helper",
          reviewers: "recenzja kodu zalecana",
          cost: 1,
          costLabel: "≈ 1 recenzja"
        },
        {
          tier: "T2",
          trigger: "wspólna logika, API, zależności, CI, > 150 linii",
          reviewers: "kod + operacje (+ UX, + dane)",
          cost: 4,
          costLabel: "≈ 4 recenzje"
        },
        {
          tier: "T3",
          trigger: "logowanie, uprawnienia, płatności, sekrety, migracje, cron, > 600 linii",
          reviewers: "kod + bezpieczeństwo + dane + operacje → weryfikator",
          cost: 9,
          costLabel: "≈ 8–10 recenzji"
        }
      ],
      caption: "Poziom wynika ze ścieżek i rozmiaru zmiany, nigdy z polecenia. Bezpieczeństwo przy T3 recenzuje najmocniejszy model; dane też, gdy zmiana dotyka schematu albo migracji."
    },
    exceptions: {
      whoLabel: "kto decyduje",
      windowLabel: "na jak długo",
      examplesLabel: "na przykład",
      levels: [
        {
          level: "A · agent",
          who: "agent naprawia problem albo świadomie idzie dalej; każde przejście trafia do dziennika z nazwą bramki",
          window: "jedno przejście, zapisane",
          examples: "rozmiar zmiany, TODO bez wpisu, zakomentowany kod, powtórzony tekst, granice modułów, format commita",
          tone: "a"
        },
        {
          level: "B · po recenzji",
          who: "agent, ale dopiero gdy podagenci zrecenzowali dokładnie ten kod, a on poprawił ich uwagi",
          window: "15 minut, jedna komenda, jedno repozytorium",
          examples: "kasowanie plików, twardy reset, czyszczenie repozytorium, nieznana zależność, kolumna z danymi osobowymi",
          tone: "n"
        },
        {
          level: "C · tylko ja",
          who: "ja, frazą wpisaną w czacie",
          window: "30 minut, 3 użycia (60 minut i do 200 użyć przy pracy nad samym PG)",
          examples: "zmiany w bramkach, push na main, sekrety w commicie, osłabione CI, force-push, usunięcie repozytorium",
          tone: "b"
        }
      ],
      caption: "Poziom C obejmuje to, czego nie da się cofnąć albo co wyłączyłoby inne kontrole. Gdyby agent mógł zatwierdzać zmiany we własnych bramkach, A i B nic by nie znaczyły."
    },
    merge: {
      start: "pull request",
      checks: "wszystkie kontrole zielone na aktualnym wyniku scalenia",
      autoLabel: "scala się sam",
      phraseLabel: "czeka na moją frazę",
      branches: [
        { when: "sama dokumentacja", needs: "recenzja niepotrzebna", auto: true },
        {
          when: "zwykła zmiana kodu (T1)",
          needs: "recenzja kodu dokładnie tego diffu",
          auto: true
        },
        { when: "wspólna logika (T2)", needs: "recenzja kodu i operacji", auto: true },
        {
          when: "T3, logowanie, płatności, migracje, zależności, CI, instrukcje agentów",
          needs: "moje „pozwol ALLOW_MERGE”",
          auto: false
        }
      ],
      caption: "Włączone od 4 października. Recenzja musi wskazać diff po sumie kontrolnej i jest ważna dwie godziny."
    },
    review: {
      orchestrator: "ORKIESTRATOR",
      gates: "SKRYPTY",
      gatesSub: "lint · typy · testy · SQL",
      finders: ["kod", "bezpieczeństwo", "dane · operacje", "ux · produkt · qa"],
      aggregate: "AGREGACJA",
      aggregateSub: "k-z-n · z dowodem",
      verifier: "WERYFIKATOR",
      verifierSub: "odtwórz albo obal",
      fixer: "FIX + BRAMKI",
      rule: "zero czatu między agentami · uwaga bez wykonanej komendy się nie liczy",
      caption: "Recenzenci dostają tylko kod po kontrolach skryptowych. Uwagi łączy skrypt. Weryfikator szuka błędów, a nie potwierdzeń."
    },
    rounds: {
      blockingLabel: "blokujące",
      majorLabel: "poważne",
      rounds: [
        { label: "runda 1", blocking: 1, major: 11 },
        { label: "runda 2", blocking: 1, major: 13 },
        { label: "runda 3", blocking: 0, major: 11 },
        { label: "runda 4", blocking: 0, major: 8 },
        { label: "runda 5", blocking: 0, major: 9 },
        { label: "runda 6", blocking: 0, major: 8 },
        { label: "kontrole końcowe", blocking: 1, major: 2, final: true }
      ],
      caption: "Wydanie 1.7.0: uwagi w każdej rundzie recenzji. Rundy 1–6 prowadziło trzech albo czterech recenzentów; dwie kontrole końcowe poprawek dwóch."
    },
    loop: {
      steps: [
        "incydent albo powtórzona korekta",
        "analiza przyczyn: pięć „dlaczego”",
        "blizna + numer reguły",
        "bramka + test, że blokuje",
        "skrypt liczy reguły bez bramki",
        "audyt zdrowia"
      ],
      caption: "Pętla napędza się sama: audyt zdrowia (cotygodniowy zegar, włączony 15 listopada) wyłapuje kontrole, które przestały działać, i każda z nich staje się nową blizną."
    },
    matrix: {
      rows: [
        {
          title: "Wiersze w każdej macierzy projektu",
          total: "62",
          segments: [
            { label: "obszary projektowania systemów", value: 37, tone: "a" },
            { label: "warstwy narzędzi w stacku", value: 25, tone: "n" }
          ]
        },
        {
          title: "Nazwane opcje z kursu, przed 1.5.0",
          total: "437",
          unit: "%",
          segments: [
            { label: "PG wiedział, kiedy wybrać", value: 46, tone: "a" },
            { label: "tylko nazwa", value: 26, tone: "n" },
            { label: "brak", value: 28, tone: "b" }
          ]
        },
        {
          title: "Obszary, w których proces wymuszał decyzję, przed 1.5.0",
          total: "37",
          segments: [
            { label: "tak", value: 15, tone: "a" },
            { label: "częściowo", value: 11, tone: "n" },
            { label: "nie", value: 11, tone: "b" }
          ]
        },
        {
          title: "Pierwszy prawdziwy przebieg: aplikacja klienta, 6 października",
          total: "37 wierszy",
          segments: [
            { label: "decyzja", value: 31, tone: "a" },
            { label: "nie dotyczy", value: 5, tone: "n" },
            { label: "nie teraz, z sygnałem", value: 1, tone: "b" }
          ]
        }
      ],
      caption: "Audyt zmierzył lukę; macierz ją zamyka, bo każdy obszar staje się wierszem, który sprawdza skrypt."
    },
    release: {
      steps: [
        {
          title: "build i testy",
          detail: "kontrole, które przechodzi już każdy pull request",
          tone: "a"
        },
        {
          title: "sondowanie podglądu",
          detail: "automatyczne zapytania na ścieżkach, które nie mogą się zepsuć",
          tone: "a"
        },
        {
          title: "10 minut czekania",
          detail: "nowy build testowany poza ruchem, zanim domena się przełączy",
          tone: "a"
        },
        { title: "15 minut obserwacji", detail: "żywa strona sprawdzana co 30 sekund", tone: "a" }
      ],
      rollback: "trzy nieudane sprawdzenia z rzędu (około minuty) przywracają ostatnią dobrą wersję, raz; potem decyduje człowiek",
      caption: "Zaprojektowane i zrecenzowane; jeszcze nie przećwiczone na żywym projekcie."
    },
    context: {
      beforeLabel: "przed",
      afterLabel: "po",
      rows: [
        {
          label: "Zasady doklejane do kolejnego polecenia o kodzie",
          before: 4.9,
          after: 0.9,
          beforeText: "4,9 KB",
          afterText: "0,9 KB"
        },
        {
          label: "Pamięć ładowana na starcie sesji",
          before: 35,
          after: 25,
          beforeText: "35 KB",
          afterText: "25 KB"
        },
        {
          label: "Tygodniowy limit zużyty na zapytanie: okno 1M (przed) vs 400k (po)",
          before: 2.3,
          after: 1,
          beforeText: "≈ 2,3×",
          afterText: "1×"
        }
      ],
      caption: "Wersje 1.4.0 i 1.8.0. Kilobajty zmierzone na doklejanym tekście; proporcja okien oszacowana z moich zapisów pracy."
    },
    calib: {
      gateLabel: "bramka",
      beforeLabel: "przed 1.8.0",
      afterLabel: "od 1.8.0",
      rows: [
        {
          gate: "rozmiar zmiany",
          before: "400 linii kodu",
          after: "1500; jeden temat zostaje razem"
        },
        {
          gate: "powtórzony tekst",
          before: "3 razy w 2 plikach",
          after: "6 razy w 3 plikach; dane startowe pomijane"
        },
        {
          gate: "kasowanie cache builda",
          before: "zablokowane",
          after: "dozwolone; .. i linki dalej blokowane"
        },
        {
          gate: "lint po edycji",
          before: "każdy plik",
          after: "pomija jednorazowe skrypty poza projektem"
        },
        {
          gate: "changelog",
          before: "linia w każdym pull requeście",
          after: "zbierany z tytułów przy wydaniu"
        },
        { gate: "zasięg rutyn", before: "każde repozytorium", after: "tylko aktywne: 15 z 58" }
      ],
      caption: "Progi przestrojone według dziennika bramek, z odsianymi przebiegami testów. Każda zmiana mówi, jak ją cofnąć."
    },
    limits: {
      triggersTitle: "PG dalej się zmienia, gdy",
      triggers: [
        {
          label: "przejdzie incydent:",
          body: "prawdziwa awaria, którą bramka powinna była złapać."
        },
        {
          label: "zmieni się narzędzie albo model:",
          body: "aktualizacja psuje hook albo zmienia zachowanie agenta."
        },
        { label: "poproszę:", body: "świadoma decyzja, a nie rutyna, która szuka sobie roboty." }
      ],
      wallsTitle: "Żadna reguła nie sięga",
      walls: [
        {
          label: "zdeterminowanego atakującego:",
          body: "zapisanie skryptu do pliku i uruchomienie go bije każdą regułę tekstową; to zadanie systemu operacyjnego."
        },
        {
          label: "sensu kodu:",
          body: "sprawdzanie wzorców nie odróżni dobrej logiki od złej; od tego są recenzja i testy."
        },
        {
          label: "miary, która stała się celem:",
          body: "gdy celem jest liczba bramek albo zielonych przebiegów, przestaje ona mierzyć jakość."
        }
      ],
      signalTitle: "Sygnał stopu:",
      signal: "dwie rundy z rzędu, które znajdują tylko przypadki brzegowe niewidziane w prawdziwej pracy. Przepisywanie parsera trafiło na niego po dziewięciu.",
      caption: "Decyzja z 14 października 2026. Jakość pracy ma wynikać z kontroli, które istnieją, a nie z ich liczby."
    },
    vault: {
      vault: "SEJF",
      vaultSub: "193 sekrety · self-hosted",
      bridge: "POŚREDNIK",
      bridgeSub: "przekazuje do procesu",
      target: "PROCES DOCELOWY",
      targetSub: "deploy · wywołanie API · CI",
      never: ["czat ✕", "kod ✕", "logi ✕"],
      caption: "Agent może użyć hasła lub klucza, którego nigdy nie zobaczy."
    },
    cadence: {
      status: "Stan na 15 listopada: rutyny PG wyłączone do czasu naprawy ustawień; kontrola zdrowia działa zamiast tego jako zegar systemowy.",
      rows: [
        { name: "Recenzja pull requestów", dots: 5, freq: "dni robocze · wraca" },
        { name: "Kontrola zdrowia", dots: 1, freq: "co tydzień · zegar od 15 listopada" },
        { name: "Nadzór podatności", dots: 1, freq: "co miesiąc · wraca" },
        { name: "Kalibracja recenzentów", dots: 1, freq: "co miesiąc · zostaje wył." },
        { name: "Przegląd podobnych projektów", dots: 1, freq: "co miesiąc · zostaje wył." },
        { name: "Przegląd modeli", dots: 1, freq: "co miesiąc · zostaje wył." },
        { name: "Sprzątanie repozytorium", dots: 0, freq: "tylko ręcznie", manual: true }
      ],
      caption: "Kropki pokazują planowaną częstotliwość. Trzy, które zostają wyłączone, pracują tylko nad samym PG, a ten jest w trybie utrzymania."
    },
    waffle: {
      groups: [
        { label: "aktywne w ostatnich 30 dniach", count: 15, tone: "a" },
        { label: "skończone albo w spoczynku", count: 42, tone: "n" },
        { label: "nigdy nie sprawdzane przez rutyny", count: 1, tone: "b" }
      ],
      facts: [
        { n: "36", label: "z ochroną gałęzi, w tym 32 ścisłą" },
        { n: "44", label: "z włączonymi alertami podatności GitHuba" }
      ],
      caption: "Jeden kwadrat to jedno repozytorium; policzone z GitHuba 5 grudnia 2026."
    },
    versions: {
      ticks: [
        { day: 0, label: "12 wrz" },
        { day: 19, label: "1 paź" },
        { day: 32, label: "14 paź" },
        { day: 66, label: "17 lis" },
        { day: 86, label: "7 gru" },
        { day: 97, label: "18 gru" }
      ],
      points: [
        { v: "1.0.0", date: "12 wrz", day: 0, theme: "pierwszy publiczny eksport Prompt-Guard" },
        {
          v: "1.1.0",
          date: "13 wrz",
          day: 1,
          theme: "pełny protokół po angielsku, dwujęzyczne blokady"
        },
        {
          v: "1.2.0",
          date: "27 wrz",
          day: 15,
          theme: "przebudowa po porównaniu z 35 projektami open source",
          explainId: "compare"
        },
        {
          v: "1.2.1–1.2.6",
          date: "28 wrz",
          day: 16,
          patches: 6,
          explainId: "patches",
          theme: "sześć poprawek: werdykt testów tylko z kodu wyjścia"
        },
        { v: "1.3.0", date: "5 paź", day: 23, theme: "pull requesty scalane z dowodem recenzji" },
        {
          v: "1.4.0",
          date: "5 paź",
          day: 23,
          theme: "te same zasady za mniejszy rachunek za kontekst"
        },
        {
          v: "1.5.0",
          date: "6 paź",
          day: 24,
          theme: "wiersz dla każdego obszaru projektowania systemów"
        },
        {
          v: "1.6.0",
          date: "10 paź",
          day: 28,
          theme: "rozszerzenia pod nadzorem, każda warstwa stacku"
        },
        {
          v: "1.7.0",
          date: "11 paź",
          day: 29,
          theme: "architektura podjęta na stałe, potok wydań"
        },
        { v: "1.8.0", date: "14 paź", day: 32, theme: "proporcjonalność, potem tryb utrzymania" },
        { v: "1.9.0", date: "4 lis", day: 53, theme: "pomiar w trybie utrzymania" },
        { v: "1.10.0", date: "17 lis", day: 66, theme: "z jakich źródeł system naprawdę korzysta" },
        {
          v: "1.11.0",
          date: "7 gru",
          day: 86,
          theme: "koordynator i maszyna wirtualna CI na widoku"
        },
        {
          v: "1.12.0",
          date: "18 gru",
          day: 97,
          theme: "model z tabeli, blizny z narzędzia, bezpieczniejszy eksport"
        }
      ],
      caption: "Pasek ma jedną komórkę na dzień; wypełniona komórka to wydanie, a liczba oznacza kilka wydań tego dnia."
    },
    ideas: {
      rows: [
        {
          idea: "Kontrole, nie spisane reguły",
          before: "reguła zapisana jako tekst, którą agent może zapomnieć",
          after: "bramka, która uruchamia się sama, z testem dowodzącym, że blokuje",
          why: "gdy reguła była tylko spisana, 79% commitów i tak szło prosto na główną gałąź"
        },
        {
          idea: "Każda awaria staje się kontrolą",
          before: "pomyłka, a potem obietnica, że będziemy ostrożniejsi",
          after: "blizna zapisana z przyczyną, a potem nowa bramka albo punkt listy kontrolnej",
          why: "211 prawdziwych awarii jest skatalogowanych jako blizny, a każdy punkt listy kontrolnej wskazuje incydent albo źródło"
        },
        {
          idea: "Dowód, nie deklaracja",
          before: "„gotowe”, bo agent tak mówi",
          after: "komenda się wykonała, wynik sprawdzono, a raport kończy się słowem VERIFIED, UNVERIFIED albo FAILED",
          why: "w jednym benchmarku 75,8% porażek agentów kodujących, którzy sami oceniali wynik, zostało zgłoszonych jako sukces"
        }
      ],
      beforeLabel: "Zamiast",
      afterLabel: "Teraz",
      whyLabel: "Dlaczego",
      caption: "Każda idea zamienia nawyk na mechanizm; powodem jest zmierzona liczba, nie upodobanie."
    },
    guards: {
      core: "REGUŁY",
      coreSub: "hooki, bramki gita, ustawienia i narzędzia bramek",
      guardsTitle: "Co nie pozwala ich wyłączyć",
      guards: [
        {
          label: "Pieczęć:",
          body: "sumy kontrolne na warstwie kontrolnej; zmiana poza oknem, które otworzyłem, pokazuje się w następnej sesji i w audycie zdrowia"
        },
        {
          label: "Rozszerzenia:",
          body: "instalacja, włączenie albo aktualizacja moda wymaga mojej frazy; wyłączenie jest zawsze dozwolone"
        },
        {
          label: "Cel bazy danych:",
          body: "niszczący SQL jest blokowany, chyba że cel jest dowodnie na moim komputerze"
        },
        {
          label: "Łatki:",
          body: "nakładanie łatek i rozpakowywanie archiwów jest zablokowane w folderze PG i w każdym folderze nad nim"
        }
      ],
      outer: "Piaskownica systemu operacyjnego:",
      outerSub: "granica przeciw agentowi zdeterminowanemu, żeby obejść strażnika. PG nie twierdzi, że ją trzyma.",
      caption: "Zbudowane przeciw pomyłkom i instrukcjom przemyconym z zewnątrz, nie przeciw zdeterminowanemu agentowi."
    },
    install: {
      steps: [
        {
          title: "skopiuj repozytorium",
          detail: "git clone; potrzebne Node 20+, git i Claude Code",
          tone: "a"
        },
        { title: "próba na sucho", detail: "pokazuje plan i niczego nie rusza", tone: "a" },
        {
          title: "instalacja",
          detail: "kopiuje do ~/.claude i bez --force nie nadpisze pliku, który zmieniłeś",
          tone: "a"
        },
        {
          title: "autotest, sam",
          detail: "instalator kończy się nim; dowodem jest zielony wynik, nie jego słowo",
          tone: "a"
        }
      ],
      rollback: "deinstalator jest w tym samym repozytorium",
      caption: "Publiczny eksport z 7 grudnia: 615 plików oczyszczonych z prywatnych danych."
    }
  },
  explain: explainPl,
  explainUi: explainUiPl,
  colophon: "Ta strona przeszła przez proces, który opisuje: szkic napisał agent, tekst przeszedł przez opisane wyżej bramki i recenzję AI, a ja go zrecenzowałem i opublikowałem. Liczby pochodzą z komend uruchomionych w dniu publikacji, nie z pamięci."
};
const CONTENT = {
  en,
  pl
};
const TABS = {
  en: {
    system: "The system",
    skills: "Skills and agents",
    label: "Page sections",
    part: "Part",
    toMap: "Back to the page map",
    withChart: "with a chart",
    chartSr: " (chart)",
    counts: "System counts"
  },
  pl: {
    system: "System",
    skills: "Skille i agenci",
    label: "Sekcje strony",
    part: "Część",
    toMap: "Wróć do mapy strony",
    withChart: "z wykresem",
    chartSr: " (wykres)",
    counts: "Liczby systemu"
  }
};
const TAB_ACTIVE = {
  includeSearch: true,
  explicitUndefined: true
};
function ClaudeTabs({
  lang
}) {
  const t = TABS[lang];
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("nav", { className: "hm-tabs", "aria-label": t.label, children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(Link, { to: "/claude", search: (prev) => ({
      ...prev,
      tab: void 0
    }), activeOptions: TAB_ACTIVE, className: "hm-tab", children: t.system }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Link, { to: "/claude", search: (prev) => ({
      ...prev,
      tab: "skills"
    }), activeOptions: TAB_ACTIVE, className: "hm-tab", children: t.skills })
  ] });
}
function ClaudeHead({
  title,
  role,
  lang
}) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("header", { className: "cv-head", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { children: title }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "cv-role", children: role })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(ClaudeTabs, { lang })
  ] });
}
function ItemList({
  items
}) {
  return /* @__PURE__ */ jsxRuntimeExports.jsx("ul", { className: "cv-list", children: items.map((it) => /* @__PURE__ */ jsxRuntimeExports.jsxs("li", { children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("b", { children: it.label }),
    " ",
    it.body
  ] }, it.label)) });
}
function PageMap({
  c,
  lang
}) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "cv-sec", "aria-labelledby": "page-map", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { id: "page-map", children: c.mapTitle }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "ai-lead", children: c.mapLead }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("nav", { "aria-label": c.tocLabel, children: /* @__PURE__ */ jsxRuntimeExports.jsx("ol", { className: "pm-grid", children: c.parts.map((p, i) => {
      const secs = c.sections.filter((s) => s.part === i);
      return /* @__PURE__ */ jsxRuntimeExports.jsxs("li", { className: "pm-card", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("a", { className: "pm-head", href: `#part-${i + 1}`, children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "pm-n", "aria-hidden": "true", children: i + 1 }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "pm-title", children: p.title })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "pm-blurb", children: p.blurb }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("ol", { className: "pm-links", children: secs.map((s) => /* @__PURE__ */ jsxRuntimeExports.jsxs("li", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("a", { href: `#${s.id}`, children: s.title }),
          s.figure && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "pm-fig", title: TABS[lang].withChart, children: /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "sr-only", children: TABS[lang].chartSr }) })
        ] }, s.id)) })
      ] }, p.title);
    }) }) })
  ] });
}
function PartDivider({
  c,
  i,
  lang
}) {
  const t = TABS[lang];
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "pm-divider", id: `part-${i + 1}`, children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "pm-divider-n", children: [
      t.part,
      " ",
      i + 1,
      " / ",
      c.parts.length
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "pm-divider-t", children: c.parts[i].title }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("a", { className: "pm-divider-up", href: "#page-map", "aria-label": t.toMap, children: "↑" })
  ] });
}
function SectionBlock({
  s,
  c
}) {
  const explained = s.figure ? c.explain[s.figure] : void 0;
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "cv-sec ai-sec", "aria-labelledby": s.id, children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { id: s.id, children: s.title }),
    s.lead && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "ai-lead", children: s.lead }),
    s.figure && (explained?.length ? /* @__PURE__ */ jsxRuntimeExports.jsx(ExplainedFigure, { items: explained, ui: c.explainUi, children: /* @__PURE__ */ jsxRuntimeExports.jsx(Figure, { k: s.figure, f: c.figures }) }) : /* @__PURE__ */ jsxRuntimeExports.jsx(Figure, { k: s.figure, f: c.figures })),
    s.paragraphs?.map((p, i) => (
      // static copy, never reordered: the position is a stable key
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { children: p }, `${s.id}-${String(i)}`)
    )),
    s.code && /* @__PURE__ */ jsxRuntimeExports.jsx("ul", { className: "cv-list", children: s.code.map((line) => /* @__PURE__ */ jsxRuntimeExports.jsx("li", { children: /* @__PURE__ */ jsxRuntimeExports.jsx("code", { children: line }) }, line)) }),
    s.items && /* @__PURE__ */ jsxRuntimeExports.jsx(ItemList, { items: s.items }),
    s.faq && /* @__PURE__ */ jsxRuntimeExports.jsx(Faq, { items: s.faq }),
    s.link && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { children: /* @__PURE__ */ jsxRuntimeExports.jsx("a", { href: s.link.href, target: "_blank", rel: "noopener noreferrer", children: s.link.text }) })
  ] });
}
function ClaudePage() {
  const [lang] = useLang("en");
  const {
    tab
  } = Route$h.useSearch();
  const c = CONTENT[lang];
  if (tab === "skills") {
    return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "cv-page", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("article", { className: "cv-paper", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(ClaudeHead, { title: c.title, role: c.role, lang }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(SkillsTab, { lang })
    ] }) });
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "cv-page", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "read-progress", "aria-hidden": "true" }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("article", { className: "cv-paper", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(ClaudeHead, { title: c.title, role: c.role, lang }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "ai-lead", children: c.versionLine }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "cv-sec ai-sec", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { children: c.intro }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { children: /* @__PURE__ */ jsxRuntimeExports.jsx("a", { href: REPO_URL, target: "_blank", rel: "noopener noreferrer", children: c.repoCta }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "ai-stats ai-stats-8", role: "group", "aria-label": TABS[lang].counts, children: c.stats.map((s) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "ai-stat", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "ai-stat-n", children: s.n }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "ai-stat-l", children: s.label })
        ] }, s.label)) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "ai-stats-note", children: c.statsNote })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(PageMap, { c, lang }),
      c.sections.map((s, idx) => /* @__PURE__ */ jsxRuntimeExports.jsxs(reactExports.Fragment, { children: [
        (idx === 0 || c.sections[idx - 1].part !== s.part) && /* @__PURE__ */ jsxRuntimeExports.jsx(PartDivider, { c, i: s.part, lang }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(SectionBlock, { s, c })
      ] }, s.id)),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "ai-colophon", children: c.colophon })
    ] })
  ] });
}
export {
  ClaudePage as component
};
