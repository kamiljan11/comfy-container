import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  COVER,
  fakeCaches,
  fakeNet,
  fakeWorker,
  HERE,
  PAGE,
  WORKER,
} from "../../../lib/reader/fakeWorld";
import type { Kept } from "../../../lib/reader/pack";
import type { PackState } from "./usePack";

// The books kept on a device, from the button to the page that opens on a plane: the scenarios of the review of
// 26.12.2026, with the real worker (public/ksiazki-sw.js), the real saving and tabs of any release.
const world = vi.hoisted(() => ({
  whole: async (_: string): Promise<unknown> => null,
  effects: [] as (() => void)[],
}));
vi.mock("../../../lib/reader/reader.functions", () => ({
  getWhole: ({ data }: { data: { book: string } }) => world.whole(data.book),
  isBookKey: () => true,
}));
vi.mock("react", () => ({
  useEffect: (work: () => void) => void world.effects.push(work),
  useSyncExternalStore: (_: unknown, now: () => unknown) => now(),
}));

const SET = "kjb-set-v1";
let box: ReturnType<typeof fakeCaches>;
let net: ReturnType<typeof fakeNet>;
let worker: ReturnType<typeof fakeWorker>;
let locks: LockManager;
let clock: ReturnType<typeof setInterval>;
beforeEach(() => {
  // a second passes in a few milliseconds, for the worker too
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "Date"] });
  clock = setInterval(() => void vi.advanceTimersByTimeAsync(250), 1);
  box = fakeCaches();
  net = fakeNet();
  worker = fakeWorker(box, net);
  locks = fakeLocks();
  vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => {
  clearInterval(clock);
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

function fakeLocks(): LockManager {
  let held = false;
  const queue: (() => void)[] = [];
  const request = async (
    _: string,
    ...rest: [{ ifAvailable?: boolean } | (() => unknown), ((l: unknown) => unknown)?]
  ) => {
    const work = (rest[1] ?? rest[0]) as (l: unknown) => unknown;
    if (held && (rest[0] as { ifAvailable?: boolean }).ifAvailable) return work(null);
    if (held) await new Promise<void>((go) => queue.push(go));
    held = true;
    try {
      return await work({});
    } finally {
      held = false;
      queue.shift()?.();
    }
  };
  return { request } as unknown as LockManager;
}

const channels = new Set<{ onmessage?: (e: { data: unknown }) => void }>();
class Channel {
  onmessage?: (e: { data: unknown }) => void;
  constructor() {
    channels.add(this);
  }
  postMessage(data: unknown) {
    for (const c of channels) if (c !== this) c.onmessage?.({ data });
  }
}

/** A tab with the code of a release. `register` = what the browser does when the page asks for the worker. */
async function tab({
  code = net.release,
  app = false,
  saveData = false,
  register = async () => {},
} = {}) {
  vi.resetModules();
  world.whole = async (key) => {
    if (!net.online) throw new TypeError("Failed to fetch");
    return { book: { pages: [] }, pages: [{ id: "x", words: key + net.text }], text: net.text };
  };
  vi.stubGlobal("caches", box.caches);
  vi.stubGlobal("fetch", (k: string, how: RequestInit) => worker.fetch(k, how));
  vi.stubGlobal("localStorage", {
    getItem: (k: string) => box.local.get(k) ?? null,
    setItem: (k: string, v: string) => void box.local.set(k, v),
  });
  vi.stubGlobal("location", { href: `${HERE}/ksiazki` });
  vi.stubGlobal("document", {
    scripts: [{ src: `${HERE}/assets/index-${code}.js` }],
    querySelector: () => null,
  });
  vi.stubGlobal("window", {
    addEventListener() {},
    setTimeout,
    matchMedia: () => ({ matches: app }),
    caches: {},
  });
  vi.stubGlobal("BroadcastChannel", Channel);
  vi.stubGlobal(
    "MessageChannel",
    class {
      port1: { onmessage?: (e: unknown) => void; close(): void } = { close() {} };
      port2 = { postMessage: (data: unknown) => this.port1.onmessage?.({ data }) };
    },
  );
  vi.stubGlobal("navigator", {
    onLine: true,
    locks,
    connection: { saveData },
    storage: { persist: async () => false },
    serviceWorker: {
      register,
      getRegistration: async () =>
        worker.state.registered
          ? { active: { postMessage: (m: unknown, ports: unknown[]) => worker.post(m, ports) } }
          : undefined,
    },
  });
  const page = await import("./usePack");
  return {
    save: (asked = true, lang: "pl" | "en" = "pl") => page.keepBooks(lang, asked),
    book: async () => (await import("../../../lib/reader/held")).holdBook("full"),
    state: () => page.usePack("pl").pack as PackState,
    /** What happens by itself a moment after a page was opened. */
    visit: async () => {
      world.effects.length = 0;
      page.usePack("pl");
      world.effects[0]();
      await new Promise((go) => setTimeout(go, 20_000));
    },
  };
}
const kept = async () =>
  (await (await box.caches.match("/ksiazki/-/set.json"))?.json()) as Kept | undefined;
const inSet = async (url: string) =>
  (await box.caches.match((await kept())?.files[url] ?? "none"))?.text();

/** What a reader sees on a plane, in a chapter he has never opened: the release of a page that works, or why not. */
async function onAPlane(path = `${PAGE}?lang=pl`) {
  const [online, http] = [net.online, net.http];
  [net.online, net.http] = [false, new Map()];
  try {
    let page = await worker.open(path);
    if (page.status === 302) page = await worker.open(page.headers.get("location")!);
    const html = await page.text();
    const code = [...html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)].map((m) => m[1]);
    for (const c of code) await worker.script(c);
    await worker.picture(COVER);
    return /<i>(\w)</.exec(html)![1];
  } catch (err) {
    return `nothing: ${String(err)}`;
  } finally {
    [net.online, net.http] = [online, http];
  }
}
/** Every page and both texts of the set, by the text of the books they hold. */
async function textsInSet() {
  const { files } = (await kept())!;
  const all = Object.keys(files).filter((u) => u.startsWith("/ksiazki") && !u.includes("png"));
  return [...new Set(await Promise.all(all.map(async (u) => /t\d/.exec((await inSet(u))!)![0])))];
}
const say = (s: PackState) => (s.is === "failed" ? `failed ${s.why}` : s.is);

