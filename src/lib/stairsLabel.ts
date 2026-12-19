/**
 * The name on a step of the /kurs stairs drawing (Stairs.tsx), split into at most two lines so it
 * fits inside the block. A bold name at 15-17 px in the drawing takes about 9.5 px per character,
 * so a 104 px step holds 11 characters on one line and an 86 px step holds 9.
 */
export const PX_PER_CHAR = 9.5;

export function stepNameLines(name: string, stepWidth: number): [string, string] {
  const fit = Math.floor(stepWidth / PX_PER_CHAR);
  if (name.length <= fit || !name.includes(" ")) return [name, ""];
  const words = name.split(" ");
  return [words[0], words.slice(1).join(" ")];
}
