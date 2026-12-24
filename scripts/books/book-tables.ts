// The hand-made part of the text model: what is dropped, what was reworded in
// August, what is a heading, a chapter or a picture caption. Every entry has a
// reason. The rules that repeat live in build-model.ts.

export interface Edit {
  /** Exact source line (trimmed) where the edit starts. */
  from: string;
  /** Exact last line of the replaced range; default: only `from`. */
  through?: string;
  /** New lines; empty = dropped. */
  to: string[];
  why: string;
}

const NAV = "web page navigation, not book text";
const WEB = "web leftover, dropped by the August decision (build_book_reference.py)";
const RETIRED = "offer or link retired in August (commit fe9ac8c); wording of today's PDF";
const TITLE = "title of the book: cover data (Book.title), not running text";
const CTA = "call to action of the page, kept as a link to the other edition";

const MAIL = "hello@kamiljan.com";
export const FULL_URL = "https://kamiljan.com/books/Simplified-Practical-Spirituality.pdf";
export const SHORT_URL = "https://kamiljan.com/books/Simplified-Practical-Spirituality-Short.pdf";

const ask = `[Ask me to teach it — ${MAIL}](mailto:${MAIL})`;
const youtube = "https://www.youtube.com/watch?v=";
const session = (id: string) => `[Watch the guided session →](${youtube}${id})`;
const tutorial = [
  `[Watch the tutorial →](${youtube}VBMs5JvAYX0)`,
  `[Practise along with the recording →](${youtube}NoXifn9o6Gc)`,
];

const faqAnswer = `No. Both editions of this guidebook are free to download and always will be. If it helped you and you want to give something back, you are welcome to tip me — entirely as you see fit. And if you would like one-to-one assistance, write to me at ${MAIL} and I will send you the prices.`;

/** "Fair Exchange Model" as it reads since August. `q` = the apostrophe of the edition. */
function fairExchange(q: string): string[] {
  return [
    "I wish to make this and all my work affordable and accessible to everyone. This guidebook is free. If it helped you and you want to give something back, that is entirely up to you.",
    "I envision a community founded on honesty and openness, which is why I leave the choice of how you can support this work entirely up to you. It's important that it must come from the good will, deeply from the heart.",
    "Below are some ways you can contribute:",
    `👉 If you${q}re interested in an offering but can${q}t afford it email me at ${MAIL}. Tell me your story, how much you can contribute, and why this offering is important to you — I${q}ll send you a special discount code.`,
    `👉 Make a financial contribution — if you would like to tip me, write to me at ${MAIL} and I will tell you how.`,
    "👉 Share this guidebook's main page with others: kamiljan.com/#beyond",
    `👉 Send a testimonial or feedback to me at ${MAIL}.`,
    `👉 Share your perspective - email me at ${MAIL} your perspective over practical spirituality, maybe there is something that is missing or could be described better in the introduced approach?`,
  ];
}

/** A line that stays and gets the links of the page under it. */
function withLinks(line: string, ...links: string[]): Edit {
  return { from: line, to: [line, ...links], why: RETIRED };
}

const DMT =
  "Powerful practice inspired by the complete 8 Limbs of Yoga. It accelerates inner evolution, fosters spontaneous insight, and helps you experience a deeper reference point.";
const WORKOUT =
  "Develop no excuses workout. For example like no-equipment home workout, calisthenics, dance or any other type of active movement. Think holistically to develop strength, bone density and cardiovascular health.";
const SHATTERED =
  "Integration of fragmented parts of the self. Ideal for shadow work, trauma processing, and creating a vision of inner wholeness and a beautiful future.";
const ONENESS =
  "Learn to feel, transform, and flow with subtle energy. Develop sensitivity to energy fields to invite balance and help you to deepen sacred sense of oneness with life.";
const MORNING =
  "For example: begin by inviting sacredness through dedicating the space and time to the Divine. Practice Modular Yoga";
const PRATYAHARA =
  "Continue with a Pratyahara practice (turning inward, such as through body scanning), then move into Dharana (deep concentration, for example, on the space between your eyebrows). From there, enter Dhyana (meditation), allowing your extended Dharana to naturally deepen into meditative absorption. You might want to set a timer on your phone for the desired length of your practice.";
