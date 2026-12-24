// Which words of the old slides a chapter opener of the short book still shows.
// The slides summed up their chapter; set as text, much of that stood twice: on the opener
// and again on the next pages. A block that the chapter itself carries is left out here, so
// every word is read once. A block is named by its title (a list) or by its first words.
// A block with one item or more that stands nowhere else in the chapter stays whole.
const SAME_LIST = "the chapter has the same list, each item with its text";

export const PLATE_DROPS = {
  practical: [
    ["Practical spirituality is about", "the chapter opens with the same sentence"],
    ["Core Principles of Practical Spirituality:", "the same eight principles are the chapter"],
  ],
  path: [["HOW TO WALK IT", "the steps of the chapter, each with its text"]],
  mindset: [
    ["HOW TO PRACTICE", SAME_LIST],
    ["CORE QUALITIES", "the same ten pairs stand in the chapter"],
  ],
  best: [
    ["HOW TO PRACTICE IT", SAME_LIST],
    ["CORE QUALITIES", "all 22 are among the 25 virtues listed in the chapter"],
  ],
  micro: [
    ["HOW TO PRACTICE", "the three capacities are explained under »How It Works«"],
    ["THE HOLY 5", "the five areas are the five subheadings of the chapter"],
    ["Choose one element per week.", "»A Weekly Practice Flow« and the tips say the same"],
  ],
  reflection: [
    ["HOW TO PRACTICE", SAME_LIST],
    ["AREAS OF REFLECTION", "the same ten themes are the questions of the chapter"],
  ],
  lifestyle: [
    ["Conscious Healthy Lifestyle means", "the chapter opens with the same sentence"],
    ["5 PILLARS OF LONGEVITY", SAME_LIST],
    ["REFLECTION", "the same four questions close the chapter"],
  ],
  sensitivity: [["Actively explore various", "the chapter opens with the same sentence"]],
};

const nameOf = (b) => (b.kind === "list" ? (b.title ?? b.items[0]?.text ?? "") : (b.text ?? ""));

function matches(block, name) {
  const own = nameOf(block);
  return block.kind === "list" && block.title ? own === name : own.startsWith(name);
}

/** The blocks an opener shows, and the names in the table that matched nothing. */
export function shownBlocks(id, blocks) {
  const drops = PLATE_DROPS[id] ?? [];
  const used = new Set();
  const shown = blocks.filter((b) => {
    // The first block of that name goes; a second one of the same name is another block.
    const at = drops.findIndex(([name], i) => !used.has(i) && matches(b, name));
    if (at < 0) return true;
    used.add(at);
    return false;
  });
  const unmatched = drops.filter((_, i) => !used.has(i)).map(([name]) => `${id}: ${name}`);
  return { shown, unmatched };
}
