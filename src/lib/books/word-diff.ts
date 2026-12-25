export interface Difference {
  /** Only in the model. */
  model: string;
  /** Only in the other text. */
  other: string;
  /** The letters just before, to find the place. */
  after: string;
}

const WINDOW = 30;

/** Where two streams of letters part, and where they meet again. */
export function differences(model: string, other: string): Difference[] {
  const out: Difference[] = [];
  let i = 0;
  let j = 0;
  while (i < model.length || j < other.length) {
    if (model[i] === other[j]) {
      i++;
      j++;
      continue;
    }
    const after = model.slice(Math.max(0, i - 30), i);
    let best: [number, number] = [model.length - i, other.length - j];
    for (let skip = 0; skip < 6000 && skip < best[0] + best[1]; skip++) {
      for (let a = 0; a <= skip; a++) {
        const b = skip - a;
        const next = model.slice(i + a, i + a + WINDOW);
        if (next.length === WINDOW && next === other.slice(j + b, j + b + WINDOW)) {
          if (a + b < best[0] + best[1]) best = [a, b];
          break;
        }
      }
    }
    out.push({ model: model.slice(i, i + best[0]), other: other.slice(j, j + best[1]), after });
    i += best[0];
    j += best[1];
  }
  return out;
}
