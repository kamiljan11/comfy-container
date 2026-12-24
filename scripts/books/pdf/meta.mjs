// Cover, title page and imprint. The words are those of today's cover and imprint;
// the one change is the cover's „SUFFRING”, a proposal for Kamil Jan to accept.
const FILES = {
  short: "Simplified-Practical-Spirituality-Short.pdf",
  full: "Simplified-Practical-Spirituality.pdf",
};
const BASE = "https://kamiljan.com/books/";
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
const imprint = (edition, other) => [
  edition,
  "© Kamil Jan. Free to read and to share. · [kamiljan.com](https://kamiljan.com)",
  other,
  "Questions, or one-to-one help: [hello@kamiljan.com](mailto:hello@kamiljan.com)",
];

export const META = {
  short: {
    ...shared,
    file: FILES.short,
    cover: "cover-short",
    coverWords: coverWords("The Short Version", "SPIRITUALITY<sup>2</sup>"),
    imprint: imprint(
      "Short edition (²). Originally published at myspiritway.org; book edition typeset 2026.",
      `Complete guidebook: [Simplified Practical Spirituality](${BASE}${FILES.full})`,
    ),
  },
  full: {
    ...shared,
    file: FILES.full,
    cover: "cover-full",
    coverWords: coverWords("The Complete Guidebook", "SPIRITUALITY"),
    partPictures: { 2: "spiritual-pilgrim" },
    imprint: imprint(
      "Complete edition. Originally published at myspiritway.org; book edition typeset 2026.",
      `Short version: [Simplified Practical Spirituality²](${BASE}${FILES.short})`,
    ),
  },
};
