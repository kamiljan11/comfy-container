import { Fragment, useContext } from "react";
import { linkAddresses, linkNames, parseInline, type InlineNode } from "../../lib/reader/inline";
import { Mark } from "./Mark";
import { NameLinks } from "./NameLinks";

/** "Practical/Pragmatic" may break after the stroke; no letter and no hyphen is added. */
export function Breakable({ text }: { text: string }) {
  return text.split(/(?<=\p{L}\/)(?=\p{L})/u).map((part, i) => (
    <Fragment key={i}>
      {i > 0 && <wbr />}
      {part}
    </Fragment>
  ));
}

function nodes(list: InlineNode[], silent: boolean) {
  return list.map((n, i) => {
    if (n.kind === "text") return <Breakable key={i} text={n.text} />;
    if (n.kind === "mark") return <Mark key={i} name={n.name} silent={silent} />;
    if (n.kind === "em") return <em key={i}>{nodes(n.children, silent)}</em>;
    if (n.kind === "strong") return <strong key={i}>{nodes(n.children, silent)}</strong>;
    return (
      <a key={i} href={n.href} {...(/^https?:/.test(n.href) ? { rel: "noopener" } : {})}>
        {nodes(n.children, silent)}
      </a>
    );
  });
}

/** The author's text with its small markdown (src/lib/reader/inline.ts). In a heading the author's signs
 *  are drawn but not spoken (`heading`), so it is called "Reflection", not "Think Write Reflection". A mail
 *  address can be tapped, unless the text is a link already (`inLink`). */
export function Inline({
  text,
  heading = false,
  inLink = false,
}: {
  text: string;
  heading?: boolean;
  inLink?: boolean;
}) {
  const names = useContext(NameLinks);
  const parsed = parseInline(text);
  const linked = inLink ? parsed : linkAddresses(parsed);
  return <>{nodes(inLink || heading ? linked : linkNames(linked, names), heading)}</>;
}