const EVENING =
  "For example: invite a sense of gratitude for the day. Reflect on the quality of your experiences and journal your insights. Then practice body scanning while lying on your back. Let yourself naturally shift into sleep from this calm, inward state.";

export const SHORT_EDITS: Edit[] = [
  { from: "# The Simplified Practical Spirituality²", to: [], why: TITLE },
  { from: "Read Complete Book Here", to: [`[Read Complete Book Here](${FULL_URL})`], why: CTA },
  { from: "Ultra Short Videos Inspired by the Guidebook", to: [], why: WEB },
  { from: "Videos will be successfully added to this playlist.", to: [], why: WEB },
  { from: "Please accept cookies to access this content", to: [], why: WEB },
  { from: "## Table of Contents:", through: "Guidebook FAQ", to: [], why: NAV },
  {
    from: "Below you can find summaries and audio for each of the knowledge chapters.",
    to: ["Below you can find summaries for each of the knowledge chapters."],
    why: RETIRED,
  },
  {
    from: "Join the Community",
    through: "This work is based o n the Fair Exchange Model.",
    to: [],
    why: "newsletter form of the page and the retired Fair Exchange note",
  },
  {
    from: "1️⃣ Join the Community:",
    through:
      "Connect with others on the path. Receive additional insights, support, and learn about project updates through our newsletter and WhatsApp group. To join - use the form here.",
    to: [
      "1️⃣ Find Support Around You",
      `If you need direct help or guidance, email me at ${MAIL}. Beyond that, look for a supportive circle where you actually live — a meditation group, a sitting group, a class, or simply people walking a similar path. Practising alongside others in person carries you further than any online list can.`,
    ],
    why: RETIRED,
  },
  {
    from: "Engage regularly with structured sessions. Sessions are meant to complete the system of Practical Spirituality.",
    to: [
      `Engage regularly with structured sessions. Sessions are meant to complete the system of Practical Spirituality. Recordings for some of them are listed further on; for the rest, write to me at ${MAIL} and I will teach you.`,
    ],
    why: RETIRED,
  },
  {
    from: "Dynamic Meditation Practice DMT (Practice once a week)",
    through: "https://www.myspiritway.org/dmt",
    to: ["🙏 Dynamic Meditation Practice DMT (Practice once a week)"],
    why: RETIRED,
  },
  withLinks(DMT, ...tutorial),
  {
    from: "Formal Spiritual Practice",
    through: "https://www.myspiritway.org/sps#headline-6bda02ea",
    to: ["🙏 Formal Spiritual Practice (Practice every morning and every evening)"],
    why: RETIRED,
  },
  {
    from: "(learn more here)",
    through: `). ${PRATYAHARA}`,
    to: [`, followed by Pranayama. ${PRATYAHARA}`],
    why: RETIRED,
  },
  withLinks(EVENING, ask),
  {
    from: "Full-Body Workout (Practice at least twice a week)",
    through: "https://www.myspiritway.org/sps#text-bd10c589",
    to: ["🙏 Full-Body Workout (Practice at least twice a week)"],
    why: RETIRED,
  },
  withLinks(WORKOUT, ask),
  {
    from: "Integrate Your Shattered Self (Practice for 21 days, and then once a week)",
    through: "→ https://www.myspiritway.org/iyss",
    to: ["🙏 Integrate Your Shattered Self (Practice for 21 days, and then once a week)"],
    why: RETIRED,
  },
  withLinks(SHATTERED, session("auJ5vv1Wx_Y")),
  {
    from: "Oneness Energy Work (Practice once a week, learn to body scan every evening)",
    through: "→ https://www.youtube.com/watch?v=hNC0Y9-YDG4&t",
    to: ["🙏 Oneness Energy Work (Practice once a week, learn to body scan every evening)"],
    why: "a raw address becomes the link under the description",
  },
  withLinks(ONENESS, session("hNC0Y9-YDG4")),
  {
    from: "I wish to make this and all my work affordable and accessible to everyone. This project operates on the FAIR EXCHANGE MODEL, which means it's NOT FREE, but it's allowing you to contribute in a way that feels meaningful to you.",
    through: "Ko-Fi",
    to: fairExchange("'"),
    why: RETIRED,
  },
  {
    from: "All the offerings are NOT FREE but are based on community support and the Fair Exchange Model (click here to learn more). Which allows you to contribute in the meaningful way to you.",
    to: [faqAnswer],
    why: RETIRED,
  },
  {
    from: "Read the Complete Book",
    through: "Here",
    to: [`[Read the Complete Book Here](${FULL_URL})`],
    why: CTA,
  },
  { from: "---", to: [], why: NAV },
  { from: "_Source: https://www.myspiritway.org/sps2_", to: [], why: NAV },
];

