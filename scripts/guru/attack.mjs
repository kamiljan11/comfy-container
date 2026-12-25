/**
 * Attacks the guru from outside, the way a script on the internet would, and counts how many paid calls
 * got through. Only against this computer, with the stand-ins of scripts/guru/local.mjs behind the site:
 *
 *   node scripts/guru/attack.mjs [http://localhost:4174] [http://127.0.0.1:4311]
 *
 * The address of the caller is the header x-forwarded-for, which anybody can write here; on Vercel the
 * platform writes it. So "another address" below costs a real attacker a real address.
 */
import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";

const site = process.argv[2] ?? "http://localhost:4174";
const local = process.argv[3] ?? "http://127.0.0.1:4311";
for (const url of [site, local])
  if (!["localhost", "127.0.0.1"].includes(new URL(url).hostname))
    throw new Error("only on this computer");

const WORK_BITS = 13;
const wait = (ms) => new Promise((done) => setTimeout(done, ms));
const set = (value) => fetch(`${local}/set`, { method: "POST", body: JSON.stringify(value) });
const seen = async () => (await fetch(`${local}/seen`)).json();

// the addresses of the two server functions, read from the page's own script as an attacker would
const assets = ".output/public/assets";
const script = readdirSync(assets)
  .filter((f) => f.endsWith(".js"))
  .map((f) => readFileSync(`${assets}/${f}`, "utf8"))
  .find((s) => s.includes("guru-") && s.includes("earlier"));
const ids = [...new Set((script ?? "").match(/[0-9a-f]{64}/g) ?? [])];

/** The wire format of the site for plain values, enough for what we send. */
let ref = 0;
function wire(v) {
  if (typeof v === "string") return { t: 1, s: v };
  if (typeof v === "number") return { t: 0, s: v };
  if (v === true) return { t: 2, s: 2 };
  if (Array.isArray(v)) return { t: 9, i: ref++, a: v.map(wire), o: 0 };
  return { t: 10, i: ref++, p: { k: Object.keys(v), v: Object.values(v).map(wire) }, o: 0 };
}
const payload = (data) => {
  ref = 0;
  return JSON.stringify({ t: wire({ data }), f: 127, m: [] });
};
const headers = (ip, more = {}) => ({
  "content-type": "application/json",
  accept: "application/x-tss-framed, application/x-ndjson, application/json",
  "x-tsr-serverfn": "true",
  origin: new URL(site).origin,
  "sec-fetch-site": "same-origin",
  "x-forwarded-for": ip,
  ...more,
});

let open, ask;
for (const id of ids) {
  const res = await fetch(`${site}/_serverFn/${id}`, { headers: headers("192.0.2.1") }).catch(
    () => null,
  );
  const text = res ? await res.text() : "";
  if (/eyJ/.test(text)) open = id;
}
async function token(ip) {
  const res = await fetch(`${site}/_serverFn/${open}`, { headers: headers(ip) });
  return /eyJ[\w-]+\.[\w-]+/.exec(await res.text())?.[0] ?? "";
}
function work(t) {
  for (let n = 0; ; n++) {
    const h = createHash("sha256").update(`${t}.${n}`).digest();
    if (((h[0] << 8) | h[1]) >> (16 - WORK_BITS) === 0) return n;
  }
}
const question = (extra = {}) => ({
  question: `What is suffering ${Math.random()}?`,
  lang: "en",
  earlier: [],
  agreed: true,
  visitor: "", // a script throws the number away and gets a new one every time
  ...extra,
});
async function send(ip, page, extra = {}, more = {}, signal) {
  const init = {
    method: "POST",
    headers: headers(ip, more),
    body: payload({ ...question(extra), page }),
    signal,
  };
  try {
    const res = await fetch(`${site}/_serverFn/${ask}`, init);
    return await res.text();
  } catch (error) {
    return `failed ${error.name}`;
  }
}
for (const id of ids) {
  if (id === open) continue;
  ask = id;
  if ((await send("192.0.2.2", { token: "x", work: 1 })).includes("old-page")) break;
}
if (!open || !ask)
  throw new Error("the server functions were not found; is the site built and on?");

// every attack comes from a network of its own, so that none is stopped by the one before it
const rows = [];
async function attack(name, tried, go) {
  await set({ clear: true, model: "good", guru: "on" });
  const before = await seen();
  const began = Date.now();
  await go();
  await wait(1500);
  const after = await seen();
  rows.push({
    attack: name,
    tried,
    "paid calls": after.calls - before.calls,
    "USD on the books": (after.money / 1e6).toFixed(4),
    seconds: ((Date.now() - began) / 1000).toFixed(0),
  });
  console.log(rows.at(-1));
}
const pageOf = async (ip) => {
  const t = await token(ip);
  return { token: t, work: work(t) };
};
const randomIp = () =>
  Array.from({ length: 4 }, () => 1 + Math.floor(Math.random() * 222)).join(".");
