// The figures of /claude that are drawings 760 units wide, told again for a narrow screen: the same labels and
// the same data-explain ids, top to bottom instead of left to right, so nothing has to be pushed sideways.
// Figure.tsx picks these on a phone; the other figures fold into a column by their own CSS.
import type { ReactNode } from "react";
import type {
  ArchLabels,
  CalibLabels,
  LoopLabels,
  MindLabels,
  PipeLabels,
  ReviewLabels,
  RoundsLabels,
  VaultLabels,
} from "./types";

type Look = "strong" | "band" | "side";

function Box({
  id,
  title,
  look,
  children,
}: {
  id: string;
  title: string;
  look?: Look;
  children?: ReactNode;
}) {
  return (
    <div className={look ? `pf-box pf-${look}` : "pf-box"} data-explain={id}>
      <b>{title}</b>
      {children && <span>{children}</span>}
    </div>
  );
}

function Arrow({ both = false }: { both?: boolean }) {
  return (
    <span className="pf-arrow" aria-hidden="true">
      {both ? "↕" : "↓"}
    </span>
  );
}

function Fig({ caption, children }: { caption: string; children: ReactNode }) {
  return (
    <figure className="ch-fig pf">
      {children}
      <figcaption className="aid-cap">{caption}</figcaption>
    </figure>
  );
}

export function PhoneArch({ t }: { t: ArchLabels }) {
  return (
    <Fig caption={t.caption}>
      <Box id="kamil" title={t.kamil} look="strong">
        {t.kamilSub}
      </Box>
      <Arrow />
      <div className="pf-two">
        <div>
          <Box id="code" title={t.code}>
            {t.codeSub1} · {t.codeSub2}
          </Box>
          <span className="pf-arrow" aria-hidden="true">
            ↑
          </span>
          <Box id="vault" title={t.vault} look="side">
            {t.vaultSub}
          </Box>
          <p className="pf-note">
            {t.vaultNote1} {t.vaultNote2}
          </p>
        </div>
        <div>
          <Box id="cowork" title={t.cowork}>
            {t.coworkSub1} · {t.coworkSub2}
          </Box>
          <Arrow both />
          <Box id="memory" title={t.memory} look="side">
            {t.memorySub}
          </Box>
          <p className="pf-note">
            {t.memoryNote1} {t.memoryNote2}
          </p>
        </div>
      </div>
      <p className="pf-shared">{t.shared}</p>
      <Arrow />
      <Box id="gates" title={t.gates} look="band">
        {t.gatesList}
      </Box>
      <Arrow />
      <Box id="projects" title={t.projects}>
        {t.projectsSub}
      </Box>
    </Fig>
  );
}

export function PhoneMind({ t }: { t: MindLabels }) {
  return (
    <Fig caption={t.caption}>
      <Box id="center" title={t.center} look="strong">
        {t.centerSub}
      </Box>
      <ul className="pf-mind">
        {t.branches.map((b, i) => (
          <li key={b.title} data-explain={`branch-${String(i)}`}>
            <b>{b.title}</b>
            <ul>
              {b.leaves.map((l) => (
                <li key={l}>{l}</li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </Fig>
  );
}

export function PhonePipe({ t }: { t: PipeLabels }) {
  return (
    <Fig caption={t.caption}>
      <ol className="pf-line">
        {t.stages.map((s, i) => (
          <li key={s} data-explain={`stage-${String(i)}`}>
            <b>{s}</b>
            <span>{t.gates[i]}</span>
          </li>
        ))}
        <li className="pf-live" data-explain="live">
          <b>{t.live}</b>
        </li>
      </ol>
      <p className="pf-stop">✕ {t.blocked}</p>
    </Fig>
  );
}

export function PhoneReview({ t }: { t: ReviewLabels }) {
  return (
    <Fig caption={t.caption}>
      <Box id="orchestrator" title={t.orchestrator} look="strong" />
      <Arrow />
      <Box id="gates" title={t.gates} look="band">
        {t.gatesSub}
      </Box>
      <Arrow />
      <div className="pf-two">
        {t.finders.map((f, i) => (
          <Box key={f} id={`finder-${String(i)}`} title={f} look="side" />
        ))}
      </div>
      <Arrow />
      <Box id="aggregate" title={t.aggregate}>
        {t.aggregateSub}
      </Box>
      <Arrow />
      <Box id="verifier" title={t.verifier} look="strong">
        {t.verifierSub}
      </Box>
      <Arrow />
      <Box id="fixer" title={t.fixer} />
      <p className="pf-stop">✕ {t.rule}</p>
    </Fig>
  );
}

export function PhoneRounds({ t }: { t: RoundsLabels }) {
  const max = Math.max(1, ...t.rounds.map((r) => r.blocking + r.major));
  const width = (n: number) => `${String((n / max) * 100)}%`;
  return (
    <Fig caption={t.caption}>
      <div className="ch-legend">
        <span data-explain="blocking">
          <i className="ch-key ch-tone-b" /> {t.blockingLabel}
        </span>
        <span data-explain="major">
          <i className="ch-key ch-tone-a" /> {t.majorLabel}
        </span>
      </div>
      <ol className="pf-rounds">
        {t.rounds.map((r) => (
          <li key={r.label} data-explain={r.final ? "final" : "round"}>
            <span>{r.label}</span>
            <b>
              <span aria-hidden="true">
                {r.blocking ? `${String(r.blocking)} + ${String(r.major)}` : r.major}
              </span>
              <span className="sr-only">
                {`${String(r.blocking)} ${t.blockingLabel}, ${String(r.major)} ${t.majorLabel}`}
              </span>
            </b>
            <span className="sb-bar" aria-hidden="true">
              {r.blocking > 0 && (
                <span className="sb-seg ch-tone-b" style={{ width: width(r.blocking) }} />
              )}
              <span className="sb-seg ch-tone-a" style={{ width: width(r.major) }} />
            </span>
          </li>
        ))}
      </ol>
    </Fig>
  );
}

export function PhoneLoop({ t }: { t: LoopLabels }) {
  return (
    <Fig caption={t.caption}>
      <ol className="pf-line pf-loop">
        {t.steps.map((s, i) => (
          <li key={s} data-explain={`step-${String(i)}`}>
            <b>{s}</b>
          </li>
        ))}
      </ol>
    </Fig>
  );
}

export function PhoneVault({ t }: { t: VaultLabels }) {
  return (
    <Fig caption={t.caption}>
      <Box id="vault" title={t.vault} look="strong">
        {t.vaultSub}
      </Box>
      <Arrow />
      <Box id="bridge" title={t.bridge}>
        {t.bridgeSub}
      </Box>
      <Arrow />
      <Box id="target" title={t.target}>
        {t.targetSub}
      </Box>
      <ul className="pf-never" data-explain="never">
        {t.never.map((n) => (
          <li key={n}>{n}</li>
        ))}
      </ul>
    </Fig>
  );
}

export function PhoneCalib({ t }: { t: CalibLabels }) {
  return (
    <Fig caption={t.caption}>
      <ul className="pf-calib">
        {t.rows.map((r, i) => (
          <li key={r.gate} data-explain={`row-${String(i)}`}>
            <b>
              <span className="sr-only">{t.gateLabel}: </span>
              {r.gate}
            </b>
            <span>
              <i className="is-tag">{t.beforeLabel}</i> {r.before}
            </span>
            <span className="ct-after">
              <i className="is-tag">{t.afterLabel}</i> {r.after}
            </span>
          </li>
        ))}
      </ul>
    </Fig>
  );
}
