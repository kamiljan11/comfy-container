import { SIZE_STEPS, type Prefs } from "../../../lib/reader/storage";
import type { ToolsCopy } from "../../../lib/reader/toolsCopy";
import type { Notice } from "./useNotice";
import { Sign, Tool } from "./Tool";

/** Tools between the contents and the line that says where one is. */
export function BarStart({
  w,
  bookmarked,
  onBookmark,
  onFind,
}: {
  w: ToolsCopy;
  /** A bookmark is on the screen now. */
  bookmarked: boolean;
  onBookmark: () => void;
  onFind: () => void;
}) {
  return (
    <>
      <Tool
        name={w.bookmark.name}
        word={w.bookmark.word}
        className="rd-tool-bookmark"
        aria-pressed={bookmarked}
        onClick={onBookmark}
      >
        <Sign name="bookmark" />
      </Tool>
      <Tool
        name={w.find.name}
        word={w.find.word}
        className="rd-tool-find"
        aria-haspopup="dialog"
        onClick={onFind}
      >
        <Sign name="find" />
      </Tool>
    </>
  );
}

/** Tools after "Aa": the size in one tap, and what does not fit into a bar. */
export function BarEnd({
  w,
  prefs,
  onPrefs,
  say,
  onAuto,
  onMore,
}: {
  w: ToolsCopy;
  prefs: Prefs;
  onPrefs: (next: Prefs) => void;
  say: (n: Notice) => void;
  /** Starts the scrolling; while it runs its own strip stands here (AutoScroll.tsx). */
  onAuto: () => void;
  onMore: () => void;
}) {
  const resize = (by: 1 | -1) => {
    const size = Math.min(SIZE_STEPS.length - 1, Math.max(0, prefs.size + by));
    if (size !== prefs.size) onPrefs({ ...prefs, size });
    say({ text: w.sizeSaid(size + 1, SIZE_STEPS.length), quiet: true });
  };
  return (
    <>
      <Tool
        name={w.smaller}
        className="rd-tool-size"
        aria-disabled={prefs.size === 0}
        onClick={() => resize(-1)}
      >
        <span aria-hidden="true">A−</span>
      </Tool>
      <Tool
        name={w.larger}
        className="rd-tool-size rd-tool-larger"
        aria-disabled={prefs.size === SIZE_STEPS.length - 1}
        onClick={() => resize(1)}
      >
        <span aria-hidden="true">A+</span>
      </Tool>
      <Tool name={w.auto.name} word={w.auto.word} className="rd-tool-auto" onClick={onAuto}>
        <Sign name="scroll" />
      </Tool>
      <Tool
        name={w.more.name}
        word={w.more.word}
        className="rd-tool-more"
        aria-haspopup="dialog"
        onClick={onMore}
      >
        <Sign name="more" />
      </Tool>
    </>
  );
}
