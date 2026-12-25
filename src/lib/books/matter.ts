// What stands around the text in every form of the book: the contents and the list of exercises.
// The PDF, the EPUB and the site take them from here, so all of them have the same map.
import { plainText, type Block, type Book, type Chapter } from "./model.ts";

/** A place inside a run of blocks (Book.front, Chapter.blocks). */
export interface Place {
  title: string;
  /** Index of the block. */
  block: number;
  /** Index of the entry, in a list with `entries`. */
  item?: number;
}

/** A name in the contents or in a list needs no colon and no full stop after it. */
const name = (text: string) => plainText(text).replace(/\s*[:.]$/, "");

/** The headings that the contents show: those of level 2, and the title of the list that opens the
 *  complete book. A chapter of the short book repeats the same headings and is short: none. */
export function headings(book: Book, of: Chapter | "front"): Place[] {
  if (of !== "front" && book.key === "short") return [];
  const blocks = of === "front" ? book.front : of.blocks;
  return blocks.flatMap((b, block): Place[] => {
    if (b.kind === "h" && b.level === 2) return [{ title: name(b.text), block }];
    if (of === "front" && block === 0 && b.kind === "list" && b.title)
      return [{ title: name(b.title), block }];
    return [];
  });
}

export interface Exercise extends Place {
  /** What there is to do: "Reflection", "Steps", "Practice once a week"; none for a catalogue. */
  kind?: string;
}

export interface ExerciseGroup {
  /** Id and title of the chapter. */
  id: string;
  chapter: string;
  items: Exercise[];
}

/** A heading that only announces ("Step by Step:"); the one above it tells what it is about. */
const ANNOUNCES = /^step by step/i;

/** A plan to follow that the author set as a plain list under its name ("A Weekly Practice Flow:"). */
const PLAN = /\bpractice flow$/i;

/** “What thoughts are present right now?”: a question to put to oneself, in the author's quotes. */
const ASKS = /^“[^”]*\?”/;

/** Whether the heading at `at` opens a set of questions to work through: until the next heading of its
 *  level come two or more plain lists, and every entry of them is a quoted question (the "Holy 5" of
 *  the short book). */
function opensQuestions(blocks: Block[], at: number): boolean {
  const end = blocks.findIndex((b, i) => i > at && b.kind === "h" && b.level === 2);
  const lists = blocks
    .slice(at + 1, end < 0 ? undefined : end)
    .filter((b) => b.kind === "list" && b.role === "plain" && !b.title);
  return (
    lists.length >= 2 &&
    lists.every((l) => l.kind === "list" && l.items.every((i) => ASKS.test(plainText(i.text))))
  );
}

function exercisesIn(chapter: Chapter): Exercise[] {
  const out: Exercise[] = [];
  /** The last heading, and how many blocks ago it stood. */
  let topic = "";
  let since = 0;
  chapter.blocks.forEach((b: Block, block) => {
    since++;
    if (b.kind === "h") {
      if (!ANNOUNCES.test(b.text)) topic = name(b.text);
      since = 0;
      if (b.level === 2 && opensQuestions(chapter.blocks, block))
        out.push({ title: topic, kind: "Questions", block });
    } else if (b.kind === "practice") {
      out.push({ title: name(b.title), kind: b.when && name(b.when), block });
    } else if (b.kind !== "list") return;
    else if (b.role === "plain" && b.title && PLAN.test(name(b.title)))
      out.push({ title: name(b.title), block });
    else if (b.entries)
      b.items.forEach((i, item) => out.push({ title: name(i.head ?? i.text), block, item }));
    else if (b.role === "questions") {
      const own = name(b.title ?? "");
      // a title that is a sentence leads in, it is no name; the other titles name the kind
      const kind = own && own.length <= 20 ? own : "Questions";
      const lists = chapter.blocks.filter((x) => x.kind === "list" && x.role === "questions");
      // The only questions of a chapter ask about all of it, unless they follow their own heading
      // closely; a heading that says how ("How to Practice It") is no topic.
      const wide =
        lists.length === 1 &&
        (since > 3 || /^How /.test(topic) || out.some((e) => e.title === topic));
      if (own.length > 20 && !own.startsWith("Here"))
        // "Visualizing the Cosmic Journey ...": a title that says more than its heading
        out.push({ title: own, block });
      else if (topic && !wide) out.push({ title: topic, kind, block });
      else out.push({ title: /^Think/.test(kind) ? kind : `${kind} on the chapter`, block });
    } else if (b.role === "steps" && !b.start && topic && since <= 3)
      out.push({ title: topic, kind: "Steps", block });
  });
  // the same words twice in a chapter: a number tells them apart
  const same = (e: Exercise) => out.filter((x) => x.title === e.title && x.kind === e.kind);
  return out.map((e) => {
    const twins = same(e);
    if (twins.length < 2 || !e.kind) return e;
    return { ...e, kind: `${e.kind} ${twins.indexOf(e) + 1}` };
  });
}

/** Everything the book asks the reader to do, chapter by chapter, the topic first. */
export const exercises = (book: Book): ExerciseGroup[] =>
  book.chapters
    .map((c) => ({ id: c.id, chapter: c.title, items: exercisesIn(c) }))
    .filter((g) => g.items.length > 0);
