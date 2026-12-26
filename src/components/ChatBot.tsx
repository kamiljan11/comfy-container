import { Link } from "@tanstack/react-router";
import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import { askBot } from "../lib/bot.functions";
import { submitLead } from "../lib/lead.functions";
import type { Lang } from "../i18n";
import {
  answerMsg,
  below,
  canSendLead,
  type Chip,
  greeting,
  leadSentMsg,
  type LeadStatus,
  type Msg,
  textRuns,
  transcript,
  untilLastQuestion,
  wizardAnswer,
  wizardMsg,
} from "../lib/chat";
import { useChatHint } from "../hooks/useChatHint";
import { useStepAside } from "../hooks/useStepAside";
import { loadChat, saveChat } from "../lib/chatStore";
import { CHAT_TEXTS } from "../lib/chatTexts";
import { CONTACT } from "../lib/social";
import { hasFinePointer } from "./books/guru/useKeptFocus";

/** Links open in a new tab, an e-mail address in the mail program. */
function renderText(text: string) {
  return textRuns(text).map((run, r) => {
    const parts = run.parts.map((p, i) => {
      if (!p.href) return <span key={i}>{p.text}</span>;
      const outside = !p.href.startsWith("mailto:");
      return (
        <a
          key={i}
          href={p.href}
          target={outside ? "_blank" : undefined}
          rel={outside ? "noreferrer" : undefined}
        >
          {p.text}
        </a>
      );
    });
    return run.bold ? <strong key={r}>{parts}</strong> : <Fragment key={r}>{parts}</Fragment>;
  });
}

function usePrefersReducedMotion() {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduce(mq.matches);
    const handler = () => setReduce(mq.matches);
    mq.addEventListener?.("change", handler);
    return () => mq.removeEventListener?.("change", handler);
  }, []);
  return reduce;
}

function Typed({ text, onDone, onTick }: { text: string; onDone: () => void; onTick: () => void }) {
  const reduce = usePrefersReducedMotion();
  const tokens = useMemo(() => text.split(/(\s+)/), [text]);
  const [n, setN] = useState(reduce ? tokens.length : 0);
  const done = useRef(false);

  useEffect(() => {
    if (reduce || n >= tokens.length) {
      if (!done.current) {
        done.current = true;
        onDone();
      }
      return;
    }
    const id = window.setTimeout(() => {
      setN((x) => x + 1);
      onTick();
    }, 18);
    return () => window.clearTimeout(id);
  }, [n, tokens.length, reduce]); // eslint-disable-line react-hooks/exhaustive-deps

  if (reduce || n >= tokens.length) return <>{renderText(text)}</>;
  return (
    <span className="chatbot-reveal">
      {tokens.slice(0, n).join("")}
      <i className="chatbot-caret" />
    </span>
  );
}

