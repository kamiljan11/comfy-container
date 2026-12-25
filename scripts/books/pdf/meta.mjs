// Title page and files; the words of the cover stand in scripts/books/cover/words.json. The lines of the imprint stand in the model (Book.imprint), the same
// in every form.
const FILES = {
  short: "Simplified-Practical-Spirituality-Short.pdf",
  full: "Simplified-Practical-Spirituality.pdf",
};
const shared = {
  author: "Kamil Jan",
  site: "[kamiljan.com](https://kamiljan.com)",
};
export const META = {
  short: { ...shared, file: FILES.short, cover: "cover-short" },
  full: { ...shared, file: FILES.full, cover: "cover-full" },
};
