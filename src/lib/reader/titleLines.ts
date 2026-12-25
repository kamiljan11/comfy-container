/** Letters of a chapter title that fit on one line beside its drawing (42rem in reader.css). */
const ONE_LINE = 36;

/** The lines of a chapter title on a computer: one, or two as even as the words allow. */
export function titleLines(title: string): string[] {
  const words = title.split(" ");
  if (title.length <= ONE_LINE || words.length < 2) return [title];
  const halves = words
    .slice(1)
    .map((_, i) => [words.slice(0, i + 1).join(" "), words.slice(i + 1).join(" ")]);
  const longer = (lines: string[]) => Math.max(...lines.map((l) => l.length));
  return halves.reduce((a, b) => (longer(b) < longer(a) ? b : a));
}
