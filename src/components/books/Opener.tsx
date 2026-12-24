import type { BookKey } from "../../lib/reader/pages";
import { FIGURE_SIZES, figureSrc } from "../../lib/reader/figures";
import { minutes, plateSrc, type ReaderPage } from "../../lib/reader/pages";
import { pageName, type ReaderCopy } from "../../lib/reader/copy";
import { BlockView } from "./BlockView";
import { Inline } from "./Inline";

/** The engraving that opens part two of the full book; its caption is the intro of the part. */
const PILGRIM = "spiritual-pilgrim";

/** First screen of a chapter: drawing, number, title and the words of the old slide, on night. */
export function Opener({ page, book, t }: { page: ReaderPage; book: BookKey; t: ReaderCopy }) {
  const { plate, opensPart } = page;
  const pilgrim = book === "full" && opensPart?.number === 2 ? FIGURE_SIZES[PILGRIM] : undefined;
  return (
    <header className={`rd-open${plate ? " rd-open-plate" : ""}`}>
      {opensPart && (
        <div className="rd-part">
          <p className="rd-part-n">{t.part(opensPart.number)}</p>
          <p className="rd-part-t" lang="en">
            <Inline text={opensPart.title} />
          </p>
          {pilgrim && (
            <img
              className="rd-part-img"
              src={figureSrc(PILGRIM)}
              alt="Wood engraving of a pilgrim who puts his head through the edge of the sky"
              lang="en"
              width={pilgrim[0]}
              height={pilgrim[1]}
            />
          )}
          {pilgrim && opensPart.credit && (
            <small className="rd-credit" lang="en">
              <Inline text={opensPart.credit} />
            </small>
          )}
          {opensPart.intro && (
            <p className="rd-part-i" lang="en">
              <Inline text={opensPart.intro} />
            </p>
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
          fetchPriority="high"
        />
      )}
      {page.number !== null && <p className="rd-num">{t.chapter(page.number)}</p>}
      <h1 className="rd-title" lang={page.kind === "chapter" ? "en" : undefined}>
        {pageName(page, t)}
      </h1>
      {plate && plate.blocks.length > 0 && (
        <div className="rd-plate-words" lang="en">
          {plate.blocks.map((b, i) => (
            <BlockView key={i} block={b} book={book} />
          ))}
        </div>
      )}
      <p className="rd-time">{t.minutes(minutes(page.words))}</p>
    </header>
  );
}
