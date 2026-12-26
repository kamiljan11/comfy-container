import type { Lang } from "../i18n";

/** The words of the bar at the top and of the menu on a phone. */
export type HeaderCopy = {
  nav: string;
  services: string;
  allServices: string;
  areas: string;
  allAreas: string;
  cases: string;
  blog: string;
  knowledge: string;
  about: string;
  cta: string;
  menu: string;
};

export const HEADER_COPY: Record<Lang, HeaderCopy> = {
  en: {
    nav: "Main",
    services: "Services",
    allServices: "All services",
    areas: "Areas",
    allAreas: "All areas",
    cases: "Case studies",
    blog: "Blog",
    knowledge: "Knowledge",
    about: "About",
    cta: "Free consultation",
    menu: "Menu",
  },
  pl: {
    nav: "Główne",
    services: "Usługi",
    allServices: "Wszystkie usługi",
    areas: "Obszary",
    allAreas: "Wszystkie obszary",
    cases: "Realizacje",
    blog: "Blog",
    knowledge: "Wiedza",
    about: "O mnie",
    cta: "Bezpłatna konsultacja",
    menu: "Menu",
  },
};
