// Cover and title page. The lines of the imprint stand in the model (Book.imprint), the same
// in every form.
const FILES = {
  short: "Simplified-Practical-Spirituality-Short.pdf",
  full: "Simplified-Practical-Spirituality.pdf",
};
const shared = {
  author: "Kamil Jan",
  site: "[kamiljan.com](https://kamiljan.com)",
};
const coverWords = (edition, third) => ({
  first: "THE SIMPLIFIED",
  second: "PRACTICAL",
  third,
  edition,
  goals: [
    "Accelerate Evolution of Consciousness",
    "Reduce Unnecessary Suffering",
    "Achieve Lasting Life Happiness",
  ],
  author: "KAMIL JAN",
  from: "From the creator of MySpiritWay",
});
export const META = {
  short: {
    ...shared,
    file: FILES.short,
    cover: "cover-short",
    coverWords: coverWords("The Short Version", "SPIRITUALITY<sup>2</sup>"),
  },
  full: {
    ...shared,
    file: FILES.full,
    cover: "cover-full",
    coverWords: coverWords("The Complete Guidebook", "SPIRITUALITY"),
  },
};
