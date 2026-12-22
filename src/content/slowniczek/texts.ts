import type { PL } from "./pl";

/** A text bundle with the Polish literals widened to plain strings, so another language fits. */
type Widen<T> = T extends string
  ? string
  : T extends (...args: infer A) => infer R
    ? (...args: A) => Widen<R>
    : { [K in keyof T]: Widen<T[K]> };

/** The shape of one language of /slowniczek: pl.ts is the model, en.ts must match it. */
export type Texts = Omit<Widen<typeof PL>, "lang"> & { lang: "pl" | "en" };