export const FULL_EDITS: Edit[] = [
  { from: "# Simplified Practical Spirituality (Complete Version)", to: [], why: TITLE },
  { from: "Total Numbers of Unique Visitors", to: [], why: WEB },
  {
    from: "First Time Here? Read Short Version",
    to: [`[First Time Here? Read Short Version](${SHORT_URL})`],
    why: CTA,
  },
  {
    from: "This Complete Guidebook is approximately 90–100 A4 pages.",
    through: "The Short Version includes around 40–50 A4 pages, and infographics for each chapter.",
    to: [],
    why: WEB,
  },
  {
    from: "The Simplified Practical Spirituality²",
    to: [`[The Simplified Practical Spirituality²](${SHORT_URL})`],
    why: CTA,
  },
  { from: "Short Videos Inspired by the Guidebook's Content", to: [], why: WEB },
  { from: "Videos will be successfully added to this playlist.", to: [], why: WEB },
  { from: "Please accept cookies to access this content", to: [], why: WEB },
  {
    from: 'In the bottom right corner, you\'ll find an arrow "⇧" that, when clicked, brings you back to the Table of Contents.',
    to: [],
    why: WEB,
  },
  { from: "Table of Contents:", through: "Guidebook FAQ", to: [], why: NAV },
  { from: "---", to: [], why: NAV },
  {
    from: "🙏 **Dynamic Meditation Practice DMT (Practice once a week)** → <https://www.myspiritway.org/dmt>",
    to: ["🙏 Dynamic Meditation Practice DMT (Practice once a week)"],
    why: RETIRED,
  },
  withLinks(DMT, ...tutorial),
  {
    from: "🙏 **Formal Spiritual Practice (Practice every morning and every evening)** → <https://www.myspiritway.org/sps#headline-6bda02ea>",
    to: ["🙏 Formal Spiritual Practice (Practice every morning and every evening)", ask],
    why: RETIRED,
  },
  {
    from: `🙏 **Develop your own morning session.** ${MORNING} (learn more here), followed by Pranayama (for example, check out this YouTube channel). ${PRATYAHARA}`,
    to: [
      "Develop your own morning session.",
      `${MORNING}, followed by Pranayama. ${PRATYAHARA}`,
      ask,
    ],
    why: RETIRED,
  },
  {
    from: `🙏 **Develop your own evening session.** ${EVENING}`,
    to: ["Develop your own evening session.", EVENING, ask],
    why: RETIRED,
  },
  {
    from: "🙏 **Full-Body Workout (Practice at least twice a week)** → <https://www.myspiritway.org/sps#text-bd10c589>",
    to: ["🙏 Full-Body Workout (Practice at least twice a week)"],
    why: RETIRED,
  },
  withLinks(WORKOUT, ask),
  {
    from: "🙏 **Integrate Your Shattered Self (Practice for 21 days, and then once a week)** → <https://www.myspiritway.org/iyss>",
    to: ["🙏 Integrate Your Shattered Self (Practice for 21 days, and then once a week)"],
    why: RETIRED,
  },
  withLinks(SHATTERED, session("auJ5vv1Wx_Y")),
  {
    from: "🙏 **Oneness Energy Work (Practice once a week, learn to body scan every evening)** → <https://www.youtube.com/watch?v=hNC0Y9-YDG4&t>",
    to: ["🙏 Oneness Energy Work (Practice once a week, learn to body scan every evening)"],
    why: "a raw address becomes the link under the description",
  },
  withLinks(ONENESS, session("hNC0Y9-YDG4")),
  { from: "here 🔎", to: [], why: RETIRED },
  { from: "here ▶️", to: [], why: RETIRED },
  { from: "click here", through: "🔎", to: [], why: RETIRED },
  {
    from: "Micro dosing psilocybin, mix of cognitive mushrooms (Stamets Protocol – every 3rd day learn more here",
    through: "), monthly 72-hour water fast.",
    to: [
      "Micro dosing psilocybin, mix of cognitive mushrooms (Stamets Protocol – every 3rd day), monthly 72-hour water fast.",
    ],
    why: RETIRED,
  },
  {
    from: "I wish to make this and all my work affordable and accessible to everyone. This project operates on the FAIR EXCHANGE MODEL, which means it's NOT FREE, but it's allowing you to contribute in a way that feels meaningful to you.",
    through: "Ko-Fi",
    to: fairExchange("’"),
    why: RETIRED,
  },
  {
    from: "All the offerings are NOT FREE but are based on community support and the Fair Exchange Model (click here to learn more). Which allows you to contribute in the meaningful way to you.",
    to: [faqAnswer],
    why: RETIRED,
  },
  {
    from: "Elevate Your Consciousness",
    through: "Sign up now to begin your journey.",
    to: [],
    why: WEB,
  },
  { from: "_Source: https://www.myspiritway.org/sps_", to: [], why: NAV },
];

