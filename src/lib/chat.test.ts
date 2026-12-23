import { describe, expect, it } from "vitest";
import {
  answerMsg,
  below,
  canSendLead,
  greeting,
  leadSentMsg,
  type Msg,
  parseReply,
  textRuns,
  transcript,
  untilLastQuestion,
  wizardAnswer,
  wizardMsg,
} from "./chat";
import { CHAT_TEXTS } from "./chatTexts";

const t = CHAT_TEXTS.en;
const user = (content: string): Msg => ({ role: "user", content, typed: true });
const bot = (content: string, more: Partial<Msg> = {}): Msg => ({
  role: "assistant",
  content,
  typed: true,
  ...more,
});

describe("parseReply", () => {
  it("splits the suggestions off the answer", () => {
    expect(parseReply("He does.\n\nSUGGESTED: What else? |  How much? | Contact him")).toEqual({
      body: "He does.",
      suggestions: ["What else?", "How much?", "Contact him"],
    });
  });

  it("keeps at most three, drops empty ones, ignores the case", () => {
    expect(parseReply("A\nsuggested: a || b | c | d \n").suggestions).toEqual(["a", "b", "c"]);
  });

  it("leaves an answer without that last line alone", () => {
    expect(parseReply("  Just this. ")).toEqual({ body: "Just this.", suggestions: [] });
    const inside = "SUGGESTED: a | b\nand then more text";
    expect(parseReply(inside)).toEqual({ body: inside, suggestions: [] });
  });

  it("shows the line itself rather than an empty bubble", () => {
    expect(parseReply("SUGGESTED: a | b")).toEqual({
      body: "SUGGESTED: a | b",
      suggestions: ["a", "b"],
    });
  });
});

describe("textRuns", () => {
  it("turns an e-mail address, a web address and WhatsApp into links", () => {
    expect(textRuns("Write to hello@kamiljan.com or wa.me/354 (https://kamiljan.com/cv).")).toEqual(
      [
        {
          bold: false,
          parts: [
            { text: "Write to " },
            { text: "hello@kamiljan.com", href: "mailto:hello@kamiljan.com" },
            { text: " or " },
            { text: "wa.me/354", href: "https://wa.me/354" },
            { text: " (" },
            { text: "https://kamiljan.com/cv", href: "https://kamiljan.com/cv" },
            { text: ")." },
          ],
        },
      ],
    );
    expect(textRuns("http://a.is")[0].parts).toEqual([
      { text: "http://a.is", href: "http://a.is" },
    ]);
  });

  it("knows both ways to write bold, also around a link", () => {
    expect(textRuns("a **b** c __hi@x.is__")).toEqual([
      { bold: false, parts: [{ text: "a " }] },
      { bold: true, parts: [{ text: "b" }] },
      { bold: false, parts: [{ text: " c " }] },
      { bold: true, parts: [{ text: "hi@x.is", href: "mailto:hi@x.is" }] },
    ]);
    expect(textRuns("**b** end")).toEqual([
      { bold: true, parts: [{ text: "b" }] },
      { bold: false, parts: [{ text: " end" }] },
    ]);
  });

  it("makes nothing out of nothing, and no link out of a plain word", () => {
    expect(textRuns("")).toEqual([]);
    expect(textRuns("see kamiljan.com")).toEqual([
      { bold: false, parts: [{ text: "see kamiljan.com" }] },
    ]);
  });
});

