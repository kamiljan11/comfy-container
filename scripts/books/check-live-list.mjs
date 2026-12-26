/* After a deploy: is what the site serves what the list of the kept books says (ADR 0027)? Every file is fetched and
 * compared with its hash, every page has to carry the script and the text of the list.
 *
 *   node scripts/books/check-live-list.mjs https://kamiljan.com        exit 0 = all of it is right */
import { createHash } from "node:crypto";

const origin = (process.argv[2] ?? "").replace(/\/$/, "");
if (!/^https?:\/\//.test(origin)) {
  console.error("usage: node scripts/books/check-live-list.mjs <origin>");
  process.exit(2);
}
const faults = [];
const get = async (path) => {
  const r = await fetch(origin + path, { cache: "no-store", signal: AbortSignal.timeout(30_000) });
  if (!r.ok) throw new Error(`answers ${r.status}`);
  return r;
};
const each = async (all, work) => {
  const queue = [...all];
  const one = async () => {
    for (let next = queue.shift(); next !== undefined; next = queue.shift())
      await work(next).catch((e) => faults.push(`${next}: ${e.message}`));
  };
  await Promise.all(Array.from({ length: 6 }, one));
};

const answer = await get("/ksiazki-files.json");
const kept = answer.headers.get("cache-control") ?? "none";
const list = await answer.json();
if (!/max-age=0|no-cache|no-store/.test(kept))
  faults.push(`the list may be kept by a browser: cache-control ${kept}`);
if (list.off) console.log("switched off: the list names nothing");
await each(Object.keys(list.files), async (path) => {
  const data = Buffer.from(await (await get(path)).arrayBuffer());
  const hash = createHash("sha256").update(data).digest("hex").slice(0, 16);
  if (hash !== list.files[path]) throw new Error(`has ${hash}, the list says ${list.files[path]}`);
});
await each(
  list.pages.flatMap((p) => [`${p}?lang=pl`, `${p}?lang=en`]),
  async (path) => {
    const html = await (await get(path)).text();
    if (!html.includes(list.entry)) throw new Error(`does not start with ${list.entry}`);
    if (!html.includes(`content="books-text ${list.text}"`)) throw new Error("has another text");
  },
);
const files = Object.keys(list.files).length;
console.log(
  `${origin}: version ${list.rev}, ${files} files, ${list.pages.length} pages in 2 languages`,
);
faults.forEach((f) => console.error(`WRONG ${f}`));
console.log(faults.length ? `${faults.length} faults` : "all as the list says");
process.exit(faults.length ? 1 : 0);
