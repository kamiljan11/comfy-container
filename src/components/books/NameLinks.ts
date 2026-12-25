import { createContext } from "react";
import type { NameLink } from "../../lib/reader/inline";

/** The short names that are links in the text of the page being read (pages.ts, nameLinks). */
export const NameLinks = createContext<NameLink[]>([]);
