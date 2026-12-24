// Round three, 24.12.2026. Kamil Jan: "niech agenci autonomicznie ulepszaja sobie all" (small slips
// may be corrected without asking), "ok usun" (p. 209), "lepiej dac ostrzezenie" (p. 178), "nie
// musimy pisac ze zawsze bedzie darmowa". A slip is a missing word or letter, or a sentence that
// speaks of the web page the text once was. What would add or take away a thought is not here: it
// stands on his list (ksiazki/LISTA-DLA-KAMILA.md). Every line is made exactly as often as it says,
// can be taken back by itself, and is copied with its page to ksiazki/ZMIANY-W-TEKSCIE.md.
import type { Change } from "./book-tables.ts";

const slip = (before: string, after: string, note?: string, times?: number): Change => ({
  before,
  after,
  ...(note ? { note } : {}),
  ...(times ? { times } : {}),
});

const DECIDED = "his decision of 24.12.2026";
const WEB = "speaks of the web page; the reader holds a book";
const GONE = "a sign or a thing that no longer exists";

const BOTH: Change[] = [
  // his decision: not "always free"; what is true today ("free to download") stays
  slip("are free to download and always will be.", "are free to download.", DECIDED),
  // the disclaimer
  slip(
    "The content provided on this website, including all information, services, resources, live stream videos, images, and materials provided in newsletters, is offered",
    "The content provided in this book, including all information, services, resources, videos, images, and materials, is offered",
    `${WEB}; no newsletter and no live streams any more`,
  ),
  slip(
    "any information or techniques from this website.",
    "any information or techniques from this book.",
    WEB,
  ),
  slip("This website may contain links", "This book may contain links", WEB),
  slip(
    "By using this website and subscribing to our newsletters, you acknowledge",
    "By using this book, you acknowledge",
    `${WEB}; no newsletter any more`,
  ),
  slip(
    "refrain from using this website and our services",
    "refrain from using this book and our services",
    WEB,
  ),
  // Fair Exchange Model and FAQ
  slip(
    "It's important that it must come from the good will,",
    "It's important that it comes from good will,",
  ),
  slip(
    "your perspective over practical spirituality,",
    "your perspective on practical spirituality,",
  ),
  slip(
    "It also encourages contribute positively",
    "It also encourages them to contribute positively",
  ),
  slip(
    "It clarifies from the beginning, that it's rather lifelong journey.",
    "It clarifies from the beginning that it's rather a lifelong journey.",
  ),
  slip("Is this accessible guide for everyone?", "Is this an accessible guide for everyone?"),
  slip(
    "for those new as well as considered as advanced to personal and spiritual development",
    "for those new to, as well as those considered advanced in, personal and spiritual development",
  ),
  // chapter 11
  slip("Below you can find complete list of", "Below you can find the complete list of"),
  slip(
    "Develop no excuses workout. For example like no-equipment home workout,",
    "Develop a no-excuses workout. For example, a no-equipment home workout,",
  ),
  slip(
    "help you to deepen sacred sense of oneness",
    "help you to deepen a sacred sense of oneness",
  ),
];

