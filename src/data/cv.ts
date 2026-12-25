import { type Lang } from "../i18n";

/**
 * CV content for /cv, in both languages.
 *
 * Written to the `cv-writing` skill (~/.claude/skills/cv-writing), built from
 * real published CVs and PL/EN career sources:
 * - PL bullets use the nominal form ("Budowa platformy…"), never the third
 *   person past ("zbudował") that no real Polish CV in the sample used;
 * - EN bullets start with a verb in implied first person, no pronoun;
 * - skills are short grouped lists, not sentences;
 * - no secondary-school line (Kamil's call, 2026-09-21).
 * cv.test.ts checks these rules, so a later edit cannot drift back.
 *
 * Titles and dates follow Kamil's LinkedIn experience page (2026-09-21), except where he
 * corrected them: AI-coded systems start in 2025, not 2024 (2026-11-12). Dates are start
 * years only. Refreshed 2026-11-12 from the CV he sent out (projects from LinkedIn).
 */

/** `url` links the entry title; text may use the blog inline syntax [label](https://…) (src/lib/inline.ts). */
export type Job = {
  role: string;
  org: string;
  url?: string;
  loc?: string;
  dates: string;
  bullets: string[];
};
export type Labeled = { label: string; body: string };

export type CV = {
  download: string;
  role: string;
  contact: string;
  sec: {
    summary: string;
    skills: string;
    experience: string;
    projects: string;
    education: string;
    languages: string;
    openTo: string;
  };
  summary: string;
  skills: Labeled[];
  experience: Job[];
  projects: Job[];
  education: Labeled[];
  languages: Labeled[];
  openTo: string;
};