it("keeps everything, and a chapter that was never opened reads on a plane", async () => {
  const t = await tab();
  await t.save();
  expect(t.state()).toMatchObject({ is: "kept", kept: { fonts: true, lang: "pl" } });
  expect(await onAPlane()).toBe("A");
  expect(await onAPlane(PAGE)).toBe("A"); // the address without a language is sent on
  expect(await inSet("https://fonts.gstatic.com/s/a.woff2")).toBe("face");
  expect(JSON.parse((await inSet("/ksiazki/-/full.json"))!).pages[0].words).toBe("fullt1");
});

describe("a full device", () => {
  it("harms nobody who has the net: the answer goes out, keeping it may fail", async () => {
    box.st.quota = 0;
    await worker.open(PAGE);
    for (const r of [
      await worker.script("/assets/tool-A.js"),
      await worker.picture(COVER),
      await worker.picture("https://fonts.googleapis.com/css2?family=NEW"),
    ])
      expect(r.status).toBe(200);
    await worker.settled();
    expect(box.used()).toBe(0);
    expect(console.warn).toHaveBeenCalledWith("[ksiazki-sw] not kept", expect.anything());
  });
  it("does not even wait for the keeping", async () => {
    const never = { put: () => new Promise(() => {}), keys: async () => [], match: async () => {} };
    vi.spyOn(box.caches, "open").mockResolvedValue(never as never);
    expect((await worker.script("/assets/tool-A.js")).status).toBe(200);
    expect((await worker.picture(COVER)).status).toBe(200);
    expect((await worker.open(PAGE)).status).toBe(200);
  });
  it("a renewal that does not fit gives its room back and leaves the set before", async () => {
    net.pad = "x".repeat(1000);
    await (await tab()).save();
    const before = box.used();
    box.st.quota = before + 2500;
    [net.release, net.picture] = ["B", "p2"];
    const t = await tab();
    await t.save(false);
    expect(say(t.state())).toBe("kept");
    expect(box.used()).toBe(before);
    expect(await onAPlane()).toBe("A");
  });
  it("a first saving that does not fit says so and leaves nothing", async () => {
    box.st.quota = 100;
    const t = await tab();
    await t.save();
    expect(say(t.state())).toBe("failed room");
    expect(box.used()).toBe(0);
  });
});

