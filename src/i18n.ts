import { BOOK_PAGES } from "./data/bookPages";
import { type FormerHomeProjectId, type HomeProjectId } from "./data/projects";

export type Lang = "en" | "pl";

interface SiteTranslation {
  hero: {
    eyebrow: string;
    h1a: string;
    h1b: string;
    h1em: string;
    sub: string;
    cta: string;
    ctaGhost: string;
    partner: string;
    /** Under the number of tasks from src/data/workday.json; leads down to the chart. */
    dayTeaser: string;
  };
  pains: { label: string; title: string; lead: string };
  // What sets Kamil apart from other engineers: business context and building only what pays off.
  difference: {
    label: string;
    title: string;
    /** Ties the section to the chart above it. */
    lead: string;
    p1: string;
    p2a: string;
    p2b: string;
    p2c: string;
    stack: string;
  };
  solutions: { label: string; title: string; lead: string; more: string; proofLabel: string };
  stats: string[];
  about: {
    label: string;
    p1a: string;
    p1b: string;
    p1c: string;
    p1d: string;
    p1e: string;
    meta: string[];
    milestones: Array<{ year: string; desc: string }>;
  };
  capabilities: { label: string };
  engage: { label: string };
  /** The page of the books, /ksiazki. */
  beyond: {
    title: string;
    /** What the books are and for whom. */
    lead: string;
    /** Language, price of today, forms. */
    facts: string;
    author: string;
    body: string;
    short: string;
    full: string;
    hint: string;
  };
  contact: {
    h2: string;
    sub: string;
    findMe: string;
    /** The label of the last section of the homepage. */
    label: string;
    /** The homepage closes with three ways on, one for each kind of visitor. */
    waysLead: string;
    ways: { who: string; text: string; href: string }[];
  };
  /** By project id (src/data/projects.json), so a text cannot end up under another project. */
  projects: Record<HomeProjectId | FormerHomeProjectId, { outcome: string }>;
  caps: Array<{ title: string; desc: string; tags: string[] }>;
  engageModes: Array<{ mode: string; title: string; desc: string; detail: string; cta: string }>;
}