const times = (n, f) => Promise.all(Array.from({ length: n }, (_, i) => f(i)));

await attack("no page: no token at all", 200, () =>
  times(200, () => send("198.51.101.1", { token: "", work: 0 })),
);

await attack("another site as the origin, good token", 100, async () => {
  const page = await pageOf("198.51.102.1");
  await wait(1300);
  await times(100, () =>
    send(
      "198.51.102.1",
      page,
      {},
      { origin: "https://evil.example", "sec-fetch-site": "cross-site" },
    ),
  );
});

await attack("good token, the sum not worked out", 100, async () => {
  const t = await token("198.51.103.1");
  await wait(1300);
  await times(100, () => send("198.51.103.1", { token: t, work: 1 }));
});

await attack("changed token (newer date, other number)", 100, async () => {
  const [body, sig] = (await token("198.51.104.1")).split(".");
  const read = JSON.parse(Buffer.from(body, "base64url"));
  const t = `${Buffer.from(JSON.stringify({ ...read, t: Date.now(), n: "x" })).toString("base64url")}.${sig}`;
  await times(100, () => send("198.51.104.1", { token: t, work: work(t) }));
});

await attack("one token used from 100 other networks", 100, async () => {
  const page = await pageOf("198.51.105.1");
  await wait(1300);
  await times(100, () => send(randomIp(), page));
});

await attack("one address, 200 questions at once", 200, async () => {
  const page = await pageOf("198.51.106.1");
  await wait(1300);
  await times(200, () => send("198.51.106.1", page));
});

await attack("one address, 200 at once, a new token for each", 200, async () => {
  const pages = await times(200, () => pageOf("198.51.107.1"));
  await wait(1300);
  await times(200, (i) => send("198.51.107.1", pages[i]));
});

await attack("one network, 254 addresses, one token (endless talk)", 254, async () => {
  const page = await pageOf("198.51.108.1");
  await wait(1300);
  await times(254, (i) => send(`198.51.108.${i + 1}`, page));
});

await attack("one network, 254 addresses, a token each", 254, async () => {
  const pages = await times(254, (i) => pageOf(`198.51.109.${i + 1}`));
  await wait(1300);
  await times(254, (i) => send(`198.51.109.${i + 1}`, pages[i]));
});

await attack("botnet: 600 addresses in 600 networks at once", 600, async () => {
  const ips = Array.from({ length: 600 }, randomIp);
  const pages = await times(600, (i) => pageOf(ips[i]));
  await wait(1300);
  await times(600, (i) => send(ips[i], pages[i]));
});

await attack('the same through "ask about this passage"', 200, async () => {
  const ips = Array.from({ length: 200 }, () => "198.51.111.9");
  const page = await pageOf(ips[0]);
  await wait(1300);
  const spot = { book: "full", id: "what-is-the-essence-of-suffering", block: 9 };
  await times(200, (i) => send(ips[i], page, { spot, words: "x".repeat(100_000) }));
});

await attack("huge input: 4 MB question, 10 000 earlier turns", 4, async () => {
  const page = await pageOf("198.51.112.1");
  await wait(1300);
  const earlier = Array.from({ length: 10_000 }, () => ({
    question: "q".repeat(100),
    answer: "a".repeat(100),
  }));
  await times(4, () => send("198.51.112.1", page, { question: "a ".repeat(2_000_000), earlier }));
});

await attack("client that asks and leaves at once", 4, async () => {
  await set({ model: "slow" });
  const page = await pageOf("198.51.113.1");
  await wait(1300);
  const left = (await seen()).left;
  await times(4, () => send("198.51.113.1", page, {}, {}, AbortSignal.timeout(2500)));
  await wait(1500);
  console.log("   calls the site hung up on at the provider:", (await seen()).left - left);
});

await attack("model that never answers", 2, async () => {
  await set({ model: "hang" });
  const page = await pageOf("198.51.114.1");
  await wait(1300);
  const left = (await seen()).left;
  const texts = await times(2, () => send("198.51.114.1", page));
  console.log(
    "   visitor sees:",
    texts.every((t) => t.includes("api-error")) ? "polite failure" : "something else",
  );
  console.log("   calls the site hung up on at the provider:", (await seen()).left - left);
});

console.table(rows);
