// The order of things around the model: the paid call is replaced, everything else is real.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GURU } from "../lib/guru/settings";
import type { GuruAsk, GuruEvent, GuruReply } from "../lib/guru/types";
import { doWork } from "../lib/guru/work";
import { worstOfAsk } from "./guru.ask";
import { knowledge } from "./guru.knowledge";
import { forgetLedger, readCounters } from "./guru.ledger";
import type { Bill, Prompt, Told } from "./guru.model";
import { millionths } from "./guru.price";
import type { MemoryFile } from "./__fixtures__/memoryFile";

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
/** The little sum of a page with 4 bits instead of 13, for dozens of visitors; guru.guard.test.ts does it whole. */
vi.mock("../lib/guru/settings", async (original) => {
  const real = await original<typeof import("../lib/guru/settings")>();
  return { ...real, GURU: { ...real.GURU, page: { ...real.GURU.page, workBits: 4 } } };
});
const mail = vi.fn<(m: { subject: string }, limitMs?: number) => Promise<boolean>>();
vi.mock("./email.server", () => ({
  sendEmail: (...a: Parameters<typeof mail>) => mail(...a),
}));

const store = vi.hoisted(() => ({ file: null as unknown as MemoryFile }));
vi.mock("./guru.blob", async (original) => {
  const { memoryFile } = await import("./__fixtures__/memoryFile");
  store.file = memoryFile();
  return { ...(await original<typeof import("./guru.blob")>()), blobFile: store.file };
});

const { guruPage, runGuru } = await import("./guru.server");
const { forgetSwitch } = await import("./guruSwitch");
const { forgetAnswers } = await import("./guru.memory");
const { ALARM_AGAIN_MS, ALARM_LIMIT_MS, forgetAlarm } = await import("./guru.alarm");

/** The switch behind fetch, and the file of the counters in memory; the ledger on top of it is real. */
const { file } = store;
let guru: unknown = "on";
const config: typeof fetch = async (url) => {
  if (!String(url).includes("/item/guru")) throw new Error("nobody else is asked");
  return Response.json(guru);
};
const totals = () => [...readCounters(file.text ?? "{}", Date.now())];
const money = () => totals().find(([key]) => /guru:money:\d{4}-\d\d-/.test(key))?.[1][0];

/** What the day has cost before one more question, which is never answered and never settled. */
async function spentOnBooks(): Promise<number> {
  const before = file.writes;
  model.mockRejectedValue(new Error("only looking"));
  const from = caller();
  const { token } = await guruPage(from.ip, Date.now() - 5_000);
  if (!token) throw new Error("closed");
  const page = { token, work: await doWork(token, GURU.page.workBits) };
  const question = {
    question: "Looking?",
    lang: "en" as const,
    earlier: [],
    page,
    agreed: true,
    visitor: "",
  };
  await runGuru(question, from, () => {}, new AbortController().signal);
  if (file.writes !== before + 1) throw new Error("not one write");
  return (money() ?? 0) - worstOfAsk(question, await knowledge());
}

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
/** One open page a visitor: the little sum is worked out once, as in a browser. */
const pages = new Map<ReturnType<typeof caller>, GuruAsk["page"]>();
async function pageOf(from: ReturnType<typeof caller>): Promise<GuruAsk["page"]> {
  const { token } = await guruPage(from.ip, Date.now() - 5_000);
  if (!token) return { token: "", work: 0 };
  const page = pages.get(from) ?? { token, work: await doWork(token, GURU.page.workBits) };
  pages.set(from, page);
  return page;
}

/** What each browser keeps: the number the server gave it. A browser is one caller object. */
const ids = new Map<ReturnType<typeof caller>, string>();

