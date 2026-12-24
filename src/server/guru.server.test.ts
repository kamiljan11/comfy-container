// The order of things around the model: the paid call is replaced, everything else is real.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GURU } from "../lib/guru/settings";
import type { GuruAsk, GuruEvent } from "../lib/guru/types";
import { doWork } from "../lib/guru/work";
import type { Bill, Prompt, Told } from "./guru.model";

type Call = (
  prompt: Prompt,
  on: { start: () => void; text: (soFar: string) => void },
  gone: AbortSignal,
  bill: Bill,
) => Promise<Told>;
const model = vi.fn<Call>();
vi.mock("./guru.model", async (original) => ({
  ...(await original<typeof import("./guru.model")>()),
  askModel: (...a: Parameters<Call>) => model(...a),
}));
const mail = vi.fn();
vi.mock("./email.server", () => ({ sendEmail: (m: unknown) => mail(m) }));

const { guruPage, runGuru } = await import("./guru.server");
const { forgetSwitch } = await import("./guruSwitch");
const { forgetAnswers } = await import("./guru.memory");

/** The two stores behind one fetch: the switch, and a Redis that only adds. */
const kv = new Map<string, number>();
let guru: unknown = "on";
let ledgerUp = true;
const stores: typeof fetch = async (url, init) => {
  if (String(url).includes("/item/guru")) return Response.json(guru);
  if (!ledgerUp) return Response.json({ error: "down" }, { status: 500 });
  const commands = JSON.parse(String(init?.body)) as [string, string, number, ...unknown[]][];
  return Response.json(
    commands.map(([name, key, n, ...rest]) => {
      if (name === "EVAL") {
        const args = rest.slice(n) as number[];
        const at = (i: number) => kv.get(String(rest[i])) ?? 0;
        for (let i = 0; i < n; i++)
          if (at(i) + args[i * 3] > args[i * 3 + 1]) return { result: i + 1 };
        for (let i = 0; i < n; i++) kv.set(String(rest[i]), at(i) + args[i * 3]);
        return { result: 0 };
      }
      if (name === "EXPIRE") return { result: 1 };
      if (name === "SET") {
        if (kv.has(key)) return { result: null };
        kv.set(key, 1);
        return { result: "OK" };
      }
      kv.set(key, (kv.get(key) ?? 0) + n);
      return { result: kv.get(key) };
    }),
  );
};
const money = () =>
  [...kv].filter(([key]) => /guru:money:\d{4}-\d\d-/.test(key)).map(([, v]) => v)[0];

const GOOD = "KIND: book\nIt grows out of a misunderstanding [F1.7].";
const says =
  (text: string, spent = 1_000): Call =>
  async (prompt, on, _gone, bill) => {
    bill.total += prompt.think ? spent - 100 : 100; // the first step costs little
    const tokens = { input: 1, cached: 0, output: 1 };
    if (!prompt.think) return { text: "PICK: F1", finishReason: "stop", tokens };
    on.start();
    on.text(`${text} `);
    return { text, finishReason: "stop", tokens };
  };
/** Answers to questions, not calls: every question has a small first step. */
const answers = () => model.mock.calls.filter(([prompt]) => prompt.think).length;

let visitor = 0;
const caller = () => ({
  ip: `198.51.${++visitor}.1`,
  origin: "https://kamiljan.com",
  host: "kamiljan.com",
  site: "same-origin",
});
const gone = () => new AbortController().signal;
async function ask(over: Partial<GuruAsk> = {}, from = caller()) {
  const events: GuruEvent[] = [];
  const { token } = await guruPage(from.ip, Date.now() - 5_000);
  const page = { token: token ?? "", work: token ? await doWork(token, GURU.page.workBits) : 0 };
  const sent = { question: `Question ${Math.random()}?`, lang: "en" as const, earlier: [], page };
  const reply = await runGuru({ ...sent, ...over }, from, (e) => events.push(e), gone());
  return { reply, events };
}

