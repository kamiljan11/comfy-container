import type { BookKey } from "../../lib/reader/pages";
import { Link } from "@tanstack/react-router";
import type { CSSProperties } from "react";
import {
  plainText,
  type Block,
  type LinkBlock,
  type ListBlock,
  type ListItem,
  type ListRole,
  type MarkName,
} from "../../lib/books/model";
import { FIGURE_SIZES, figureSrc } from "../../lib/reader/figures";
import { leadingMark } from "../../lib/reader/inline";
import { bookOfFile, isEditorsNote, isLeadIn, otherBook } from "../../lib/reader/pages";
import { Inline } from "./Inline";
import { Mark } from "./Mark";

/** One block of a book on a narrow screen. Every kind of the model has its own shape in reader.css;
 *  the words and their order come from the model untouched. */
export function BlockView({
  block,
  book,
  level,
  plate = false,
  id,
}: {
  block: Block;
  book: BookKey;
  /** On the opening drawing: its labels come again in the chapter, so there they are no headings. */
  plate?: boolean;
  /** Level of a heading, or of the entries of a long list, among its neighbours (headingLevel); its look
   *  follows the model. */
  level?: 2 | 3;
  /** Address of the block on its page; the entries of a long list get their own from it ("b3-12"). */
  id?: string;
}) {
  switch (block.kind) {
    case "lead":
    case "p":
    case "closing":
      return (
        <p className={`rd-${block.kind}`}>
          <Inline text={block.text} />
        </p>
      );
    case "h": {
      const Tag = (level ?? block.level) === 2 ? "h2" : "h3";
      return (
        <Tag className={`rd-h rd-h${block.level}`}>
          <Inline text={block.text} heading />
        </Tag>
      );
    }
    case "list":
      return <ListView block={block} plate={plate} level={level} id={id} />;
    case "idea":
      return (
        // a warning beside an advice that can harm (`tone`) must not look like the key idea of a chapter
        <section
          className={block.tone === "warning" ? "rd-idea rd-warning" : "rd-idea"}
          role={block.tone === "warning" ? "note" : undefined}
        >
          <h2 className="rd-label">
            <Inline text={block.title} heading />
          </h2>
          {block.text.map((t, i) => (
            <p key={i}>
              <Inline text={t} />
            </p>
          ))}
        </section>
      );
    case "quote":
      return (
        <figure className="rd-quote">
          <blockquote>
            <Inline text={block.text} />
          </blockquote>
          {block.by && (
            <figcaption>
              <Inline text={block.by} />
            </figcaption>
          )}
        </figure>
      );
    case "practice":
      return (
        <section className="rd-practice">
          <h2 className="rd-practice-h">
            <Inline text={block.title} heading />
          </h2>
          {block.when && (
            <p className="rd-when">
              <Inline text={block.when} />
            </p>
          )}
          {block.blocks.map((b, i) => (
            <div className="rd-in" key={i}>
              <BlockView block={b} book={book} />
            </div>
          ))}
          {block.links.length > 0 && (
            <ul className="rd-links" role="list">
              {block.links.map((l, i) => (
                <li key={i}>
                  <LinkView link={l} book={book} />
                </li>
              ))}
            </ul>
          )}
        </section>
      );
    case "link":
      return (
        <p className="rd-links">
          <LinkView link={block} book={book} />
        </p>
      );
    case "figure": {
      const size = FIGURE_SIZES[block.id];
      return (
        <figure className="rd-figure">
          {size && (
            <img
              src={figureSrc(block.id)}
              alt={block.alt}
              width={size[0]}
              height={size[1]}
              loading="lazy"
              // its room is known before it comes (reader.css): nothing below it moves
              style={{ "--pic-w": size[0], "--pic-r": size[0] / size[1] } as CSSProperties}
            />
          )}
          {(block.caption ?? block.credit) && (
            <figcaption>
              {block.caption && <Inline text={block.caption} />}
              {block.credit && (
                <small className="rd-credit">
                  <Inline text={block.credit} />
                </small>
              )}
            </figcaption>
          )}
        </figure>
      );
    }
    case "faq":
      return (
        <section className="rd-faq">
          <h2 className="rd-faq-q">
            <Inline text={block.q} heading />
          </h2>
          <p>
            <Inline text={block.a} />
          </p>
        </section>
      );
  }
}