export const SHORT_SLIPS: Change[] = [
  ...BOTH,
  slip("can't afford it email me", "can't afford it, email me"),
  slip(
    "you can click the button at the end of each section to access its full corresponding chapter.",
    "you can follow the link at the end of each section to access its full corresponding chapter.\nWhen you see 🤔, pause reading for a moment and think deeply, open up for answers that may arise.",
    `${GONE}: a button; and the sentence of the complete book that explains the sign before the questions (his list, 7.4)`,
  ),
  slip("Rishikesh India, 2024", "Rishikesh, India, 2024"),
  slip("in greater details)", "in greater detail)", undefined, 2),
  slip("that felt deeply /profoundly alive", "that felt deeply/profoundly alive"),
  slip("your focus into it's growth", "your focus into its growth"),
  slip("In the end this model is", "In the end, this model is"),
  slip("In the end the complete happiness", "In the end, the complete happiness"),
  slip(
    "wherever I am or hold to what's old and bringing suffering?",
    "wherever I am, or do I hold on to what's old and brings suffering?",
  ),
  slip(
    "(Try exercise which will help you to reflect",
    "(Try an exercise which will help you to reflect",
  ),
  slip("through healthy way of living,", "through a healthy way of living,"),
  slip(
    "Actively engage in myriad of different approaches, and that can help you to tune more easily into spiritual in daily life.",
    "Actively engage in a myriad of different approaches, and that can help you to tune more easily into the spiritual in daily life.",
  ),
  slip(
    "Develop sensitivity to energy fields to invite balance and help you to deepen a sacred sense of oneness with life.\n[Watch the guided session →](https://www.youtube.com/watch?v=hNC0Y9-YDG4)",
    "Develop sensitivity to energy fields to invite balance and help you to deepen a sacred sense of oneness with life.\n[Watch the guided session →](https://www.youtube.com/watch?v=hNC0Y9-YDG4)\nRead this chapter in the complete guidebook",
    "the only chapter without its link to the complete guidebook; same words as in chapters 9 and 10",
  ),
  slip(
    "in overriding current mindset automatic responses",
    "in overriding your current mindset's automatic responses",
  ),
  slip("Set daily an intentions.", "Set daily intentions."),
  slip("Each morning promise to yourself:", "Each morning promise yourself:"),
  slip(
    "connect and remind about your morning intention",
    "connect and remind you of your morning intention",
  ),
  slip("Connect with\nAccountability Partner.", "Connect with an Accountability Partner."),
  slip("Share your commitment and having meaningful", "Share your commitment and have meaningful"),
  slip("show up as a by product of", "show up as a by-product of"),
  slip("Deeply spiritual person lives", "A deeply spiritual person lives"),
  slip("across different schools of thoughts.", "across different schools of thought."),
  slip("speak, act, react, make choices.", "speak, act, react, and make choices."),
  slip(
    "By caring holisticaly for mind body and spirit,",
    "By caring holistically for mind, body, and spirit,",
  ),
  slip("is part of spiritual path;", "is part of the spiritual path;"),
  slip("with low self control then cut back", "with low self-control, then cut back"),
  slip("How can I increase quality of each", "How can I increase the quality of each"),
  slip("Don't push yourself like maniac.", "Don't push yourself like a maniac."),
  slip("You pursue healthy lifestyle so", "You pursue a healthy lifestyle so"),
  slip("something you do once it's something", "something you do once; it's something"),
  slip(
    "about different way to take care about each pillar",
    "about different ways to take care of each pillar",
  ),
  slip("(get the comprehensive list", "(Get the comprehensive list"),
  slip(
    "you are invited to explore and through this journey, you'll uncover",
    "you are invited to explore, and through this journey you'll uncover",
  ),
];

const ASK = "[Ask me to teach it — hello@kamiljan.com](mailto:hello@kamiljan.com)";

