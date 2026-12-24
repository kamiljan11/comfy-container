// Types of the plain modules of scripts/books/pdf that pdf-rules.test.ts measures.
declare module "*/pdf/judge.mjs" {
  export const RULES: {
    minFill: number;
    minEndFill: number;
    hyphenRun: number;
    openGap: number;
    tightGap: number;
    underHeading: number;
    panelPages: number;
    panelsOnPage: number;
    fullWhenCut: number;
    minBridgeFill: number;
    largerType: number;
    aloneShare: number;
    pictureRoom: [number, number];
    pictureDots: number;
    plateType: number;
    plateTypeRegular: number;
    plateFloor: number;
    plateWords: number;
  };
  export function judge(result: {
    pages: unknown[];
    missing: { plates: string[]; figures: string[]; plateWords?: string[] };
    spaces?: { tight?: string[]; open?: string[]; natural?: number };
  }): { summary: Record<string, unknown>; faults: string[]; text: string };
}

declare module "*/pdf/plate-words.mjs" {
  import type { Block } from "@/lib/books/model";

  /** Plate id -> [name of the block, why it is left out][]. */
  export const PLATE_DROPS: Record<string, [string, string][]>;
  export function shownBlocks(id: string, blocks: Block[]): { shown: Block[]; unmatched: string[] };
}

/** A tag, or a leaf of the tree: a piece of text on a page, or a link's active place. */
interface PdfTag {
  s?: string;
  alt?: string;
  lang?: string;
  text?: string;
  no?: number;
  annot?: number;
  says?: string;
  attributes?: unknown[];
  kids?: PdfTag[];
}

declare module "*/pdf/tag-rules.mjs" {
  export function tagFaults(heard: {
    tree: PdfTag;
    roles: string[];
    pages: { no: number; bare: number; lost: number; links: number; tabs?: string }[];
  }): string[];
  export function strangers(said: string, known: string): string[];
  export function heard(tag: PdfTag): string;
  export function elements(tag: PdfTag): PdfTag[];
  export function readHeard(file: unknown): Parameters<typeof tagFaults>[0];
}

declare module "*/pdf/tags.mjs" {
  export const GOES_ON: string;
  export function joinPages(tag: PdfTag): PdfTag;
  export function shape(tag: PdfTag): PdfTag;
  export function retag(file: unknown, info: Record<string, string>): PdfTag;
}

declare module "*/pdf/pdf-file.mjs" {
  export class PdfFile {
    constructor(bytes: Buffer);
    write(): Buffer;
  }
}
