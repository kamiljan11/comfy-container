import { FIGURE_SIZES, figureSrc } from "../../lib/reader/figures";
import type { BookKey } from "../../lib/reader/pages";

/** The cover as a small picture. The title stands next to it as text, so it says nothing twice. */
export function CoverImage({
  book,
  className,
  eager = false,
}: {
  book: BookKey;
  className: string;
  eager?: boolean;
}) {
  const id = `cover-${book}`;
  const [width, height] = FIGURE_SIZES[id] ?? [];
  if (!width) return null;
  return (
    <img
      className={className}
      src={figureSrc(id)}
      alt=""
      width={width}
      height={height}
      {...(eager ? { fetchPriority: "high" as const } : {})}
    />
  );
}
