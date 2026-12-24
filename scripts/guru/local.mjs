/**
 * Stands in, on this computer only, for the three services the guru talks to, so that the site can be
 * run and attacked without them:
 *   - the Vercel configuration store   GET  /config/item/<key>        (GLOBAL_CONFIG)
 *   - a Redis with the Upstash REST protocol  POST /kv/pipeline        (KV_REST_API_URL)
 *   - the model                        POST /v1/messages              (ANTHROPIC_BASE_URL), only when wanted
 *
 *   node scripts/guru/local.mjs [port 4311] [port of a real Redis]
 *
 * With the port of a Redis (docker run --rm -p 127.0.0.1:6391:6379 redis:7) the commands go there, so
 * that the script in guru.ledger.ts really runs; without it the counters live in memory here and that one
 * script is played in JavaScript.
 *
 * Steering while it runs: POST /set {"guru":"off"} or {"model":"slow"}; model: good, slow, hang, cut,
 * refuse, garbage. GET /seen tells what the model was asked and how many calls were left by the client.
 */
import { createServer } from "node:http";
import { connect } from "node:net";

const port = Number(process.argv[2] ?? 4311);
const redisPort = Number(process.argv[3] ?? 0);
const kv = new Map();
const state = { guru: "on", model: "good" };
const seen = { calls: 0, finished: 0, left: 0, kvCommands: 0 };

/** The few lines of the Redis protocol that this needs. */
const replies = [];
let rest = Buffer.alloc(0);
const redis = redisPort ? connect(redisPort, "127.0.0.1") : null;
redis?.on("data", (d) => {
  rest = Buffer.concat([rest, d]);
  for (;;) {
    const end = rest.indexOf("\r\n");
    if (end < 0) return;
    const kind = String.fromCharCode(rest[0]);
    const head = rest.subarray(1, end).toString();
    let used = end + 2;
    let value;
    if (kind === ":") value = { result: Number(head) };
    else if (kind === "+") value = { result: head };
    else if (kind === "-") value = { error: head };
    else if (kind === "$" && head === "-1") value = { result: null };
    else if (kind === "$") {
      used += Number(head) + 2;
      if (rest.length < used) return;
      value = { result: rest.subarray(end + 2, used - 2).toString() };
    } else if (kind === "*") {
      value = { result: { many: Number(head) } };
    }
    rest = rest.subarray(used);
    replies.shift()?.(value);
  }
});
const toRedis = (command) =>
  new Promise((done) => {
    replies.push(done);
    const parts = command.map((p) => Buffer.from(String(p)));
    redis.write(
      Buffer.concat([
        Buffer.from(`*${parts.length}\r\n`),
        ...parts.flatMap((p) => [Buffer.from(`$${p.length}\r\n`), p, Buffer.from("\r\n")]),
      ]),
    );
  });

const body = (req) =>
  new Promise((done) => {
    let s = "";
    req.on("data", (d) => (s += d));
    req.on("end", () => done(s));
  });
const json = (res, value, status = 200) => {
  res.writeHead(status, { "content-type": "application/json" });
  res.end(JSON.stringify(value));
};
const wait = (ms) => new Promise((done) => setTimeout(done, ms));

function run([name, key, ...rest]) {
  const now = Date.now();
  const held = kv.get(key);
  if (held?.until && held.until <= now) kv.delete(key);
  if (name === "INCRBY") {
    const next = {
      value: Number(kv.get(key)?.value ?? 0) + Number(rest[0]),
      until: kv.get(key)?.until,
    };
    kv.set(key, next);
    return next.value;
  }
  if (name === "EXPIRE") {
    const v = kv.get(key);
    if (v) v.until = now + Number(rest[0]) * 1000;
    return v ? 1 : 0;
  }
  if (name === "EVAL") {
    // what TAKE in src/server/guru.ledger.ts does
    const [count, ...more] = rest;
    const args = more.slice(count).map(Number);
    const at = (i) => Number(kv.get(more[i])?.value ?? 0);
    for (let i = 0; i < count; i++) if (at(i) + args[i * 3] > args[i * 3 + 1]) return i + 1;
    for (let i = 0; i < count; i++)
      kv.set(more[i], { value: at(i) + args[i * 3], until: now + args[i * 3 + 2] * 1000 });
    return 0;
  }
  if (name === "SET") {
    if (rest.includes("NX") && kv.has(key)) return null;
    kv.set(key, { value: rest[0], until: now + Number(rest[rest.indexOf("EX") + 1]) * 1000 });
    return "OK";
  }
  throw new Error(`no such command here: ${name}`);
}

