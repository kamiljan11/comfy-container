/**
 * Which release of the public repository (coding-higher-mind) /claude speaks about. When a new one is
 * out there (its README and CHANGELOG name it), change PUBLIC_VERSION: the version line, the counts, the
 * strip of releases, the short answers and the description for search engines follow. The version has to
 * stand in RELEASES first. `node scripts/check-higher-mind.mjs` compares the page with the repository.
 */
const RELEASES = {
  "1.11.0": {
    /** Days since 1.0.0 (12 September 2026), as on the strip of releases. */
    day: 86,
    releases: 18,
    count: { pl: "Osiemnaście", en: "Eighteen" },
    date: { pl: "7 grudnia 2026", en: "December 7, 2026" },
  },
  "1.12.0": {
    day: 97,
    releases: 19,
    count: { pl: "Dziewiętnaście", en: "Nineteen" },
    date: { pl: "18 grudnia 2026", en: "December 18, 2026" },
  },
} as const;

export const PUBLIC_VERSION: keyof typeof RELEASES = "1.11.0";

const current = RELEASES[PUBLIC_VERSION];

/** `days` counts the first and the last day. */
export const RELEASE = { version: PUBLIC_VERSION, ...current, days: current.day + 1 };

/** False for a release prepared here that the public repository has not announced yet. */
export const isReleased = ({ day }: { day: number }): boolean => day <= current.day;
