import { r as reactExports, j as jsxRuntimeExports } from "../_libs/react.mjs";
import { u as useLang, T, c as SOCIAL, p as pickHomePains, b as SERVICES } from "./router-CqAZIbAQ.mjs";
import { L as Link } from "../_libs/tanstack__react-router.mjs";
import { c as createSsrRpc } from "./createSsrRpc-CHXKE3FY.mjs";
import { c as createServerFn } from "./index.mjs";
import { s as submitLead } from "./lead.functions-DlCOXqAM.mjs";
function Hero3D() {
  const canvasRef = reactExports.useRef(null);
  reactExports.useEffect(() => {
    if (typeof window === "undefined") return;
    if (!canvasRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const isMobile = window.matchMedia("(max-width: 820px)").matches;
    const canvas = canvasRef.current;
    let animId = 0;
    let renderer = null;
    let mouseX = 0;
    let mouseY = 0;
    let inView = true;
    let resizeCleanup = null;
    let io = null;
    let mounted = true;
    const onMouseMove = (e) => {
      mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
      mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    if (!isMobile) window.addEventListener("mousemove", onMouseMove);
    import("../_libs/three.mjs").then((THREE) => {
      if (!mounted || !canvasRef.current) return;
      const w = canvas.parentElement?.clientWidth || window.innerWidth;
      const h = canvas.parentElement?.clientHeight || window.innerHeight;
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(52, w / h, 0.1, 1e3);
      camera.position.set(0, 0, 30);
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
      renderer.setSize(w, h);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.5 : 2));
      renderer.setClearColor(0, 0);
      const NODE_COUNT = isMobile ? 44 : 68;
      const HUB_INDICES = /* @__PURE__ */ new Set([3, 8, 14, 21, 29, 38, 47, 55]);
      const CONNECT_DIST = 9;
      const MAX_LINES = 500;
      const positions = [];
      const velocities = [];
      for (let i = 0; i < NODE_COUNT; i++) {
        positions.push(
          new THREE.Vector3(
            (Math.random() - 0.5) * 46,
            (Math.random() - 0.5) * 28,
            (Math.random() - 0.5) * 20
          )
        );
        velocities.push(
          new THREE.Vector3(
            (Math.random() - 0.5) * 7e-3,
            (Math.random() - 0.5) * 5e-3,
            (Math.random() - 0.5) * 3e-3
          )
        );
      }
      const nodeMeshes = [];
      for (let i = 0; i < NODE_COUNT; i++) {
        const isHub = HUB_INDICES.has(i);
        const geo = new THREE.SphereGeometry(isHub ? 0.24 : 0.1, 8, 8);
        const mat = new THREE.MeshBasicMaterial({
          color: isHub ? 2083242 : 1743748,
          transparent: true,
          opacity: isHub ? 0.88 : 0.5
        });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.position.copy(positions[i]);
        scene.add(mesh);
        nodeMeshes.push(mesh);
      }
      const lineBuf = new Float32Array(MAX_LINES * 6);
      const lineGeo = new THREE.BufferGeometry();
      const posAttr = new THREE.BufferAttribute(lineBuf, 3);
      posAttr.setUsage(THREE.DynamicDrawUsage);
      lineGeo.setAttribute("position", posAttr);
      const lineMat = new THREE.LineBasicMaterial({
        color: 1743748,
        transparent: true,
        opacity: 0.13
      });
      const lineSegs = new THREE.LineSegments(lineGeo, lineMat);
      scene.add(lineSegs);
      let t = 0;
      const tick = () => {
        if (!mounted || !renderer) return;
        animId = requestAnimationFrame(tick);
        if (!inView) return;
        t += 0.013;
        if (isMobile) {
          mouseX = Math.sin(t * 0.6) * 0.5;
          mouseY = Math.sin(t * 0.45) * 0.35;
        }
        for (let i = 0; i < NODE_COUNT; i++) {
          positions[i].add(velocities[i]);
          if (Math.abs(positions[i].x) > 23) velocities[i].x *= -1;
          if (Math.abs(positions[i].y) > 14) velocities[i].y *= -1;
          if (Math.abs(positions[i].z) > 10) velocities[i].z *= -1;
          nodeMeshes[i].position.copy(positions[i]);
          if (HUB_INDICES.has(i)) {
            const m = nodeMeshes[i].material;
            m.opacity = 0.6 + Math.sin(t + i * 0.7) * 0.28;
          }
        }
        let li = 0;
        for (let a = 0; a < NODE_COUNT && li < MAX_LINES; a++) {
          for (let b = a + 1; b < NODE_COUNT && li < MAX_LINES; b++) {
            if (positions[a].distanceTo(positions[b]) < CONNECT_DIST) {
              lineBuf[li * 6 + 0] = positions[a].x;
              lineBuf[li * 6 + 1] = positions[a].y;
              lineBuf[li * 6 + 2] = positions[a].z;
              lineBuf[li * 6 + 3] = positions[b].x;
              lineBuf[li * 6 + 4] = positions[b].y;
              lineBuf[li * 6 + 5] = positions[b].z;
              li++;
            }
          }
        }
        for (let k = li * 6; k < MAX_LINES * 6; k++) lineBuf[k] = 0;
        posAttr.needsUpdate = true;
        lineGeo.setDrawRange(0, li * 2);
        camera.position.x += (mouseX * 6 - camera.position.x) * 0.03;
        camera.position.y += (-mouseY * 3 - camera.position.y) * 0.03;
        renderer.render(scene, camera);
      };
      tick();
      io = new IntersectionObserver(
        (entries) => {
          inView = entries[0]?.isIntersecting ?? true;
        },
        { threshold: 0 }
      );
      io.observe(canvas);
      const onResize = () => {
        if (!canvasRef.current || !renderer) return;
        const cw = canvas.parentElement?.clientWidth || window.innerWidth;
        const ch = canvas.parentElement?.clientHeight || window.innerHeight;
        camera.aspect = cw / ch;
        camera.updateProjectionMatrix();
        renderer.setSize(cw, ch);
      };
      window.addEventListener("resize", onResize);
      resizeCleanup = () => window.removeEventListener("resize", onResize);
    });
    return () => {
      mounted = false;
      cancelAnimationFrame(animId);
      window.removeEventListener("mousemove", onMouseMove);
      io?.disconnect();
      resizeCleanup?.();
      if (renderer) {
        renderer.dispose();
        renderer = null;
      }
    };
  }, []);
  return /* @__PURE__ */ jsxRuntimeExports.jsx("canvas", { ref: canvasRef, id: "hero-canvas" });
}
const askBot = createServerFn({
  method: "POST"
}).inputValidator((data) => ({
  messages: Array.isArray(data?.messages) ? data.messages : []
})).handler(createSsrRpc("b8c682bcf91cd7a7bd20b7fcb66bef26beb9cab41d7d6ad1d08fe2a18d53c0ba"));
const COPY = {
  en: {
    greet: "Hi, I'm Kamil's AI assistant. Ask me about his work, skills, or whether he's a fit for your role.",
    placeholder: "Ask anything…",
    human: "Prefer a human?",
    privacy: "Privacy",
    title: "Kamil's AI",
    sub: "trained on his work",
    fallback: "I can't reach my brain right now, but Kamil replies personally. Email hello@kamiljan.com or message him on WhatsApp.",
    /*
     * Two questions, not four. The opening screen had six tappable things on
     * it; a visitor who has to choose between six does not choose, they read
     * them all and then type nothing. These two cover why a recruiter opens
     * this at all — is he a fit, and what has he actually built — and the
     * rest stay reachable: the wizard from the "See other options" chip after
     * any reply, and everything else by simply typing.
     */
    starters: ["Is he a fit for my role?", "What has he actually shipped?"],
    nudge: "Ask my AI anything 👋",
    thinking: ["Thinking…", "Searching Kamil's work…"],
    retry: "Try again",
    wizardCta: "🧭 Help me find the right fit",
    wizardIntro: "What brings you here? Pick one and I'll point you the right way:",
    askLabel: "Ask a question",
    moreLabel: "See other options",
    wizard: [
      {
        label: "Hire Kamil for a role",
        reply: "Kamil is open to AI Automation & Implementation Engineer, AI solutions engineer, AI implementation and enablement, and Head of AI / Ops / Growth roles, remote-first. He ships AI into production and gets the team to actually run it. The fastest move is a one-line brief of the role: send it below and he replies personally."
      },
      {
        label: "Get a product or site built",
        reply: "He handles the full build end to end and hands it over running and documented: React/TypeScript on Supabase, Vercel and Cloudflare, built by directing AI coding agents while he owns the spec, the review and the deploy. Tell him what you need and he'll scope it. Send it below."
      },
      {
        label: "Add AI / automation to my business",
        reply: "His core work: ship AI into your production (n8n workflows, LLM integrations, automated status calls and SMS), then train your team to run it. Tell him the task that eats the most time and he'll map it. Send it below."
      },
      {
        label: "Train my team to use AI",
        reply: "An AI enablement engagement: he ships a real workflow into production while your team learns to run it, training while building, with a documented handoff. Share your team's setup and he'll tell you where he'd start. Send it below."
      },
      {
        label: "Growth & marketing",
        reply: "He builds the whole funnel (site, tracking, copy, Meta and Google Ads, lead-gen systems) and judges on ROAS, not clicks. Tell him the goal and the market. Send it below."
      },
      {
        label: "Just exploring",
        reply: "All good. Ask me anything about Kamil's work, or browse his projects. When you're ready, he's one message away."
      }
    ],
    leadCta: "✉️ Send Kamil a message",
    leadTitle: "Message Kamil",
    leadNamePh: "Your name",
    leadEmailPh: "Your email",
    leadMsgPh: "What can he help with?",
    leadSend: "Send to Kamil",
    leadSending: "Sending…",
    leadCancel: "Cancel",
    leadSent: "Sent. Kamil will reply personally to {email}.",
    leadErr: "Couldn't send right now. Reach him directly:"
  },
  pl: {
    greet: "Cześć, jestem AI asystentem Kamila. Pytaj o jego pracę, umiejętności albo czy pasuje do Twojej roli.",
    placeholder: "Zapytaj o cokolwiek…",
    human: "Wolisz człowieka?",
    privacy: "Prywatność",
    title: "AI Kamila",
    sub: "wytrenowany na jego pracy",
    fallback: "Chwilowo nie mam dostępu do mózgu, ale Kamil odpisuje osobiście. Napisz na hello@kamiljan.com albo na WhatsApp.",
    starters: ["Czy pasuje do mojej roli?", "Co realnie zbudował?"],
    nudge: "Zapytaj moje AI 👋",
    thinking: ["Myślę…", "Przeszukuję pracę Kamila…"],
    retry: "Spróbuj ponownie",
    wizardCta: "🧭 Pomóż mi wybrać",
    wizardIntro: "Z czym przychodzisz? Wybierz, a skieruję Cię właściwie:",
    askLabel: "Zadaj pytanie",
    moreLabel: "Inne opcje",
    wizard: [
      {
        label: "Zatrudnić Kamila (etat/rola)",
        reply: "Kamil jest otwarty na role: Inżynier Automatyzacji i Wdrożeń AI, AI solutions engineer, wdrażanie i enablement AI oraz Head of AI / Ops / Growth, remote-first. Wdraża AI na produkcję i sprawia, że zespół realnie z niej korzysta. Najszybciej: wyślij jednolinijkowy opis roli poniżej, odpisuje osobiście."
      },
      {
        label: "Zbudować produkt lub stronę",
        reply: "Przejmuje cały build od A do Z i oddaje działające oraz udokumentowane: React/TypeScript na Supabase, Vercel i Cloudflare, budowane przez kierowanie agentami AI, przy czym specyfikacja, review i wdrożenie są po jego stronie. Napisz czego potrzebujesz, a wyceni zakres. Wyślij poniżej."
      },
      {
        label: "Wdrożyć AI / automatyzację w firmie",
        reply: "Jego rdzeń: wdrożyć AI na Twoją produkcję (workflowy n8n, integracje LLM, automatyczne telefony i SMS-y o statusie), a potem nauczyć zespół to obsługiwać. Napisz, które zadanie zżera najwięcej czasu, a on to zmapuje. Wyślij poniżej."
      },
      {
        label: "Przeszkolić zespół z AI",
        reply: "Wdrożenie AI z naciskiem na ludzi: wdraża realny workflow na produkcję, a Twój zespół uczy się go obsługiwać, buduje i uczy w trakcie, z dokumentacją. Opisz sytuację zespołu, a powie od czego zacząć. Wyślij poniżej."
      },
      {
        label: "Wzrost i marketing",
        reply: "Buduje cały lejek (strona, tracking, copy, reklamy Meta i Google, systemy lead-gen) i ocenia po ROAS, nie po klikach. Podaj cel i rynek. Wyślij poniżej."
      },
      {
        label: "Tylko się rozglądam",
        reply: "Spoko, pytaj o cokolwiek z pracy Kamila albo przejrzyj projekty. Jak będziesz gotów, jest o jedną wiadomość stąd."
      }
    ],
    leadCta: "✉️ Wyślij wiadomość do Kamila",
    leadTitle: "Wiadomość do Kamila",
    leadNamePh: "Twoje imię",
    leadEmailPh: "Twój email",
    leadMsgPh: "W czym może pomóc?",
    leadSend: "Wyślij do Kamila",
    leadSending: "Wysyłam…",
    leadCancel: "Anuluj",
    leadSent: "Wysłane. Kamil odpisze osobiście na {email}.",
    leadErr: "Nie udało się wysłać. Złap go bezpośrednio:"
  }
};
const STORE_KEY = "kb_chat_v3";
const NUDGE_KEY = "kb_nudge_seen_v1";
const LINK_RE = /([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}|(?:https?:\/\/|wa\.me\/)[^\s)]+)/g;
function renderInline(text, kp) {
  return text.split(LINK_RE).map((part, i) => {
    const key = `${kp}-${i}`;
    if (!part) return null;
    if (/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(part)) {
      return /* @__PURE__ */ jsxRuntimeExports.jsx("a", { href: `mailto:${part}`, children: part }, key);
    }
    if (/^(https?:\/\/|wa\.me\/)/.test(part)) {
      const href = part.startsWith("http") ? part : `https://${part}`;
      return /* @__PURE__ */ jsxRuntimeExports.jsx("a", { href, target: "_blank", rel: "noreferrer", children: part }, key);
    }
    return /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: part }, key);
  });
}
const BOLD_RE = /\*\*([^*]+)\*\*|__([^_]+)__/g;
function renderText(text) {
  const out = [];
  let last = 0;
  let i = 0;
  let m;
  BOLD_RE.lastIndex = 0;
  while ((m = BOLD_RE.exec(text)) !== null) {
    if (m.index > last) out.push(...renderInline(text.slice(last, m.index), `t${i}`));
    out.push(/* @__PURE__ */ jsxRuntimeExports.jsx("strong", { children: renderInline(m[1] ?? m[2], `b${i}`) }, `b${i}`));
    last = m.index + m[0].length;
    i++;
  }
  if (last < text.length) out.push(...renderInline(text.slice(last), `t${i}`));
  return out;
}
function parseReply(text) {
  const m = text.match(/\n?\s*SUGGESTED:\s*([^\n]*)\s*$/i);
  if (!m || m.index === void 0) return { body: text.trim(), suggestions: [] };
  const body = text.slice(0, m.index).trim();
  const suggestions = m[1].split("|").map((s) => s.trim()).filter(Boolean).slice(0, 3);
  return { body: body || text.trim(), suggestions };
}
function usePrefersReducedMotion() {
  const [reduce, setReduce] = reactExports.useState(false);
  reactExports.useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduce(mq.matches);
    const handler = () => setReduce(mq.matches);
    mq.addEventListener?.("change", handler);
    return () => mq.removeEventListener?.("change", handler);
  }, []);
  return reduce;
}
function Typed({ text, onDone, onTick }) {
  const reduce = usePrefersReducedMotion();
  const tokens = reactExports.useMemo(() => text.split(/(\s+)/), [text]);
  const [n, setN] = reactExports.useState(reduce ? tokens.length : 0);
  const done = reactExports.useRef(false);
  reactExports.useEffect(() => {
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
  }, [n, tokens.length, reduce]);
  if (reduce || n >= tokens.length) return /* @__PURE__ */ jsxRuntimeExports.jsx(jsxRuntimeExports.Fragment, { children: renderText(text) });
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "chatbot-reveal", children: [
    tokens.slice(0, n).join(""),
    /* @__PURE__ */ jsxRuntimeExports.jsx("i", { className: "chatbot-caret" })
  ] });
}
function ChatBot({ lang }) {
  const t = COPY[lang];
  const [open, setOpen] = reactExports.useState(false);
  const [input, setInput] = reactExports.useState("");
  const [busy, setBusy] = reactExports.useState(false);
  const [phase, setPhase] = reactExports.useState(0);
  const [nudge, setNudge] = reactExports.useState(false);
  const [msgs, setMsgs] = reactExports.useState([{ role: "assistant", content: t.greet, typed: true }]);
  const [leadOpen, setLeadOpen] = reactExports.useState(false);
  const [leadStatus, setLeadStatus] = reactExports.useState("idle");
  const [leadName, setLeadName] = reactExports.useState("");
  const [leadEmail, setLeadEmail] = reactExports.useState("");
  const [leadMsg, setLeadMsg] = reactExports.useState("");
  const [leadHp, setLeadHp] = reactExports.useState("");
  const scrollRef = reactExports.useRef(null);
  const inputRef = reactExports.useRef(null);
  const hydrated = reactExports.useRef(false);
  const scrollToEnd = () => scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  reactExports.useEffect(() => {
    try {
      const saved = sessionStorage.getItem(STORE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 1) {
          setMsgs(parsed.map((m) => ({ ...m, typed: true })));
        }
      }
    } catch {
    }
    hydrated.current = true;
  }, []);
  reactExports.useEffect(() => {
    if (!hydrated.current) return;
    try {
      if (msgs.length > 1) sessionStorage.setItem(STORE_KEY, JSON.stringify(msgs));
    } catch {
    }
  }, [msgs]);
  reactExports.useEffect(() => {
    if (open) return;
    let seen = false;
    try {
      seen = sessionStorage.getItem(NUDGE_KEY) === "1";
    } catch {
    }
    if (seen) return;
    const id = window.setTimeout(() => setNudge(true), 4500);
    return () => window.clearTimeout(id);
  }, [open]);
  reactExports.useEffect(() => {
    setMsgs((m) => m.length <= 1 ? [{ role: "assistant", content: t.greet, typed: true }] : m);
  }, [lang]);
  reactExports.useEffect(() => {
    if (!busy) {
      setPhase(0);
      return;
    }
    const id = window.setTimeout(() => setPhase(1), 900);
    return () => window.clearTimeout(id);
  }, [busy]);
  reactExports.useEffect(() => {
    if (open) {
      scrollToEnd();
      if (!leadOpen) inputRef.current?.focus();
    }
  }, [open, msgs, busy, leadOpen]);
  const dismissNudge = () => {
    setNudge(false);
    try {
      sessionStorage.setItem(NUDGE_KEY, "1");
    } catch {
    }
  };
  const toggle = () => {
    dismissNudge();
    setOpen((o) => !o);
  };
  const ask = async (history) => {
    setBusy(true);
    try {
      const res = await askBot({
        data: { messages: history.map((m) => ({ role: m.role, content: m.content })) }
      });
      const ok = res.ok;
      const parsed = ok ? parseReply(res.text) : { body: t.fallback, suggestions: [] };
      setMsgs([
        ...history,
        {
          role: "assistant",
          content: parsed.body,
          suggestions: parsed.suggestions,
          typed: false,
          failed: !ok
        }
      ]);
    } catch {
      setMsgs([...history, { role: "assistant", content: t.fallback, typed: false, failed: true }]);
    } finally {
      setBusy(false);
    }
  };
  const send = (textArg) => {
    const text = (textArg ?? input).trim();
    if (!text || busy) return;
    const history = [...msgs, { role: "user", content: text, typed: true }];
    setMsgs(history);
    setInput("");
    ask(history);
  };
  const retry = () => {
    if (busy) return;
    let h = [...msgs];
    while (h.length && h[h.length - 1].role === "assistant") h = h.slice(0, -1);
    if (!h.length) return;
    setMsgs(h);
    ask(h);
  };
  const contactChips = [
    { label: t.leadCta, act: "lead", cta: true },
    { label: "WhatsApp", act: "wlink", href: "https://wa.me/3548888901" },
    { label: "Email", act: "wlink", href: "mailto:hello@kamiljan.com" },
    { label: t.moreLabel, act: "wizard" }
  ];
  const startWizard = () => {
    if (busy) return;
    const chips = t.wizard.map((o, i) => ({
      label: o.label,
      act: "pick",
      value: String(i)
    }));
    setMsgs((m) => [...m, { role: "assistant", content: t.wizardIntro, typed: true, chips }]);
  };
  const chooseWizard = (idx) => {
    const o = t.wizard[Number(idx)];
    if (!o) return;
    setMsgs((m) => [
      ...m,
      { role: "assistant", content: o.reply, typed: false, chips: contactChips }
    ]);
  };
  const openLead = () => {
    setLeadStatus("idle");
    setLeadOpen(true);
  };
  const submitLeadForm = async () => {
    if (leadStatus === "sending" || !leadEmail.trim() || !leadMsg.trim()) return;
    setLeadStatus("sending");
    try {
      const res = await submitLead({
        data: {
          name: leadName,
          email: leadEmail,
          message: leadMsg,
          hp: leadHp,
          transcript: msgs.map((m) => ({ role: m.role, content: m.content }))
        }
      });
      if (res.ok) {
        setLeadOpen(false);
        setLeadStatus("idle");
        setMsgs((m) => [
          ...m,
          { role: "assistant", content: t.leadSent.replace("{email}", leadEmail), typed: false }
        ]);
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
  const handleChip = (c) => {
    if (c.act === "send") send(c.value);
    else if (c.act === "wizard") startWizard();
    else if (c.act === "pick" && c.value) chooseWizard(c.value);
    else if (c.act === "free") inputRef.current?.focus();
    else if (c.act === "lead") openLead();
  };
  const markTyped = (i) => setMsgs((ms) => ms.map((x, idx) => idx === i ? { ...x, typed: true } : x));
  const renderChips = (chips) => /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "chatbot-starters chatbot-chips", children: chips.map(
    (c, i) => c.act === "wlink" ? /* @__PURE__ */ jsxRuntimeExports.jsx(
      "a",
      {
        className: `chatbot-starter${c.cta ? " chatbot-cta" : ""}`,
        href: c.href,
        target: c.href?.startsWith("http") ? "_blank" : void 0,
        rel: "noreferrer",
        children: c.label
      },
      i
    ) : /* @__PURE__ */ jsxRuntimeExports.jsx(
      "button",
      {
        type: "button",
        className: `chatbot-starter${c.cta ? " chatbot-cta" : ""}`,
        onClick: () => handleChip(c),
        children: c.label
      },
      i
    )
  ) });
  const last = msgs[msgs.length - 1];
  const ready = !busy && last?.role === "assistant" && last.typed;
  const lastChips = ready && last.chips?.length ? last.chips : null;
  const showRetry = ready && !!last.failed;
  const followups = ready && !last.failed && !last.chips ? last.suggestions ?? [] : [];
  const showStarters = msgs.length === 1 && !busy;
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: `chatbot-panel${open ? " open" : ""}`, role: "dialog", "aria-label": t.title, children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "chatbot-head", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "chatbot-head-id", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "chatbot-dot" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "chatbot-title", children: t.title }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "chatbot-sub", children: t.sub })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("button", { className: "chatbot-close", onClick: () => setOpen(false), "aria-label": "Close", children: /* @__PURE__ */ jsxRuntimeExports.jsx("svg", { width: "16", height: "16", viewBox: "0 0 16 16", fill: "none", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
          "path",
          {
            d: "M4 4l8 8M12 4l-8 8",
            stroke: "currentColor",
            strokeWidth: "1.6",
            strokeLinecap: "round"
          }
        ) }) })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "div",
        {
          className: "chatbot-msgs",
          ref: scrollRef,
          role: "log",
          "aria-live": "polite",
          "aria-relevant": "additions",
          children: [
            msgs.map((m, i) => {
              const animateThis = m.role === "assistant" && i === msgs.length - 1 && !m.typed;
              return /* @__PURE__ */ jsxRuntimeExports.jsx(
                "div",
                {
                  className: `chatbot-msg ${m.role}`,
                  onClick: animateThis ? () => markTyped(i) : void 0,
                  children: m.role === "assistant" ? animateThis ? /* @__PURE__ */ jsxRuntimeExports.jsx(Typed, { text: m.content, onDone: () => markTyped(i), onTick: scrollToEnd }) : renderText(m.content) : m.content
                },
                i
              );
            }),
            busy && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "chatbot-msg assistant chatbot-think", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "chatbot-typing", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", {}),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", {}),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", {})
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "chatbot-think-label", children: t.thinking[phase] })
            ] }),
            showStarters && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "chatbot-starters", children: [
              t.starters.map((q) => /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", className: "chatbot-starter", onClick: () => send(q), children: q }, q)),
              /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", className: "chatbot-starter chatbot-cta", onClick: openLead, children: t.leadCta })
            ] }),
            lastChips ? renderChips(lastChips) : showRetry ? /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "chatbot-starters", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("button", { type: "button", className: "chatbot-starter chatbot-retry", onClick: retry, children: [
              "↻ ",
              t.retry
            ] }) }) : ready && !showStarters ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "chatbot-starters chatbot-followups", children: [
              followups.map((q) => /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", className: "chatbot-starter", onClick: () => send(q), children: q }, q)),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  className: "chatbot-starter chatbot-wizard-launch",
                  onClick: startWizard,
                  children: t.wizardCta
                }
              )
            ] }) : null
          ]
        }
      ),
      leadOpen ? /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "form",
        {
          className: "chatbot-lead",
          onSubmit: (e) => {
            e.preventDefault();
            submitLeadForm();
          },
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "chatbot-lead-head", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: t.leadTitle }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  className: "chatbot-lead-cancel",
                  onClick: () => setLeadOpen(false),
                  children: t.leadCancel
                }
              )
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "input",
              {
                className: "chatbot-lead-in",
                value: leadName,
                onChange: (e) => setLeadName(e.target.value),
                placeholder: t.leadNamePh,
                "aria-label": t.leadNamePh
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "input",
              {
                className: "chatbot-lead-in",
                type: "email",
                required: true,
                value: leadEmail,
                onChange: (e) => setLeadEmail(e.target.value),
                placeholder: t.leadEmailPh,
                "aria-label": t.leadEmailPh
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "textarea",
              {
                className: "chatbot-lead-in chatbot-lead-msg",
                required: true,
                rows: 3,
                value: leadMsg,
                onChange: (e) => setLeadMsg(e.target.value),
                placeholder: t.leadMsgPh,
                "aria-label": t.leadMsgPh
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "input",
              {
                className: "chatbot-lead-hp",
                tabIndex: -1,
                autoComplete: "off",
                "aria-hidden": "true",
                value: leadHp,
                onChange: (e) => setLeadHp(e.target.value)
              }
            ),
            leadStatus === "error" && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "chatbot-lead-err", children: [
              t.leadErr,
              " ",
              /* @__PURE__ */ jsxRuntimeExports.jsx("a", { href: "https://wa.me/3548888901", target: "_blank", rel: "noreferrer", children: "WhatsApp" }),
              " ",
              "· ",
              /* @__PURE__ */ jsxRuntimeExports.jsx("a", { href: "mailto:hello@kamiljan.com", children: "Email" })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "submit",
                className: "chatbot-lead-send",
                disabled: leadStatus === "sending" || !leadEmail.trim() || !leadMsg.trim(),
                children: leadStatus === "sending" ? t.leadSending : t.leadSend
              }
            )
          ]
        }
      ) : /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "form",
        {
          className: "chatbot-input",
          onSubmit: (e) => {
            e.preventDefault();
            send();
          },
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "input",
              {
                ref: inputRef,
                value: input,
                onChange: (e) => setInput(e.target.value),
                placeholder: t.placeholder,
                "aria-label": t.placeholder
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "submit", disabled: busy || !input.trim(), "aria-label": "Send", children: /* @__PURE__ */ jsxRuntimeExports.jsx("svg", { width: "16", height: "16", viewBox: "0 0 16 16", fill: "none", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
              "path",
              {
                d: "M2 8h10M8 4l4 4-4 4",
                stroke: "currentColor",
                strokeWidth: "1.6",
                strokeLinecap: "round",
                strokeLinejoin: "round"
              }
            ) }) })
          ]
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "chatbot-foot", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: t.human }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("a", { href: "https://wa.me/3548888901", target: "_blank", rel: "noreferrer", children: "WhatsApp" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "chatbot-foot-sep", children: "·" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("a", { href: "mailto:hello@kamiljan.com", children: "Email" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "chatbot-foot-sep", children: "·" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Link, { to: "/polityka-prywatnosci", children: t.privacy })
      ] })
    ] }),
    nudge && !open && /* @__PURE__ */ jsxRuntimeExports.jsxs("button", { className: "chatbot-nudge", onClick: toggle, "aria-label": t.nudge, children: [
      t.nudge,
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "span",
        {
          className: "chatbot-nudge-x",
          role: "button",
          "aria-label": "Dismiss",
          onClick: (e) => {
            e.stopPropagation();
            dismissNudge();
          },
          children: "×"
        }
      )
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "button",
      {
        className: `chatbot-fab${open ? " active" : ""}`,
        onClick: toggle,
        "aria-label": t.title,
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "chatbot-fab-ring" }),
          open ? /* @__PURE__ */ jsxRuntimeExports.jsx("svg", { width: "22", height: "22", viewBox: "0 0 16 16", fill: "none", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
            "path",
            {
              d: "M4 4l8 8M12 4l-8 8",
              stroke: "currentColor",
              strokeWidth: "1.7",
              strokeLinecap: "round"
            }
          ) }) : /* @__PURE__ */ jsxRuntimeExports.jsxs("svg", { width: "24", height: "24", viewBox: "0 0 24 24", fill: "none", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "path",
              {
                d: "M4 5.5A1.5 1.5 0 0 1 5.5 4h13A1.5 1.5 0 0 1 20 5.5v8a1.5 1.5 0 0 1-1.5 1.5H9l-4 4v-4H5.5A1.5 1.5 0 0 1 4 13.5v-8Z",
                fill: "currentColor"
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: "9", cy: "9.5", r: "1", fill: "#06101a" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: "12", cy: "9.5", r: "1", fill: "#06101a" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: "15", cy: "9.5", r: "1", fill: "#06101a" })
          ] })
        ]
      }
    )
  ] });
}
const S = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.5,
  strokeLinecap: "round",
  strokeLinejoin: "round"
};
function ThreePlaces() {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { x: "2.2", y: "3.4", width: "8.6", height: "7", rx: "1.6", ...S }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { x: "13.2", y: "3.4", width: "8.6", height: "7", rx: "1.6", ...S }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { x: "7.7", y: "13.6", width: "8.6", height: "7", rx: "1.6", ...S }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: "6.5", cy: "6.9", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: "17.5", cy: "6.9", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: "12", cy: "17.1", r: "1", fill: "currentColor", stroke: "none" })
  ] });
}
function WaitsForAClick() {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M2.6 7.4h6.2", ...S }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M14.4 7.4h6.8", ...S }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "m18.6 4.8 2.6 2.6-2.6 2.6", ...S }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M8.6 12.4v8.4l2.2-2.2 1.5 3.1 2-.9-1.5-3.1h3z", ...S })
  ] });
}
function BesideTheProcess() {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M11.4 4.6a6.2 6.2 0 1 1-5.9 8.1", ...S }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "m3.6 10.1 1.9 2.9 2.9-1.6", ...S }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { x: "14.6", y: "14.2", width: "7.2", height: "5.4", rx: "1.6", ...S }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "m17 19.6-.6 2 2.4-2", ...S }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M16.8 16.9h2.8", ...S })
  ] });
}
function LastWeeksNumbers() {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M2.6 19.2V6.4", ...S }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M2.6 19.2h10.6", ...S }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "m4.8 15.6 3-3.4 2.6 2 3.4-4.4", strokeDasharray: "2 1.8", ...S }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: "17.6", cy: "8.6", r: "4.4", ...S }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M17.6 6.3v2.5l1.8 1.1", ...S })
  ] });
}
function EveryVendorPromises() {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { x: "2.4", y: "3.6", width: "8", height: "6.4", rx: "1.6", ...S }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { x: "2.4", y: "13.2", width: "8", height: "6.4", rx: "1.6", ...S }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { x: "13.4", y: "3.6", width: "8", height: "6.4", rx: "1.6", ...S }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "m14 16.6 2.4 2.5 4.6-5", ...S })
  ] });
}
function TeamFearsReplacement() {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: "7.6", cy: "7.4", r: "3.2", ...S }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M2.4 19.8a5.2 5.2 0 0 1 10.4 0", ...S }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: "17.4", cy: "7.4", r: "3.2", strokeDasharray: "2.4 2.4", ...S }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M12.2 19.8a5.2 5.2 0 0 1 10.4 0", strokeDasharray: "2.4 2.4", ...S })
  ] });
}
const BY_SLUG = {
  "systemy-dla-firm": ThreePlaces,
  "automatyzacja-procesow": WaitsForAClick,
  "ai-w-procesach": BesideTheProcess,
  integracje: LastWeeksNumbers,
  "doradztwo-ai": EveryVendorPromises,
  "wdrozenie-i-szkolenie": TeamFearsReplacement
};
function PainIcon({ slug }) {
  const Draw = BY_SLUG[slug];
  if (!Draw) return null;
  return /* @__PURE__ */ jsxRuntimeExports.jsx(
    "svg",
    {
      className: "pain-icon",
      viewBox: "0 0 24 24",
      xmlns: "http://www.w3.org/2000/svg",
      "aria-hidden": "true",
      focusable: "false",
      children: /* @__PURE__ */ jsxRuntimeExports.jsx(Draw, {})
    }
  );
}
const serviceHref = (slug, lang) => `/uslugi/${slug}?lang=${lang}`;
function PainGrid({ lang }) {
  const t = T[lang].pains;
  const pains = pickHomePains(SERVICES[lang]);
  return /* @__PURE__ */ jsxRuntimeExports.jsx("section", { className: "pains", id: "problems", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "container", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "section-label", children: t.label }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "offer-title", children: t.title }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "offer-lead", children: t.lead }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "pains-grid", children: pains.map((p) => /* @__PURE__ */ jsxRuntimeExports.jsxs("a", { className: "pain-card", href: serviceHref(p.slug, lang), children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "pain-head", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(PainIcon, { slug: p.slug }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "pain-tag", children: p.tag })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "pain-title", children: p.title }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "pain-body", children: p.body })
    ] }, p.slug)) })
  ] }) });
}
const STEP = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };
const NARROW = "(max-width: 900px)";
function useTabOrientation() {
  const [narrow, setNarrow] = reactExports.useState(false);
  reactExports.useEffect(() => {
    const mq = window.matchMedia(NARROW);
    const sync = () => setNarrow(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);
  return narrow ? "horizontal" : "vertical";
}
function SolutionTabs({ lang }) {
  const t = T[lang].solutions;
  const list = SERVICES[lang];
  const [active, setActive] = reactExports.useState(0);
  const tabs = reactExports.useRef([]);
  const orientation = useTabOrientation();
  const current = list[active] ?? list[0];
  const select = (i) => {
    setActive(i);
    tabs.current[i]?.focus();
  };
  const onKey = (e) => {
    const last = list.length - 1;
    if (e.key === "Home" || e.key === "End") {
      e.preventDefault();
      select(e.key === "Home" ? 0 : last);
      return;
    }
    const step = STEP[e.key];
    if (!step) return;
    e.preventDefault();
    select((active + step + list.length) % list.length);
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsx("section", { className: "solutions", id: "solutions", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "container", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "section-label", children: t.label }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "offer-title", children: t.title }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "offer-lead", children: t.lead }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "sol-wrap", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "sol-tabs", role: "tablist", "aria-orientation": orientation, onKeyDown: onKey, children: list.map((s, i) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "button",
        {
          ref: (el) => {
            tabs.current[i] = el;
          },
          type: "button",
          role: "tab",
          id: `sol-tab-${s.slug}`,
          "aria-selected": i === active,
          "aria-controls": "sol-panel",
          tabIndex: i === active ? 0 : -1,
          className: `sol-tab${i === active ? " active" : ""}`,
          onClick: () => setActive(i),
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "sol-num", children: String(i + 1).padStart(2, "0") }),
            s.navLabel
          ]
        },
        s.slug
      )) }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "div",
        {
          className: "sol-panel",
          role: "tabpanel",
          id: "sol-panel",
          "aria-labelledby": `sol-tab-${current.slug}`,
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "sol-eyebrow", children: current.eyebrow }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "sol-h", children: current.h1 }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "sol-lead", children: current.lead }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("a", { className: "btn-primary sol-cta", href: serviceHref(current.slug, lang), children: t.more })
          ]
        }
      )
    ] })
  ] }) });
}
const OPEN_END = { en: "now", pl: "obecnie" };
function localizeYears(years, lang) {
  const m = /^(\d{4})–now$/.exec(years);
  return m ? `${m[1] ?? ""}–${OPEN_END[lang]}` : years;
}
const NET_COLOURS = { hub: "#1fc9aa", node: "#1a9b84", link: "#1a9b84" };
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = a + 1831565813 >>> 0;
    let t = a;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