it("typefaces that did not come once are asked for again, and only they", async () => {
  net.google = false;
  await (await tab()).save();
  expect(await kept()).toMatchObject({ fonts: false });
  net.google = true;
  vi.setSystemTime(Date.now() + 25 * 3600_000);
  net.log.length = 0;
  const t = await tab();
  await t.save(false);
  expect(t.state()).toMatchObject({ is: "kept", kept: { fonts: true } });
  expect(net.log.filter((u) => /assets|books/.test(u))).toEqual([]);
});

it("a 404 of the minute of a deploy, which the browser keeps for a year, does not last", async () => {
  net.window = true;
  await net.fetch("/assets/index-A.js"); // the page itself has met it
  let t = await tab();
  await t.save();
  expect(say(t.state())).toBe("failed renewed");
  net.window = false;
  t = await tab();
  await t.save();
  expect(say(t.state())).toBe("kept");
});

describe("a net that says nothing", () => {
  it("ends in a sentence, also in the other tab that watches", async () => {
    const other = await tab();
    const t = await tab();
    net.silentFrom = 6;
    const saving = t.save();
    await vi.waitFor(() => expect(say(t.state())).toBe("saving"));
    const watching = other.save();
    await vi.waitFor(() => expect(say(other.state())).toBe("saving"));
    await Promise.all([saving, watching]);
    expect(say(t.state())).toBe("failed net");
    await vi.waitFor(() => expect(say(other.state())).not.toBe("saving"));
  }, 30_000);
  it("is waited for once: after four seconds the device answers by itself for a minute", async () => {
    await (await tab()).save();
    net.silentFrom = net.count + 1;
    const from = Date.now();
    expect(await (await worker.open(`${PAGE}?lang=pl`)).text()).toContain("<i>A<");
    const once = Date.now() - from;
    expect(once).toBeGreaterThanOrEqual(4000);
    for (let i = 0; i < 5; i++) await worker.picture(COVER);
    expect(Date.now() - from - once).toBeLessThan(4000);
  });
});

it("the quiet minute ends with the first answer of the net", async () => {
  await (await tab()).save();
  net.slow = 20_000; // a slow net, not a dead one
  const from = Date.now();
  await worker.open(`${PAGE}?lang=pl`); // from the set, after four seconds
  expect(Date.now() - from).toBeLessThan(20_000);
  await worker.settled();
  [net.slow, net.picture] = [0, "p2"];
  expect(await (await worker.picture(COVER)).text()).toBe("p2");
});

describe("switched off", () => {
  const KILLER = `self.addEventListener("install",()=>self.skipWaiting());self.addEventListener("activate",e=>e.waitUntil((async()=>{for(const n of await caches.keys())if(n.startsWith("kjb-"))await caches.delete(n);await self.registration.unregister();})()));`;
  it("by a worker that ends itself: nothing is fetched again, nothing is promised", async () => {
    await (await tab({ app: true })).save(false);
    const register = async () => {
      worker = fakeWorker(box, net, KILLER);
      await worker.fire("activate");
    };
    for (let visit = 0; visit < 3; visit++) {
      net.count = 0;
      const t = await tab({ app: true, register });
      await t.save(false);
      expect(say(t.state())).not.toBe("kept");
      expect(net.count).toBe(0);
      expect(box.names()).toEqual([]);
    }
  });
  it("by the list of the build: the room is given back", async () => {
    await (await tab()).save();
    net.off = true;
    const t = await tab();
    await t.save(false);
    expect(say(t.state())).toBe("off");
    expect(box.names()).toEqual([]);
  });
});

describe("a worker that does not know sets", () => {
  it("means no saving and no promise, however long one waits", async () => {
    worker = fakeWorker(box, net, 'self.addEventListener("message", () => {});');
    const t = await tab();
    await t.save();
    expect(say(t.state())).toBe("failed browser");
    expect(net.count).toBe(0);
  });
  it("is waited for when the one of today takes over a moment later", async () => {
    const today = worker;
    worker = fakeWorker(box, net, "");
    setTimeout(() => (worker = today), 3000);
    const t = await tab();
    await t.save();
    expect(say(t.state())).toBe("kept");
  });
});

