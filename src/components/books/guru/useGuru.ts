import { startTransition, useEffect, useState } from "react";
import type { Lang } from "../../../i18n";
import { soundsLikeCrisis } from "../../../lib/guru/crisis";
import { putBack } from "../../../lib/guru/draft";
import { hasConsent } from "../../../lib/guru/consent";
import { askGuru, openGuru } from "../../../lib/guru/guru.functions";
import { GURU } from "../../../lib/guru/settings";
import {
  addQuestion,
  currentTalk,
  dropQuestion,
  earlierTurns,
  outcomeOf,
  settle,
  type Asked,
} from "../../../lib/guru/talk";
import type { GuruReply } from "../../../lib/guru/types";
import { countStopped, keepVisitor, setQuota, visitorToken } from "../../../lib/guru/visitor";
import { doWork } from "../../../lib/guru/work";

interface Page {
  token: string;
  work: Promise<number>;
  at: number;
}

/** One token for the open page, whatever chapter is on it; null = the guru is switched off. */
let page: Promise<Page | null> | undefined;

function openPage(): Promise<Page | null> {
  visitorToken(); // removes the one of an earlier day
  page ??= openGuru()
    .then(({ token }) =>
      token ? { token, work: doWork(token, GURU.page.workBits), at: Date.now() } : null,
    )
    .catch((err: unknown) => {
      console.warn("[guru] could not be opened", err);
      page = undefined;
      return null;
    });
  return page;
}

/** Whether to show the guru at all. False until the server says so, and for good without JavaScript:
 *  the books never depend on it. */
export function useGuruIsOn(): boolean {
  const [on, setOn] = useState(false);
  useEffect(() => {
    let here = true;
    void openPage().then((p) => {
      if (!here) return;
      // The guru brings its styles and typefaces along, and React waits for them. Without a transition it
      // took the whole page away for that long: a third of a second of nothing (live, 26.12.2026).
      startTransition(() => {
        setOn(p !== null);
      });
    });
    return () => {
      here = false;
    };
  }, []);
  return on;
}

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

/** The token, renewed before it is too old. */
async function freshPage(): Promise<Page | null> {
  const p = await openPage();
  if (p && Date.now() - p.at < GURU.page.tokenMinutes * 60_000 * 0.9) return p;
  page = undefined;
  const next = await openPage();
  // the server takes no question from a page opened a moment ago
  if (next) await wait(GURU.page.minAgeMs + 200);
  return next;
}

export interface Ask extends Asked {
  lang: Lang;
}

/** Reason of an abort: the question stays in the talk instead of going away. */
export const KEEP = "keep";

async function send(ask: Ask, id: number, signal: AbortSignal): Promise<GuruReply | null> {
  const p = await freshPage();
  if (!p) return null;
  const spot = ask.passage ?? ask.spot;
  const stream = await askGuru({
    data: {
      question: ask.question,
      lang: ask.lang,
      earlier: ask.alone ? [] : earlierTurns(currentTalk(), id),
      page: { token: p.token, work: await p.work },
      agreed: hasConsent(),
      visitor: visitorToken(),
      ...(spot ? { spot: { book: spot.book, id: spot.id, block: spot.block } } : {}),
      ...(ask.passage?.words ? { words: ask.passage.words } : {}),
    },
    signal,
  });
  const reader = stream.getReader();
  for (;;) {
    const { value, done } = await reader.read();
    if (done) return null; // cut before the last word
    if (value.type === "done") return value.reply;
    if (value.type === "visitor") {
      keepVisitor({ token: value.token, until: value.until });
      continue;
    }
    settle(
      id,
      value.type === "start"
        ? { state: "waiting" }
        : { state: "answering", paragraphs: value.paragraphs },
    );
  }
}

/** Rejects when the reader stops the answer. The request is stopped by its signal, but the stream that
 *  arrives here is a copy and would be waited for without an end. */
function stoppedBy(signal: AbortSignal): Promise<never> {
  const stopped = new Promise<never>((_, reject) => {
    signal.addEventListener("abort", () => reject(new DOMException("stopped", "AbortError")));
  });
  stopped.catch(() => {}); // nobody waits for it any more when the answer came first
  return stopped;
}

/** Asks and writes the outcome into the talk. A question that sounds like a crisis does not leave the
 *  browser: the help lines are here already. */
export async function askTheGuru(ask: Ask, signal: AbortSignal): Promise<void> {
  const { question, passage, spot, alone } = ask;
  const id = addQuestion({ question, passage, spot, alone });
  if (soundsLikeCrisis(ask.question)) return settle(id, { state: "crisis" });
  const before = () => currentTalk().find((e) => e.id === id)?.outcome;
  try {
    const stopped = stoppedBy(signal);
    let reply = await Promise.race([send(ask, id, signal), stopped]);
    if (reply && !reply.ok && reply.error === "old-page") {
      page = undefined; // another network, or a token from before a deploy: once more with a new one
      await openPage();
      await wait(GURU.page.minAgeMs + 200);
      reply = await Promise.race([send(ask, id, signal), stopped]);
    }
    if (reply && "quota" in reply && reply.quota) setQuota(reply.quota);
    const outcome = outcomeOf(reply, before());
    settle(id, outcome);
    if (outcome.state !== "pause") return;
    putBack(ask); // nobody types five hundred characters twice
    if (outcome.who === "talk") page = undefined; // the next question begins a new talk
  } catch (err) {
    if (signal.aborted) {
      if (before()?.state === "answering") countStopped();
      if (signal.reason === KEEP || !putBack(ask)) return settle(id, { state: "stopped" });
      return dropQuestion(id);
    }
    console.warn("[guru] no answer", err instanceof Error ? err.name : "unknown");
    settle(id, outcomeOf(null, before()));
  }
}