export const FULL_SLIPS: Change[] = [
  ...BOTH,
  slip("can’t afford it email me", "can’t afford it, email me"),
  // his decision
  slip(
    "by using resources (as you mentioned, AI tools can help generate an astrological chart based on your birth information) to understand",
    "by using resources to understand",
    DECIDED,
  ),
  // the web page inside the book
  slip("offered practical ways how to get there.", "offered practical ways to get there."),
  slip(
    '"THE SIMPLIFIED PRACTICAL SPIRITUALITY"\nlast edit. July 2025 Kamil Jan\n',
    "",
    "signature and date of the web page; the edition and its date stand in the imprint",
  ),
  slip(
    "Each chapter title starts with a concise definition or summary to help you quickly grasp the topic. It will be marked with sign of ▶️ for video content and 🔎 for written content.\n",
    "",
    `${GONE}: no chapter title carries such a sign (his list, 7.2)`,
  ),
  slip(
    "chosen to support your individual research.\n",
    "chosen to support your individual research. Some are marked with ▶️ for video content and 🔎 for written content.\n",
    "what is left of the sentence above: the two signs do stand beside links",
  ),
  slip("pause reading for moment and think", "pause reading for a moment and think"),
  slip(
    "It's recommended first bookmarking this website or adding it to your shortcuts or desktop for easy access. The entire content here is roughly 80-90 A4 pages, and you are welcome to print",
    "You are welcome to print",
    WEB,
  ),
  slip(
    "credit to the author and this website.\nI will do my best to keep the web address unchanged.\n",
    "credit to the author and this book.\n",
    `${WEB}; the address was that of the web page`,
  ),
  slip("Then, return to this website regularly", "Then, return to this book regularly", WEB),
  // chapter 1
  slip("by addressing it's roots early on", "by addressing its roots early on"),
  slip("shared experience of human kind.", "shared experience of humankind."),
  slip(
    "Practical ways addressing this root of misunderstanding involves practices",
    "Practical ways addressing this root of misunderstanding involve practices",
  ),
  slip("about other practical that can help", "about other practical ways that can help"),
  slip(
    "the Divine, the cosmos, nature, or a shared human story can lead",
    "the Divine, the cosmos, nature, or a shared human story—can lead",
  ),
  slip(
    "As many traditions suggest that clinging to a fixed self",
    "Many traditions suggest that clinging to a fixed self",
  ),
  slip(
    "fellow travellers in the human experience\n",
    "fellow travellers in the human experience.\n",
  ),
  // chapter 2
  slip(
    "can fully capture an essence of spirituality",
    "can fully capture the essence of spirituality",
  ),
  slip("or fear-based behaviours become easier", "or fear-based behaviours—become easier"),
  slip("beyond auto pilot responses", "beyond autopilot responses"),
  slip(
    "the deeper purpose of spiritual path and it's practical implications on daily experience",
    "the deeper purpose of the spiritual path and its practical implications for daily experience",
  ),
  slip("a much greater unfolding one that holds", "a much greater unfolding—one that holds"),
  // chapter 5
  slip("(ability to see big picture)", "(ability to see the big picture)"),
  slip("remains still possible", "still remains possible"),
  slip("\\*This simplified model", "This simplified model", "a star without its second star"),
  slip("find yourself on that journey?", "find yourself on that journey."),
  slip("operate on higher level in comparison", "operate on a higher level in comparison"),
  // chapter 6
  slip("offer temporary often intensive glimpses", "offer temporary, often intensive glimpses"),
  slip("that can describe this are;", "that can describe this are:"),
  slip("when you became part of something", "when you become part of something"),
  slip(
    "not just to chase repeatedly peak experiences",
    "not just to repeatedly chase peak experiences",
  ),
  slip("But as mentioned these revelations", "But, as mentioned, these revelations"),
  slip("Did you experience peak experience", "Did you experience a peak experience"),
  // chapters 7 to 10
  slip("allowing to develop the capacity", "allowing you to develop the capacity"),
  slip("This happiness it's important to distinguish", "It's important to distinguish"),
  slip("and to living its truth", "and living its truth"),
  slip("making it a living, part of", "making it a living part of"),
  slip(
    "or in other words How-To of the Practical",
    "or, in other words, the How-To of the Practical",
  ),
  slip("to experiment them in your own life", "to experiment with them in your own life"),
  slip("spend a considerate amount of time", "spend a considerable amount of time"),
  slip(
    "instead of relaying solely on knowledge collection. That's where majority will temporary drop",
    "instead of relying solely on knowledge collection. That's where the majority will temporarily drop",
  ),
  slip("your ego and mind be aware of", "your ego and mind; be aware of"),
  // chapter 11: the same line three times in one session, once is left (his list, 7.6)
  slip(
    `(Practice every morning and every evening)\n${ASK}\n`,
    "(Practice every morning and every evening)\n",
    "the same line three times in one session; the one at its end stays (his list, 7.6)",
  ),
  slip(`length of your practice.\n${ASK}\n`, "length of your practice.\n", "as above"),
  // chapters 12 and 13
  slip("as are not satisfied just with", "as they are not satisfied just with"),
  slip("Here are ways how you can further support it", "Here are ways you can further support it"),
  slip("The Light in The Soul' by Chirila Corina", "'The Light in The Soul' by Chirila Corina"),
  slip("Think about like when learning", "Think about when learning"),
  slip(
    "The key to apply this principle is to simply remember about it,",
    "The key to applying this principle is to simply remember it,",
  ),
  slip("setting a gentle phone alarms", "setting gentle phone alarms"),
  // chapter 14
  slip("but also evolving providing a framework", "but also evolving, providing a framework"),
  slip(
    "spiritual practice even a simple one can create",
    "spiritual practice, even a simple one, can create",
  ),
  slip(
    "which I found by itself a complete spiritual system, path of",
    "which I found to be by itself a complete spiritual system, a path of",
  ),
  slip("8 limbs extends beyond", "The 8 limbs extend beyond"),
  slip("Satya -truthfulness", "Satya - truthfulness"),
  slip("Brahmacharia - moderation", "Brahmacharya - moderation"),
  slip(
    "Santosha - contentment , Tapas - austerity , Swadyaya - self-study, Iswara Pradihana",
    "Santosha - contentment, Tapas - austerity, Swadhyaya - self-study, Iswara Pranidhana",
  ),
  slip(
    "Set up right intention for that can be also later taken into the coming day.",
    "Set up the right intention, one that can also be taken later into the coming day.",
  ),
  slip(
    "Prepare body for prolonged sit in comfortable, stillness.",
    "Prepare the body for a prolonged sit in comfortable stillness.",
  ),
  slip("I currently practice\nModula Yoga\n", "I currently practice\nModular Yoga\n"),
  slip(
    "As we mind will constantly try to seek for distraction",
    "As the mind will constantly try to seek distraction",
  ),
  slip("which include intensive inhalations", "which includes intensive inhalations"),
  // chapter 15
  slip("over potential automatic respond.", "over potential automatic responses."),
  slip("intentions, and improving the quality", "intentions, improving the quality"),
  slip(
    "If space allows you can do it immediately however, often there won't be enough space for this deeper processing during immediate mindful check-ins therefore, at the end",
    "If space allows, you can do it immediately; however, often there won't be enough space for this deeper processing during immediate mindful check-ins. Therefore, at the end",
  ),
  slip("help you to develop habit of being", "help you to develop the habit of being"),
  slip(
    "to reflect how elements interact with one another for example",
    "to reflect on how elements interact with one another, for example",
  ),
  slip("and find out way how you can remind", "and find out ways you can remind"),
  slip("dive deeper into essence of each", "dive deeper into the essence of each"),
  // chapter 16
  slip("and we forgot often to take", "and we often forget to take"),
  slip("Also as I realised many", "Also, as I realised, many"),
  slip("to face with uncomfortable truths", "to face uncomfortable truths"),
  slip(
    "significant life questions. You develop the depth",
    "significant life questions, you develop the depth",
  ),
  slip(
    "ways how to effectively align with them, leading to more conscious",
    "ways to effectively align with them, leading to a more conscious",
  ),
  slip(
    "you are offered example list of the reflections.",
    "you are offered an example list of reflections.",
  ),
  slip("Deep Reflection it's one of", "Deep Reflection is one of"),
  // chapter 17
  slip(
    "You can get inspired and to help you develop your own conscious lifestyle by reading more about:",
    "You can get inspired and develop your own conscious lifestyle by reading more about:",
  ),
  slip(
    "follow most of them well done. There is always a space for improvement\n",
    "follow most of them, well done. There is always space for improvement.\n",
  ),
  slip("one of those elements it's not well", "one of those elements is not well"),
  slip("Also pillars below for those", "Also, the pillars below, for those"),
  slip("wake up same time daily", "wake up at the same time daily"),
  slip(
    "suggest even longer time, observe your body signals. If empty or full stomach disturbs the ease to fall asleep.",
    "suggest an even longer time; observe your body signals, whether an empty or full stomach disturbs the ease of falling asleep.",
  ),
  slip("keep track on the difference", "keep track of the difference", undefined, 5),
  slip("when you over eaten, or ate", "when you overate, or ate"),
  slip("Eliminate Processed Junk -\n", "Eliminate Processed Junk.\n"),
  slip("Be aware of products market ECO", "Be aware of products marketed as ECO"),
  slip("to analyse product based one photo", "to analyse a product based on one photo"),
  slip("find out about what are Microgreens [here]", "find out what Microgreens are [here]"),
  slip("Don't play guess game.", "Don't play a guessing game."),
  slip("And also makes the body", "It also makes the body"),
  slip("Micro dosing psilocybin", "Microdosing psilocybin"),
  slip("move your body for long time", "move your body for a long time"),
  slip("If I do it on gym,", "If I do it at the gym,"),
  slip("with close people to you", "with people close to you", undefined, 2),
  slip(
    "the ways how you can transform them or quite them",
    "the ways you can transform them or quit them",
  ),
  // chapter 18
  slip("develop sensitivity for spiritual.", "develop sensitivity for the spiritual."),
  slip(
    'such as warm feel which can mean "yes" and "no" as tension. That can help you to gain more broader insights',
    'such as a warm feeling, which can mean "yes", and tension, which can mean "no". That can help you to gain broader insights',
  ),
  slip("consider using pendulum or cards", "consider using a pendulum or cards"),
  slip("This practice seem to be", "This practice seems to be"),
  slip("to elevate ones life", "to elevate one's life"),
  slip("to feel really ground and air on", "to really feel the ground and the air on"),
  slip("Don't seek answers on internet seek them", "Don't seek answers on the internet, seek them"),
  slip("you need to let go pride", "you need to let go of pride"),
  slip(
    "everything that you consume it's storage in your brain even though",
    "everything that you consume is stored in your brain, even though",
  ),
  slip("For extensive list of Festivals", "For an extensive list of Festivals"),
  slip(
    "[For extensive list of Eco Villages](https://ecovillage.org/ecovillages/)",
    "For an extensive list of Eco Villages [click here](https://ecovillage.org/ecovillages/)",
    "the sentence was cut in August; it ends again like the one before it",
  ),
  slip("that you feel drawn into you.", "that you feel drawn to."),
  slip("to turn into the subtle.", "to tune into the subtle."),
];