describe("a visit, without anybody asking", () => {
  it("shows what is there, renews it, and offers it to whoever has nothing", async () => {
    let t = await tab();
    await t.visit();
    expect(say(t.state())).toBe("none");
    expect(net.count).toBe(0);
    await t.save();
    net.release = "B";
    t = await tab();
    await t.visit();
    expect(say(t.state())).toBe("kept");
    expect(await onAPlane()).toBe("B");
  });
  it("with data saving on shows it and fetches nothing", async () => {
    await (await tab()).save();
    [net.release, net.count] = ["B", 0];
    const t = await tab({ saveData: true });
    await t.visit();
    expect(say(t.state())).toBe("kept");
    expect(net.count).toBe(0);
  });
  it("promises nothing when there is a set and no worker that can open it", async () => {
    await (await tab()).save();
    worker = fakeWorker(box, net, "");
    const t = await tab({ saveData: true });
    await t.visit();
    expect(say(t.state())).toBe("none");
  });
  it("keeps them for the app by itself", async () => {
    const t = await tab({ app: true });
    await t.visit();
    expect(say(t.state())).toBe("kept");
  });
});

describe("a deploy in the middle", () => {
  it("after any request: the saving starts again by itself and is of one release", async () => {
    for (let k = 0; k <= 16; k++) {
      [box, net] = [fakeCaches(), fakeNet()];
      worker = fakeWorker(box, net);
      net.deployAfter = k;
      const t = await tab();
      await t.save();
      expect(say(t.state()), `after ${k}`).toBe("kept");
      const release = await onAPlane();
      expect(release, `after ${k}`).toMatch(/^[AB]$/);
      expect(await inSet(COVER), `after ${k}`).toBe(release === "A" ? "p1" : "p2");
    }
  }, 60_000);
  it("a tab left open since the release before makes the set of today, never an older one", async () => {
    await (await tab()).save();
    [net.release, net.picture] = ["B", "p2"];
    await (await tab()).save(false);
    const old = await tab({ code: "A" });
    await old.save(false);
    expect(await onAPlane()).toBe("B");
    expect(await inSet(COVER)).toBe("p2");
  });
});

it("a file that is not the one on the list is never taken, whoever has answered", async () => {
  await (await tab()).save();
  net.picture = "p2";
  const honest = net.answer;
  net.answer = (url) => (url.pathname === COVER ? new Response("p1") : honest(url));
  let t = await tab();
  await t.save(false);
  expect(await inSet(COVER)).toBe("p1"); // still the whole set of before
  expect((await kept())!.files[COVER]).not.toContain(net.list().files[COVER]);
  net.answer = honest;
  t = await tab();
  await t.save(false);
  expect(await inSet(COVER)).toBe("p2");
});

it("a renewal that the net leaves in the middle keeps the set before", async () => {
  for (let k = 0; k <= 14; k += 2) {
    [box, net] = [fakeCaches(), fakeNet()];
    worker = fakeWorker(box, net);
    await (await tab()).save();
    [net.release, net.picture] = ["B", "p2"];
    net.dieAfter = net.count + k;
    const t = await tab();
    await t.save(false);
    expect(`${say(t.state())} ${await onAPlane()}`, `after ${k}`).toMatch(/^kept [AB]$/);
  }
}, 60_000);

it("a renewal that is killed at any change of the caches leaves a chapter that opens", async () => {
  for (let k = 0; k <= 40; k++) {
    [box, net, locks] = [fakeCaches(), fakeNet(), fakeLocks()];
    worker = fakeWorker(box, net);
    await (await tab()).save();
    [net.release, net.picture] = ["B", "p2"];
    Object.assign(box.st, { ops: 0, dieAt: k });
    const t = await tab();
    let ended = false;
    void t.save(false).then(() => (ended = true));
    await vi.waitFor(() => expect(box.st.dead || ended).toBe(true));
    Object.assign(box.st, { dead: false, dieAt: Infinity });
    expect(await onAPlane(), `killed at ${k}`).toMatch(/^[AB]$/);
  }
}, 60_000);

it("without the net nothing is called compared: the renewal fails and the set stays", async () => {
  await (await tab()).save();
  const before = await kept();
  net.online = false;
  const t = await tab();
  await t.save(false);
  expect(say(t.state())).toBe("kept");
  expect(await kept()).toEqual(before);
});

it("a body that breaks off once is asked for again", async () => {
  net.breaks.add(COVER);
  const t = await tab();
  await t.save();
  expect(say(t.state())).toBe("kept");
});

describe("a picture replaced under the same name", () => {
  it("reaches the next set and a reader with the net, and nothing else is fetched twice", async () => {
    await (await tab()).save();
    net.picture = "p2";
    expect(await (await worker.picture(COVER)).text()).toBe("p2");
    net.log.length = 0;
    await (await tab()).save(false);
    expect(await inSet(COVER)).toBe("p2");
    expect(net.log.filter((u) => /assets|books/.test(u))).toEqual([COVER]);
    expect([...box.all.get(SET)!.keys()].filter((k) => k.includes(COVER))).toHaveLength(1);
  });
});

