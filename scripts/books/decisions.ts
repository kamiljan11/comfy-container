// Kamil Jan, 25.12.2026: "tak mozesz dopisac wszystko to co proonujesz smialo" (yes to every
// proposal on his list). The numbers are those of ksiazki/LISTA-DLA-KAMILA.md. As in slips.ts every
// line is made exactly as often as it says and can be taken back by itself; the lines before and
// after, with their pages, stand in ksiazki/ZMIANY-W-TEKSCIE.md. Spelling (9.14) is a rule, not a
// table: british.ts.
import type { Change } from "./book-tables.ts";

const yes = (point: string, before: string, after: string, times?: number): Change => ({
  before,
  after,
  note: `Kamil 25.12, point ${point}`,
  ...(times ? { times } : {}),
});

export const SHORT_DECIDED: Change[] = [
  // the title has no "The", and its "²" stands at the end
  yes(
    "9.10",
    '"The Simplified Practical Spirituality" offers',
    '"Simplified Practical Spirituality" offers',
  ),
  yes(
    "9.10",
    "a summary of The Simplified Practical Spirituality.",
    "a summary of Simplified Practical Spirituality.",
  ),
  yes(
    "2 and 9.10",
    "## The Simplified² Practical Spirituality\n(Meta Spirituality/Core Spirituality)\n",
    "## Simplified Practical Spirituality²\n",
  ),
  // names as in the complete book; the step and the chapter
  yes("9.10", "Engage in Deep Reflection", "Practice Deep Reflection", 2),
  yes("9.10", "Tune Into the Subtle:", "Cultivate Spiritual Sensitivity:"),
  yes("9.10", "Dynamic Meditation Practice DMT (", "Dynamic Meditation Technique (DMT) ("),
  yes("9.9", "across 12 areas of life)", "across 11 areas of life)"),
  // the words after the name are his, from the same list of the complete book
  yes(
    "9.12",
    "– spoken, silent, or felt\n",
    "– spoken, silent, or felt\n🔹\nChanting & Recitations\n– sacred chants, affirmations, or scriptural readings\n",
  ),
  yes("10.2", "1️⃣ Find Support Around You\n", "1️⃣ Find Support Around You:\n"),
];

/** Chapter 1 asks the same after each of its five roots; the question after the last one stays. */
const askedAgain = (what: string, next: string): Change =>
  yes(
    "9.6",
    `🤔\n✏️\nReflection\nThink about other practical ${what} that can help to address this particular root of misunderstanding.\n${next}\n`,
    `${next}\n`,
  );

export const FULL_DECIDED: Change[] = [
  yes("9.10", "[The Simplified Practical Spirituality²]", "[Simplified Practical Spirituality²]"),
  // the sign of the questions stood before this one name of the seven
  yes("9.10 and 9.15", "🤔\nEngage in Deep Reflection\n", "🔹\nPractice Deep Reflection\n"),
  yes(
    "9.7",
    "Cultivate Spiritual Sensitivity\nGOALS AND BENEFITS\n",
    "Cultivate Spiritual Sensitivity\nThe path in Chapter 10 has two more steps: the support around you, and the activation sessions.\nGOALS AND BENEFITS\n",
  ),
  yes("9.10", "**9. Tune Into the Subtle ✨**", "**9. Cultivate Spiritual Sensitivity ✨**"),
  yes("9.10", "Dynamic Meditation Practice DMT (", "Dynamic Meditation Technique (DMT) ("),
  yes(
    "9.1",
    "You are welcome to print and use it in any way that will be helpful.",
    "You are welcome to print it for yourself.",
  ),
  askedAgain("ways", "Desire and Craving"),
  askedAgain("ways", "Separation from the Divine"),
  askedAgain("approaches", "Fighting The Constant Change"),
  askedAgain("approaches", "Not Recognising Interconnectedness"),
  yes(
    "9.3",
    "while gazing out a window, when driving a car, or during",
    "while gazing out a window, or during",
  ),
  yes(
    "9.5",
    "to strengthen spiritual connection and awareness.\n",
    "to strengthen spiritual connection and awareness.\nIf you have ever had a psychosis, talk to a doctor before you try the stronger practices.\n",
  ),
  yes("9.11", "nicheness of activities we engage.", "nuances of the activities we engage in."),
  yes(
    "9.11",
    "identify when we don't prolong the wake up time due to laziness.",
    "notice when we stay in bed only out of laziness.",
  ),
  yes("9.11", "more sharpened for unhealthy food.", "more sensitive to unhealthy food."),
  // "if" goes with the words it belonged to
  yes(
    "9.11",
    "which if with enough attention can be turned as practical roots into",
    "which with enough attention can become practical roots into",
  ),
  yes(
    "9.11",
    "their presence will enforce the evolution",
    "their presence will reinforce the evolution",
  ),
  // pillar 5 (stress) asked the question of pillar 4 (friends) again
  yes(
    "2",
    "support your evolution of consciousness.\n🤔Reflection\nRemind yourself of a time when you really enjoyed time with people close to you. How did it feel?\n",
    "support your evolution of consciousness.\n🤔Reflection\nRemind yourself of a time when you felt very stressed. How did it affect you?\n",
  ),
  yes(
    "10.1",
    "\nFeelings\n🔹\nMindfulness (Noticing):",
    "\nFeelings:\n🔹\nMindfulness (Noticing):",
  ),
];

/** 9.8: the five areas come one by one in the order in which the chapter names them. This is done
 *  before the table above, so the second name has no colon yet (10.1). */
export const HOLY_5 = ["Thoughts:", "Feelings", "Bodily Sensations:", "Speech:", "Behaviour:"];
const HOLY_5_OPENS = "The Holy 5: Key Areas of Focus";
const HOLY_5_ENDS = "How the Challenge Works: A Weekly Structure";

/** The same lines, each area as a whole in its place. Stops when an area is missing or comes twice. */
export function inNamedOrder(lines: string[]): string[] {
  const from = lines.indexOf(HOLY_5_OPENS);
  const to = lines.indexOf(HOLY_5_ENDS);
  const starts = HOLY_5.map((name) => {
    const at = lines.indexOf(name, from);
    if (from < 0 || at < from || at > to || lines.slice(at + 1, to).includes(name))
      throw new Error(`the Holy 5 have no single place for ${name}`);
    return at;
  });
  const first = Math.min(...starts);
  const areas = starts.flatMap((at) => {
    const next = Math.min(to, ...starts.filter((s) => s > at));
    return lines.slice(at, next);
  });
  return [...lines.slice(0, first), ...areas, ...lines.slice(to)];
}
