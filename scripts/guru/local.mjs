/**
 * Stands in, on this computer only, for the three services the guru talks to, so that the site can be
 * run and attacked without them:
 *   - the Vercel configuration store   GET  /config/item/<key>        (GLOBAL_CONFIG)
 *   - the Vercel Blob store            PUT  /blob/?pathname=...     (VERCEL_BLOB_API_URL)
 *                                      GET  /stored/<path>          (sent here by blob-here.mjs)
 *   - the model                        POST /v1/messages              (ANTHROPIC_BASE_URL), only when wanted
 *
 *   node scripts/guru/local.mjs [port 4311]
 *
 * Steering while it runs: POST /set {"guru":"off"} or {"model":"slow"} or {"store":"down"}, or {"full":"guru:na:"}
 * to fill the counters that begin like this;
 * model: good, slow, hang, cut, refuse, garbage, filter, thought. GET /seen tells what the model was asked and how many calls were left by the client.
 */
import { createServer } from "node:http";

const port = Number(process.argv[2] ?? 4311);
const file = { text: null, version: 0 };
const state = { guru: "on", model: "good", store: "up" };
const seen = { calls: 0, passages: 0, finished: 0, left: 0, reads: 0, writes: 0 };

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

/** The one file of the store. As in the real one, a write that names an old version is refused; every
 *  step takes a moment, so that many questions at once really get in each other's way. */
const STEP_MS = 40;
const etag = () => `"${file.version}"`;
async function readFile(res) {
  seen.reads++;
  await wait(STEP_MS);
  if (state.store === "down") return json(res, {}, 503);
  if (file.text === null) return json(res, {}, 404);
  res.writeHead(200, { "content-type": "application/json", etag: etag() });
  res.end(file.text);
}
async function writeFile(req, res, pathname) {
  const text = await body(req);
  await wait(STEP_MS);
  const refuse = (status, code, message) => json(res, { error: { code, message } }, status);
  if (state.store === "down") return refuse(403, "forbidden", "down");
  const wanted = req.headers["x-if-match"];
  if (wanted && wanted !== etag()) return refuse(412, "precondition_failed", "changed");
  if (!wanted && file.text !== null) return refuse(400, "bad_request", "This blob already exists");
  file.text = text;
  file.version++;
  seen.writes++;
  json(res, { url: pathname, downloadUrl: pathname, pathname, etag: etag() });
}

const ANSWER = `KIND: book
Suffering, the book says, grows out of a misunderstanding of who we are [F1.7]. Many traditions describe it as clinging to a separate self [F1.9]. A small step for today: notice one moment in which you resist what is happening.

QUOTE [F1.36]: From a spiritual perspective, suffering is not simply a negative force to be avoided, but a doorway to growth, insight, and inner transformation.`;

const THOUGHT = `KIND: thought
I would call God the source that all of life comes from, whatever name we give it [F1.20]. Advaita Vedanta says that the deepest Self and this source are one [Q:upanishads].

Where in your life do you meet it?`;

async function model(req, res) {
  const asked = await body(req);
  seen.calls++;
  if (asked.includes("<passage address=")) seen.passages++;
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
        : state.model === "thought"
          ? THOUGHT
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
    delta: { stop_reason: state.model === "filter" ? "refusal" : "end_turn", stop_sequence: null },
    usage: { output_tokens: where ? 12 : 400 },
  });
  event("message_stop", {});
  over = true;
  seen.finished++;
  res.end();
}

createServer(async (req, res) => {
  const { pathname, searchParams } = new URL(req.url, "http://localhost");
  if (pathname === "/config/item/guru") return json(res, state.guru);
  if (pathname.startsWith("/config/item/")) return json(res, {}, 404);
  if (pathname === "/blob/") return writeFile(req, res, searchParams.get("pathname"));
  if (pathname.startsWith("/stored/")) return readFile(res);
  if (pathname === "/v1/messages") return model(req, res);
  if (pathname === "/set") {
    const wanted = JSON.parse(await body(req));
    if (wanted.clear) file.text = null;
    if (wanted.full) {
      const all = JSON.parse(file.text ?? "{}");
      for (const key of Object.keys(all)) if (key.startsWith(wanted.full)) all[key][0] = 1e6;
      file.text = JSON.stringify(all);
      file.version++;
    }
    for (const name of ["guru", "model", "store"]) if (name in wanted) state[name] = wanted[name];
    return json(res, state);
  }
  if (pathname === "/seen") {
    const day = `guru:money:${new Date().toISOString().slice(0, 10)}`;
    const money = JSON.parse(file.text ?? "{}")[day]?.[0];
    return json(res, { ...seen, state, money: Number(money ?? 0) });
  }
  json(res, {}, 404);
}).listen(port, "127.0.0.1", () => console.log(`stand-ins on http://127.0.0.1:${port}`));