export interface ChapterSpec {
  /** The heading line in the source, without "##" and icons. */
  src: string;
  numbered: boolean;
  /** Shorter form for running heads. */
  short?: string;
  /** Id of the picture card (the plates person's short id). */
  plate?: string;
  /** Short book only: id of the same chapter in the full book. */
  full?: string;
}

const ch = (src: string, short: string, plate: string, full = ""): ChapterSpec => ({
  src,
  numbered: true,
  short,
  plate,
  ...(full ? { full } : {}),
});

export const SHORT_CHAPTERS: ChapterSpec[] = [
  ch(
    "What Is The Essence of Suffering?",
    "Suffering",
    "suffering",
    "what-is-the-essence-of-suffering",
  ),
  ch("What Is Spirituality?", "Spirituality", "spirituality", "what-is-spirituality"),
  ch("What Is Consciousness?", "Consciousness", "consciousness", "what-is-consciousness"),
  ch(
    "What Is The Evolution Of The Consciousness?",
    "Evolution of Consciousness",
    "evolution",
    "what-is-the-evolution-of-the-concioussness",
  ),
  ch(
    "What Are The Levels/Depth Of the Consciousness?",
    "Levels of Consciousness",
    "levels",
    "what-are-the-levels-depth-of-the-consciousness",
  ),
  ch("What Are The Peak Experiences?", "Peak Experiences", "peak", "what-are-the-peak-experiences"),
  ch(
    "Why Evolution of Consciousness Should Be Central To Life?",
    "Central to Life",
    "central",
    "why-evolution-of-consciousness-should-be-central-to-your-life",
  ),
  ch(
    "What Is The Complete Lasting Life Happiness?",
    "Complete Lasting Happiness",
    "happiness",
    "what-is-the-complete-lasting-life-happiness",
  ),
  ch(
    "What Is The Practical/Pragmatic Spirituality?",
    "Practical Spirituality",
    "practical",
    "what-is-the-practical-pragmatic-spirituality",
  ),
  ch("The Practical Spiritual Path", "The Path", "path", "the-practical-spiritual-path"),
  ch("Activation Sessions", "Activation Sessions", "activation", "activation-sessions"),
  ch("The Evolutionary Mindset", "Evolutionary Mindset", "mindset", "the-evolutionary-mindset"),
  ch("Always Try Your Very Best", "Your Very Best", "best", "always-try-your-very-best"),
  ch(
    "Develop Formal Spiritual Practice",
    "Formal Practice",
    "formal",
    "develop-formal-spiritual-practice",
  ),
  ch("Practice Micro-Awareness", "Micro-Awareness", "micro", "practice-micro-awareness"),
  ch("Engage in Deep Reflection", "Deep Reflection", "reflection", "practice-deep-reflection"),
  ch(
    "Develop Conscious Healthy Lifestyle",
    "Healthy Lifestyle",
    "lifestyle",
    "develop-conciouss-healthy-lifestyle",
  ),
  ch(
    "Cultivate Spiritual Sensitivity",
    "Spiritual Sensitivity",
    "sensitivity",
    "cultivate-spiritual-sensitivity",
  ),
  { src: "Fair Exchange Model", numbered: false, plate: "exchange" },
  { src: "The GuideBook's FAQ", numbered: false, short: "FAQ" },
];

