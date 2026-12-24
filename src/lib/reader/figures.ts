import sizes from "./figures.json";

/** Covers, paintings and photographs: web copies made by scripts/books/reader-figures.mjs,
 *  with their sizes, so the text does not jump when a picture arrives. */
export const FIGURE_SIZES: Record<string, number[]> = sizes;

export const figureSrc = (id: string) => `/books/web/${id}.webp`;