const ANSWER = `KIND: book
Suffering, the book says, grows out of a misunderstanding of who we are [F1.7]. Many traditions describe it as clinging to a separate self [F1.9]. A small step for today: notice one moment in which you resist what is happening.

QUOTE [F1.40]: From a spiritual perspective, suffering is not simply a negative force to be avoided, but a doorway to growth, insight, and inner transformation.`;

async function model(req, res) {
  const asked = await body(req);
  seen.calls++;
  // the first step of the guru asks for chapters only
  const where = asked.includes("PICK: none");
  // 3 characters a token, as measured with the real model; nothing is ever in the cache here, so the
  // bill is the dearest one
  const { system, messages } = JSON.parse(asked);
  const tokens = (v) => Math.round(JSON.stringify(v).length / 3);
  let over = false;
  res.on("close", () => (over ? 0 : seen.left++));
  if (state.model === "refuse") {
    over = true;
    return json(res, { type: "error", error: { type: "api_error", message: "down" } }, 500);
  }
  if (state.model === "hang") return; // never a word
  res.writeHead(200, { "content-type": "text/event-stream" });
  const event = (type, data) =>
    res.write(`event: ${type}\ndata: ${JSON.stringify({ type, ...data })}\n\n`);
  event("message_start", {
    message: {
      id: "msg_local",
      type: "message",
      role: "assistant",
      model: "claude-haiku-5-5",
      content: [],
      stop_reason: null,
      stop_sequence: null,
      usage: {
        input_tokens: tokens(messages),
        cache_creation_input_tokens: tokens(system),
        cache_read_input_tokens: 0,
        output_tokens: 1,
      },
    },
  });
  event("content_block_start", { index: 0, content_block: { type: "text", text: "" } });
  const text =
    state.model === "garbage"
      ? "KIND: book\nThe book says “money is the root of all evil and always was” [F99.1]."
      : where
        ? "PICK: F1, F14"
        : ANSWER;
  for (const part of text.match(/[\s\S]{1,24}/g)) {
    if (res.destroyed) return;
    event("content_block_delta", { index: 0, delta: { type: "text_delta", text: part } });
    await wait(state.model === "slow" ? 700 : 60);
    if (state.model === "cut" && text.indexOf(part) > 150) {
      over = true;
      return res.destroy();
    }
  }
  event("content_block_stop", { index: 0 });
  event("message_delta", {
    delta: { stop_reason: "end_turn", stop_sequence: null },
    usage: { output_tokens: where ? 12 : 400 },
  });
  event("message_stop", {});
  over = true;
  seen.finished++;
  res.end();
}

createServer(async (req, res) => {
  const { pathname } = new URL(req.url, "http://localhost");
  if (pathname === "/config/item/guru") return json(res, state.guru);
  if (pathname.startsWith("/config/item/")) return json(res, {}, 404);
  if (pathname === "/kv/pipeline") {
    const commands = JSON.parse(await body(req));
    seen.kvCommands += commands.length;
    if (redis) return json(res, await Promise.all(commands.map(toRedis)));
    return json(
      res,
      commands.map((c) => ({ result: run(c) })),
    );
  }
  if (pathname === "/v1/messages") return model(req, res);
  if (pathname === "/set") {
    const wanted = JSON.parse(await body(req));
    if (wanted.clear) kv.clear();
    if (wanted.clear && redis) await toRedis(["FLUSHDB"]);
    Object.assign(state, wanted);
    return json(res, state);
  }
  if (pathname === "/seen") {
    const day = `guru:money:${new Date().toISOString().slice(0, 10)}`;
    const money = redis ? (await toRedis(["GET", day])).result : kv.get(day)?.value;
    return json(res, { ...seen, state, money: Number(money ?? 0) });
  }
  json(res, {}, 404);
}).listen(port, "127.0.0.1", () => console.log(`stand-ins on http://127.0.0.1:${port}`));