/** A warning that stands beside an advice which can harm. Our words in the calm voice of the book, not
 *  the author's: the sources are in ksiazki/runda3-poprawki-slowa.md. */
export interface Note {
  /** Heading of the chapter in the source (ChapterSpec.src). */
  chapter: string;
  /** Words of the block that the note follows; inside a session the note stays in the session. */
  after: string;
  /** The advice is one item of a list: the item itself sends to the note, which stands under the list
   *  and may fall on the next page. */
  item?: true;
  title: string;
  text: string[];
}

export const READ_NOTE = "Please read the note below this list first.";

const BREATH = {
  title: "Before you practise strong breathing",
  text: [
    "Fast, deep breathing and holding your breath can make you dizzy, and sometimes people faint. Sit or lie down in a safe place. Never do it in or near water, or while driving.",
    "If you are pregnant, or if you have heart disease, high blood pressure or epilepsy, or have ever had a stroke or a psychosis, do not practise it unless your doctor agrees. If you feel unwell, stop and let your breath return to normal.",
  ],
};
const BREATH_AGAIN = {
  title: "Strong breathing is not for everyone",
  text: [
    "Never practise it in or near water, or while driving. If you are pregnant, or have heart disease, high blood pressure or epilepsy, ask a doctor first. The note in Chapter 11, Activation Sessions, says more.",
  ],
};
const OLD_PAIN = {
  title: "If old pain comes up",
  text: [
    "This session does not replace therapy or medical treatment. If you live with trauma, depression or another mental illness, talk to your doctor or therapist before you begin, and do not stop your medicines on your own. If it becomes too much, stop and ask for help.",
  ],
};