function seedNodes(count, w, h, rand) {
  return Array.from({ length: count }, () => ({
    x: rand() * w,
    y: rand() * h,
    vx: (rand() - 0.5) * 8,
    vy: (rand() - 0.5) * 8,
    hub: rand() < 0.125,
    life: Number.POSITIVE_INFINITY
  }));
}
function spawnNode(p, rand, life = 2.6) {
  return {
    x: p.x,
    y: p.y,
    vx: (rand() - 0.5) * 30,
    vy: (rand() - 0.5) * 30,
    hub: rand() < 0.2,
    life
  };
}
function stepNodes(nodes, dt, o) {
  const out = [];
  for (const n of nodes) {
    const life = n.life - dt;
    if (life <= 0) continue;
    let { vx, vy } = n;
    if (o.pointer) {
      const dx = o.pointer.x - n.x;
      const dy = o.pointer.y - n.y;
      const d = Math.hypot(dx, dy);
      if (d > 1 && d < o.pull) {
        const f = (1 - d / o.pull) * 90;
        vx += dx / d * f * dt;
        vy += dy / d * f * dt;
      }
    }
    const damp = Math.pow(0.35, dt);
    vx *= damp;
    vy *= damp;
    if (n.life === Number.POSITIVE_INFINITY && Math.hypot(vx, vy) < 2) {
      vx = vx === 0 ? 2 : vx * 1.2;
      vy = vy * 1.2;
    }
    let x = n.x + vx * dt;
    let y = n.y + vy * dt;
    if (x < 0 || x > o.w) {
      vx = -vx;
      x = Math.min(Math.max(x, 0), o.w);
    }
    if (y < 0 || y > o.h) {
      vy = -vy;
      y = Math.min(Math.max(y, 0), o.h);
    }
    out.push({ ...n, x, y, vx, vy, life });
  }
  if (out.length <= o.max) return out;
  const temp = out.map((n, i) => ({ n, i })).filter(({ n }) => n.life !== Number.POSITIVE_INFINITY).sort((a, b) => a.n.life - b.n.life).slice(0, out.length - o.max).map(({ i }) => i);
  const drop = new Set(temp);
  return out.filter((_, i) => !drop.has(i));
}
function linksBetween(nodes, maxDist, maxLinks = 4) {
  const count = new Array(nodes.length).fill(0);
  const cand = [];
  for (let a = 0; a < nodes.length; a++) {
    for (let b = a + 1; b < nodes.length; b++) {
      const na = nodes[a];
      const nb = nodes[b];
      if (!na || !nb) continue;
      const d = Math.hypot(na.x - nb.x, na.y - nb.y);
      if (d < maxDist) cand.push({ a, b, strength: 1 - d / maxDist });
    }
  }
  cand.sort((x, y) => y.strength - x.strength);
  const out = [];
  for (const l of cand) {
    if ((count[l.a] ?? 0) >= maxLinks || (count[l.b] ?? 0) >= maxLinks) continue;
    count[l.a] = (count[l.a] ?? 0) + 1;
    count[l.b] = (count[l.b] ?? 0) + 1;
    out.push(l);
  }
  return out;
}
function nodeAlpha(n, lifeAtSpawn = 2.6) {
  if (n.life === Number.POSITIVE_INFINITY) return 1;
  const age = lifeAtSpawn - n.life;
  return Math.max(0, Math.min(1, age / 0.15, n.life / 1));
}
const PHOTO = "/kamil-cutout.webp";
const SPAWN_EVERY_PX = 14;
const MAX_NODES = 160;
const MAX_SEED = 120;
const FRAME_MS = 1e3 / 30;
const TAP_NODES = 3;
function NetworkPortrait({ sectionRef }) {
  const wrapRef = reactExports.useRef(null);
  const canvasRef = reactExports.useRef(null);
  reactExports.useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    const section = sectionRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !wrap || !section || !ctx) return;
    const rand = rng(Date.now() & 65535);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let scale = 1;
    let nodes = [];
    let pointer = null;
    let lastSpawn = null;
    let raf = 0;
    let running = false;
    let prevT = 0;
    const px = (v) => v * scale;
    const draw = (t) => {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);
      const maxDist = w * 0.17;
      ctx.lineWidth = px(1);
      for (const l of linksBetween(nodes, maxDist)) {
        const a = nodes[l.a];
        const b = nodes[l.b];
        if (!a || !b) continue;
        ctx.globalAlpha = 0.75 * l.strength * Math.min(nodeAlpha(a), nodeAlpha(b));
        ctx.strokeStyle = NET_COLOURS.link;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
      nodes.forEach((n, i) => {
        const pulse = n.hub ? 0.75 + Math.sin(t / 600 + i * 0.7) * 0.25 : 0.6;
        ctx.globalAlpha = pulse * nodeAlpha(n);
        ctx.fillStyle = n.hub ? NET_COLOURS.hub : NET_COLOURS.node;
        ctx.beginPath();
        ctx.arc(n.x, n.y, px(n.hub ? 3 : 1.6), 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;
    };
    const frame = (t) => {
      raf = requestAnimationFrame(frame);
      if (prevT && t - prevT < FRAME_MS) return;
      const dt = Math.min(0.08, prevT ? (t - prevT) / 1e3 : FRAME_MS / 1e3);
      prevT = t;
      if (pointer && !reduced) {
        const p = pointer;
        if (!lastSpawn || Math.hypot(p.x - lastSpawn.x, p.y - lastSpawn.y) > px(SPAWN_EVERY_PX)) {
          nodes.push(spawnNode(p, rand));
          lastSpawn = p;
        }
      }
      nodes = stepNodes(nodes, dt, {
        w: canvas.width,
        h: canvas.height,
        pointer,
        pull: canvas.width * 0.22,
        max: MAX_NODES
      });
      draw(t);
      wrap.dataset.nodes = String(nodes.length);
    };
    const start = () => {
      if (running || reduced) return;
      running = true;
      prevT = 0;
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };
    const fit = () => {
      const r = wrap.getBoundingClientRect();
      const nextScale = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.round(r.width * nextScale);
      const h = Math.round(r.height * nextScale);
      if (!w || !h || w === canvas.width && h === canvas.height) return;
      const sx = canvas.width ? w / canvas.width : 1;
      const sy = canvas.height ? h / canvas.height : 1;
      canvas.width = w;
      canvas.height = h;
      scale = nextScale;
      nodes = nodes.length ? nodes.map((n) => ({ ...n, x: n.x * sx, y: n.y * sy })) : seedNodes(Math.min(MAX_SEED, Math.round(40 + w * h / 16e3)), w, h, rand);
      draw(performance.now());
      wrap.dataset.nodes = String(nodes.length);
    };
    const toCanvas = (e) => {
      const r = wrap.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      if (x < 0 || y < 0 || x > r.width || y > r.height) return null;
      return { x: x * scale, y: y * scale };
    };
    const onMove = (e) => {
      pointer = toCanvas(e);
      if (!pointer) lastSpawn = null;
    };
    const onDown = (e) => {
      onMove(e);
      const p = pointer;
      if (!p || reduced) return;
      for (let i = 0; i < TAP_NODES; i++) nodes.push(spawnNode(p, rand));
      lastSpawn = p;
    };
    const onLeave = () => {
      pointer = null;
      lastSpawn = null;
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(wrap);
    section.addEventListener("pointermove", onMove);
    section.addEventListener("pointerdown", onDown);
    section.addEventListener("pointerleave", onLeave);
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((en) => en.isIntersecting)) start();
        else stop();
      },
      { threshold: 0.15 }
    );
    io.observe(wrap);
    return () => {
      stop();
      ro.disconnect();
      io.disconnect();
      section.removeEventListener("pointermove", onMove);
      section.removeEventListener("pointerdown", onDown);
      section.removeEventListener("pointerleave", onLeave);
    };
  }, [sectionRef]);
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "contact-photo net-portrait", ref: wrapRef, "aria-hidden": "true", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "img",
      {
        src: PHOTO,
        alt: "",
        className: "net-photo",
        loading: "lazy",
        decoding: "async",
        width: "853",
        height: "1100"
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx("canvas", { ref: canvasRef, className: "net-canvas" })
  ] });
}
const HERO_ROT = {
  // what a company gets, not what I do ("Your business. Less …"); kept short so
  // the line never overflows on a phone
  en: ["manual work.", "chaos.", "retyping.", "overhead.", "guesswork."],
  pl: ["ręcznej pracy.", "chaosu.", "przepisywania.", "kosztów.", "zgadywania."]
};
function RotatingWord({ lang }) {
  const words = HERO_ROT[lang];
  const [i, setI] = reactExports.useState(0);
  reactExports.useEffect(() => {
    setI(0);
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      return;
    const id = setInterval(() => setI((p) => (p + 1) % words.length), 2400);
    return () => clearInterval(id);
  }, [lang]);
  return /* @__PURE__ */ jsxRuntimeExports.jsx("em", { className: "hero-rot", children: /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "hero-rot-in", children: words[i] }, i) });
}
function StatCounter({ value, suffix, label }) {
  const [count, setCount] = reactExports.useState(value);
  reactExports.useEffect(() => {
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setCount(value);
      return;
    }
    setCount(0);
    const dur = 1600;
    let t0 = null;
    let raf = 0;
    const step = (ts) => {
      if (!t0) t0 = ts;
      const p = Math.min((ts - t0) / dur, 1);
      setCount(Math.floor((1 - Math.pow(1 - p, 3)) * value));
      if (p < 1) raf = requestAnimationFrame(step);
      else setCount(value);
    };
    const timer = window.setTimeout(() => {
      raf = requestAnimationFrame(step);
    }, 750);
    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(raf);
    };
  }, [value]);
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "hero-stat-val", children: [
      count,
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: suffix })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "hero-stat-lbl", children: label })
  ] });
}
function ScrollProg() {
  const barRef = reactExports.useRef(null);
  reactExports.useEffect(() => {
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const pct = max > 0 ? window.scrollY / max * 100 : 0;
      if (barRef.current) barRef.current.style.width = `${pct}%`;
    };
    window.addEventListener("scroll", update, { passive: true });
    update();
    return () => window.removeEventListener("scroll", update);
  }, []);
  return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { ref: barRef, className: "scroll-prog" });
}
const STACK = [
  "React",
  "Next.js",
  "TypeScript",
  "TanStack",
  "Supabase",
  "Cloudflare Workers",
  "Vercel",
  "Python",
  "n8n",
  "MCP",
  "RAG",
  "PostgreSQL",
  "Docker",
  "Claude API",
  "RetellAI",
  "Twilio",
  "fal.ai",
  "Playwright",
  "Meta Ads",
  "Google Ads"
];
function Marquee() {
  const items = [...STACK, ...STACK];
  return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "marquee", children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "marquee-track", children: items.map((s, i) => /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "marquee-item", children: [
    s,
    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "marquee-sep", children: "·" })
  ] }, i)) }) });
}
const PROJECT_META = [
  {
    num: "01",
    logo: "/logos/masgroup.webp",
    name: "MAS Group",
    tags: ["Operations", "B2B"],
    year: "2021–2026",
    href: "https://github.com/kamiljan11/mas-group"
  },
  {
    num: "02",
    logo: "/logos/flyt.webp",
    name: "Flyt",
    tags: ["Marketplace", "SaaS"],
    year: "2023–2026",
    href: "https://github.com/kamiljan11/flyt-marketplace"
  },
  {
    num: "03",
    logo: "/logos/quickfix.webp",
    name: "QuickFix",
    tags: ["Brand", "Growth"],
    year: "2022–2026",
    href: "https://github.com/kamiljan11/quickfix-iceland"
  },
  {
    num: "04",
    logo: "/logos/sleipnir.webp",
    name: "Sleipnir Glacier Tours",
    tags: ["Tourism", "Operations"],
    year: "2022–2024",
    // no public repo for Sleipnir, so no link (the project list points at GitHub, not live sites)
    href: null
  },
  {
    num: "05",
    logo: "/logos/reykjawwwik.svg",
    name: "Reykjawwwik",
    tags: ["Agency", "Product"],
    year: "2023–now",
    href: "https://github.com/kamiljan11/reykjawwwik-platform"
  },
  {
    num: "06",
    logo: "/logos/ekomoc.webp",
    name: "Ekomoc CRM",
    tags: ["SaaS", "CRM"],
    year: "2025–2026",
    href: "https://github.com/kamiljan11/ekomoc"
  },
  {
    num: "07",
    logo: "/logos/mountaincar-garage.webp",
    name: "Workshop 3.0",
    tags: ["SaaS", "AI"],
    year: "2026–now",
    href: "https://github.com/kamiljan11/mas-warsztat"
  }
];
const CAP_NUMS = ["01", "02", "03", "04"];
const ENGAGE_META = [
  { href: "#contact", featured: true },
  { href: "#contact", featured: false },
  { href: "#contact", featured: false },
  { href: "mailto:hello@kamiljan.com", featured: false }
];
function HomePage({ variant }) {
  const isOffer = variant === "offer";
  const [lang] = useLang(isOffer ? "en" : "pl");
  const [openEngage, setOpenEngage] = reactExports.useState(0);
  const btnRef = reactExports.useRef(null);
  const contactRef = reactExports.useRef(null);
  const onBtnMove = (e) => {
    const b = btnRef.current;
    if (!b) return;
    const r = b.getBoundingClientRect();
    const x = (e.clientX - r.left - r.width / 2) * 0.3;
    const y = (e.clientY - r.top - r.height / 2) * 0.3;
    b.style.transform = `translate(${x}px, ${y}px) translateY(-2px)`;
  };
  const onBtnLeave = () => {
    if (btnRef.current) btnRef.current.style.transform = "";
  };
  const t = T[lang];
  reactExports.useEffect(() => {
    const cards = document.querySelectorAll(".work-row, .cap-card, .engage-card");
    const labels = document.querySelectorAll(".section-label");
    const heads = document.querySelectorAll(".contact-h2");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const el = entry.target;
            if (el.matches(".section-label")) el.classList.add("label-in");
            else if (el.matches(".contact-h2")) el.classList.add("h2-in");
            else {
              const idx = Array.from(el.parentElement?.children ?? []).indexOf(el);
              el.style.transitionDelay = `${idx * 0.06}s`;
              el.classList.add("visible");
            }
            observer.unobserve(el);
          }
        });
      },
      { threshold: 0, rootMargin: "0px 0px -8% 0px" }
    );
    [...cards, ...labels, ...heads].forEach((el) => observer.observe(el));
    const safety = setTimeout(() => {
      cards.forEach((el) => el.classList.add("visible"));
      labels.forEach((el) => el.classList.add("label-in"));
      heads.forEach((el) => el.classList.add("h2-in"));
    }, 1400);
    return () => {
      observer.disconnect();
      clearTimeout(safety);
    };
  }, []);
  reactExports.useEffect(() => {
    if (!window.matchMedia("(hover: hover)").matches) return;
    const onMove = (e) => {
      const card = e.target.closest(
        ".cap-card, .engage-card"
      );
      const glow = card?.querySelector(".card-glow");
      if (!card || !glow) return;
      const r = card.getBoundingClientRect();
      glow.style.setProperty("--mx", `${e.clientX - r.left}px`);
      glow.style.setProperty("--my", `${e.clientY - r.top}px`);
    };
    document.addEventListener("pointermove", onMove, { passive: true });
    return () => document.removeEventListener("pointermove", onMove);
  }, []);
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(ScrollProg, {}),
    isOffer && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "hero", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "hero-canvas-wrap", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Hero3D, {}) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "aurora", "aria-hidden": "true" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "hero-fade-top" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "hero-fade-bottom" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "hero-content", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "hero-eyebrow", children: t.hero.eyebrow }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("h1", { className: "hero-h1", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "line-mask", children: /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "line-in", children: t.hero.h1a }) }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "line-mask", children: /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "line-in", children: t.hero.h1b }) }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "line-mask", children: /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "line-in", children: /* @__PURE__ */ jsxRuntimeExports.jsx(RotatingWord, { lang }) }) })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "hero-sub", children: t.hero.sub }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "hero-actions", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs(
              Link,
              {
                ref: btnRef,
                to: "/kontakt",
                className: "btn-primary",
                onMouseMove: onBtnMove,
                onMouseLeave: onBtnLeave,
                children: [
                  t.hero.cta,
                  /* @__PURE__ */ jsxRuntimeExports.jsx("svg", { width: "16", height: "16", viewBox: "0 0 16 16", fill: "none", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "path",
                    {
                      d: "M3 8h10M9 4l4 4-4 4",
                      stroke: "currentColor",
                      strokeWidth: "1.5",
                      strokeLinecap: "round",
                      strokeLinejoin: "round"
                    }
                  ) })
                ]
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx("a", { href: "#work", className: "btn-ghost", children: t.hero.ctaGhost })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "hero-partner", children: t.hero.partner }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "hero-stats", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(StatCounter, { value: 6, suffix: "+", label: t.stats[0] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(StatCounter, { value: 12, suffix: "+", label: t.about.meta[0] })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Marquee, {}),
      /* @__PURE__ */ jsxRuntimeExports.jsx(PainGrid, { lang }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(SolutionTabs, { lang }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("section", { className: "about difference", id: "difference", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "container", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "section-label", children: t.difference.label }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "offer-title", children: t.difference.title }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "about-inner", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "about-p", children: t.difference.p1 }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "about-p", children: [
            t.difference.p2a,
            /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { children: t.difference.p2b }),
            t.difference.p2c
          ] })
        ] })
      ] }) })
    ] }),
    !isOffer && /* @__PURE__ */ jsxRuntimeExports.jsx("header", { className: "omnie-head", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "container", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "hero-eyebrow", children: t.hero.eyebrow }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "omnie-h1", children: "Kamil Jan" }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "hero-stats", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(StatCounter, { value: 6, suffix: "+", label: t.stats[0] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(StatCounter, { value: 12, suffix: "+", label: t.about.meta[0] })
      ] })
    ] }) }),
    !isOffer && /* @__PURE__ */ jsxRuntimeExports.jsx(jsxRuntimeExports.Fragment, { children: /* @__PURE__ */ jsxRuntimeExports.jsx("section", { className: "about", id: "about", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "container", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "section-label", children: t.about.label }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "about-grid", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "about-inner", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "about-p", children: [
          t.about.p1a,
          /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { children: t.about.p1b }),
          t.about.p1c,
          /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { children: t.about.p1d }),
          t.about.p1e
        ] }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "about-photo-wrap", children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "about-photo", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
          "img",
          {
            src: "/kamil-suit.webp",
            alt: "Kamil Jan",
            loading: "lazy",
            decoding: "async",
            width: "675",
            height: "900"
          }
        ) }) })
      ] })
    ] }) }) }),
    isOffer && /* @__PURE__ */ jsxRuntimeExports.jsx(jsxRuntimeExports.Fragment, { children: /* @__PURE__ */ jsxRuntimeExports.jsx("section", { className: "work", id: "work", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "container", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "section-label", children: t.work.label }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "work-table", children: PROJECT_META.map((p, i) => {
        const outcome = t.projects[i]?.outcome ?? "";
        const inner = /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "work-logo", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
            "img",
            {
              src: p.logo,
              alt: p.name,
              loading: "lazy",
              decoding: "async",
              width: "36",
              height: "36"
            }
          ) }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "work-name", children: p.name }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "work-outcome", children: outcome })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "work-tags", children: [
            p.tags.map((tag) => /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "work-tag", children: tag }, tag)),
            p.href?.startsWith("https://github.com/") ? /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "work-tag", children: "GitHub" }) : null
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "work-year", children: localizeYears(p.year, lang) }),
          p.href ? /* @__PURE__ */ jsxRuntimeExports.jsx(
            "svg",
            {
              className: "work-arrow",
              width: "14",
              height: "14",
              viewBox: "0 0 14 14",
              fill: "none",
              children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                "path",
                {
                  d: "M2 7h10M8 3l4 4-4 4",
                  stroke: "currentColor",
                  strokeWidth: "1.5",
                  strokeLinecap: "round",
                  strokeLinejoin: "round"
                }
              )
            }
          ) : null
        ] });
        if (p.href) {
          return /* @__PURE__ */ jsxRuntimeExports.jsx(
            "a",
            {
              href: p.href,
              target: "_blank",
              rel: "noreferrer",
              "aria-label": p.href.startsWith("https://github.com/") ? `${p.name} (GitHub)` : void 0,
              className: "work-row work-row-link",
              children: inner
            },
            p.num
          );
        }
        return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "work-row", children: inner }, p.num);
      }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "work-swipe-hint", children: [
        lang === "pl" ? "Przesuń" : "Swipe",
        " →"
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { style: { marginTop: 22, textAlign: "center" }, children: /* @__PURE__ */ jsxRuntimeExports.jsxs("a", { href: "/case-studies", className: "btn-ghost", children: [
        lang === "pl" ? "Czytaj pełne case studies" : "Read the full case studies",
        " →"
      ] }) })
    ] }) }) }),
    !isOffer && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("section", { className: "cap", id: "capabilities", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "container", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "section-label", children: t.capabilities.label }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "cap-grid", children: t.caps.map((c, i) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "cap-card", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "card-glow", "aria-hidden": "true" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "cap-head", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "cap-num", children: CAP_NUMS[i] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "cap-title", children: c.title })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "cap-body", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "cap-body-inner", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "cap-desc", children: c.desc }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "cap-tags", children: c.tags.map((tag) => /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "cap-tag", children: tag }, tag)) })
          ] }) })
        ] }, i)) })
      ] }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("section", { className: "engage", id: "engage", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "container", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "section-label", children: t.engage.label }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "engage-grid", children: ENGAGE_META.map((meta, i) => {
          const e = t.engageModes[i];
          return /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "div",
            {
              className: `engage-card${meta.featured ? " featured" : ""}${openEngage === i ? " expanded" : ""}`,
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "card-glow", "aria-hidden": "true" }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs(
                  "button",
                  {
                    className: "engage-head",
                    onClick: () => setOpenEngage(openEngage === i ? null : i),
                    "aria-expanded": openEngage === i,
                    children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "engage-mode", children: e?.mode }),
                        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "engage-title", children: e?.title })
                      ] }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx(
                        "svg",
                        {
                          className: "engage-chevron",
                          width: "16",
                          height: "16",
                          viewBox: "0 0 16 16",
                          fill: "none",
                          children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                            "path",
                            {
                              d: "M4 6l4 4 4-4",
                              stroke: "currentColor",
                              strokeWidth: "1.6",
                              strokeLinecap: "round",
                              strokeLinejoin: "round"
                            }
                          )
                        }
                      )
                    ]
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "engage-body", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "engage-body-inner", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "engage-desc", children: e?.desc }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "engage-detail", children: e?.detail }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("a", { href: meta.href, className: "engage-cta", children: [
                    e?.cta,
                    /* @__PURE__ */ jsxRuntimeExports.jsx("svg", { width: "14", height: "14", viewBox: "0 0 14 14", fill: "none", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                      "path",
                      {
                        d: "M2 7h10M8 3l4 4-4 4",
                        stroke: "currentColor",
                        strokeWidth: "1.5",
                        strokeLinecap: "round",
                        strokeLinejoin: "round"
                      }
                    ) })
                  ] })
                ] }) })
              ]
            },
            i
          );
        }) })
      ] }) })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "contact", id: "contact", ref: contactRef, children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(NetworkPortrait, { sectionRef: contactRef }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "container", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "contact-inner", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "contact-h2", children: /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "line-mask", children: /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "line-in", children: t.contact.h2 }) }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "contact-sub", children: t.contact.sub }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("a", { href: "mailto:hello@kamiljan.com", className: "contact-email", children: [
          "hello@kamiljan.com",
          /* @__PURE__ */ jsxRuntimeExports.jsx("svg", { width: "18", height: "18", viewBox: "0 0 18 18", fill: "none", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
            "path",
            {
              d: "M3 9h12M10 4l5 5-5 5",
              stroke: "currentColor",
              strokeWidth: "1.5",
              strokeLinecap: "round",
              strokeLinejoin: "round"
            }
          ) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "contact-alts", children: [
          t.contact.findMe,
          /* @__PURE__ */ jsxRuntimeExports.jsx("a", { href: SOCIAL.linkedin, target: "_blank", rel: "noreferrer", children: "LinkedIn" }),
          "·",
          /* @__PURE__ */ jsxRuntimeExports.jsx("a", { href: SOCIAL.github, target: "_blank", rel: "noreferrer", children: "GitHub" }),
          "·",
          /* @__PURE__ */ jsxRuntimeExports.jsx("a", { href: SOCIAL.youtube, target: "_blank", rel: "noreferrer", children: "YouTube" }),
          "·",
          /* @__PURE__ */ jsxRuntimeExports.jsx("a", { href: "/cv", children: "CV" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "contact-sig", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
          "img",
          {
            src: "/signature.webp",
            alt: "Kamil Jan signature",
            loading: "lazy",
            decoding: "async"
          }
        ) })
      ] }) })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(ChatBot, { lang })
  ] });
}
export {
  HomePage as H
};