export default function ChatBot({ lang }: { lang: Lang }) {
  const t = CHAT_TEXTS[lang];
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [phase, setPhase] = useState(0);
  const [msgs, setMsgs] = useState<Msg[]>([greeting(t)]);
  // lead form
  const [leadOpen, setLeadOpen] = useState(false);
  const [leadStatus, setLeadStatus] = useState<LeadStatus>("idle");
  const [leadName, setLeadName] = useState("");
  const [leadEmail, setLeadEmail] = useState("");
  const [leadMsg, setLeadMsg] = useState("");
  const [leadHp, setLeadHp] = useState("");

  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const fabRef = useRef<HTMLButtonElement>(null);
  const hintRef = useRef<HTMLButtonElement>(null);
  const hydrated = useRef(false);
  const aside = useStepAside();
  const hint = useChatHint(hintRef, { open, aside });

  const scrollToEnd = () =>
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });

  useEffect(() => {
    const saved = loadChat();
    if (saved) setMsgs(saved);
    hydrated.current = true;
  }, []);

  useEffect(() => {
    if (hydrated.current) saveChat(msgs);
  }, [msgs]);

  useEffect(() => {
    setMsgs((m) => (m.length <= 1 ? [greeting(t)] : m));
  }, [lang]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!busy) {
      setPhase(0);
      return;
    }
    const id = window.setTimeout(() => setPhase(1), 900);
    return () => window.clearTimeout(id);
  }, [busy]);

  useEffect(() => {
    if (open) {
      scrollToEnd();
      // on a phone the field would bring the keyboard up, over the questions one can just tap
      if (!leadOpen && hasFinePointer()) inputRef.current?.focus();
    }
  }, [open, msgs, busy, leadOpen]);

  useEffect(() => {
    if (open && !hasFinePointer()) panelRef.current?.focus({ preventScroll: true });
  }, [open]);

  const close = () => {
    setOpen(false);
    fabRef.current?.focus({ preventScroll: true });
  };

  const ask = async (history: Msg[]) => {
    setBusy(true);
    const res = await askBot({ data: { messages: transcript(history) } }).catch((e: unknown) => {
      console.warn("[chat] no answer", e instanceof Error ? e.name : typeof e); // never the conversation
      return null;
    });
    setMsgs([...history, answerMsg(res, t)]);
    setBusy(false);
  };

  const send = (textArg?: string) => {
    const text = (textArg ?? input).trim();
    if (!text || busy) return;
    const history: Msg[] = [...msgs, { role: "user", content: text, typed: true }];
    setMsgs(history);
    setInput("");
    ask(history);
  };

  const retry = () => {
    if (busy) return;
    const h = untilLastQuestion(msgs);
    if (!h.length) return;
    setMsgs(h);
    ask(h);
  };

  // ── Mini wizard (deterministic, no LLM call) ──
  const startWizard = () => {
    if (!busy) setMsgs((m) => [...m, wizardMsg(t)]);
  };

  const chooseWizard = (index: string) => {
    const answer = wizardAnswer(t, index);
    if (answer) setMsgs((m) => [...m, answer]);
  };

  const openLead = () => {
    setLeadStatus("idle");
    setLeadOpen(true);
  };

  const submitLeadForm = async () => {
    if (!canSendLead(leadStatus, leadEmail, leadMsg)) return;
    setLeadStatus("sending");
    try {
      const res = await submitLead({
        data: {
          name: leadName,
          email: leadEmail,
          message: leadMsg,
          hp: leadHp,
          transcript: transcript(msgs),
        },
      });
      if (res.ok) {
        setLeadOpen(false);
        setLeadStatus("idle");
        setMsgs((m) => [...m, leadSentMsg(t, leadEmail)]);
        setLeadName("");
        setLeadMsg("");
        setLeadHp("");
      } else {
        setLeadStatus("error");
      }
    } catch {
      setLeadStatus("error");
    }
  };

  const handleChip = (c: Chip) => {
    if (c.act === "send") send(c.value);
    else if (c.act === "wizard") startWizard();
    else if (c.act === "pick" && c.value) chooseWizard(c.value);
    else if (c.act === "free") inputRef.current?.focus();
    else if (c.act === "lead") openLead();
  };

  const markTyped = (i: number) =>
    setMsgs((ms) => ms.map((x, idx) => (idx === i ? { ...x, typed: true } : x)));

  const renderChips = (chips: Chip[]) => (
    <div className="chatbot-starters chatbot-chips">
      {chips.map((c, i) =>
        c.act === "wlink" ? (
          <a
            key={i}
            className={`chatbot-starter${c.cta ? " chatbot-cta" : ""}`}
            href={c.href}
            target={c.href?.startsWith("http") ? "_blank" : undefined}
            rel="noreferrer"
          >
            {c.label}
          </a>
        ) : (
          <button
            key={i}
            type="button"
            className={`chatbot-starter${c.cta ? " chatbot-cta" : ""}`}
            onClick={() => handleChip(c)}
          >
            {c.label}
          </button>
        ),
      )}
    </div>
  );

  const under = below(msgs, busy);

  return (
    <>
      {/* Panel */}
      <div
        className={`chatbot-panel${open ? " open" : ""}`}
        role="dialog"
        aria-label={t.title}
        id="chat-panel"
        ref={panelRef}
        tabIndex={-1}
        onKeyDown={(e) => {
          if (e.key === "Escape") close();
        }}
      >
        <div className="chatbot-head">
          <div className="chatbot-head-id">
            <span className="chatbot-dot" />
            <div>
              <div className="chatbot-title">{t.title}</div>
              <div className="chatbot-sub">{t.sub}</div>
            </div>
          </div>
          <button className="chatbot-close" onClick={close} aria-label={t.close}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path
                d="M4 4l8 8M12 4l-8 8"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>

        <div
          className="chatbot-msgs"
          ref={scrollRef}
          role="log"
          aria-live="polite"
          aria-relevant="additions"
        >
          {msgs.map((m, i) => {
            const animateThis = m.role === "assistant" && i === msgs.length - 1 && !m.typed;
            return (
              <div
                key={i}
                className={`chatbot-msg ${m.role}`}
                onClick={animateThis ? () => markTyped(i) : undefined}
              >
                {m.role === "assistant" ? (
                  animateThis ? (
                    <Typed text={m.content} onDone={() => markTyped(i)} onTick={scrollToEnd} />
                  ) : (
                    renderText(m.content)
                  )
                ) : (
                  m.content
                )}
              </div>
            );
          })}
          {busy && (
            <div className="chatbot-msg assistant chatbot-think">
              <span className="chatbot-typing">
                <span />
                <span />
                <span />
              </span>
              <span className="chatbot-think-label">{t.thinking[phase]}</span>
            </div>
          )}

          {under.show === "starters" && (
            <div className="chatbot-starters">
              {t.starters.map((q) => (
                <button key={q} type="button" className="chatbot-starter" onClick={() => send(q)}>
                  {q}
                </button>
              ))}
              <button type="button" className="chatbot-starter chatbot-cta" onClick={openLead}>
                {t.leadCta}
              </button>
            </div>
          )}
          {under.show === "chips" && renderChips(under.chips)}
          {under.show === "retry" && (
            <div className="chatbot-starters">
              <button type="button" className="chatbot-starter chatbot-retry" onClick={retry}>
                ↻ {t.retry}
              </button>
            </div>
          )}
          {under.show === "followups" && (
            <div className="chatbot-starters chatbot-followups">
              {under.questions.map((q) => (
                <button key={q} type="button" className="chatbot-starter" onClick={() => send(q)}>
                  {q}
                </button>
              ))}
              {/*
               * The wizard used to launch from the opening screen. It was
               * removed from there to cut six choices down to three, and its
               * only other entry point sat inside the wizard's own follow-up
               * chips — reachable only once you were already in it. So it
               * rides along with the follow-ups instead: out of the way on
               * arrival, one tap away after the first answer.
               *
               * The block renders on any finished reply rather than only when
               * the model returned a SUGGESTED line — the prompt asks for that
               * line every time, but hanging a navigation route on the model
               * remembering to emit it is how a feature quietly disappears.
               */}
              <button
                type="button"
                className="chatbot-starter chatbot-wizard-launch"
                onClick={startWizard}
              >
                {t.wizardCta}
              </button>
            </div>
          )}
        </div>

        {leadOpen ? (
          <form
            className="chatbot-lead"
            onSubmit={(e) => {
              e.preventDefault();
              submitLeadForm();
            }}
          >
            <div className="chatbot-lead-head">
              <span>{t.leadTitle}</span>
              <button
                type="button"
                className="chatbot-lead-cancel"
                onClick={() => setLeadOpen(false)}
              >
                {t.leadCancel}
              </button>
            </div>
            <input
              className="chatbot-lead-in"
              value={leadName}
              onChange={(e) => setLeadName(e.target.value)}
              placeholder={t.leadNamePh}
              aria-label={t.leadNamePh}
            />
            <input
              className="chatbot-lead-in"
              type="email"
              required
              value={leadEmail}
              onChange={(e) => setLeadEmail(e.target.value)}
              placeholder={t.leadEmailPh}
              aria-label={t.leadEmailPh}
            />
            <textarea
              className="chatbot-lead-in chatbot-lead-msg"
              required
              rows={3}
              value={leadMsg}
              onChange={(e) => setLeadMsg(e.target.value)}
              placeholder={t.leadMsgPh}
              aria-label={t.leadMsgPh}
            />
            {/* honeypot, hidden from humans */}
            <input
              className="chatbot-lead-hp"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              value={leadHp}
              onChange={(e) => setLeadHp(e.target.value)}
            />
            {leadStatus === "error" && (
              <div className="chatbot-lead-err">
                {t.leadErr}{" "}
                <a href={`https://${CONTACT.whatsapp}`} target="_blank" rel="noreferrer">
                  WhatsApp
                </a>{" "}
                · <a href={`mailto:${CONTACT.email}`}>Email</a>
              </div>
            )}
            <button
              type="submit"
              className="chatbot-lead-send"
              disabled={!canSendLead(leadStatus, leadEmail, leadMsg)}
            >
              {leadStatus === "sending" ? t.leadSending : t.leadSend}
            </button>
          </form>
        ) : (
          <form
            className="chatbot-input"
            onSubmit={(e) => {
              e.preventDefault();
              send();
            }}
          >
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t.placeholder}
              aria-label={t.placeholder}
            />
            <button type="submit" disabled={busy || !input.trim()} aria-label={t.send}>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path
                  d="M2 8h10M8 4l4 4-4 4"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </form>
        )}

        <div className="chatbot-foot">
          <span>{t.human}</span>
          <a href={`https://${CONTACT.whatsapp}`} target="_blank" rel="noreferrer">
            WhatsApp
          </a>
          <span className="chatbot-foot-sep">·</span>
          <a href={`mailto:${CONTACT.email}`}>Email</a>
          <span className="chatbot-foot-sep">·</span>
          {/* messages go to an AI model; the policy says what happens to them */}
          <Link to="/polityka-prywatnosci">{t.privacy}</Link>
        </div>
      </div>

      {hint !== "over" && !open && (
        <button
          ref={hintRef}
          type="button"
          className={`chatbot-nudge${hint === "shown" ? " on" : ""}`}
          onClick={() => setOpen(true)}
        >
          {t.nudge}
        </button>
      )}

      {/* FAB */}
      <button
        ref={fabRef}
        type="button"
        className={`chatbot-fab${open ? " active" : ""}${aside && !open ? " aside" : ""}`}
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? t.close : t.title}
        aria-expanded={open}
        aria-controls="chat-panel"
      >
        <span className="chatbot-fab-ring" />
        {open ? (
          <svg width="22" height="22" viewBox="0 0 16 16" fill="none">
            <path
              d="M4 4l8 8M12 4l-8 8"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
            />
          </svg>
        ) : (
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <path
              d="M4 5.5A1.5 1.5 0 0 1 5.5 4h13A1.5 1.5 0 0 1 20 5.5v8a1.5 1.5 0 0 1-1.5 1.5H9l-4 4v-4H5.5A1.5 1.5 0 0 1 4 13.5v-8Z"
              fill="currentColor"
            />
            <circle cx="9" cy="9.5" r="1" fill="#06101a" />
            <circle cx="12" cy="9.5" r="1" fill="#06101a" />
            <circle cx="15" cy="9.5" r="1" fill="#06101a" />
          </svg>
        )}
      </button>
    </>
  );
}