export const FULL_CHAPTERS: ChapterSpec[] = [
  { src: "Preface", numbered: false, plate: "preface" },
  ch("What is the Essence of Suffering?", "Suffering", "suffering"),
  ch("What Is Spirituality?", "Spirituality", "spirituality"),
  ch("What is Consciousness?", "Consciousness", "consciousness"),
  ch("What is the Evolution of the Concioussness?", "Evolution of Consciousness", "evolution"),
  ch("What are the Levels/Depth of the Consciousness?", "Levels of Consciousness", "levels"),
  ch("What are the Peak Experiences?", "Peak Experiences", "peak"),
  ch(
    "Why Evolution of Consciousness Should be Central to Your Life?",
    "Central to Life",
    "central",
  ),
  ch("What is the Complete Lasting Life Happiness?", "Complete Lasting Happiness", "happiness"),
  ch("What is the Practical/Pragmatic Spirituality?", "Practical Spirituality", "practical"),
  ch("The Practical Spiritual Path", "The Path", "path"),
  ch("Activation Sessions", "Activation Sessions", "activation"),
  ch("The Evolutionary Mindset", "Evolutionary Mindset", "mindset"),
  ch("Always Try Your Very Best", "Your Very Best", "best"),
  ch("Develop Formal Spiritual Practice", "Formal Practice", "formal"),
  ch("Practice Micro-Awareness", "Micro-Awareness", "micro"),
  ch("Practice Deep Reflection", "Deep Reflection", "reflection"),
  ch("Develop Conciouss Healthy Lifestyle", "Healthy Lifestyle", "lifestyle"),
  ch("Cultivate Spiritual Sensitivity", "Spiritual Sensitivity", "sensitivity"),
  { src: "Fair Exchange Model", numbered: false, plate: "exchange" },
  { src: "The GuideBook's FAQ", numbered: false, short: "FAQ" },
];

/** Lines that are headings. Both editions; a line is matched exactly. */
export const H2 = new Set([
  "Key Goals and Benefits",
  "The Simplified² Practical Spirituality",
  "7 WAYS OF THE PRACTICAL SPIRITUALITY",
  "GOALS AND BENEFITS",
  "How to Navigate",
  "How We Can Meet It Differently:",
  "How We Can Meet it Differently:",
  "How to Practice It:",
  "How to Practice:",
  "From Effort to Inner Qualities:",
  'The "Holy 5" — Core Areas of Focus:',
  "Spiritual Dimension",
  "The Transformative Potential of Suffering",
  "The Nature of Spiritual Reality",
  "The Call to Spiritual Awakening",
  "The Inner Journey of Self-Discovery",
  "Transformation and Integration",
  "Living Spirituality in Daily Life",
  "A Deeper Engagement with Life",
  "Awakening Subtle Abilities",
  "The Meeting Point of Science and Spirituality",
  "Psychology and Spiritual Growth",
  "Collective Evolution and Interconnectedness",
  "Forms of Peak Experiences",
  "Who Can Experiences These States",
  "Pathways to Peak Experiences",
  "Peak Experiences as Reference Points",
  "The Characteristics of the Evolutionary Mindset and True Seeker of The Truth:",
  "How to Develop the Evolutionary Mindset",
  "25 Spiritual Virtues",
  "My Personal Spiritual Practices:",
  "Key Practical Benefits of Micro-Awareness:",
  "Step-by-Step Micro-Awareness Challenge:",
  "The Holy 5: Key Areas of Focus",
  "How the Challenge Works: A Weekly Structure",
  "The Benefits of Regular Deep Reflection",
  "How to Practice Deep Reflection",
  "What to Reflect on:",
  "What to Reflect On:",
  "5 Pillars of Longevity",
  "1. Regenerative High Quality Sleep.",
  "2. Healthy Nutritional Balanced Diet.",
  "3. Regular Daily Movement.",
  "4. Supportive Nurturing Social Connections.",
  "5. Mental Well-Being/Stress Management.",
  "Destructive Bad Habits",
]);

