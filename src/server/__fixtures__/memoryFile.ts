/** For tests only: the file of the counters in memory, with the one promise the real store makes, that a
 *  version is replaced once. Every step takes a moment, so that callers really get in each other's way. */
import type { CounterFile } from "../guru.ledger";

export interface MemoryFile extends CounterFile {
  text: string | null;
  broken?: "read" | "write";
  reads: number;
  writes: number;
}

export function memoryFile(): MemoryFile {
  let version = 0;
  const moment = () => new Promise((done) => setTimeout(done, 0));
  return {
    text: null,
    reads: 0,
    writes: 0,
    async read() {
      this.reads++;
      await moment();
      if (this.broken === "read") throw new Error("store down");
      return this.text === null ? null : { text: this.text, version: String(version) };
    },
    async replace(text, from) {
      await moment();
      if (this.broken === "write") throw new Error("store down");
      if (from !== (this.text === null ? null : String(version))) return false;
      this.text = text;
      this.writes++;
      version++;
      return true;
    },
  };
}
