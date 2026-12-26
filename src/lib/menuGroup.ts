/** The groups of the site's menu that open. */
export type MenuGroup = "services" | "areas" | "knowledge" | "about";

const FIRST_PART: Record<string, MenuGroup> = {
  uslugi: "services",
  obszary: "areas",
  kurs: "knowledge",
  slowniczek: "knowledge",
  ksiazki: "knowledge",
  "o-mnie": "about",
  cv: "about",
  claude: "about",
};

/** The group of the menu in which the page stands, or nothing for the pages with a row of their own. */
export const menuGroupOf = (pathname: string): MenuGroup | null =>
  FIRST_PART[pathname.split("/")[1] ?? ""] ?? null;