export const H3 = new Set([
  "Accelerate the Evolution of Consciousness",
  "Reduce Unnecessary Suffering",
  "Achieve Complete Lasting Life Happiness",
  "Mistaking Who We Really Are",
  "Desire and Craving",
  "Separation from the Divine",
  "Fighting The Constant Change",
  "Not Recognising Interconnectedness",
  "Stage 0 - The Foundation:",
  "Lower Levels - The Awakening Begins:",
  "Middle Levels - The Inner Work:",
  "Higher Levels - The Realisation:",
  "Master Level - Union with All:",
  "Thoughts",
  "Feelings",
  "Bodily Sensations",
  "Speech",
  "Behaviour",
  "Thoughts:",
  "Feelings:",
  "Bodily Sensations:",
  "Speech:",
  "Behaviour:",
  "Morning - 8 Limbs of Yoga",
  "Activation Sessions:",
  "My Personal Practice Morning:",
  "My Personal Practice Evening:",
  "Key Elements of Formal Practice:",
  "How It Works:",
  "Step by Step:",
  "Before Bed - Full Body Energy Scan",
  "Mindfulness (Noticing the immediate experience without judgment):",
  "Self-Awareness (Understanding what is happening and why):",
  "Reflection (Considering implications and quality; deciding on conscious action):",
  "My favourite exercise routine:",
  "How to Confront Destructive Habits:",
]);

/** Icon lines under a chapter's own "Thoughts"/"Feelings" subheading in full. */
export const BARE_H3_ONLY = new Set([
  "Thoughts",
  "Feelings",
  "Speech",
  "Behaviour",
  "Bodily Sensations",
]);

export interface Caption {
  from: string;
  through?: string;
  id: string;
  alt: string;
}

export const CAPTIONS: Caption[] = [
  {
    from: "Rishikesh India, 2024",
    id: "rishikesh",
    alt: "Kamil Jan on a path above a river in Rishikesh",
  },
  {
    from: 'Toronto 2023, "Symbolic Peace" sculpture by Mathew Rosenblatt and Liquid PXL. Toronto Distellery Districkt.',
    id: "toronto",
    alt: "The sculpture Symbolic Peace in Toronto",
  },
  {
    from: '"Sorrowing Old Man (At Eternity\'s Gate)" by Vincent van Gogh',
    id: "eternitys-gate",
    alt: "Painting of an old man bent in his chair, his face in his hands",
  },
  {
    from: "William Blake,",
    through: "(Digital image courtesy of the William Blake Archive.)",
    id: "ancient-of-days",
    alt: "William Blake, The Ancient of Days",
  },
  {
    from: "William Preston (1742–1818) - The Eye Of Providence",
    id: "eye-of-providence",
    alt: "Engraving of the Eye of Providence",
  },
  {
    from: "The Great Lost Labyrinth of Egypt.",
    id: "labyrinth",
    alt: "Drawing of the lost labyrinth of Egypt",
  },
  {
    from: '"Jacob\'s Dream" (William Blake)',
    id: "jacobs-dream",
    alt: "William Blake, Jacob's Dream",
  },
  { from: "Oversoul – Alex Grey", id: "oversoul", alt: "Alex Grey, Oversoul" },
  {
    from: "The Green Lion Devouring the Sun (D. Stolcius von Stolcenberg, Viridarium chymicum)",
    id: "green-lion",
    alt: "Alchemical emblem of a green lion devouring the sun",
  },
  {
    from: '"The Universe" by Lindsay Manolakos',
    id: "the-universe",
    alt: "Painting of the universe",
  },
  {
    from: "Emblem 21 (Michael Maier, Atalanta Fugiens, 1617)",
    id: "emblem-21",
    alt: "Emblem 21 from Atalanta Fugiens",
  },
  {
    from: "Festival Wibracje (Poland) - Kamil Jan Running DMT Session",
    id: "dmt-session",
    alt: "A breathing session led at Festival Wibracje",
  },
  {
    from: "Michelangelo - Creation of Adam",
    id: "creation-of-adam",
    alt: "Michelangelo, The Creation of Adam",
  },
  {
    from: "The Light in The Soul' by Chirila Corina",
    id: "light-in-the-soul",
    alt: "Chirila Corina, The Light in the Soul",
  },
  {
    from: "Wijck (follower) Alchemist Seated at a Table",
    id: "alchemist",
    alt: "An alchemist seated at a table",
  },
  {
    from: "A Scholar in his Study by Rembrandt van Rijn 1652",
    id: "scholar",
    alt: "A scholar in his study by a bright window",
  },
  {
    from: "Wanderer above the Sea of Fog, Caspar David Friedrich",
    id: "wanderer",
    alt: "A man on a rock above a sea of fog",
  },
  {
    from: "Alerce Milenario or Gran Abuelo - possibly oldest tree in the world unconfirmed estimation of 5484 years located in Alrece Costero National Park. photo by. Cristian Kovadloff / Anadolu Agency / Gettyimages.ru",
    id: "alerce",
    alt: "A very old alerce tree in a Chilean forest",
  },
  { from: "The Sun, 1909 by Edvard Munch", id: "munch-sun", alt: "Edvard Munch, The Sun" },
];
/** The part-page engraving of the full book stays a part intro, not a figure. */
export const PART_CAPTION = '"Spiritual Pilgrim", wood engraving.';

