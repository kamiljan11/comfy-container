import { type Lang } from "../i18n";

/**
 * Every text of the chat window, in both languages, the ready answers of the wizard included (they
 * are shown without asking the model). The roles in the first one repeat `openTo` of the CV as a
 * sentence; chatTexts.test.ts holds them to it.
 */
export type ChatTexts = {
  greet: string;
  placeholder: string;
  human: string;
  privacy: string;
  title: string;
  sub: string;
  fallback: string;
  starters: string[];
  nudge: string;
  close: string;
  send: string;
  thinking: string[];
  retry: string;
  wizardCta: string;
  wizardIntro: string;
  askLabel: string;
  moreLabel: string;
  wizard: { label: string; reply: string }[];
  leadCta: string;
  leadTitle: string;
  leadNamePh: string;
  leadEmailPh: string;
  leadMsgPh: string;
  leadSend: string;
  leadSending: string;
  leadCancel: string;
  leadSent: string;
  leadErr: string;
};

export const CHAT_TEXTS: Record<Lang, ChatTexts> = {
  en: {
    greet:
      "Hi, I'm Kamil's AI assistant. Ask me about his work, skills, or whether he's a fit for your role.",
    placeholder: "Ask anything…",
    human: "Prefer a human?",
    privacy: "Privacy",
    title: "Kamil's AI",
    sub: "answers from this site",
    fallback:
      "I can't reach my brain right now, but Kamil replies personally. Email hello@kamiljan.com or message him on WhatsApp.",
    /*
     * Two questions, not four. The opening screen had six tappable things on
     * it; a visitor who has to choose between six does not choose, they read
     * them all and then type nothing. These two cover why a recruiter opens
     * this at all — is he a fit, and what has he actually built — and the
     * rest stay reachable: the wizard from the "See other options" chip after
     * any reply, and everything else by simply typing.
     */
    starters: ["Is he a fit for my role?", "What has he actually shipped?"],
    nudge: "Ask my AI anything 👋",
    close: "Close the chat",
    send: "Send",
    thinking: ["Thinking…", "Searching Kamil's work…"],
    retry: "Try again",
    wizardCta: "🧭 Help me find the right fit",
    wizardIntro: "What brings you here? Pick one and I'll point you the right way:",
    askLabel: "Ask a question",
    moreLabel: "See other options",
    wizard: [
      {
        label: "Hire Kamil for a role",
        reply:
          "Kamil is looking for a full-time role in a team: AI engineer, full-stack developer, AI automation and implementation engineer or AI solutions engineer, remote-first. He ships AI into production and gets the team to actually run it. The fastest move is a one-line brief of the role: send it below and he replies personally.",
      },
      {
        label: "Get a product or site built",
        reply:
          "He handles the full build end to end and hands it over running and documented: React/TypeScript on Supabase, Vercel and Cloudflare, built by directing AI coding agents while he owns the spec, the review and the deploy. Tell him what you need and he'll scope it. Send it below.",
      },
      {
        label: "Add AI / automation to my business",
        reply:
          "He builds AI into work your company already does, for example reading documents, drafting replies and quotes or moving data between systems, and then trains your team to run it. Tell him the task that eats the most time and he'll say where he would start. Send it below.",
      },
      {
        label: "Train my team to use AI",
        reply:
          "He trains teams on their own tasks, at your place or online. The form at kamiljan.com/uslugi/szkolenia-ai-dla-firm asks the few things he needs to know. Or write below how many people there are and what they should be able to do afterwards.",
      },
      {
        label: "Growth & marketing",
        reply:
          "He builds the whole funnel (site, tracking, copy, Meta and Google Ads, lead-gen systems) and judges on ROAS, not clicks. Tell him the goal and the market. Send it below.",
      },
      {
        label: "Just exploring",
        reply:
          "All good. Ask me anything about Kamil's work, or browse his projects. When you're ready, he's one message away.",
      },
    ],
    leadCta: "✉️ Send Kamil a message",
    leadTitle: "Message Kamil",
    leadNamePh: "Your name",
    leadEmailPh: "Your email",
    leadMsgPh: "What can he help with?",
    leadSend: "Send to Kamil",
    leadSending: "Sending…",
    leadCancel: "Cancel",
    leadSent: "Sent. Kamil will reply personally to {email}.",
    leadErr: "Couldn't send right now. Reach him directly:",
  },
  pl: {
    greet:
      "Cześć, jestem AI asystentem Kamila. Pytaj o jego pracę, umiejętności albo czy pasuje do Twojej roli.",
    placeholder: "Zapytaj o cokolwiek…",
    human: "Wolisz człowieka?",
    privacy: "Prywatność",
    title: "AI Kamila",
    sub: "odpowiada z treści strony",
    fallback:
      "Chwilowo nie mam dostępu do mózgu, ale Kamil odpisuje osobiście. Napisz na hello@kamiljan.com albo na WhatsApp.",
    starters: ["Czy pasuje do mojej roli?", "Co realnie zbudował?"],
    nudge: "Zapytaj moje AI 👋",
    close: "Zamknij czat",
    send: "Wyślij",
    thinking: ["Myślę…", "Przeszukuję pracę Kamila…"],
    retry: "Spróbuj ponownie",
    wizardCta: "🧭 Pomóż mi wybrać",
    wizardIntro: "Z czym przychodzisz? Wybierz, a skieruję Cię właściwie:",
    askLabel: "Zadaj pytanie",
    moreLabel: "Inne opcje",
    wizard: [
      {
        label: "Zatrudnić Kamila (etat/rola)",
        reply:
          "Kamil szuka etatu w zespole: inżynier AI, full-stack developer, inżynier automatyzacji i wdrożeń AI albo inżynier rozwiązań AI, zdalnie w pierwszej kolejności. Wdraża AI na produkcję i sprawia, że zespół realnie z niej korzysta. Najszybciej: wyślij jednolinijkowy opis roli poniżej, odpisuje osobiście.",
      },
      {
        label: "Zbudować produkt lub stronę",
        reply:
          "Przejmuje cały build od A do Z i oddaje działające oraz udokumentowane: React/TypeScript na Supabase, Vercel i Cloudflare, budowane przez kierowanie agentami AI, przy czym specyfikacja, review i wdrożenie są po jego stronie. Napisz czego potrzebujesz, a wyceni zakres. Wyślij poniżej.",
      },
      {
        label: "Wdrożyć AI / automatyzację w firmie",
        reply:
          "Wbudowuje AI w pracę, którą Twoja firma i tak wykonuje, na przykład czytanie dokumentów, przygotowanie odpowiedzi i wycen albo przenoszenie danych między systemami, a potem uczy zespół to obsługiwać. Napisz, które zadanie zjada najwięcej czasu, a powie, od czego by zaczął. Wyślij poniżej.",
      },
      {
        label: "Przeszkolić zespół z AI",
        reply:
          "Uczy zespoły na ich własnych zadaniach, u Was w firmie albo online. Formularz na kamiljan.com/uslugi/szkolenia-ai-dla-firm pyta o kilka rzeczy, które musi wiedzieć. Możesz też napisać poniżej, ile jest osób i co mają umieć po szkoleniu.",
      },
      {
        label: "Wzrost i marketing",
        reply:
          "Buduje cały lejek (strona, tracking, copy, reklamy Meta i Google, systemy lead-gen) i ocenia po ROAS, nie po klikach. Podaj cel i rynek. Wyślij poniżej.",
      },
      {
        label: "Tylko się rozglądam",
        reply:
          "Spoko, pytaj o cokolwiek z pracy Kamila albo przejrzyj projekty. Jak będziesz gotów, jest o jedną wiadomość stąd.",
      },
    ],
    leadCta: "✉️ Wyślij wiadomość do Kamila",
    leadTitle: "Wiadomość do Kamila",
    leadNamePh: "Twoje imię",
    leadEmailPh: "Twój email",
    leadMsgPh: "W czym może pomóc?",
    leadSend: "Wyślij do Kamila",
    leadSending: "Wysyłam…",
    leadCancel: "Anuluj",
    leadSent: "Wysłane. Kamil odpisze osobiście na {email}.",
    leadErr: "Nie udało się wysłać. Złap go bezpośrednio:",
  },
};
