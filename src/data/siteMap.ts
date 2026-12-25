import { type Lang } from "../i18n";

/**
 * The "About" and "Knowledge" groups of the site map — lists shared by the header
 * menu, the footer and the command palette, so all three offer the same pages in
 * the same words.
 */
export type AboutItem = {
  to: "/o-mnie" | "/cv" | "/claude";
  hash?: string;
  label: string;
  hint: string;
};

export const ABOUT_ITEMS: Record<Lang, AboutItem[]> = {
  en: [
    { to: "/o-mnie", label: "About me", hint: "Who I am and how I work" },
    { to: "/o-mnie", hash: "capabilities", label: "Capabilities", hint: "What I build and run" },
    {
      to: "/o-mnie",
      hash: "engage",
      label: "Ways to work together",
      hint: "Consulting, builds, hiring",
    },
    { to: "/cv", label: "CV", hint: "Roles, companies, experience" },
    { to: "/claude", label: "AI system", hint: "How I build with AI agents" },
  ],
  pl: [
    { to: "/o-mnie", label: "O mnie", hint: "Kim jestem i jak pracuję" },
    { to: "/o-mnie", hash: "capabilities", label: "Kompetencje", hint: "Co buduję i prowadzę" },
    {
      to: "/o-mnie",
      hash: "engage",
      label: "Formy współpracy",
      hint: "Doradztwo, wdrożenia, etat",
    },
    { to: "/cv", label: "CV", hint: "Role, firmy, doświadczenie" },
    { to: "/claude", label: "System AI", hint: "Jak buduję z agentami AI" },
  ],
};

export type KnowledgeItem = {
  to: "/kurs" | "/slowniczek" | "/ksiazki";
  label: string;
  hint: string;
};

/** "Wiedza" (Kamil 21.12): what anyone can learn from, apart from who Kamil is. */
export const KNOWLEDGE_ITEMS: Record<Lang, KnowledgeItem[]> = {
  en: [
    { to: "/kurs", label: "Claude course", hint: "Waitlist, course in Polish" },
    { to: "/slowniczek", label: "AI dictionary", hint: "Hard AI words explained simply" },
    {
      to: "/ksiazki",
      label: "Practical spirituality book",
      hint: "Read on the page, or take the EPUB or PDF",
    },
  ],
  pl: [
    { to: "/kurs", label: "Kurs Claude", hint: "Zapisy na listę oczekujących" },
    { to: "/slowniczek", label: "Słowniczek AI", hint: "Trudne słowa o AI po ludzku" },
    {
      to: "/ksiazki",
      label: "Książka o praktycznej duchowości",
      hint: "Czytaj na stronie albo pobierz EPUB lub PDF",
    },
  ],
};