/** Pictures of the short book that have no words of their own. */
export const PICTURES_AFTER: Record<string, { id: string; alt: string }> = {
  "Accelerate the Evolution of Consciousness": {
    id: "goal-consciousness",
    alt: "A meditating figure in a column of light",
  },
  "Reduce Unnecessary Suffering": {
    id: "goal-suffering",
    alt: "Two figures, one passing warmth to the other",
  },
  "Achieve Complete Lasting Life Happiness": {
    id: "goal-happiness",
    alt: "A figure with raised arms under flowing light",
  },
};

/** Lines the web capture broke in two without any punctuation to show it. */
export const JOIN_NEXT = [
  'Consciousness is not something we "have" — it\'s what we',
  "Develop Conscious",
  "Connect with",
  "I follow",
  "Charlie Follows has really good flows, I currently practice",
  "Modula Yoga",
  "Option 1:",
  "Option 2:",
];

/** Lines that go on with the list item above them (matched by their start). */
export const CONTINUES = [
  "Here is Modular Yoga Asana",
  "Option 2:",
  "After completing a week,",
  '"What thoughts are here right now?"',
  '"What am I feeling right now?"',
  '"What is my body asking for right now?"',
  '"Are these thoughts helping me',
  '"Are my actions today helping',
  '"Is this emotion guiding me',
  "Don't judge them;",
  "Name the emotion if you can.",
  "If not, could you",
  "If needed, what small action",
  "What tiny act of care",
  "These brief moments are",
];

/** First line after a list or a reflection that is ordinary text again. */
export const STOPS = [
  "These questions",
  "The active embodiment",
  "In the end",
  "Understanding the essence of suffering naturally",
  "As we deepen our exploration",
  "To help us better understand",
  "In the next chapter",
  "Having explored the essence",
  "Now, with all the insights",
  "As you progress on the path",
  "To deepen your understanding",
];

/** Where one long line of the source starts a second item or paragraph. */
export const BREAK_BEFORE: { before: string; bullet: boolean }[] = [
  { before: "Fixed vs Growth Mindset (Carol Dweck)", bullet: true },
  // Two walls of text over 1200 characters get one paragraph break each.
  { before: "Many spiritual traditions have pointed toward this deeper", bullet: false },
  { before: "This website may contain links", bullet: false },
];

/** Lines with an icon in front that are a signature, not a list item. */
export const NOT_A_BULLET = ["With all my love, Kamil Jan"];

/** Here 🤔 is the icon of an entry in a list, not a question to the reader. */
export const THINK_AS_ICON = ["Engage in Deep Reflection"];
