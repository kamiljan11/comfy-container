/**
 * Which statements of the chat nobody has confirmed for too long. Pure, and without imports, so
 * scripts/check-chat-facts.mjs can load it with plain node.
 */
export type Checked = { name: string; checked: string };

const DAY = 86_400_000;

/** A day that exists, written as YYYY-MM-DD. Date.parse alone would move 2027-02-30 to March. */
export function isDay(text: string): boolean {
  const date = new Date(`${text}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === text;
}

/** Whole days between two days; NaN when one of them does not exist. */
export function daysBetween(from: string, to: string): number {
  return isDay(from) && isDay(to) ? Math.round((Date.parse(to) - Date.parse(from)) / DAY) : NaN;
}

/** One plain sentence per statement older than `maxDays`, or dated in the future or not at all. */
export function staleMessages(items: Checked[], today: string, maxDays: number): string[] {
  return items.flatMap(({ name, checked }) => {
    const age = daysBetween(checked, today);
    if (Number.isNaN(age)) return [`"${name}" has no valid "checked" date (${checked}).`];
    if (age < 0) return [`"${name}" says it was checked on ${checked}, which is in the future.`];
    if (age <= maxDays) return [];
    return [
      `"${name}" was last checked on ${checked}, ${String(age)} days ago (limit ${String(maxDays)}). Hold it against its source, then correct it or set "checked" to today.`,
    ];
  });
}