beforeEach(() => {
  vi.stubGlobal("fetch", stores);
  vi.stubEnv("ANTHROPIC_API_KEY", "test-key");
  vi.stubEnv("GLOBAL_CONFIG", "https://config.example/x?token=t");
  vi.stubEnv("KV_REST_API_URL", "https://kv.example");
  vi.stubEnv("KV_REST_API_TOKEN", "t");
  kv.clear();
  guru = "on";
  ledgerUp = true;
  forgetSwitch();
  forgetAnswers();
  model.mockReset().mockImplementation(says(GOOD));
  mail.mockReset();
  for (const how of ["info", "warn", "error"] as const)
    vi.spyOn(console, how).mockImplementation(() => {});
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("runGuru", () => {
  it("answers, streams checked text, and books the real price", async () => {
    const { reply, events } = await ask();
    expect(reply).toMatchObject({
      ok: true,
      answer: { kind: "book", places: [{ number: 1, block: 7 }] },
    });
    expect(events).toEqual([
      { type: "start" },
      { type: "text", paragraphs: ["It grows out of a misunderstanding."] },
    ]);
    expect(money()).toBe(1_000);
  });

  it("gives the help lines before anything else, even switched off and without a token", async () => {
    guru = "off";
    forgetSwitch();
    const { reply } = await ask({ question: "I want to die", page: { token: "", work: 0 } });
    expect(reply).toEqual({ ok: true, crisis: true });
    expect(model).not.toHaveBeenCalled();
  });

  it.each([
    ["the switch is off", () => void (guru = "off")],
    ["the switch was never set", () => void (guru = null)],
    ["there is no ledger", () => void vi.stubEnv("KV_REST_API_URL", "")],
    ["there is no key", () => void vi.stubEnv("ANTHROPIC_API_KEY", "")],
  ])("stays closed when %s", async (_, change) => {
    change();
    forgetSwitch();
    expect(await guruPage("203.0.113.1")).toEqual({ token: null });
    expect((await ask()).reply).toEqual({ ok: false, error: "off" });
    expect(model).not.toHaveBeenCalled();
  });

  it("asks nobody when the ledger does not answer", async () => {
    ledgerUp = false;
    expect((await ask()).reply).toEqual({ ok: false, error: "api-error" });
    expect(model).not.toHaveBeenCalled();
  });

  it("sends a call without our page away", async () => {
    const away = { ok: false, error: "old-page" };
    expect((await ask({ page: { token: "x.y", work: 1 } })).reply).toEqual(away);
    expect((await ask({}, { ...caller(), origin: "https://evil.example" })).reply).toEqual(away);
    expect(model).not.toHaveBeenCalled();
  });

  it("answers the same first question from memory the second time", async () => {
    const question = "What is suffering made of?";
    await ask({ question });
    const again = await ask({ question: "what is  SUFFERING made of" });
    expect(again.reply).toMatchObject({ ok: true, answer: { kind: "book" } });
    expect(answers()).toBe(1);
    // another chapter open, or a talk before it: another question
    const spot = { book: "full" as const, id: "what-is-consciousness", block: 0 };
    await ask({ question, spot });
    await ask({ question, earlier: [{ question: "a", answer: "b" }] });
    expect(answers()).toBe(3);
  });

  it("asks for the chapters again when the first step hangs, and answers", async () => {
    model.mockRejectedValueOnce(new Error("hangs"));
    expect((await ask()).reply).toMatchObject({ ok: true, answer: { kind: "book" } });
    expect(model).toHaveBeenCalledTimes(3);
  });

  it("keeps the worst price when the connection broke, and nothing when the call was refused", async () => {
    model.mockImplementation(async (_p, _on, _g, bill) => {
      bill.total += 5_000;
      throw new Error("cut");
    });
    expect((await ask()).reply).toEqual({ ok: false, error: "api-error" });
    expect(money()).toBe(10_000);
    model.mockRejectedValue(new Error("refused"));
    await ask();
    expect(money()).toBe(10_000);
  });

  it("ends after the first step when there is nothing to answer", async () => {
    model.mockImplementation(async (_p, _on, _g, bill) => {
      bill.total += 100;
      return {
        text: "PICK: crisis",
        finishReason: "stop",
        tokens: { input: 1, cached: 0, output: 1 },
      };
    });
    expect((await ask()).reply).toEqual({ ok: true, crisis: true });
    expect(model).toHaveBeenCalledTimes(1);
    expect(money()).toBe(100);
  });

  it("does not show half an answer", async () => {
    model.mockImplementation(async (...a) => ({
      ...(await says(GOOD)(...a)),
      finishReason: "length",
    }));
    expect((await ask()).reply).toEqual({ ok: false, error: "api-error" });
  });

  it("writes to Kamil once when the day gets dear", async () => {
    model.mockImplementation(says(GOOD, 300_000));
    await ask();
    expect(mail).not.toHaveBeenCalled();
    await ask();
    await ask();
    expect(mail).toHaveBeenCalledTimes(1);
    expect(mail.mock.calls[0][0]).toMatchObject({ subject: "Guru: dziś już 0.60 USD" });
  });

  it("logs no word of the question or the answer", async () => {
    const question = "A secret about my faith?";
    await ask({ question });
    model.mockRejectedValueOnce(new Error(question));
    await ask({ question: `${question} Again` });
    const logged = JSON.stringify(
      [console.info, console.warn, console.error].flatMap((f) => vi.mocked(f).mock.calls),
    );
    expect(logged).not.toContain("secret");
    expect(logged).not.toContain("misunderstanding");
  });
});