export const T: Record<Lang, SiteTranslation> = {
  en: {
    hero: {
      eyebrow: "AI Automation & Implementation Engineer · Builder & Operator",
      h1a: "Your business.",
      h1b: "Less",
      h1em: "manual work.",
      sub: "I build systems that work instead of your team. Then I train them to run it.",
      cta: "Show me your process",
      ctaGhost: "See systems and tools",
      partner:
        "Bigger builds run with CetusPro, a Rzeszów software house whose developers join when a project needs more people.",
      dayTeaser: "tasks for AI agents in one day",
    },
    pains: {
      label: "Sound familiar?",
      title: "Problems I get called in for",
      lead: "Sometimes one order is enough for it to hurt, and every next one makes it worse.",
    },
    difference: {
      label: "Who decides",
      title: "First I check that it pays off",
      lead: "The agents on the chart carry out tasks. Which tasks are worth doing at all is my part of the work.",
      p1: "Most engineers start from the technology. I start from the business, because I have built and run companies myself, and spent twelve-plus years on the side that pays for software. I know how a solution has to be built to really work inside a company, with the people, the processes and the mess that are actually there, not the ones on a slide.",
      p2a: "And I build only what pays off: ",
      p2b: "what saves time, saves money and cuts the chaos",
      p2c: ". If something will not earn back its cost, I will tell you before you pay for it.",
      stack: "What I build with",
    },
    solutions: {
      label: "How I can help",
      title: "Six ways to take work off your team",
      lead: "Pick the one closest to what hurts.",
      more: "See how it works →",
      proofLabel: "Running in production",
    },
    stats: ["Businesses built", "Active verticals", "Years building", "Countries"],
    about: {
      label: "About",
      p1a: "Twelve-plus years of building and running companies put me on the paying side of software long before I shipped any. So when I build, I already know ",
      p1b: "where the money comes from, which module sits closest to revenue, and what a wrong build costs",
      p1c: ", because it has been my budget. That is also why I would rather tell you ",
      p1d: "what not to build",
      p1e: " than deliver a perfect version of the wrong thing.",
      meta: ["Years building", "Active verticals", "Businesses built"],
      milestones: [
        {
          year: "2012",
          desc: "Started building at 16. First network, first company, field sales: top performer by 18.",
        },
        {
          year: "2019",
          desc: "Moved to Iceland. Rebuilt from zero: retail, social media, co-launched Sleipnir Glacier Tours.",
        },
        {
          year: "2021",
          desc: "CEO & Operator. Built MAS Group from scratch (auto parts, print, freight and rental) and ran it until 2026.",
        },
        {
          year: "2025",
          desc: "Builder-operator. Shipping websites, AI systems and automations into production with AI coding agents.",
        },
      ],
    },
    capabilities: { label: "Capabilities" },
    engage: { label: "Work With Me" },
    beyond: {
      title: "Spirituality for everyday life",
      lead: "A guide in two versions, short and full, for people looking for a spiritual path of their own. It explains suffering, consciousness and happiness, then shows what to practise on an ordinary day. There is no religion or group to join.",
      facts: "In English, free. Read here right away, or take the EPUB or PDF with you.",
      author: "Who wrote it",
      body: "I'm Kamil Jan. I spent twelve years practising and studying spiritual, religious and philosophical traditions, and for the last six of them I was writing this guide. Two earlier books taught me how to write it. Today I build AI systems, which is what the rest of this site is about.",
      short: `Short version: ${BOOK_PAGES.short.pages} pages, about an hour`,
      full: `Complete guidebook: ${BOOK_PAGES.full.pages} pages`,
      hint: "PDFs with clickable contents and chapter navigation.",
    },
    contact: {
      h2: "Ready to build something?",
      sub: "Have a project in mind, want to talk about working together, or looking for someone to hire? I reply personally.",
      findMe: "or find me on",
      label: "Contact",
      waysLead: "Pick what brought you here. I reply personally.",
      ways: [
        {
          who: "Work to automate at your company?",
          text: "Show me your process",
          href: "/kontakt",
        },
        { who: "Hiring an AI engineer?", text: "See my CV", href: "/cv" },
        { who: "Want to work like this yourself?", text: "See the Claude course", href: "/kurs" },
      ],
    },
    projects: {
      "mas-group": {
        outcome:
          "A platform that takes an order from the quote to delivery through a 13-stage pipeline: price calculators, commissions, SMS updates to customers. The sales team ran on it in the field, from a phone; in 2026 I handed it over with the company. Auto parts, print and logistics in one place.",
      },
      "site-chat": {
        outcome:
          "It answers questions about my work from the same files the pages are built from, and says so when it does not know. It sits in the bottom corner of this page, so you can test it right now.",
      },
      "higher-mind": {
        outcome:
          "AI agents write my code, and this set of checks stops a change that looks wrong before it ships. The orange bars on the chart below are its stops.",
      },
      "ai-dictionary": {
        outcome:
          "666 hard words about AI and IT in plain language, Polish and English. Each one has a weak and a better prompt to copy. No account needed.",
      },
      "waiting-for-you": {
        outcome:
          "Several Claude Code conversations at once, and each may be waiting for your decision. This panel puts their questions on cards. You answer on the card and press Enter yourself.",
      },
      "claude-autoshutdown": {
        outcome:
          "Turns the computer off only when every Claude Code session and its helpers have really finished. For long jobs left running overnight, on Windows and Linux.",
      },
      flyt: {
        outcome:
          "Built a group-order and import platform for Iceland: pooled container campaigns with deposit-and-refund logic, on-demand import quotes from any EU retailer, and an admin dashboard with bulk notifications, campaign tracking, and real-time revenue metrics.",
      },
      quickfix: {
        outcome:
          "Built a multi-language marketing site (EN / PL / IS) for a Reykjavík handyman brand: service pages, before/after gallery, floating WhatsApp contact, and a deposit-saver landing page. Full brand and sales flow deployed in 72h.",
      },
      sleipnir: {
        outcome:
          "Built the full operation from scratch: website, pricing structure, influencer marketing, trade fair presence, and on-glacier guiding. Ran the project end-to-end including custom tour design. By the time I left it was a well-reviewed glacier-tour operator with more than 1,000 five-star guests.",
      },
      reykjawwwik: {
        outcome:
          "Built a full SaaS platform for a web agency: multi-market pricing engine for 10 countries (6 of them live) with geo-detection, lead-to-contract pipeline, admin CRM, PDF contract generation with per-country VAT logic, and push notifications. React + Supabase.",
      },
      ekomoc: {
        outcome:
          "A CRM for teams that sell energy audits in the field: a 9-stage order pipeline and a separate view for the salesperson, the auditor and the admin. The system builds the documents for the Polish Clean Air grant programme from the order data (DOCX and PDF), so nobody fills them in by hand.",
      },
      workshop: {
        outcome:
          "Built an AI-native workshop management system: quoting computed from the shop's own labor-time history, calendar, customer SMS and approval flow, plus an assistant grounded in the shop's real data with a zero-token fast path for diagnostic codes. Live in production at a working repair shop in Iceland; a product I co-own.",
      },
    },
    caps: [
      {
        title: "Websites & Products",
        desc: "From idea to live product, without an agency in between. AI coding agents write the code; I own the spec, the architecture, the review and the deploy, on React, Next.js, TypeScript, Supabase, Vercel and Cloudflare Workers. You get a shipped product running in production, not a prototype handed to a dev.",
        tags: ["React / Next.js", "TypeScript", "Vercel + Supabase", "Cloudflare Workers"],
      },
      {
        title: "Growth & Marketing Systems",
        desc: "Meta and Google ads, funnel architecture, email sequences, content pipelines. I don't just run campaigns: I build the full marketing machine that generates and converts leads, then document it so it outlasts any single person.",
        tags: ["Meta & Google Ads", "Funnel Architecture", "Email Sequences", "Content Systems"],
      },
      {
        title: "AI & Automation",
        desc: "I build AI into work a company already does: reading documents, drafting replies and quotes, moving data between systems. Running today, for example: the chat on this site and the agents that work for me on a schedule. A phone agent got as far as a prototype in May 2026. Building is only half of it: I coach teams to adopt AI, turn complex tools into simple daily habits, and leave behind documentation and people who can run it without me.",
        tags: [
          "Scheduled agents",
          "Structured JSON Outputs",
          "Error Handling & Retries",
          "Webhooks & REST APIs",
          "AI Agents",
          "LLM Integrations",
          "AI Enablement",
        ],
      },
      {
        title: "Strategy, Leadership & Consulting",
        desc: "I've built, led, and trained teams across five companies, from field sales reps to developers. I've taught people to actually adopt new tools and processes, not just sit through a deck. A coach who makes complex things simple, and who's done the building, so the advice comes from shipping, not slides.",
        tags: ["Team Leadership", "Coaching & Training", "Business Operations", "Consulting"],
      },
    ],
    engageModes: [
      {
        mode: "Consulting",
        title: "Think it through together",
        desc: "One session or an ongoing relationship. Bring me your problem (a product idea, a growth challenge, a system that needs fixing) and I will tell you exactly what I would build and how.",
        detail: "Single session or retainer · Flexible scope",
        cta: "Let's talk",
      },
      {
        mode: "Build For You",
        title: "I handle the full build",
        desc: "Website, automation, marketing system, AI integration: whatever needs shipping. You bring the vision, I handle the execution from start to finish and hand you everything running and documented.",
        detail: "Project-based · Full delivery · Documented handoff",
        cta: "Start a project",
      },
      {
        mode: "Build With Your Team",
        title: "I build it and train your team to own it",
        desc: "An AI enablement engagement: I ship a real workflow into production while your team learns to run it, with structured training plus hands-on coaching, complex tools turned into simple daily habits. Done-with-you, not done-and-gone, so your people can keep it going without me.",
        detail: "Enablement · Train-while-building · Documented handoff",
        cta: "Build with your team",
      },
      {
        mode: "Hire Me",
        title: "A full-time role in a team",
        desc: "I'm looking for a full-time role in a team. Remote-first. Most effective where someone needs to build the AI infrastructure from scratch and get a team to actually use it. I've done both in my own companies. Equally strong owning the product, growth, or operations layer.",
        detail:
          "Full-time · Remote-first · AI engineer · full-stack developer · AI automation & implementation engineer · AI solutions engineer",
        cta: "Get in touch",
      },
    ],
  },

  pl: {
    hero: {
      eyebrow: "AI Automation & Implementation Engineer · Builder & Operator",
      h1a: "Twoja firma.",
      h1b: "Mniej",
      h1em: "ręcznej pracy.",
      sub: "Buduję systemy, które pracują za Twój zespół. Potem uczę go z nich korzystać.",
      cta: "Pokaż mi swój proces",
      ctaGhost: "Zobacz systemy i narzędzia",
      partner:
        "Większe wdrożenia realizuję z rzeszowskim software house'em CetusPro: jego developerzy dołączają, gdy projekt wymaga większego zespołu.",
      dayTeaser: "zadań dla agentów AI w jeden dzień",
    },
    pains: {
      label: "Znasz to?",
      title: "Problemy, do których mnie wzywają",
      lead: "Czasem boli już przy jednym zamówieniu, a z każdym kolejnym bardziej.",
    },
    difference: {
      label: "Kto decyduje",
      title: "Najpierw liczę, czy to się opłaca",
      lead: "Agenci z wykresu wykonują zadania. Które zadania w ogóle warto zrobić, to już moja część pracy.",
      p1: "Większość inżynierów zaczyna od technologii. Ja zaczynam od biznesu, bo sam budowałem i prowadziłem firmy, a ponad dwanaście lat spędziłem po stronie, która za oprogramowanie płaci. Wiem, jak zbudować rozwiązanie, żeby naprawdę działało w firmie, z ludźmi, procesami i bałaganem, które są tam naprawdę, a nie na slajdzie.",
      p2a: "I buduję tylko to, co się opłaca: ",
      p2b: "co oszczędza czas, pieniądze i zmniejsza chaos",
      p2c: ". Jeśli coś nie zarobi na siebie, powiem to, zanim za to zapłacisz.",
      stack: "W czym buduję",
    },
    solutions: {
      label: "Jak mogę pomóc",
      title: "Sześć sposobów, żeby zdjąć pracę z Twojego zespołu",
      lead: "Wybierz to, co najbliżej Twojego problemu.",
      more: "Zobacz, jak to działa →",
      proofLabel: "Działa w produkcji",
    },
    stats: ["Zbudowanych biznesów", "Aktywnych pionów", "Lat budowania", "Krajów"],
    about: {
      label: "O mnie",
      p1a: "Ponad dwanaście lat budowania i prowadzenia firm postawiło mnie po stronie płacącej za oprogramowanie na długo, zanim sam cokolwiek wdrożyłem. Dlatego kiedy buduję, wiem już ",
      p1b: "skąd biorą się pieniądze, który moduł stoi najbliżej przychodu i ile kosztuje zła decyzja",
      p1c: ", bo to był mój budżet. Z tego samego powodu wolę powiedzieć, ",
      p1d: "czego nie budować",
      p1e: ", niż dowieźć idealną wersję niewłaściwej rzeczy.",
      meta: ["Lat budowania", "Aktywnych pionów", "Zbudowanych biznesów"],
      milestones: [
        {
          year: "2012",
          desc: "Zacząłem budować w wieku 16 lat. Pierwsza sieć, pierwsza firma, sprzedaż terenowa: najlepszy sprzedawca w wieku 18 lat.",
        },
        {
          year: "2019",
          desc: "Przeprowadzka na Islandię. Od zera: handel, media społecznościowe, współtworzenie Sleipnir Glacier Tours.",
        },
        {
          year: "2021",
          desc: "CEO i Operator. MAS Group od zera (części, druk, logistyka, wynajem), prowadzone do 2026 roku.",
        },
        {
          year: "2025",
          desc: "Builder-operator. Strony, systemy AI i automatyzacje wdrażane na produkcję z agentami AI.",
        },
      ],
    },
    capabilities: { label: "Kompetencje" },
    engage: { label: "Współpraca" },
    beyond: {
      title: "Duchowość na co dzień",
      lead: "Przewodnik w dwóch wersjach, krótkiej i\u00a0pełnej, dla osób, które szukają własnej drogi duchowej. Tłumaczy, skąd bierze się cierpienie, czym są świadomość i\u00a0szczęście, i\u00a0pokazuje, co ćwiczyć w zwykły dzień. Nie trzeba należeć do żadnej religii ani grupy.",
      facts: "Po angielsku, bezpłatnie. Czytasz od razu tutaj albo pobierasz EPUB lub PDF.",
      author: "Kto to napisał",
      body: "Nazywam się Kamil Jan. Przez dwanaście lat praktykowałem i poznawałem tradycje duchowe, religijne i filozoficzne, a przez ostatnie sześć z nich pisałem ten przewodnik. Na dwóch wcześniejszych książkach nauczyłem się, jak go napisać. Dziś buduję systemy AI i o tym jest reszta tej strony.",
      short: `Wersja skrócona: ${BOOK_PAGES.short.pages} stron, około godziny`,
      full: `Pełny przewodnik: ${BOOK_PAGES.full.pages} stron`,
      hint: "PDF-y z klikalnym spisem treści i nawigacją po rozdziałach.",
    },
    contact: {
      h2: "Gotowy coś zbudować?",
      sub: "Masz konkretny projekt, chcesz porozmawiać o współpracy albo szukasz kogoś do zatrudnienia? Odpowiadam osobiście.",
      findMe: "lub znajdź mnie na",
      label: "Kontakt",
      waysLead: "Wybierz, co Cię tu przyprowadziło. Odpowiadam osobiście.",
      ways: [
        {
          who: "Masz w firmie coś do zautomatyzowania?",
          text: "Pokaż mi swój proces",
          href: "/kontakt",
        },
        { who: "Szukasz inżyniera AI?", text: "Zobacz moje CV", href: "/cv" },
        { who: "Chcesz sam tak pracować?", text: "Zobacz kurs Claude", href: "/kurs" },
      ],
    },
    projects: {
      "mas-group": {
        outcome:
          "Platforma, która prowadzi zamówienie od wyceny do dostawy przez 13 etapów: kalkulatory cen, prowizje, SMS-y do klientów. Handlowcy pracowali na niej w terenie, z telefonu; w 2026 przekazałem ją razem z firmą. Części, druk i logistyka w jednym miejscu.",
      },
      "site-chat": {
        outcome:
          "Odpowiada na pytania o moją pracę z tych samych plików, z których powstają strony, i mówi, kiedy czegoś nie wie. Stoi w dolnym rogu tej strony, więc możesz go sprawdzić od razu.",
      },
      "higher-mind": {
        outcome:
          "Kod piszą mi agenci AI, a ten zestaw kontroli zatrzymuje zmianę, która wygląda na błędną, zanim trafi do produktu. Pomarańczowe słupki na wykresie niżej to jego zatrzymania.",
      },
      "ai-dictionary": {
        outcome:
          "666 trudnych słów o AI i IT prostym językiem, po polsku i angielsku. Przy każdym słabe i lepsze polecenie do skopiowania. Bez zakładania konta.",
      },
      "waiting-for-you": {
        outcome:
          "Kilka rozmów z Claude Code naraz, a każda może czekać na Twoją decyzję. Ten panel zbiera ich pytania na kartach. Odpowiadasz na karcie, Enter naciskasz sam.",
      },
      "claude-autoshutdown": {
        outcome:
          "Wyłącza komputer dopiero wtedy, gdy każda sesja Claude Code i jej pomocnicy naprawdę skończą. Do długich zadań zostawionych na noc, na Windowsie i Linuksie.",
      },
      flyt: {
        outcome:
          "Zbudowałem platformę zbiorowych zamówień i importu na Islandię: grupowe kampanie kontenerowe z logiką depozytu i zwrotu, zapytania o import z dowolnego sklepu w UE, panel admina z masowymi powiadomieniami i śledzeniem przychodów w czasie rzeczywistym.",
      },
      quickfix: {
        outcome:
          "Zbudowałem wielojęzyczną stronę marketingową (EN / PL / IS) dla reykjavíkskiej marki handymana: strony usług, galeria przed/po, pływający widget WhatsApp i dedykowana strona kaucyjna. Pełna marka i flow sprzedaży w 72h.",
      },
      sleipnir: {
        outcome:
          "Zbudowałem cały biznes od zera: stronę, strukturę cenową, influencer marketing, obecność na targach i prowadzenie wycieczek na lodowcu. Projekt od A do Z, łącznie z designem wycieczek na zamówienie. Kiedy odchodziłem, był dobrze ocenianym operatorem wycieczek lodowcowych: ponad 1000 gości wystawiło mu pięć gwiazdek.",
      },
      reykjawwwik: {
        outcome:
          "Zbudowałem pełną platformę SaaS dla agencji webowej: silnik cenowy na 10 rynków (6 uruchomionych) z geolokalizacją, pipeline od leada do umowy, CRM dla admina, generowanie PDF umów z logiką VAT per kraj i push notyfikacje. React + Supabase.",
      },
      ekomoc: {
        outcome:
          "CRM dla zespołów, które sprzedają audyty energetyczne w terenie: 9 etapów zamówienia i osobny widok dla handlowca, audytora i admina. Dokumenty do programu Czyste Powietrze system składa z danych zamówienia (DOCX i PDF), więc nikt nie wypełnia ich ręcznie.",
      },
      workshop: {
        outcome:
          "Zbudowałem AI-natywny system zarządzania warsztatem: wyceny liczone z historii rzeczywistych czasów pracy warsztatu, kalendarz, SMS-y do klientów i flow akceptacji, plus asystent osadzony w danych warsztatu z zero-tokenową szybką ścieżką dla kodów diagnostycznych. Działa produkcyjnie w warsztacie na Islandii; produkt, którego jestem współwłaścicielem.",
      },
    },
    caps: [
      {
        title: "Strony i Produkty",
        desc: "Od pomysłu do działającego produktu, bez agencji po drodze. Kod piszą agenci AI; ja odpowiadam za specyfikację, architekturę, review i wdrożenie, na React, Next.js, TypeScript, Supabase, Vercel i Cloudflare Workers. Dostajesz produkt działający na produkcji, nie prototyp przekazany deweloperowi.",
        tags: ["React / Next.js", "TypeScript", "Vercel + Supabase", "Cloudflare Workers"],
      },
      {
        title: "Wzrost i Marketing",
        desc: "Reklamy Meta i Google, architektura funnela, sekwencje e-mail, pipeline treści. Nie tylko prowadzę kampanie: buduję całą maszynę marketingową i dokumentuję ją tak, by działała bez żadnej konkretnej osoby.",
        tags: ["Meta i Google Ads", "Architektura Funnela", "Sekwencje E-mail", "Systemy Treści"],
      },
      {
        title: "AI i Automatyzacja",
        desc: "Wbudowuję AI w pracę, którą firma i tak wykonuje: czytanie dokumentów, przygotowanie odpowiedzi i wycen, przenoszenie danych między systemami. Dziś działają na przykład czat na tej stronie i agenci, którzy pracują dla mnie według harmonogramu. Agent telefoniczny doszedł w maju 2026 do prototypu. Budowanie to połowa roboty: uczę zespoły korzystać z AI, zamieniam złożone narzędzia w proste codzienne nawyki i zostawiam dokumentację oraz ludzi, którzy poprowadzą to beze mnie.",
        tags: [
          "Zadania według harmonogramu",
          "Dane w stałym formacie",
          "Obsługa błędów",
          "Połączenia przez API",
          "Agenci AI",
          "Integracje LLM",
          "Wdrażanie AI",
        ],
      },
      {
        title: "Strategia, Przywództwo i Consulting",
        desc: "Budowałem, prowadziłem i szkoliłem zespoły w pięciu firmach, od handlowców po deweloperów. Uczyłem ludzi, żeby naprawdę zaczęli używać nowych narzędzi i procesów, a nie tylko odsiedzieli prezentację. Coach, który upraszcza złożone rzeczy i który sam to wszystko zbudował, więc rada bierze się z wdrażania, nie ze slajdów.",
        tags: ["Przywództwo Zespołu", "Szkolenia i Coaching", "Operacje Biznesowe", "Consulting"],
      },
    ],
    engageModes: [
      {
        mode: "Consulting",
        title: "Przemyślmy to razem",
        desc: "Jedna sesja lub stała współpraca. Przynieś mi swój problem (pomysł na produkt, wyzwanie wzrostowe, system do naprawienia), a powiem Ci dokładnie co bym zbudował i jak.",
        detail: "Pojedyncza sesja lub retainer · Elastyczny zakres",
        cta: "Porozmawiajmy",
      },
      {
        mode: "Buduję Za Ciebie",
        title: "Przejmuję cały build",
        desc: "Strona, automatyzacja, system marketingowy, integracja AI: cokolwiek wymaga dostarczenia. Ty przynosisz wizję, ja zajmuję się realizacją od A do Z i przekazuję wszystko działające i udokumentowane.",
        detail: "Projekt · Pełne dostarczenie · Udokumentowane przekazanie",
        cta: "Zacznij projekt",
      },
      {
        mode: "Buduję z Twoim Zespołem",
        title: "Buduję i uczę Twój zespół to prowadzić",
        desc: "Wdrożenie AI z naciskiem na ludzi: wdrażam realny workflow na produkcję, a Twój zespół uczy się go obsługiwać: ustrukturyzowane szkolenie plus praktyczny coaching, złożone narzędzia zamienione w proste codzienne nawyki. Buduję z Tobą, nie buduję i znikam, żeby Twoi ludzie mogli to prowadzić beze mnie.",
        detail: "Wdrożenie · Szkolę w trakcie budowy · Udokumentowane przekazanie",
        cta: "Zbuduj z zespołem",
      },
      {
        mode: "Zatrudnij Mnie",
        title: "Etat w zespole",
        desc: "Szukam etatu w zespole, najchętniej zdalnie. Najskuteczniejszy tam, gdzie trzeba zbudować infrastrukturę AI od zera i sprawić, żeby zespół naprawdę z niej korzystał. Jedno i drugie robiłem we własnych firmach. Równie mocny w przejęciu warstwy produktowej, wzrostowej lub operacyjnej.",
        detail:
          "Etat · Najchętniej zdalnie · Inżynier AI · full-stack developer · inżynier automatyzacji i wdrożeń AI · inżynier rozwiązań AI",
        cta: "Skontaktuj się",
      },
    ],
  },
};
