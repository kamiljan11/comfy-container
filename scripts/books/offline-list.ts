/** Writes /ksiazki-files.json at the end of the build: everything both books need to be read without the net, each
 *  file with a hash (ADR 0027). src/lib/reader/pack.ts fetches after this list and checks every file against it,
 *  so it does not matter which release the open tab is from, or which cache answered on the way. */
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { Plugin } from "vite";
import { KEEP_BOOKS } from "../../src/lib/reader/offline.ts";
import { BACK_ID, FRONT_ID } from "../../src/lib/reader/pages.ts";

export interface FileList {
  /** The feature is switched off: devices give the room back. */
  off?: true;
  /** Changes with every file, page and text in it. */
  rev: string;
  /** The script every page of this release starts with. */
  entry: string;
  /** The mark of the text of the books (src/lib/reader/textId.ts). */
  text: string;
  files: Record<string, string>;
  pages: string[];
}

const NAME = "ksiazki-files.json";
const hash = (data: Buffer | string) =>
  createHash("sha256").update(data).digest("hex").slice(0, 16);

/** Pictures the reader shows, and the small things around it. */
const PICTURES: [folder: string, names: RegExp][] = [
  ["books/web", /./],
  ["books/plates", /-phone\.svg$/],
  ["books/plates/signs", /./],
  ["ksiazki-icons", /^icon-192\.png$/],
  [".", /^(signature\.webp|favicon\.svg|ksiazki\.webmanifest)$/],
];
export const picturesIn = (root: string): string[] =>
  PICTURES.flatMap(([folder, names]) =>
    readdirSync(join(root, folder), { withFileTypes: true })
      .filter((e) => e.isFile() && names.test(e.name))
      .map((e) => (folder === "." ? e.name : `${folder}/${e.name}`)),
  ).sort();

/** The addresses of the books. The model is read as it lies in src/data/books. */
export const pagesIn = (root: string): string[] => [
  "/ksiazki",
  ...["short", "full"].flatMap((key) => {
    const book = JSON.parse(readFileSync(join(root, `src/data/books/${key}.json`), "utf8")) as {
      chapters: { id: string }[];
    };
    const ids = [FRONT_ID, ...book.chapters.map((c) => c.id), BACK_ID];
    return [`/ksiazki/${key}`, ...ids.map((id) => `/ksiazki/${key}/${id}`)];
  }),
];
const TEXTS = ["short", "full", "plates"].map((n) => `src/data/books/${n}.json`);

/** What is asked of a chunk of the bundle. */
export interface Chunk {
  type: string;
  isEntry?: boolean;
  imports?: string[];
  dynamicImports?: string[];
  moduleIds?: string[];
  viteMetadata?: { importedCss: Set<string>; importedAssets: Set<string> };
}

/** The code of the books: their routes with all they load, also later on, and what every page starts with, but not
 *  the other pages of the site. Pure. */
export function codeOf(bundle: Record<string, Chunk>): { entry: string; code: string[] } {
  const ours = (c: Chunk) =>
    !c.isEntry &&
    c.moduleIds?.some((id) => /\/src\/(routes\/ksiazki|components\/books\/)/.test(id));
  const names = Object.keys(bundle);
  const entry = names.find((n) => bundle[n].isEntry);
  if (!entry) throw new Error("offline-list: the bundle has no entry");
  const found = new Set<string>();
  const look = (name: string) => {
    if (found.has(name) || !bundle[name]) return;
    found.add(name);
    const c = bundle[name];
    c.viteMetadata?.importedCss.forEach((f) => found.add(f));
    c.viteMetadata?.importedAssets.forEach((f) => found.add(f));
    c.imports?.forEach(look);
    if (ours(c)) c.dynamicImports?.forEach(look);
  };
  look(entry);
  names.filter((n) => ours(bundle[n])).forEach(look);
  return { entry, code: [...found].sort() };
}

export function offlineList(root = process.cwd()): Plugin {
  const text = hash(TEXTS.map((f) => hash(readFileSync(join(root, f)))).join());
  return {
    name: "books-offline-list",
    apply: "build",
    config: () => ({ define: { __BOOKS_TEXT__: JSON.stringify(text) } }),
    // after everything that may still change a file
    writeBundle: {
      order: "post",
      handler({ dir }, bundle) {
        if (this.environment.name !== "client" || !dir) return;
        const { entry, code } = codeOf(bundle as Record<string, Chunk>);
        const files: Record<string, string> = {};
        for (const f of code) files[`/${f}`] = hash(readFileSync(join(dir, f)));
        for (const f of picturesIn(join(root, "public")))
          files[`/${f}`] = hash(readFileSync(join(root, "public", f)));
        const pages = pagesIn(root);
        const rev = hash(JSON.stringify([files, pages, text]));
        const list: FileList = { rev, entry: `/${entry}`, text, files, pages };
        if (!KEEP_BOOKS) Object.assign(list, { off: true, files: {}, pages: [] });
        writeFileSync(join(dir, NAME), JSON.stringify(list));
      },
    },
  };
}
