import { plainWords } from "../../src/lib/guru/words";
import { blockText, type Knowledge } from "../../src/server/guru.knowledge";

/** The first words of every paragraph that ready answers point at. An address is only a number: when a
 *  paragraph goes from the book, the ones after it move up, and an answer would name the wrong one without a
 *  word. Written into ready.json with the answers and compared by guru.memory.test.ts. */
export function openings(k: Knowledge, answers: { raw: string }[]): Record<string, string> {
  const codes = answers.flatMap(({ raw }) => raw.match(/\b[FS](?:\d{1,2}|[a-z])\.\d+\b/g) ?? []);
  return Object.fromEntries(
    [...new Set(codes)].sort().map((code) => {
      const [chapter, block] = code.split(".");
      const found = k.chapters.get(chapter)?.page.blocks[Number(block) - 1];
      return [code, found ? plainWords(blockText(found)).split(" ").slice(0, 6).join(" ") : ""];
    }),
  );
}