describe("two tabs", () => {
  it("in two languages at the same moment: one saves, the other shows it", async () => {
    const one = await tab();
    const two = await tab();
    await Promise.all([one.save(true, "pl"), two.save(true, "en")]);
    await vi.waitFor(() => expect([say(one.state()), say(two.state())]).toEqual(["kept", "kept"]));
    expect(net.log.filter((u) => u === COVER)).toHaveLength(1);
    expect(await kept()).toMatchObject({ lang: "pl" });
  });
  it("in two languages one after the other: the set is the last one's, whole, and says so", async () => {
    await (await tab()).save(true, "pl");
    const files = box.count(SET);
    await (await tab()).save(true, "en");
    expect(await kept()).toMatchObject({ lang: "en" });
    expect(box.count(SET)).toBe(files);
    net.online = false;
    const sent = await worker.open(`${PAGE}?lang=pl`);
    expect([sent.status, sent.headers.get("location")]).toEqual([302, `${HERE}${PAGE}?lang=en`]);
  });
});

describe("a release that corrects only the text", () => {
  /** The host answers the first pages, or the text as data, from the build before. */
  const mixed = (pages: number) => {
    const [answer, now] = [net.answer, net.text];
    net.answer = (url) => {
      const old = url.pathname.startsWith("/ksiazki/") && pages-- > 0;
      net.text = old ? "t1" : now;
      const r = answer(url);
      net.text = now;
      return r;
    };
  };
  it("never mixes pages of the build before into the new set", async () => {
    await (await tab()).save();
    net.text = "t2";
    mixed(1);
    const t = await tab();
    await t.save(false);
    expect(say(t.state())).toBe("kept");
    expect(await textsInSet()).toEqual(["t2"]);
  });
  it("nor the text as data: then the set of before stays", async () => {
    await (await tab()).save();
    net.text = "t2";
    const t = await tab();
    const whole = world.whole;
    world.whole = async (key) => ({ ...((await whole(key)) as object), text: "t1" });
    await t.save(false);
    expect(await textsInSet()).toEqual(["t1"]);
  });
});

describe("an app that was open when the set was renewed", () => {
  it("can still load its tools on a plane, until it is started with the new code", async () => {
    const open = await tab({ code: "A" });
    await open.save();
    [net.release, net.picture] = ["B", "p2"];
    await open.save(false);
    expect(await onAPlane()).toBe("B");
    [net.online, net.http] = [false, new Map()]; // not out of the browser's own cache either
    expect(await (await worker.script("/assets/tool-A.js")).text()).toContain("tool A");
    net.online = true;
    await (await tab({ code: "B" })).save(false);
    expect(await kept()).not.toHaveProperty("before");
    expect([...box.all.get(SET)!.keys()].filter((k) => k.includes("-A."))).toEqual([]);
  });
});

describe("saved is said only when it is true", () => {
  it("not when the worker cannot open the set", async () => {
    worker = fakeWorker(box, net, WORKER.replace('set?.rev ?? ""', '""'));
    const t = await tab();
    await t.save();
    expect(say(t.state())).toBe("failed lost");
  });
  it("and no entry is written when a file has gone meanwhile", async () => {
    const answer = net.answer;
    net.answer = (url) => {
      // the browser clears something in the middle
      if (url.hostname.endsWith("gstatic.com"))
        for (const k of box.all.get(SET)!.keys())
          if (k.includes(COVER)) box.all.get(SET)!.delete(k);
      return answer(url);
    };
    const t = await tab();
    await t.save();
    expect(say(t.state())).toBe("failed lost");
    expect(await kept()).toBeUndefined();
  });
  it("a mistake of ours is not told as a full device", async () => {
    vi.spyOn(crypto.subtle, "digest").mockRejectedValue(new RangeError("ours"));
    vi.spyOn(box.caches, "open").mockResolvedValue({
      keys: () => Promise.reject(new RangeError("ours")),
    } as never);
    const t = await tab();
    await t.save();
    expect(say(t.state())).toBe("failed unknown");
    expect(box.local.size).toBe(0); // and the next start may try again
  });
  it("nor is an answer that is no list", async () => {
    const answer = net.answer;
    net.answer = (url) => (url.pathname.includes("files") ? new Response("{}") : answer(url));
    const t = await tab();
    await t.save();
    expect(say(t.state())).toBe("failed renewed");
  });
});