export const SHORT_NOTES: Note[] = [
  { chapter: "Activation Sessions", after: "Powerful practice inspired by", ...BREATH },
  { chapter: "Activation Sessions", after: "Integration of fragmented parts", ...OLD_PAIN },
  {
    chapter: "Develop Formal Spiritual Practice",
    after: "Settle into stillness and practice controlled breathing",
    item: true,
    ...BREATH_AGAIN,
  },
];

export const FULL_NOTES: Note[] = [
  {
    chapter: "What are the Peak Experiences?",
    after: "Psychedelics are well-documented",
    item: true,
    title: "Not every way on this list is for everyone",
    text: [
      "Psychedelics are against the law in many countries. They can be dangerous for anyone who has, or has in the family, a psychotic illness or bipolar disorder, for people with serious heart disease, during pregnancy, and together with some medicines, lithium among them.",
      "Strong breathing and long silence or darkness can also be too much. If you have ever had a serious mental illness, talk to a doctor first. The note in Chapter 11, Activation Sessions, says who should not practise strong breathing.",
    ],
  },
  { chapter: "Activation Sessions", after: "Powerful practice inspired by", ...BREATH },
  { chapter: "Activation Sessions", after: "Integration of fragmented parts", ...OLD_PAIN },
  {
    chapter: "Develop Formal Spiritual Practice",
    after: "Settle into stillness (floor or chair)",
    item: true,
    ...BREATH_AGAIN,
  },
  {
    chapter: "Practice Deep Reflection",
    after: "Allow your mind the freedom to explore ideas",
    item: true,
    title: "When you drive",
    text: [
      "Keep your mind on the road. Deep thinking can wait for a walk, a window or a parked car.",
    ],
  },
  {
    chapter: "Develop Conciouss Healthy Lifestyle",
    after: "Explore strategic and data-driven fasting protocols",
    item: true,
    title: "Fasting is not for everyone",
    text: [
      "Do not fast, and do not cut your food sharply, if you are pregnant or breastfeeding, under 18, underweight, or have ever had an eating disorder. If you have diabetes or another illness, or take any medicines, ask your doctor first, and do not change your medicines on your own.",
    ],
  },
  {
    chapter: "Develop Conciouss Healthy Lifestyle",
    after: "Microdosing psilocybin",
    item: true,
    title: "Please read this before you copy it",
    text: [
      "This is a personal routine, not advice. Psilocybin is against the law in many countries, whatever the amount, and it is not clear whether small amounts are safe or do any good. It can be dangerous for anyone who has, or has in the family, a psychotic illness or bipolar disorder, for people with serious heart disease, during pregnancy, and together with some medicines, lithium among them. Mind-altering drugs also stand among the destructive habits at the end of this chapter.",
      "Three days on water alone can make you seriously ill. Do it only under the care of a doctor, and not at all if you are pregnant or breastfeeding, under 18, underweight, have diabetes, heart or kidney disease, or have ever had an eating disorder. If you feel faint or confused, or your heart beats unevenly, stop and get medical help at once.",
    ],
  },
  {
    chapter: "Develop Conciouss Healthy Lifestyle",
    after: "Understand what prompts your bad habits",
    title: "Do not stop everything at once",
    text: [
      "If you drink a lot of alcohol every day, or have taken sleeping pills or tranquillisers for a long time, do not stop suddenly. The withdrawal can be dangerous. Ask a doctor how to do it safely.",
    ],
  },
];