export const CV_CONTENT: Record<Lang, CV> = {
  en: {
    download: "Download PDF",
    role: "AI Automation & Implementation Engineer",
    contact: "Reykjavík, Iceland",
    sec: {
      summary: "Summary",
      skills: "Core skills",
      experience: "Experience",
      projects: "Selected projects",
      education: "Learning & certifications",
      languages: "Languages & other",
      openTo: "Open to",
    },
    summary:
      "AI automation and implementation engineer. Ships AI systems into production for small and " +
      "mid-sized companies, then trains the team that runs them. Created [Higher Mind](https://kamiljan.com/claude), " +
      "an open-source meta-system for building software with AI (quality gates and reviewer agents " +
      "check the agents' work), and works with AI coding agents through it, owning the spec, " +
      "architecture, review, deployment and client support. Background in sales and marketing: ran a " +
      "marketing agency in Poland, then moved to Iceland. Looking for a full-time role in a team.",
    skills: [
      {
        label: "AI & automation:",
        body: "LLM APIs (Claude), structured outputs, AI agents and multi-agent workflows, MCP servers, RAG, n8n, REST APIs and webhooks, OAuth2, Twilio (SMS).",
      },
      {
        label: "Engineering:",
        body: "TypeScript, React, Next.js, TanStack, Supabase (Postgres, RLS), Python, SQL, Zod, Vercel, Cloudflare Workers, Playwright, Vitest, Sentry.",
      },
      {
        label: "Delivery:",
        body: "requirements and scoping, architecture decisions, review of AI-written code, deployment, team training and handover.",
      },
      {
        label: "Growth:",
        body: "Meta and Google Ads, sales funnels, lead generation, GA4, Microsoft Clarity.",
      },
    ],
    experience: [
      {
        role: "AI Automation Engineer",
        org: "CetusPro",
        url: "https://cetuspro.com",
        loc: "Rzeszów, Poland · hybrid, contract",
        dates: "2026",
        bullets: [
          "Deliver the build side of CetusPro's AI automation offer: a working prototype for a client's process, then the production system.",
          "Document the systems and train the people who run them.",
        ],
      },
      {
        role: "Technology Editor, AI & Automation",
        org: "toRzeszów.pl",
        url: "https://torzeszow.pl",
        loc: "Rzeszów, Poland · remote",
        dates: "2026",
        bullets: [
          "Run the AI and automation section of a regional news portal: guides on what AI can already do and how to use it safely at work, each built on first-hand sources.",
        ],
      },
      {
        role: "AI Engineer",
        org: "Self-employed",
        loc: "Remote",
        dates: "2025",
        bullets: [
          "Built an order system for a manufacturing company in Poland: mobile ordering, office approval, a warehouse queue, a client portal and an AI assistant, on the client's own virtual machine (Supabase in Docker, VPN access).",
          "Built a working test version of a tender radar for an IT company: daily collection of IT tenders from Polish and EU procurement databases, a filter that picks the ones that fit and a board that takes each bid through six stages.",
        ],
      },
      {
        role: "Technical Lead",
        org: "Mountain Car Rental",
        url: "https://mountaincar.is",
        loc: "Iceland · hybrid",
        dates: "2026",
        bullets: [
          "Owned the technical side of a car and van rental until it closed in September 2026: rebuilt the [mountaincar.is](https://mountaincar.is) front end and built the fleet manager app the rental ran on (see Selected projects).",
        ],
      },
      {
        role: "Systems Architect",
        org: "MAS Parts",
        loc: "Iceland · hybrid",
        dates: "2026",
        bullets: [
          "Built the B2B operations platform: price calculators per product line, a 13-stage quote-to-order pipeline, commissions and role-based access. The sales team used it in the field as a mobile app.",
          "Built the order system (Google Apps Script, Twilio, email) that ran a 16-step logistics workflow with SMS reminders, status tracking and team alerts across Poland and Iceland.",
        ],
      },
      {
        role: "Full-Stack Developer",
        org: "Ekomoc, freelance",
        loc: "Remote",
        dates: "2025",
        bullets: [
          "Built a CRM for energy-audit sales teams in Poland's Clean Air grant programme: a 9-step order pipeline with role-based access for sales reps, auditors and admins.",
          "Automated DOCX/PDF grant applications; added a map view, push notifications and a sales leaderboard.",
        ],
      },
      {
        role: "Product Lead",
        org: "Reykjawwwik, web & design agency",
        url: "https://reykjawwwik.is",
        loc: "Remote / Iceland",
        dates: "2023",
        bullets: [
          "Built a SaaS platform: a pricing engine for 10 markets (6 live) with geo-detection, a lead-to-contract CRM and PDF contracts with per-country VAT.",
          "Design the systems, direct developers and run sales; one client site live (tours), demo sites for car rental, tours and beauty.",
        ],
      },
      {
        role: "Project Manager / Marketing Manager",
        org: "Jöklaferðir ehf, Sleipnir Glacier Tours",
        loc: "Hafnarfjörður, Iceland",
        dates: "2022–2024",
        bullets: [
          "Co-built the tour business from launch: Bokun website, pricing, sales channels, reseller and partner agreements, trade fairs.",
          "Ran digital marketing (Meta and Google Ads) and sales newsletters; developed tours and guided on the glacier.",
          "More than 1,000 guests rated the tours five stars.",
        ],
      },
      {
        role: "Other ventures and earlier roles",
        org: "Poland & Iceland",
        dates: "2010–2026",
        bullets: [
          "MAS Prints (2026): print brokerage; brand, website and Meta Ads lead generation.",
          "PK Campers (2025): brand, website and Meta and Google Ads for a camper-rental company.",
          "[Afengisstofnun.is](https://afengisstofnun.is) (2025): brand, website, ads and go-to-market for a whisky-sampling business in Iceland.",
          "[QuickFix Iceland](https://quickfix.is) (2022): multilingual site and lead funnel for a handyman brand, live in 72 hours.",
          "Krónan (2018): shift manager.",
          "mobilUP (2015): marketing agency in Rzeszów, owner.",
          "MySpiritWay (2010): content and community brand with two published books and live events for groups of 100+.",
        ],
      },
    ],
    projects: [
      {
        role: "Higher Mind",
        org: "open source, quality system for AI coding agents",
        url: "https://kamiljan.com/claude",
        dates: "2026",
        bullets: [
          "Open-source meta-system for building software with AI (Claude Code): coding agents work like a small team behind quality gates, git hooks, CI and reviewer agents that block a bad change before it ships.",
          "Every gate has a test proving it blocks the case it was built for. [Code on GitHub](https://github.com/kamiljan11/coding-higher-mind), [write-up](https://kamiljan.com/claude).",
        ],
      },
      {
        role: "Workshop 3.0, workshop management app",
        org: "co-owned product",
        url: "https://github.com/kamiljan11/mas-warsztat",
        loc: "In production at a working repair shop",
        dates: "2026",
        bullets: [
          "Quotes, calendar, SMS and customer approval of repairs with photos in one app, used from a phone on the shop floor; separate roles for owner, admin, mechanic and client.",
          "AI assistant answers from the shop's own data: labour times come from its closed jobs, and a bare fault code or plate is answered from a 12,857-code table without calling the model. React, TypeScript, Supabase, Claude, Twilio.",
        ],
      },
      {
        role: "Fleet manager app",
        org: "Mountain Car Rental",
        dates: "2026",
        bullets: [
          "Booking, contract and alert system for a rental fleet in Iceland, replacing a paid system that had no export and no API. React, TypeScript, Supabase, Vercel.",
          "Audited the data migration three days after go-live and found 32 of 82 calendar entries silently dropped, five of them live bookings. Used daily from July 2026 until the rental closed in September 2026.",
        ],
      },
      {
        role: "claude-autoshutdown",
        org: "open source, Windows and Linux tool, MIT licence",
        url: "https://github.com/kamiljan11/claude-autoshutdown",
        dates: "2026",
        bullets: [
          "Shuts the computer down only after every Claude Code session and its subagents have finished, reading each agent's real state instead of guessing from idle time. [Code on GitHub](https://github.com/kamiljan11/claude-autoshutdown), [write-up](https://kamiljan.com/blog/claude-autoshutdown).",
        ],
      },
      {
        role: "Flyt, freight exchange and group-import marketplace",
        org: "own venture, flyt.is",
        url: "https://flyt.is",
        loc: "Built solo; pages online, no orders taken, development paused",
        dates: "2024",
        bullets: [
          "Freight exchange: a customer posts a delivery, verified carriers bid, the customer picks an offer. Real competing prices instead of one fixed rate card.",
          "Group import: buyers pool into one shared container under a deposit-and-refund rule modelled as a Postgres state machine (campaign, slot, deposit); a campaign that does not fill refunds every deposit automatically, with no double charge.",
          "Landed cost (item, shipping, customs, VAT) quoted from per-category rules; admin dashboard with live campaign and revenue state. React, Supabase. [Case study](https://kamiljan.com/case-studies#flyt-pooled-container-money-state-machine).",
        ],
      },
    ],
    education: [],
    languages: [
      { label: "Languages:", body: "Polish (native); English (C1)." },
      { label: "Citizenship:", body: "Polish, living in Iceland." },
      { label: "Driving licence:", body: "B." },
      {
        label: "Interests:",
        body: "author of the guidebook Simplified Practical Spirituality; certified 200-hour yoga teacher (YogaRenew); developed the Dynamic Meditation Technique, drawing on traditional practices; philosophy and healthy living.",
      },
    ],
    openTo:
      "AI engineer · full-stack developer · AI automation & implementation engineer · AI solutions engineer.",
  },

  pl: {
    download: "Pobierz PDF",
    role: "Inżynier Automatyzacji i Wdrożeń AI",
    contact: "Reykjavík, Islandia",
    sec: {
      summary: "Podsumowanie",
      skills: "Kluczowe umiejętności",
      experience: "Doświadczenie",
      projects: "Wybrane projekty",
      education: "Nauka i certyfikaty",
      languages: "Języki i inne",
      openTo: "Otwarty na",
    },
    summary:
      "Inżynier automatyzacji i wdrożeń AI. Wdrażanie systemów AI na produkcję w niewielkich i średnich " +
      "firmach, a potem szkolenie zespołu, który je obsługuje. Praca z agentami AI piszącymi kod przez " +
      "[Higher Mind](https://kamiljan.com/claude), otwarty meta-system własnego autorstwa do tworzenia oprogramowania z AI (bramki jakości i agenci " +
      "recenzujący sprawdzają pracę agentów), przy pełnej odpowiedzialności za specyfikację, architekturę, " +
      "review, wdrożenie i wsparcie klienta. Doświadczenie w sprzedaży i marketingu: własna agencja " +
      "marketingowa w Polsce, potem Islandia. Cel: praca na etacie w zespole.",
    skills: [
      {
        label: "AI i automatyzacja:",
        body: "API LLM (Claude), structured outputs, agenty AI i workflowy wieloagentowe, serwery MCP, RAG, n8n, REST API i webhooki, OAuth2, Twilio (SMS).",
      },
      {
        label: "Inżynieria:",
        body: "TypeScript, React, Next.js, TanStack, Supabase (Postgres, RLS), Python, SQL, Zod, Vercel, Cloudflare Workers, Playwright, Vitest, Sentry.",
      },
      {
        label: "Realizacja:",
        body: "zbieranie wymagań i zakres, decyzje architektoniczne, review kodu pisanego przez AI, wdrożenie, szkolenie zespołu i przekazanie systemu.",
      },
      {
        label: "Wzrost:",
        body: "Meta i Google Ads, lejki sprzedażowe, pozyskiwanie leadów, GA4, Microsoft Clarity.",
      },
    ],
    experience: [
      {
        role: "AI Automation Engineer",
        org: "CetusPro",
        url: "https://cetuspro.com",
        loc: "Rzeszów · hybrydowo, kontrakt",
        dates: "2026",
        bullets: [
          "Realizacja wykonawczej części oferty automatyzacji AI CetusPro: działający prototyp procesu klienta, potem system produkcyjny.",
          "Dokumentacja systemów i szkolenie osób, które z nich korzystają.",
        ],
      },
      {
        role: "Redaktor technologiczny, AI i automatyzacja",
        org: "toRzeszów.pl",
        url: "https://torzeszow.pl",
        loc: "Rzeszów · zdalnie",
        dates: "2026",
        bullets: [
          "Prowadzenie działu AI i automatyzacji regionalnego portalu: poradniki o tym, co AI już potrafi i jak bezpiecznie używać go w pracy, oparte na źródłach z pierwszej ręki.",
        ],
      },
      {
        role: "AI Engineer",
        org: "Self-employed",
        loc: "Zdalnie",
        dates: "2025",
        bullets: [
          "System zamówień dla firmy produkcyjnej w Polsce: zamówienia z telefonu, akceptacja w biurze, kolejka magazynu, portal klienta i asystent AI; na maszynie wirtualnej klienta (Supabase w Dockerze, dostęp przez VPN).",
          "Działająca wersja testowa radaru przetargów dla firmy IT: codzienne pobieranie przetargów IT z polskich i unijnych baz zamówień publicznych, filtr wybierający pasujące i tablica z sześcioma etapami oferty.",
        ],
      },
      {
        role: "Technical Lead",
        org: "Mountain Car Rental",
        url: "https://mountaincar.is",
        loc: "Islandia · hybrydowo",
        dates: "2026",
        bullets: [
          "Odpowiedzialność za technologię wypożyczalni aut i dostawczaków: przebudowa frontendu [mountaincar.is](https://mountaincar.is) i system zarządzania flotą (zob. Wybrane projekty). Wypożyczalnia zamknięta we wrześniu 2026.",
        ],
      },
      {
        role: "Systems Architect",
        org: "MAS Parts",
        loc: "Islandia · hybrydowo",
        dates: "2026",
        bullets: [
          "Budowa platformy operacyjnej B2B: kalkulatory cen dla linii produktów, 13-etapowy proces od oferty do zamówienia, prowizje, dostęp według ról. Aplikacja mobilna dla zespołu sprzedaży w terenie.",
          "System zamówień (Google Apps Script, Twilio, e-mail) prowadzący 16-etapowy proces logistyczny: przypomnienia SMS, śledzenie statusu, powiadomienia zespołów w Polsce i na Islandii.",
        ],
      },
      {
        role: "Full-Stack Developer",
        org: "Ekomoc, freelance",
        loc: "Zdalnie",
        dates: "2025",
        bullets: [
          "CRM dla zespołów sprzedaży audytów energetycznych w programie Czyste Powietrze: 9-etapowy proces zamówień z dostępem według ról dla handlowców, audytorów i adminów.",
          "Automatyczne wnioski DOCX/PDF; widok mapy, powiadomienia push i ranking sprzedaży.",
        ],
      },
      {
        role: "Product Lead",
        org: "Reykjawwwik, agencja web & design",
        url: "https://reykjawwwik.is",
        loc: "Zdalnie / Islandia",
        dates: "2023",
        bullets: [
          "Budowa platformy SaaS: silnik cenowy na 10 rynków (6 uruchomionych) z geolokalizacją, CRM od leada do umowy, umowy PDF z VAT właściwym dla kraju.",
          "Projektowanie systemów, koordynacja deweloperów i sprzedaż; jedna strona klienta na żywo (turystyka), strony demo dla wynajmu aut, turystyki i beauty.",
        ],
      },
      {
        role: "Project Manager / Marketing Manager",
        org: "Jöklaferðir ehf, Sleipnir Glacier Tours",
        loc: "Hafnarfjörður, Islandia",
        dates: "2022–2024",
        bullets: [
          "Współtworzenie firmy turystycznej od startu: strona na Bokun, cennik, kanały sprzedaży, umowy z resellerami i partnerami, targi.",
          "Marketing cyfrowy (Meta i Google Ads), newslettery sprzedażowe, rozwój oferty i prowadzenie wycieczek na lodowcu.",
          "Ocena pięciu gwiazdek od ponad 1000 gości.",
        ],
      },
      {
        role: "Pozostałe projekty i wcześniejsze role",
        org: "Polska i Islandia",
        dates: "2010–2026",
        bullets: [
          "MAS Prints (2026): pośrednik druku; marka, strona i kampanie Meta Ads pozyskujące leady.",
          "PK Campers (2025): marka, strona i kampanie Meta i Google Ads dla wypożyczalni kamperów.",
          "[Afengisstofnun.is](https://afengisstofnun.is) (2025): marka, strona, reklamy i strategia wejścia na rynek dla firmy degustacji whisky na Islandii.",
          "[QuickFix Iceland](https://quickfix.is) (2022): wielojęzyczna strona i lejek leadów dla marki usług „złotej rączki”, gotowe w 72 godziny.",
          "Krónan (2018): kierownik zmiany.",
          "mobilUP (2015): agencja marketingowa w Rzeszowie, właściciel.",
          "MySpiritWay (2010): marka contentowa i społeczność, dwie wydane książki i wydarzenia na żywo dla grup 100+.",
        ],
      },
    ],
    projects: [
      {
        role: "Higher Mind",
        org: "open source, system jakości dla agentów AI piszących kod",
        url: "https://kamiljan.com/claude",
        dates: "2026",
        bullets: [
          "Otwarty meta-system do tworzenia oprogramowania z AI (Claude Code): agenci AI piszący kod pracują jak niewielki zespół za bramkami jakości, hookami git, CI i agentami recenzującymi, które blokują złą zmianę przed wdrożeniem.",
          "Każda bramka ma test dowodzący, że blokuje przypadek, przed którym ma chronić. [Kod na GitHubie](https://github.com/kamiljan11/coding-higher-mind), [opis](https://kamiljan.com/claude).",
        ],
      },
      {
        role: "Workshop 3.0, aplikacja do zarządzania warsztatem",
        org: "produkt współwłasny",
        url: "https://github.com/kamiljan11/mas-warsztat",
        loc: "Na produkcji w działającym warsztacie",
        dates: "2026",
        bullets: [
          "Wyceny, kalendarz, SMS i akceptacja napraw przez klienta ze zdjęciami w jednej aplikacji, obsługiwanej z telefonu przy aucie; osobne role dla właściciela, admina, mechanika i klienta.",
          "Asystent AI odpowiada na podstawie danych warsztatu: czasy pracy z zamkniętych zleceń, a sam kod błędu lub numer rejestracyjny trafia do bazy 12 857 kodów bez wywołania modelu. React, TypeScript, Supabase, Claude, Twilio.",
        ],
      },
      {
        role: "System zarządzania flotą",
        org: "Mountain Car Rental",
        dates: "2026",
        bullets: [
          "System rezerwacji, umów i alertów dla floty wypożyczalni na Islandii, zastępujący płatny system bez eksportu i API. React, TypeScript, Supabase, Vercel.",
          "Audyt migracji danych trzy dni po uruchomieniu: wykrycie 32 z 82 wpisów kalendarza utraconych po cichu, w tym pięciu realnych rezerwacji. W codziennym użyciu od lipca 2026 do zamknięcia wypożyczalni we wrześniu 2026.",
        ],
      },
      {
        role: "claude-autoshutdown",
        org: "open source, narzędzie na Windows i Linuksa, licencja MIT",
        url: "https://github.com/kamiljan11/claude-autoshutdown",
        dates: "2026",
        bullets: [
          "Wyłączanie komputera dopiero po zakończeniu każdej sesji Claude Code i jej subagentów, na podstawie rzeczywistego stanu agentów, a nie czasu bezczynności. [Kod na GitHubie](https://github.com/kamiljan11/claude-autoshutdown), [opis](https://kamiljan.com/blog/claude-autoshutdown).",
        ],
      },
      {
        role: "Flyt, giełda transportowa i marketplace importu grupowego",
        org: "własne przedsięwzięcie, flyt.is",
        url: "https://flyt.is",
        loc: "Zbudowany samodzielnie; strona w sieci, bez przyjmowania zleceń, rozwój wstrzymany",
        dates: "2024",
        bullets: [
          "Giełda transportowa: klient publikuje przesyłkę, zweryfikowani przewoźnicy licytują, klient wybiera ofertę. Realne, konkurencyjne ceny zamiast jednego sztywnego cennika.",
          "Import grupowy: kupujący łączą się w jeden kontener na zasadzie depozytu ze zwrotem, zapisanej jako maszyna stanów w Postgresie (kampania, miejsce, depozyt); niezapełniona kampania automatycznie zwraca każdy depozyt, bez podwójnego obciążenia.",
          "Cena końcowa (towar, transport, cło, VAT) liczona z reguł per kategoria; panel admina z bieżącym stanem kampanii i przychodów. React, Supabase. [Opis przypadku](https://kamiljan.com/case-studies#flyt-pooled-container-money-state-machine).",
        ],
      },
    ],
    education: [],
    languages: [
      { label: "Języki:", body: "polski (ojczysty); angielski (C1)." },
      {
        label: "Obywatelstwo:",
        body: "polskie, zamieszkanie na Islandii.",
      },
      { label: "Prawo jazdy:", body: "kat. B." },
      {
        label: "Zainteresowania:",
        body: "autor poradnika Simplified Practical Spirituality; certyfikowany nauczyciel jogi (200 godzin, YogaRenew); autor Dynamic Meditation Technique, opartej na tradycyjnych praktykach; filozofia i zdrowy styl życia.",
      },
    ],
    openTo:
      "Inżynier AI · full-stack developer · inżynier automatyzacji i wdrożeń AI · inżynier rozwiązań AI.",
  },
};
