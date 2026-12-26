import type { ReaderCopy } from "../../lib/reader/copy";
import {
  DEFAULT_PREFS,
  FACES,
  SIZE_STEPS,
  SPACINGS,
  THEMES,
  type Prefs,
} from "../../lib/reader/storage";

const LAST = SIZE_STEPS.length - 1;

/** Text size, colours, spacing, typeface. Everything changes at once behind the sheet. */
export function LookSettings({
  t,
  prefs,
  shown,
  onChange,
  onLanguage,
}: {
  t: ReaderCopy;
  prefs: Prefs;
  /** Size of the text as it stands on this screen, 1 = normal; a narrow screen holds the largest steps
   *  back, and the number says what the reader gets. */
  shown?: number;
  onChange: (p: Prefs) => void;
  onLanguage: () => void;
}) {
  const set = (change: Partial<Prefs>) => onChange({ ...prefs, ...change });
  return (
    <div className="rd-look rd-sheet-scroll">
      {/* at either end the button only stops working: one that is switched off loses the focus */}
      <div className="rd-size" role="group" aria-label={t.size}>
        <button
          type="button"
          aria-label={t.smaller}
          aria-disabled={prefs.size === 0}
          onClick={() => set({ size: Math.max(0, prefs.size - 1) })}
        >
          <span aria-hidden="true">A</span>
        </button>
        <output>
          {t.sizeNow(
            Math.round((shown ?? SIZE_STEPS[prefs.size]) * 100),
            prefs.size === 0 ? "first" : prefs.size === LAST ? "last" : undefined,
          )}
        </output>
        <button
          type="button"
          aria-label={t.larger}
          aria-disabled={prefs.size === LAST}
          onClick={() => set({ size: Math.min(LAST, prefs.size + 1) })}
        >
          <span aria-hidden="true">A</span>
        </button>
      </div>
      <Choice
        name="theme"
        legend={t.theme}
        values={THEMES}
        labels={t.themes}
        now={prefs.theme}
        hint={t.themeAuto}
        onPick={(theme) => set({ theme })}
      />
      <Choice
        name="spacing"
        legend={t.spacing}
        values={SPACINGS}
        labels={t.spacings}
        now={prefs.spacing}
        onPick={(spacing) => set({ spacing })}
      />
      <Choice
        name="face"
        legend={t.face}
        values={FACES}
        labels={t.faces}
        now={prefs.face}
        onPick={(face) => set({ face })}
      />
      <div className="rd-look-foot">
        <button type="button" onClick={() => onChange({ ...DEFAULT_PREFS, side: prefs.side })}>
          {t.reset}
        </button>
        <button type="button" onClick={onLanguage}>
          {t.language}
        </button>
      </div>
    </div>
  );
}

function Choice<V extends string>({
  name,
  legend,
  values,
  labels,
  now,
  hint,
  onPick,
}: {
  name: string;
  legend: string;
  values: readonly V[];
  labels: Record<V, string>;
  now: V;
  /** What a choice does, where its name alone does not say it. */
  hint?: string;
  onPick: (v: V) => void;
}) {
  return (
    <fieldset
      className={`rd-choice rd-choice-${name}`}
      aria-describedby={hint ? `rd-${name}-hint` : undefined}
    >
      <legend>{legend}</legend>
      <div>
        {values.map((v) => (
          <label key={v} data-value={v}>
            <input
              type="radio"
              name={`rd-${name}`}
              checked={now === v}
              onChange={() => onPick(v)}
            />
            <span>{labels[v]}</span>
          </label>
        ))}
      </div>
      {hint && (
        <p className="rd-choice-hint" id={`rd-${name}-hint`}>
          {hint}
        </p>
      )}
    </fieldset>
  );
}
