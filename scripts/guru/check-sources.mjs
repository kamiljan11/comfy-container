// Asks every public-domain text in src/data/guru/sources.json whether our quotes stand in it word for
// word, and every facts page whether it still answers. Run it after any change of that file:
//   node scripts/guru/check-sources.mjs
import { readFileSync } from "node:fs";

const { sources } = JSON.parse(
  readFileSync(new URL("../../src/data/guru/sources.json", import.meta.url), "utf8"),
);
/** Line breaks, tags of a wiki page, emphasis marks and the shape of quotation marks do not count. */
const even = (s) =>
  s
    .replace(/<[^>]*>/g, " ")
    .replace(/[_*]/g, "")
    .replace(/[“”„]/g, '"')
    .replace(/[‘’`]/g, "'")
    .replace(/\s+/g, " ");

let wrong = 0;
for (const s of sources) {
  const res = await fetch(s.text ?? s.url, { headers: { "User-Agent": "Mozilla/5.0" } });
  if (!res.ok) {
    wrong++;
    console.log(`FAILED  ${s.id}: HTTP ${res.status}`);
    continue;
  }
  const text = even(await res.text());
  const missing = s.quotes.filter((q) => !text.includes(even(q)));
  wrong += missing.length;
  console.log(
    missing.length
      ? `MISSING ${s.id}: ${missing.join(" | ")}`
      : `ok      ${s.id} (${s.quotes.length} quotes)`,
  );
  await new Promise((r) => setTimeout(r, 1500));
}
if (wrong) process.exit(1);
