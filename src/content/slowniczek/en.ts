import type { Texts } from "./texts";

/**
 * English copy of /slowniczek, the same shape as pl.ts (the type fails the build when a text is
 * missing). The e-mail field and the consent are not shown in English (SuggestForm.tsx says why), so
 * emailLabel, emailHint, consentText and the e-mail errors are here only to keep the shape; they
 * become live when the server records the language of a consent.
 */

const s = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export const EN: Texts = {
  lang: "en",
  title: "The EJ AJ Dictionary",
  hero: {
    h1: "The EJ AJ Dictionary",
    sub: "Hard AI and IT words in plain English",
    plain:
      "Every entry is written in plain language, without jargon, so that a person outside IT can follow it. Nothing is dumbed down: the technical meaning stays true. “EJ AJ” is how “AI” sounds when you say it in Polish.",
    lead: "Professionals talk to AI in fewer words and get more out of it. Not because they know tricks. They know the words.",
    more: "Once you know what a hallucination is, you add “give me the source” to your question. Once you know what an MVP is, you ask for three features instead of a hundred. One word changes the prompt, and the prompt changes the result. Every entry shows two prompts side by side: the one most people write and the one a professional would write. Copy the better one and paste it into your chat.",
    series:
      "The dictionary keeps growing. I add new words, including the ones you suggest in the form at the bottom of the page. Short videos (in Polish) will join the entries soon.",
    followBefore: "Follow ",
    followLink: "the Kamil Jan channel on YouTube",
    followAfter: " to keep up with the series.",
  },
  ui: {
    dayLabel: "Word of the day",
    englishShort: "Eng.",
    alsoCalled: "also:",
    randomLabel: "Random word",
    volume: "Volume I",
    levelShort: (n) => `Lv${n}`,
    lettersNav: "Letters",
    categoriesNav: "Sections of the dictionary",
    results: "Search results",
    allCategories: "← All sections",
    pagerNav: "Neighboring entries",
    random: "Draw a word",
    drawFrom: "Draw from sections:",
    drawNone: "Tick at least one section.",
    open: "Open the entry",
    searchLabel: "Search for a word",
    searchPlaceholder: "e.g. hallucination, API, cache",
    all: "All",
    levelLabel: "Level",
    azLabel: "All words",
    count: (n) => s(n, "entry", "entries"),
    empty: "That word is not here yet. Suggest it below and it may join the dictionary.",
    whyLabel: "Why it is worth knowing",
    whyAiLabel: "Why it matters when you work with AI",
    weak: "Weak",
    better: "Better",
    copy: "Copy",
    copied: "Copied",
    copyFailed: "Select the text and copy it by hand",
    deeperLabel: "Deeper",
    relatedLabel: "Related",
    sourceLabel: "Source",
    filmLabel: "Watch the episode",
    back: "All words",
    reportError: "Report a mistake in this entry",
    originalShort: "Polish:",
    ownSource: "The EJ AJ Dictionary, own definition",
    offline: "You are offline. The dictionary keeps working from the saved copy.",
    install: "Install the dictionary",
    installHint:
      "On a phone or a computer, no app store needed. It also works without the internet.",
    installMenu:
      "On an Android phone: open the browser menu (three dots) and choose “Install app” or “Add to Home screen”. On a computer: in Chrome, Edge or Brave click the install icon at the end of the address bar; in Safari on a Mac choose File, then “Add to Dock”. Using Firefox? Open this page in one of those browsers. If the dictionary icon is already on your screen, open it from there.",
    installIos:
      "On iPhone and iPad: open this page in Safari, tap Share (the square with an arrow pointing up), then “Add to Home Screen”.",
  },
  levels: {
    title: "Levels",
    1: "Level 1, chat: for a person who writes to an AI chat and does not know IT. Words you hear in every conversation with AI.",
    2: "Level 2, building: for a person who asks AI for a website, a shop or a program. Words of people who build with AI.",
    3: "Level 3, system: for a person who leads AI through a larger system. Specialist words, about problems that show only at a large scale.",
    order: "Start with level 1. Each next level assumes you know the words from the ones before.",
  },
  levelNames: {
    1: "level 1: chat",
    2: "level 2: building",
    3: "level 3: system",
  },
  form: {
    title: "Help build the dictionary",
    lead: "Is a word missing, or a whole section? Is something in an entry wrong? Write to me. The words suggested most often will join the dictionary.",
    kindLabel: "What are you sending",
    kinds: { slowo: "A new word", blad: "A mistake in an entry", kategoria: "A new section" },
    wordLabel: { slowo: "Word", blad: "Which entry is it about", kategoria: "Name of the section" },
    contextLabel: {
      slowo: "Where did you hear it? (optional)",
      blad: "What is wrong? (optional)",
      kategoria: "Which words would go there? (optional)",
    },
    emailLabel: "E-mail (optional)",
    emailHint:
      "I will write when your word joins the dictionary. Sometimes also about a new course. No newsletter.",
    submit: { slowo: "Send the word", blad: "Report the mistake", kategoria: "Send the section" },
    sending: "Sending…",
    note: "The English form takes no e-mail address for now. To be told when your word joins the dictionary, switch the page to Polish and leave your e-mail there.",
    privacy: "Privacy policy",
    doneTitle: "Thank you for helping build the dictionary",
    doneNoEmail:
      "Your message reached me. The words suggested most often will join the dictionary.",
    doneEmail:
      "Your message reached me. Check your inbox: I sent a link to confirm your address. If you cannot see the e-mail, look in spam.",
    doneMailFailed:
      "Your message reached me, but the e-mail with the confirmation link did not go out, so I will not add your address. I will reply to your message if needed.",
    hpLabel: "Website",
    again: "Send something else",
    errors: {
      "bad-word": "Type a word: letters, digits, spaces, up to 60 characters.",
      "bad-email": "This e-mail address looks incomplete. Check it or leave the field empty.",
      "no-consent":
        "You gave an e-mail: tick the consent or remove the address, and the message will go without it.",
      "bad-kind": "Choose what you are sending.",
      "rate-limited": "Too many messages at once. Try again in a few minutes.",
      unconfigured: "The form is not working right now. Write to hello@kamiljan.com.",
      offline:
        "You are offline. You can keep reading the dictionary, but the message will go once you are back online.",
      "send-failed": "It could not be sent. Try again or write to hello@kamiljan.com.",
      other: "Something went wrong. Try again or write to hello@kamiljan.com.",
    },
  },
  consentText:
    "I agree that Kamil Jan saves my e-mail and writes to me about my suggestion, new products (for example courses) and important changes. You can withdraw the consent with the link in every e-mail or at hello@kamiljan.com.",
  confirm: {
    metaTitle: "Confirm your address | The EJ AJ Dictionary | Kamil Jan",
    title: "Confirm your address",
    text: "Click the button to confirm that this is your address. Then I will read your suggestion and, if I accept it, add you to the contact list.",
    button: "I confirm",
    sending: "Confirming…",
    doneTitle: "Done, thank you",
    doneText:
      "Address confirmed, thank you. I will read your suggestion and, if I accept it, add you to the contact list. I will write when your word joins the dictionary, and only about important things. You can unsubscribe with the link in every e-mail.",
    back: "Back to the dictionary",
    errors: {
      invalid: "This link is incomplete or wrong. Copy the whole link from the e-mail.",
      expired: "The link has expired (it works for 7 days). Send the word again, with your e-mail.",
      "rate-limited": "Too many tries at once. Try again in a few minutes.",
      unconfigured: "Confirming is not working right now. Write to hello@kamiljan.com.",
      "send-failed": "It could not be confirmed. Try again in a moment.",
      "save-failed": "It could not be saved. Try again in a moment.",
      other: "Something went wrong. Try again.",
    },
  },
  spis: {
    metaTitle: "All entries from A to Z | The EJ AJ Dictionary",
    metaDescription:
      "Every entry of the dictionary in one place, from A to Z: hard words from AI and IT explained plainly. Pick a word and read what it means.",
    title: "All entries from A to Z",
    lead: "Every word of the dictionary in order. Click a word to read what it means and what you need it for.",
    linkFromIndex: "See all entries from A to Z",
  },
  mapa: {
    metaTitle: "Word map: how the entries connect | The EJ AJ Dictionary",
    metaDescription:
      "Every entry of the dictionary on one map. In the middle are the words that come up in every conversation with AI, further out what is related to them. Click a point to see the entry and its neighbours.",
    title: "Word map",
    lead: "Every point is one entry, every line is a link between two entries. In the middle are the words that come up in every conversation with AI. The further from the middle, the more steps separate an entry from those words.",
    linkFromIndex: "See the word map",
    find: "Find an entry on the map",
    findHint: "Type the start of a word and choose from the list.",
    noSuchWord: "There is no such entry on the map. Check the spelling or choose from the list.",
    noCategories: "All sections are hidden. Tick at least one to see the points.",
    pick: "Click a point on the map or find an entry above. The Esc key clears the selection.",
    open: "Open the entry",
    clear: "Clear",
    linkedWith: "Linked entries",
    legend: "Steps from the middle",
    steps: (n) =>
      n === 0 ? "middle: words from every conversation with AI" : s(n, "step", "steps"),
    stepsOf: (n) =>
      n === undefined
        ? "It does not connect to the middle of the map."
        : n === 0
          ? "In the middle of the map: it comes up in every conversation with AI."
          : `${s(n, "step", "steps")} from the middle of the map.`,
    links: (n) => s(n, "link", "links"),
    zoomStep: (now, of) => `Zoom ${now} of ${of}`,
    categories: "Show sections:",
    zoom: "Map zoom",
    zoomIn: "Zoom in",
    zoomOut: "Zoom out",
    svgLabel: "Map of links between the entries of the dictionary",
    reachTitle: "How far the dictionary reaches",
    reach: (total, links, unreached, beyond) =>
      `The map has ${total} entries and ${links} links. ` +
      (unreached === 0
        ? "They all join into one network: from every entry you can get to the middle."
        : `Entries that do not connect to the middle yet: ${unreached}. They stand on the last ring.`) +
      (beyond === 0 ? "" : ` Entries further than the last ring: ${beyond}.`),
    reachRule: (last) =>
      `This is how I know when to stop adding. A new word lands one step further than the closest entry it links to. If that closest entry already stands on the last ring (${s(last, "step", "steps")} from the middle), the new word would fall off the map, so it does not belong in a dictionary about AI.`,
  },
  categories: {
    "rozmowa-z-ai": { label: "Talking to AI", hint: "Words that help in every chat." },
    "budowanie-z-ai": {
      label: "Building with AI",
      hint: "When you ask AI for a website, a shop or a program.",
    },
    "projekt-i-zespol": {
      label: "Project and team",
      hint: "Who does what, and how to agree things with a software house.",
    },
    "wdrozenie-i-utrzymanie": {
      label: "Launch and upkeep",
      hint: "When a program goes out to people and has to keep working.",
    },
    architektura: { label: "Architecture", hint: "What a larger system is made of." },
    bezpieczenstwo: {
      label: "Security",
      hint: "How not to get tricked and not to lose data or access.",
    },
    technologie: {
      label: "Technologies",
      hint: "Names of tools and protocols you hear from professionals.",
    },
  },
  partOfSpeech: {
    "rzecz.": "noun",
    "czas.": "verb",
    "przym.": "adj.",
    skrót: "abbr.",
  },
};
