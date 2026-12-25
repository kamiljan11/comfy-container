import type { ButtonHTMLAttributes, ReactNode } from "react";

/** The signs of the bar, drawn with one pen on a field of 24. */
export const SIGNS = {
  contents: "M4 6h2M9 6h11M4 12h2M9 12h11M4 18h2M9 18h11",
  bookmark: "M7 4h10v16l-5-4.2L7 20z",
  find: "M10.5 4.5a6 6 0 1 1 0 12 6 6 0 0 1 0-12zM15 15l5 5",
  scroll: "M12 4v11M7.5 10.5 12 15l4.5-4.5M5 20h14",
  stop: "M8 6v12M16 6v12",
  more: "M5 12h.01M12 12h.01M19 12h.01",
} as const;
export type SignName = keyof typeof SIGNS;

export function Sign({ name }: { name: SignName }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={`rd-sign rd-sign-${name}`}>
      <path d={SIGNS[name]} />
    </svg>
  );
}

/** A button of the bar: a sign, on a computer with a word under it, and a name for a screen reader. */
export function Tool({
  name,
  word,
  children,
  className = "",
  ...rest
}: {
  name: string;
  word?: string;
  children: ReactNode;
} & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type="button" className={`rd-tool ${className}`} aria-label={name} {...rest}>
      {children}
      {word && <span className="rd-word">{word}</span>}
    </button>
  );
}
