/**
 * Which statements of the chat nobody has confirmed for too long. Pure, and without imports, so
 * scripts/check-chat-facts.mjs can load it with plain node.
 */
export type Checked = { name: string; checked: string };

const DAY = 86_400_000;

/** Whole days between two ISO dates (YYYY-MM-DD). */
export function daysBetween(from: string, to: string): number {
  return Math.round((Date.parse(to) - Date.parse(from)) / DAY);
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
