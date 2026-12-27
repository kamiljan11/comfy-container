import { Fragment, memo } from "react";
import type { BookKey } from "../../lib/reader/pages";
import { FIGURE_SIZES, figureSrc } from "../../lib/reader/figures";
import { minutes, plateSrc, type ReaderPage } from "../../lib/reader/pages";
import { pageName, type ReaderCopy } from "../../lib/reader/copy";
import { titleLines } from "../../lib/reader/titleLines";
import { BlockView } from "./BlockView";
import { Breakable, Inline } from "./Inline";

/** First screen of a chapter: drawing, number, title and the words of the old slide, on night. */
export const Opener = memo(function Opener({
  page,
  book,
  t,
  first,
}: {
  page: ReaderPage;
  book: BookKey;
  t: ReaderCopy;
  /** The page opens with it: its pictures come at once. Their room is known before in any case. */
  first: boolean;
}) {
  const { plate, opensPart } = page;
  const listed = plate?.blocks.some((b) => b.kind === "list");
  const picture = opensPart?.picture;
  const size = picture && FIGURE_SIZES[picture.id];
  return (
    <header className={`rd-open${plate ? " rd-open-plate" : ""}${listed ? " rd-open-listed" : ""}`}>
      {opensPart && (
        <div className="rd-part">
          <p className="rd-part-n">{t.part(opensPart.number)}</p>
          <p className="rd-part-t" lang="en">
            <Inline text={opensPart.title} />
          </p>
          {picture && size && (
            <img
              className="rd-part-img"
              src={figureSrc(picture.id)}
              alt={picture.alt}
              lang="en"
              width={size[0]}
              height={size[1]}
              loading={first ? undefined : "lazy"}
            />
          )}
          {/* under a picture the intro is its caption, and the permission follows it */}
          {opensPart.intro && (
            <p className="rd-part-i" lang="en">
              <Inline text={opensPart.intro} />
            </p>
          )}
          {opensPart.credit && (
            <small className="rd-credit" lang="en">
              <Inline text={opensPart.credit} />
            </small>
          )}
        </div>
      )}
      {plate && (
        <img
          className="rd-plate"
          src={plateSrc(plate.id)}
          alt={plate.alt}
          lang="en"
          width={1200}
          height={1500}
          {...(first ? { fetchPriority: "high" } : { loading: "lazy" })}
        />
      )}
      {page.number !== null && <p className="rd-num">{t.chapter(page.number)}</p>}
      {page.kind === "back" && <p className="rd-num">{t.endMark}</p>}
      <h1 className="rd-title" lang={page.kind === "chapter" ? "en" : undefined}>
        {titleLines(pageName(page, t)).map((line, i) => (
          <Fragment key={line}>
            {i > 0 && " "}
            <span className="rd-title-line">
              <Breakable text={line} />
            </span>
          </Fragment>
        ))}
      </h1>
      {plate && plate.blocks.length > 0 && (
        <div className="rd-plate-words" lang="en">
          {plate.blocks.map((b, i) => (
            <BlockView key={i} block={b} book={book} plate />
          ))}
        </div>
      )}
      <p className="rd-time">{t.minutes(minutes(page.words))}</p>
    </header>
  );
});