/** A name stands on its own line whenever words follow it: one rule for every list, as in the EPUB. */
function itemClass(item: ListItem, signed: boolean, last: boolean): string | undefined {
  if (signed) return "rd-signed";
  if (item.head) return item.text || item.note ? "rd-named" : undefined;
  return last && item.text.length > SHORT_WORD ? "rd-long" : undefined;
}

/** Entries up to this length stand in columns; a longer one at the end takes the
 *  whole line. */
const SHORT_WORD = 34;

/** The author's sign at the start of an item stands in the margin, the words beside it. */
function readItem(item: ListItem, role: ListRole): { sign: MarkName | null; item: ListItem } {
  if (role === "words") return { sign: null, item };
  const [sign, text] = leadingMark(item.text);
  return sign ? { sign, item: { ...item, text } } : { sign, item };
}

function ListView({
  block,
  plate,
  level = 3,
  id,
}: {
  block: ListBlock;
  plate: boolean;
  level?: 2 | 3;
  id?: string;
}) {
  const List = block.role === "steps" ? "ol" : "ul";
  const Title = plate ? "p" : "h2";
  // in a long run of entries one can jump from name to name
  const Head = block.entries ? (`h${level}` as const) : "strong";
  const isLong = (item: ListItem) => plainText(item.head ?? item.text).length > SHORT_WORD;
  const columns = block.items.filter(isLong).length * 3 <= block.items.length;
  // a sentence that leads into the list is read as one, not as a heading
  const leadIn = !plate && !!block.title && isLeadIn(block.title);
  return (
    <section className={`rd-list rd-${block.role}${columns ? " rd-columns" : ""}`}>
      {block.title &&
        (leadIn ? (
          <p className="rd-leadin">
            <Inline text={block.title} />
          </p>
        ) : (
          <Title className="rd-label">
            <Inline text={block.title} heading />
          </Title>
        ))}
      {/* role: Safari drops the list for a screen reader when the bullets are drawn by CSS */}
      <List
        role="list"
        {...(block.start
          ? { start: block.start, style: { "--rd-from": block.start - 1 } as CSSProperties }
          : {})}
      >
        {block.items
          .map((item) => readItem(item, block.role))
          .map(({ sign, item }, i) => (
            <li
              key={i}
              id={block.entries && id ? `${id}-${i + 1}` : undefined}
              data-entry={block.entries ? i + 1 : undefined}
              className={itemClass(item, sign !== null, i === block.items.length - 1)}
            >
              {sign && <Mark name={sign} silent={sign === "think"} />}
              {item.head && (
                <Head className="rd-head">
                  <Inline text={item.head} />
                </Head>
              )}
              {item.head && item.text ? " " : null}
              {item.text && (
                <span className="rd-text">
                  <Inline text={item.text} />
                </span>
              )}
              {/* grey is for the line of the edition; what the author wrote on has the colour of the text */}
              {item.note && (
                <span className={isEditorsNote(item.note) ? "rd-note" : "rd-text"}>
                  {" "}
                  <Inline text={item.note} />
                </span>
              )}
            </li>
          ))}
      </List>
    </section>
  );
}

function LinkView({ link, book }: { link: LinkBlock; book: BookKey }) {
  if (link.to) {
    return (
      <Link
        className="rd-link"
        to="/ksiazki/$book/$chapter"
        params={{ book: otherBook(book), chapter: link.to }}
      >
        <Inline text={link.text} inLink />
      </Link>
    );
  }
  // "Read Complete Book Here" was a PDF of 12 MB; whoever reads here goes on reading here
  const whole = bookOfFile(link.href);
  if (whole) {
    return (
      <Link className="rd-link" to="/ksiazki/$book" params={{ book: whole }}>
        <Inline text={link.text} inLink />
      </Link>
    );
  }
  return (
    <a className="rd-link" href={link.href} rel="noopener">
      <Inline text={link.text} inLink />
    </a>
  );
}
