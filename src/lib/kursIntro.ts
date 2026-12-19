/**
 * Timeline of the /kurs hero intro, as pure functions of elapsed time, so the animation is a
 * render of `introFrame(script, t)` and can be tested without a browser.
 *
 * Phases: type the prompt -> agents work in parallel -> "done" -> the window docks into the hero
 * -> end. After the dock, the hero terminal types its own lines (`heroTerminalFrame`).
 */

export type IntroScript = {
  prompt: string;
  agents: ReadonlyArray<{ tools: number }>;
  verbs: ReadonlyArray<string>;
};

export const TIMING = {
  bootMs: 350, // window on screen before the first character
  perCharMs: 45,
  afterPromptMs: 300, // pause before the plan line
  agentsDelayMs: 250, // plan line -> first agent starts
  agentStaggerMs: 90,
  toolTickMs: 140, // one tool call
  verbMs: 600, // status verb changes this often
  doneDelayMs: 200, // last agent done -> "Gotowe" line
  doneHoldMs: 650, // "Gotowe" stays before the dock
  dockMs: 700,
  tokensPerTool: 1180,
  tokensPerChar: 12,
} as const;

export type IntroPlan = {
  typeEndMs: number;
  planAtMs: number;
  agentStartMs: number[];
  agentEndMs: number[];
  doneAtMs: number;
  dockAtMs: number;
  endMs: number;
};

const whole = (n: number) => Math.max(0, Math.floor(n));

/** When each phase starts, in ms from the moment the intro is shown. */
export function introPlan(s: IntroScript): IntroPlan {
  const typeEndMs = TIMING.bootMs + s.prompt.length * TIMING.perCharMs;
  const planAtMs = typeEndMs + TIMING.afterPromptMs;
  const first = planAtMs + TIMING.agentsDelayMs;
  const agentStartMs = s.agents.map((_, i) => first + i * TIMING.agentStaggerMs);
  const agentEndMs = s.agents.map((a, i) => agentStartMs[i] + whole(a.tools) * TIMING.toolTickMs);
  const lastAgentMs = Math.max(planAtMs, ...agentEndMs);
  const doneAtMs = lastAgentMs + TIMING.doneDelayMs;
  const dockAtMs = doneAtMs + TIMING.doneHoldMs;
  return {
    typeEndMs,
    planAtMs,
    agentStartMs,
    agentEndMs,
    doneAtMs,
    dockAtMs,
    endMs: dockAtMs + TIMING.dockMs,
  };
}

export type IntroPhase = "type" | "agents" | "done" | "dock" | "end";

export type IntroFrame = {
  phase: IntroPhase;
  typed: number; // characters of the prompt on screen
  showPlan: boolean;
  agents: Array<{ started: boolean; tools: number; done: boolean }>;
  verb: string;
  tokens: number;
  seconds: number; // shown next to the status verb
};

/** What the intro window shows `t` ms after it appeared. */
export function introFrame(s: IntroScript, t: number, plan: IntroPlan = introPlan(s)): IntroFrame {
  const typed = Math.min(s.prompt.length, whole((t - TIMING.bootMs) / TIMING.perCharMs));
  const agents = s.agents.map((a, i) => {
    const tools = Math.min(whole(a.tools), whole((t - plan.agentStartMs[i]) / TIMING.toolTickMs));
    return { started: t >= plan.agentStartMs[i], tools, done: t >= plan.agentEndMs[i] };
  });
  const usedTools = agents.reduce((sum, a) => sum + a.tools, 0);
  const sinceAgents = t - (plan.agentStartMs[0] ?? plan.planAtMs);
  const verbIndex = s.verbs.length ? whole(sinceAgents / TIMING.verbMs) % s.verbs.length : 0;
  const phase: IntroPhase =
    t >= plan.endMs
      ? "end"
      : t >= plan.dockAtMs
        ? "dock"
        : t >= plan.doneAtMs
          ? "done"
          : t >= plan.planAtMs
            ? "agents"
            : "type";
  return {
    phase,
    typed,
    showPlan: t >= plan.planAtMs,
    agents,
    verb: s.verbs[verbIndex] ?? "",
    tokens: usedTools * TIMING.tokensPerTool + typed * TIMING.tokensPerChar,
    seconds: whole(sinceAgents / 1000),
  };
}

export const HERO = {
  startMs: 600, // the terminal fades in, then starts typing; each line builds a part of the hero
  perCharMs: 55,
  outAfterMs: 250, // command typed -> its output appears
  lineGapMs: 700, // output -> next command
} as const;

/** A hero terminal line; `builds` names the part of the hero it builds once its output prints. */
export type HeroLine = { cmd: string; out: string; builds?: string };

/** Hero parts a phone leaves out (Kamil 2026-12-19: the stairs sit a long scroll below the hero). */
export const PHONE_SKIPS: ReadonlySet<string> = new Set(["stairs"]);
/** Up to this width the page is laid out for a phone (kurs.css uses the same 720 px). */
export const PHONE_MAX_WIDTH = 720;

/**
 * The terminal's lines for this screen: a phone drops the lines that build a part it leaves out,
 * so the terminal neither types them hidden (time lost) nor ends on a line nobody sees.
 */
export function heroLinesFor(
  lines: ReadonlyArray<HeroLine>,
  phone: boolean,
): ReadonlyArray<HeroLine> {
  return phone ? lines.filter((l) => !(l.builds && PHONE_SKIPS.has(l.builds))) : lines;
}

/** The hero parts built by the first `finished` lines, for the page's data-built attribute. */
export function builtParts(lines: ReadonlyArray<HeroLine>, finished: number): string[] {
  return lines.slice(0, finished).flatMap((l) => (l.builds ? [l.builds] : []));
}

export type HeroTerminalFrame = {
  lines: Array<{ cmd: string; out: string | null }>; // out null = not printed yet
  typing: boolean; // a command is being typed (shows the caret on it)
  finished: number; // how many lines have printed their output
};

/** The hero terminal `t` ms after the dock: earlier lines whole, the current one partly typed. */
export function heroTerminalFrame(lines: ReadonlyArray<HeroLine>, t: number): HeroTerminalFrame {
  const out: HeroTerminalFrame["lines"] = [];
  let at = HERO.startMs;
  let finished = 0;
  let typing = false;
  for (const line of lines) {
    if (t < at) break;
    const typedEnd = at + line.cmd.length * HERO.perCharMs;
    const chars = Math.min(line.cmd.length, whole((t - at) / HERO.perCharMs));
    const printed = t >= typedEnd + HERO.outAfterMs;
    out.push({ cmd: line.cmd.slice(0, chars), out: printed ? line.out : null });
    if (!printed) {
      typing = true;
      break;
    }
    finished += 1;
    at = typedEnd + HERO.outAfterMs + HERO.lineGapMs;
  }
  return { lines: out, typing, finished };
}

/** ms after the dock when the hero terminal has printed everything. */
export function heroTerminalEndMs(lines: ReadonlyArray<HeroLine>): number {
  let at = HERO.startMs;
  for (const [i, line] of lines.entries()) {
    at += line.cmd.length * HERO.perCharMs + HERO.outAfterMs;
    if (i < lines.length - 1) at += HERO.lineGapMs;
  }
  return at;
}
