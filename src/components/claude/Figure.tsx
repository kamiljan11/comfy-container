import type { ReactNode } from "react";
import {
  AiArch,
  AiCadence,
  AiLoop,
  AiMindMap,
  AiPipeline,
  AiReview,
  AiVaultFlow,
} from "./diagrams";
import {
  BeforeAfter,
  CalibTable,
  ExceptionCards,
  GuardRing,
  IdeaShifts,
  LimitsBoard,
  MergeFlow,
  ReleaseSteps,
  RoundsChart,
  StackBars,
  TierLadder,
  VersionTimeline,
  Waffle,
} from "./charts";
import {
  PhoneArch,
  PhoneCalib,
  PhoneLoop,
  PhoneMind,
  PhonePipe,
  PhoneReview,
  PhoneRounds,
  PhoneVault,
} from "./phoneFigures";
import type { FigureKey, Figures } from "./types";

/**
 * One switch from a figure key to its component. Exhaustive over `FigureKey`: a key added to the
 * content types without a component here fails the type check instead of rendering nothing. With `phone`
 * the wide drawings come as a column (phoneFigures.tsx).
 */
export function Figure({
  k,
  f,
  phone = false,
}: {
  k: FigureKey;
  f: Figures;
  phone?: boolean;
}): ReactNode {
  switch (k) {
    case "arch":
      return phone ? <PhoneArch t={f.arch} /> : <AiArch t={f.arch} />;
    case "mind":
      return phone ? <PhoneMind t={f.mind} /> : <AiMindMap t={f.mind} />;
    case "pipe":
      return phone ? <PhonePipe t={f.pipe} /> : <AiPipeline t={f.pipe} />;
    case "tiers":
      return <TierLadder t={f.tiers} />;
    case "exceptions":
      return <ExceptionCards t={f.exceptions} />;
    case "merge":
      return <MergeFlow t={f.merge} />;
    case "review":
      return phone ? <PhoneReview t={f.review} /> : <AiReview t={f.review} />;
    case "rounds":
      return phone ? <PhoneRounds t={f.rounds} /> : <RoundsChart t={f.rounds} />;
    case "loop":
      return phone ? <PhoneLoop t={f.loop} /> : <AiLoop t={f.loop} />;
    case "matrix":
      return <StackBars t={f.matrix} />;
    case "release":
      return <ReleaseSteps t={f.release} />;
    case "context":
      return <BeforeAfter t={f.context} />;
    case "calib":
      return phone ? <PhoneCalib t={f.calib} /> : <CalibTable t={f.calib} />;
    case "limits":
      return <LimitsBoard t={f.limits} />;
    case "vault":
      return phone ? <PhoneVault t={f.vault} /> : <AiVaultFlow t={f.vault} />;
    case "cadence":
      return <AiCadence t={f.cadence} />;
    case "waffle":
      return <Waffle t={f.waffle} />;
    case "versions":
      return <VersionTimeline t={f.versions} />;
    case "ideas":
      return <IdeaShifts t={f.ideas} />;
    case "guards":
      return <GuardRing t={f.guards} />;
    case "install":
      return <ReleaseSteps t={f.install} />;
    default: {
      const never: never = k;
      return never;
    }
  }
}