describe("nothing is done for nothing", () => {
  const requests = async () => {
    net.count = 0;
    await (await tab()).save(false);
    return net.count;
  };
  it("a renewal that did not fit waits a day, or for the next release, or for the button", async () => {
    net.pad = "x".repeat(1000);
    await (await tab()).save();
    box.st.quota = box.used() + 2500;
    net.release = "B";
    expect(await requests()).toBeGreaterThan(3);
    expect(await requests()).toBe(1); // the list
    vi.setSystemTime(Date.now() + 25 * 3600_000);
    expect(await requests()).toBeGreaterThan(3);
    expect(await requests()).toBe(1);
    net.release = "C";
    expect(await requests()).toBeGreaterThan(3);
    box.st.quota = Infinity;
    await (await tab()).save(true);
    expect(await onAPlane()).toBe("C");
  });
  it("typefaces that are blocked are asked for once a day", async () => {
    net.google = false;
    await (await tab()).save();
    expect(await requests()).toBe(1);
    vi.setSystemTime(Date.now() + 25 * 3600_000);
    expect(await requests()).toBeGreaterThan(1);
  });
  it("a browser that was closed while it cleared up leaves nothing behind", async () => {
    await (await tab()).save();
    const files = box.count(SET);
    for (const k of ["/assets/old.js?kept=1", `${PAGE}?lang=pl&kept=old`])
      box.all.get(SET)!.set(HERE + k, { r: new Response("x"), size: 1 });
    await (await tab()).save(false);
    expect(box.count(SET)).toBe(files);
  });
  it("a second press goes on where the first was cut off", async () => {
    net.dieAfter = 7;
    const t = await tab();
    await t.save();
    expect(say(t.state())).toBe("failed net");
    [net.online, net.dieAfter, net.log.length] = [true, Infinity, 0];
    await t.save();
    expect(say(t.state())).toBe("kept");
    expect(net.log.filter((u) => /assets|books.web/.test(u))).toEqual([]);
  });
  it("nor does a first saving that was given up, once the page is opened again", async () => {
    net.dieAfter = 7;
    await (await tab()).save();
    expect(box.count(SET)).toBeGreaterThan(0);
    [net.online, net.dieAfter] = [true, Infinity];
    await (await tab()).visit();
    expect(box.count(SET)).toBe(0);
  });
});

describe("the text of the chapters ahead, without the net", () => {
  const ahead = async () => {
    net.online = false;
    const book = (await (await tab()).book()) as unknown as { pages: { words: string }[] };
    net.online = true;
    return book.pages[0].words;
  };
  it("is that of the set when the set is newer", async () => {
    await (await tab()).book(); // a chapter was opened once
    net.text = "t2";
    await (await tab()).save();
    expect(await ahead()).toBe("fullt2");
  });
  it("is that of the last visit when that is newer", async () => {
    await (await tab()).save();
    net.text = "t2";
    await (await tab()).book();
    expect(await ahead()).toBe("fullt2");
  });
});

it("a storage that fails never harms a reader with the net", async () => {
  await (await tab()).save();
  vi.spyOn(box.caches, "match").mockRejectedValue(new DOMException("broken", "UnknownError"));
  vi.spyOn(box.caches, "open").mockRejectedValue(new DOMException("broken", "UnknownError"));
  for (const r of [
    await worker.open(PAGE),
    await worker.script("/assets/tool-A.js"),
    await worker.picture(COVER),
  ])
    expect(r.status).toBe(200);
});

describe("a reader without a set", () => {
  it("keeps the chapters of the live site when this worker comes, and they open without the net", async () => {
    await worker.open(`${PAGE}?lang=pl`);
    await worker.settled();
    expect(box.names().sort()).toEqual(["kjb-assets-v1", "kjb-pages-v1", "kjb-pictures-v1"]);
    worker = fakeWorker(box, net, WORKER);
    await worker.fire("activate");
    expect(await onAPlane()).toBe("A");
  });
  it("has them until his set is whole; then the set has them all", async () => {
    await worker.open(`${PAGE}?lang=pl`);
    await worker.settled();
    net.dieAfter = net.count + 5;
    await (await tab()).save();
    expect(await onAPlane()).toBe("A");
    [net.online, net.dieAfter] = [true, Infinity];
    await (await tab()).save();
    expect(box.names().sort()).toEqual(["kjb-assets-v1", SET]);
    expect(await onAPlane()).toBe("A");
  });
});
