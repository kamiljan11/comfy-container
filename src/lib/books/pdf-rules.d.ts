// Types of the two plain modules of scripts/books/pdf that pdf-rules.test.ts measures.
declare module "*/pdf/judge.mjs" {
  export const RULES: {
    minFill: number;
    minEndFill: number;
    hyphenRun: number;
    openGap: number;
    tightGap: number;
    underHeading: number;
    panelPages: number;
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