describe("the conversation", () => {
  it("sends role and content only", () => {
    expect(transcript([bot("hi", { chips: [], failed: true }), user("q")])).toEqual([
      { role: "assistant", content: "hi" },
      { role: "user", content: "q" },
    ]);
  });

  it("turns an answer into a message that is still to be typed out", () => {
    expect(answerMsg({ ok: true, text: "Yes.\nSUGGESTED: a | b" }, t)).toEqual({
      role: "assistant",
      content: "Yes.",
      suggestions: ["a", "b"],
      typed: false,
      failed: false,
    });
  });

  it("stays polite when the answer failed or never came", () => {
    const polite = { role: "assistant", content: t.fallback, typed: false, failed: true };
    expect(answerMsg({ ok: false, error: "api-error" }, t)).toEqual(polite);
    expect(answerMsg(null, t)).toEqual(polite);
  });

  it("goes back to the last question to ask it again", () => {
    const history = [bot("hi"), user("a"), bot("x"), user("b"), bot("no"), bot("no")];
    expect(untilLastQuestion(history)).toEqual(history.slice(0, 4));
    expect(untilLastQuestion([bot("hi")])).toEqual([]);
  });

  it("greets, and confirms a sent message with its address", () => {
    expect(greeting(t)).toEqual({ role: "assistant", content: t.greet, typed: true });
    expect(leadSentMsg(t, "me@x.is")).toEqual({
      role: "assistant",
      content: "Sent. Kamil will reply personally to me@x.is.",
      typed: false,
    });
  });
});

describe("the wizard", () => {
  it("offers one button per ready answer, and each button finds its answer", () => {
    const { chips = [], ...message } = wizardMsg(t);
    expect(message).toEqual({ role: "assistant", content: t.wizardIntro, typed: true });
    expect(chips.map((c) => c.label)).toEqual(t.wizard.map((w) => w.label));
    for (const c of chips) {
      expect(c.act).toBe("pick");
      const reply = t.wizard.find((w) => w.label === c.label)?.reply;
      expect(wizardAnswer(t, c.value ?? "")?.content).toBe(reply);
    }
  });

  it("puts the ways to reach Kamil under a ready answer", () => {
    expect(wizardAnswer(t, "0")).toEqual({
      role: "assistant",
      content: t.wizard[0].reply,
      typed: false,
      chips: [
        { label: t.leadCta, act: "lead", cta: true },
        { label: "WhatsApp", act: "wlink", href: "https://wa.me/3548888901" },
        { label: "Email", act: "wlink", href: "mailto:hello@kamiljan.com" },
        { label: t.moreLabel, act: "wizard" },
      ],
    });
  });

  it("answers nothing for a button that does not exist", () => {
    expect(wizardAnswer(t, "99")).toBeNull();
    expect(wizardAnswer(t, "x")).toBeNull();
  });
});

describe("below", () => {
  const talk = (last: Msg) => [bot("hi"), user("q"), last];

  it("shows the starters on arrival only", () => {
    expect(below([bot("hi")], false)).toEqual({ show: "starters" });
    expect(below([bot("hi")], true)).toEqual({ show: "nothing" });
  });

  it("shows nothing while an answer is coming or being typed out", () => {
    expect(below([bot("hi"), user("q")], false)).toEqual({ show: "nothing" });
    expect(below(talk(bot("a")), true)).toEqual({ show: "nothing" });
    expect(below(talk(bot("a", { typed: false })), false)).toEqual({ show: "nothing" });
    expect(below([], false)).toEqual({ show: "nothing" });
  });

  it("then shows buttons, or another try, or the next questions", () => {
    const chips = [{ label: "x", act: "wizard" as const }];
    expect(below(talk(bot("a", { chips })), false)).toEqual({ show: "chips", chips });
    expect(below(talk(bot("a", { failed: true })), false)).toEqual({ show: "retry" });
    expect(below(talk(bot("a", { suggestions: ["n"] })), false)).toEqual({
      show: "followups",
      questions: ["n"],
    });
    expect(below(talk(bot("a", { chips: [] })), false)).toEqual({
      show: "followups",
      questions: [],
    });
  });
});

describe("canSendLead", () => {
  it("needs an address and a message, and not a second click", () => {
    expect(canSendLead("idle", "me@x.is", "hello")).toBe(true);
    expect(canSendLead("error", "me@x.is", "hello")).toBe(true);
    expect(canSendLead("sending", "me@x.is", "hello")).toBe(false);
    expect(canSendLead("idle", "  ", "hello")).toBe(false);
    expect(canSendLead("idle", "me@x.is", " ")).toBe(false);
  });
});