async function ask(
  over: Partial<GuruAsk> = {},
  from = caller(),
  gone = new AbortController().signal,
) {
  const events: GuruEvent[] = [];
  const page = over.page ?? (await pageOf(from));
  const sent = {
    question: `Question ${Math.random()}?`,
    lang: "en" as const,
    earlier: [],
    page,
    agreed: true,
    visitor: ids.get(from) ?? "",
  };
  await runGuru({ ...sent, ...over }, from, (e) => events.push(e), gone);
  const last = events.pop();
  const given = events.findIndex((e) => e.type === "visitor");
  if (given >= 0) ids.set(from, (events.splice(given, 1)[0] as { token: string }).token);
  if (last?.type !== "done") throw new Error("no last word");
  return { reply: last.reply, events };
}

beforeEach(() => {
  vi.stubGlobal("fetch", config);
  vi.stubEnv("ANTHROPIC_API_KEY", "test-key");
  vi.stubEnv("GLOBAL_CONFIG", "https://config.example/x?token=t");
  vi.stubEnv("BLOB_STORE_ID", "store_test");
  file.text = null;
  file.broken = undefined;
  guru = "on";
  forgetSwitch();
  forgetAnswers();
  forgetLedger();
  forgetAlarm();
  pages.clear();
  ids.clear();
  model.mockReset().mockImplementation(says(GOOD));
  mail.mockReset().mockResolvedValue(true);
  for (const how of ["info", "warn", "error"] as const)
    vi.spyOn(console, how).mockImplementation(() => {});
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("runGuru", () => {
  // every counter starts anew at midnight UTC: a run in the last hour of the day would move past it
  beforeEach(
    () =>
      void vi
        .spyOn(Date, "now")
        .mockReturnValue(Date.parse(`${new Date().toISOString().slice(0, 10)}T12:00:00Z`)),
  );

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
    // the worst price until the next question brings the real one along
    expect(money()).toBeGreaterThan(1_000);
    expect(await spentOnBooks()).toBe(1_000);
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
    ["there is no ledger", () => void vi.stubEnv("BLOB_STORE_ID", "")],
    ["there is no key", () => void vi.stubEnv("ANTHROPIC_API_KEY", "")],
  ])("stays closed when %s", async (_, change) => {
    change();
    forgetSwitch();
    expect(await guruPage("203.0.113.1")).toEqual({ token: null });
    expect((await ask()).reply).toEqual({ ok: false, error: "off" });
    expect(model).not.toHaveBeenCalled();
  });

  it.each([
    ["cannot be read", () => void (file.broken = "read")],
    ["cannot be written", () => void (file.broken = "write")],
    ["holds something else", () => void (file.text = "<html>")],
    ["holds a counter that is no number", () => void (file.text = '{"guru:money:x":["a",1]}')],
  ])("asks nobody when the file of the counters %s", async (_, change) => {
    change();
    expect((await ask()).reply).toEqual({ ok: false, error: "api-error" });
    expect(model).not.toHaveBeenCalled();
  });

  it("keeps a visitor in a loop away from the ledger", async () => {
    // the number is thrown away every time, as a script would
    const from = caller();
    model.mockRejectedValue(new Error("no answer, so none is used up"));
    for (let i = 0; i < GURU.network.hour; i++) await ask({}, { ...from });
    file.broken = "read";
    expect((await ask({}, { ...from })).reply).toMatchObject({ ok: true, pause: "visitor" });
  });

  it("asks nobody without the consent of the reader, but still helps in a crisis", async () => {
    expect((await ask({ agreed: false })).reply).toEqual({ ok: false, error: "no-consent" });
    expect(model).not.toHaveBeenCalled();
    expect(file.text).toBeNull();
    const crisis = await ask({ agreed: false, question: "I want to die" });
    expect(crisis.reply).toEqual({ ok: true, crisis: true });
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
    // both tries of the first step
    expect(await spentOnBooks()).toBe(10_000);
    model.mockRejectedValue(new Error("refused"));
    await ask();
    expect(await spentOnBooks()).toBe(10_000);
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
    expect(await spentOnBooks()).toBe(100);
  });

  it.each(["length", "other", "unknown"])("does not show half an answer: %s", async (reason) => {
    model.mockImplementation(async (...a) => ({
      ...(await says(GOOD)(...a)),
      finishReason: a[0].think ? reason : "stop",
    }));
    expect((await ask()).reply).toMatchObject({ ok: false, error: "api-error" });
  });

  it("asks once more where to look when the first line broke off", async () => {
    const tokens = { input: 1, cached: 0, output: 1 };
    model.mockResolvedValueOnce({ text: "PICK: cri", finishReason: "other", tokens });
    model.mockResolvedValueOnce({ text: "PICK: crisis", finishReason: "stop", tokens });
    expect((await ask()).reply).toEqual({ ok: true, crisis: true });
  });

  describe("when the real price cannot be written down after a paid answer", () => {
    it("the reader has the answer, and the next question is refused until the store is back", async () => {
      model.mockImplementation(async (...a) => {
        if (a[0].think) file.broken = "write";
        return says(GOOD)(...a);
      });
      expect((await ask()).reply).toMatchObject({ ok: true, answer: { kind: "book" } });
      model.mockClear();
      expect((await ask()).reply).toEqual({ ok: false, error: "api-error" });
      expect(model).not.toHaveBeenCalled();
      file.broken = undefined;
      // that failed write took the correction with it: the higher price stays, never a lower one
      expect(await spentOnBooks()).toBeGreaterThan(1_000);
    });

    it("the worst price stays when the server goes before the next question", async () => {
      await ask();
      const booked = money();
      forgetLedger();
      expect(await spentOnBooks()).toBe(booked);
    });
  });

  describe("on a dear day", () => {
    const dear = millionths(GURU.money.tellKamilAt);
    beforeEach(() => void model.mockImplementation(says(GOOD, dear)));

    it("the reader has the answer before the mail is even tried", async () => {
      const order: string[] = [];
      mail.mockImplementation(async () => {
        order.push("mail");
        return true;
      });
      const from = caller();
      const { token } = await guruPage(from.ip, Date.now() - 5_000);
      const page = { token: token ?? "", work: await doWork(token ?? "", GURU.page.workBits) };
      const sent = {
        question: "Q?",
        lang: "en" as const,
        earlier: [],
        page,
        agreed: true,
        visitor: "",
      };
      await runGuru(sent, from, (e) => order.push(e.type), new AbortController().signal);
      expect(order).toEqual(["visitor", "start", "text", "done", "mail"]);
      expect(mail.mock.calls[0][1]).toBe(ALARM_LIMIT_MS);
    });

    it("Kamil hears it once, also from another server", async () => {
      await ask();
      expect(mail.mock.calls[0][0]).toMatchObject({ subject: "Guru: dziś już 0.50 USD" });
      model.mockImplementation(says(GOOD));
      await ask();
      forgetAlarm();
      forgetLedger();
      await ask();
      expect(mail).toHaveBeenCalledTimes(1);
    });

    it.each([
      ["is not taken", () => void mail.mockResolvedValueOnce(false)],
      ["breaks", () => void mail.mockRejectedValueOnce(new Error("no net"))],
    ])(
      "a mail that %s is loud in the log, not marked as told, and tried again",
      async (_, fails) => {
        fails();
        expect((await ask()).reply).toMatchObject({ ok: true, answer: { kind: "book" } });
        expect(vi.mocked(console.error).mock.calls.join()).toContain("ALARM NOT SENT");
        expect(file.text).not.toContain("guru:told");
        // not with every question, but after a while
        model.mockImplementation(says(GOOD));
        await ask();
        expect(mail).toHaveBeenCalledTimes(1);
        const later = Date.now() + ALARM_AGAIN_MS;
        vi.spyOn(Date, "now").mockImplementation(() => later);
        await ask();
        expect(mail).toHaveBeenCalledTimes(2);
        expect(file.text).toContain("guru:told");
      },
    );

    it("the mail goes out also when the counters do not answer any more", async () => {
      model.mockImplementation(async (...a) => {
        if (a[0].think) file.broken = "read";
        return says(GOOD, dear)(...a);
      });
      await ask();
      expect(mail).toHaveBeenCalledTimes(1);
    });
  });

  describe("the answers of the day", () => {
    const again = () => Date.parse(new Date().toISOString().slice(0, 10)) + 86_400_000;
    const quotaOf = (reply: GuruReply) => ("quota" in reply ? reply.quota?.left : undefined);
    const all = async (from = caller()) => {
      for (let i = 0; i < GURU.visitor.day; i++) await ask({}, from);
      return from;
    };

    it("are counted down, and then the reader hears when to come back", async () => {
      const from = caller();
      const left = [];
      for (let i = 0; i < GURU.visitor.day; i++) left.push(quotaOf((await ask({}, from)).reply));
      expect(left).toEqual([4, 3, 2, 1, 0]);
      model.mockClear();
      expect((await ask({}, from)).reply).toEqual({
        ok: true,
        pause: "answers",
        quota: { left: 0, again: again(), by: "reader" },
      });
      expect(model).not.toHaveBeenCalled();
    });

    it("are five for each of two browsers on one address, and five more for a cleared one", async () => {
      const home = caller();
      const [anna, piotr] = [{ ...home }, { ...home }];
      for (const browser of [anna, piotr]) {
        await all(browser);
        expect((await ask({}, browser)).reply).toMatchObject({ pause: "answers" });
      }
      ids.delete(anna);
      expect(quotaOf((await ask({}, anna)).reply)).toBe(GURU.visitor.day - 1);
    });

    it("are not more for a number that somebody made up: it is replaced by one of ours", async () => {
      const from = caller();
      ids.set(from, "made.up");
      await ask({}, from);
      expect(ids.get(from)).not.toBe("made.up");
      const ours = ids.get(from);
      await ask({}, from);
      expect(ids.get(from)).toBe(ours);
      expect(file.text).not.toContain(ours);
    });

    it("do not stand in the way of a crisis, of a ready answer or of a remembered one", async () => {
      const question = "Asked before?";
      await ask({ question });
      const from = await all();
      expect((await ask({ question: "I want to die" }, from)).reply).toEqual({
        ok: true,
        crisis: true,
      });
      const ready = await ask({ question: "What is micro-awareness?" }, from);
      expect(ready.reply).toMatchObject({ ok: true, answer: { kind: "book" } });
      expect(ready.reply).not.toHaveProperty("quota");
      expect((await ask({ question }, from)).reply).toMatchObject({ answer: { kind: "book" } });
    });

    const fails: Call = async () => {
      throw new Error("down");
    };
    const unread: Call = async (prompt, on, gone, bill) =>
      prompt.think ? fails(prompt, on, gone, bill) : says(GOOD)(prompt, on, gone, bill);
    it.each<[string, Call]>([
      ["a failure", fails],
      ["a failure before the first sentence", unread],
      ["a crisis the model heard", says("KIND: crisis")],
      ["a crisis it heard only in the middle", says("KIND: crisis\nSome words were on their way.")],
      ["a question that is not for the guru", says("KIND: off")],
    ])("are not used up by %s", async (_, call) => {
      const from = caller();
      model.mockImplementation(call);
      await ask({}, from);
      model.mockImplementation(says(GOOD));
      expect(quotaOf((await ask({}, from)).reply)).toBe(GURU.visitor.day - 1);
    });

    it.each<[string, Call]>([
      ["is cut", async (...a) => ({ ...(await says(GOOD)(...a)), finishReason: "length" })],
      ["turns out to be none", says(`${GOOD} This is Kamil.`)],
      [
        "breaks off",
        async (...a) => {
          const told = await says(GOOD)(...a);
          if (a[0].think) throw new Error("connection lost");
          return told;
        },
      ],
    ])("are used up by an answer that could be read and then %s", async (_, call) => {
      const from = caller();
      model.mockImplementation(async (prompt, on, gone, bill) => {
        if (prompt.think) on.text(`${GOOD} `);
        return call(prompt, on, gone, bill);
      });
      expect(quotaOf((await ask({}, from)).reply)).toBe(GURU.visitor.day - 1);
      model.mockImplementation(says(GOOD));
      expect(quotaOf((await ask({}, from)).reply)).toBe(GURU.visitor.day - 2);
    });

    it("are used up by an answer that was stopped only after some of it could be read", async () => {
      const stopped = async (after: "nothing" | "text") => {
        const from = caller();
        const left = new AbortController();
        model.mockImplementation(async (prompt, on, g, bill) => {
          if (prompt.think && after === "text") await says(GOOD)(prompt, on, g, bill);
          if (prompt.think) left.abort();
          else return says(GOOD)(prompt, on, g, bill);
          throw new Error("aborted");
        });
        await ask({}, from, left.signal);
        model.mockImplementation(says(GOOD));
        return quotaOf((await ask({}, from)).reply);
      };
      expect(await stopped("nothing")).toBe(GURU.visitor.day - 1);
      expect(await stopped("text")).toBe(GURU.visitor.day - 2);
    });
  });

  it("tells when the model's own filter refused, in either step", async () => {
    const filtered = { ok: false, error: "filtered" };
    for (const step of [true, false]) {
      model.mockImplementation(async (...a) => {
        const told = await says(GOOD)(...a);
        return a[0].think === step ? { ...told, text: "", finishReason: "content-filter" } : told;
      });
      expect((await ask()).reply).toMatchObject(filtered);
    }
  });

  it("has no guru on a preview, which has a key but no store and no switch", async () => {
    vi.stubEnv("VERCEL_ENV", "preview");
    for (const name of ["BLOB_STORE_ID", "BLOB_READ_WRITE_TOKEN", "GLOBAL_CONFIG", "EDGE_CONFIG"])
      vi.stubEnv(name, "");
    forgetSwitch();
    expect(await guruPage("203.0.113.1")).toEqual({ token: null });
    expect((await ask()).reply).toEqual({ ok: false, error: "off" });
    // and not either when somebody gives it only the switch
    vi.stubEnv("GLOBAL_CONFIG", "https://config.example/x?token=t");
    forgetSwitch();
    expect(await guruPage("203.0.113.1")).toEqual({ token: null });
    expect(model).not.toHaveBeenCalled();
  });

  describe("mails to Kamil", () => {
    const at = (ms: number) => vi.spyOn(Date, "now").mockImplementation(() => ms);
    const subjects = () => mail.mock.calls.map(([m]) => m.subject);
    const MINUTES = 60_000;
    const month = `guru:money:${new Date().toISOString().slice(0, 7)}`;

    it("one when half of the month's money is gone", async () => {
      const half = millionths(GURU.money.month / 2);
      file.text = JSON.stringify({ [month]: [half - 500, 9e15] });
      vi.setSystemTime(new Date(`${month.slice(-7)}-28T12:00:00Z`));
      await ask();
      expect(subjects()).toEqual([expect.stringContaining("połowa")]);
      forgetAlarm();
      forgetLedger();
      await ask();
      expect(mail).toHaveBeenCalledTimes(1);
      vi.useRealTimers();
    });

    it.each([
      ["the store", "store", () => void (file.broken = "read")],
      ["the model", "model", () => void model.mockRejectedValue(new Error("down"))],
      [
        "the money",
        "money",
        () => {
          const day = `guru:money:${new Date().toISOString().slice(0, 10)}`;
          file.text = JSON.stringify({
            [day]: [millionths(GURU.money.day), 9e15],
            [`guru:told:${new Date().toISOString().slice(0, 10)}`]: [1, 9e15],
          });
        },
      ],
    ])("one a day when %s has failed for a quarter of an hour", async (_, why, breaks) => {
      const start = Date.now();
      breaks();
      await ask();
      at(start + 14 * MINUTES);
      await ask();
      expect(mail).not.toHaveBeenCalled();
      at(start + 16 * MINUTES);
      await ask();
      at(start + 40 * MINUTES);
      await ask();
      expect(subjects()).toEqual([expect.stringContaining("nie odpowiada")]);
      expect((mail.mock.calls[0][0] as unknown as { text: string }).text).toContain(why);
    });

    it("none for single failures hours apart, or for two", async () => {
      const start = Date.now();
      model.mockRejectedValue(new Error("down"));
      for (const hours of [0, 5, 10]) {
        at(start + hours * 60 * MINUTES);
        await ask();
      }
      at(start + 10.5 * 60 * MINUTES);
      await ask();
      expect(mail).not.toHaveBeenCalled();
    });

    it("none when an answer came in between", async () => {
      const start = Date.now();
      model.mockRejectedValue(new Error("down"));
      await ask();
      model.mockReset().mockImplementation(says(GOOD));
      at(start + 10 * MINUTES);
      await ask();
      model.mockRejectedValue(new Error("down"));
      at(start + 20 * MINUTES);
      await ask();
      expect(mail).not.toHaveBeenCalled();
    });

    it("the one of a dear day is tried again also when the money is gone", async () => {
      const start = Date.now();
      const day = `guru:money:${new Date().toISOString().slice(0, 10)}`;
      file.text = JSON.stringify({ [day]: [millionths(GURU.money.day), 9e15] });
      mail.mockResolvedValueOnce(false);
      await ask();
      at(start + ALARM_AGAIN_MS + MINUTES);
      await ask();
      expect(subjects()).toEqual([
        expect.stringContaining("dziś już 1.00 USD"),
        expect.stringContaining("dziś już 1.00 USD"),
      ]);
    });
  });

  describe("every refusal leaves one line with its reason", () => {
    const why = () =>
      vi
        .mocked(console.warn)
        .mock.calls.filter(([line]) => line === "[guru] refused")
        .map(([, reason]) => (reason as { why: string }).why);

    it.each([
      ["empty", () => ask({ question: "  " })],
      ["no-consent", () => ask({ agreed: false })],
      ["foreign-page", () => ask({}, { ...caller(), origin: "https://evil.example" })],
      ["page-token", () => ask({ page: { token: "x.y", work: 1 } })],
      [
        "off",
        () => {
          guru = "off";
          forgetSwitch();
          return ask();
        },
      ],
      [
        "money-day",
        () => {
          const day = `guru:money:${new Date().toISOString().slice(0, 10)}`;
          file.text = JSON.stringify({ [day]: [millionths(GURU.money.day), 9e15] });
          return ask();
        },
      ],
    ])("%s", async (reason, go) => {
      await go();
      expect(why()).toEqual([reason]);
      expect(model).not.toHaveBeenCalled();
    });

    it("a loop", async () => {
      const from = caller();
      model.mockRejectedValue(new Error("no answer, so none is used up"));
      for (let i = 0; i <= GURU.network.hour; i++) await ask({}, { ...from });
      expect(why()).toEqual(["visitor-loop"]);
    });
  });

  it("a reader who leaves is no error of the model, and is billed", async () => {
    const left = new AbortController();
    model.mockImplementation(async (prompt, _on, _g, bill) => {
      bill.total += 700;
      left.abort();
      throw new Error("aborted");
    });
    await ask({}, caller(), left.signal);
    expect(model).toHaveBeenCalledTimes(1);
    expect(console.error).not.toHaveBeenCalled();
    expect(await spentOnBooks()).toBe(700);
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
