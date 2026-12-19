// The two segmentation questions of the /kurs waitlist. Shared by the form (labels) and the server
// (validation + the values stored on the Resend contact), so a new option is one edit here.

export const GOALS = {
  praca: "praca na etacie",
  firma: "własna firma",
  prywatnie: "sprawy prywatne",
  nauka: "nauka i rozwój",
} as const;

export const LEVELS = {
  nie: "jeszcze nie używam",
  czasem: "używam czasem",
  codziennie: "używam codziennie",
} as const;

export type Goal = keyof typeof GOALS;
export type ExperienceLevel = keyof typeof LEVELS;

export function isGoal(v: unknown): v is Goal {
  return typeof v === "string" && Object.prototype.hasOwnProperty.call(GOALS, v);
}

export function isLevel(v: unknown): v is ExperienceLevel {
  return typeof v === "string" && Object.prototype.hasOwnProperty.call(LEVELS, v);
}
