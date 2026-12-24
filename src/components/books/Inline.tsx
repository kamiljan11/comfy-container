import { Fragment } from "react";
import { parseInline, type InlineNode } from "../../lib/reader/inline";
import { Mark } from "./Mark";

function nodes(list: InlineNode[]) {
  return list.map((n, i) => {
    if (n.kind === "text") return <Fragment key={i}>{n.text}</Fragment>;
    if (n.kind === "mark") return <Mark key={i} name={n.name} />;
    if (n.kind === "em") return <em key={i}>{nodes(n.children)}</em>;
    if (n.kind === "strong") return <strong key={i}>{nodes(n.children)}</strong>;
    return (
      <a key={i} href={n.href} {...(/^https?:/.test(n.href) ? { rel: "noopener" } : {})}>
        {nodes(n.children)}
      </a>
    );
  });
}

/** The author's text with its small markdown (src/lib/reader/inline.ts). */
export function Inline({ text }: { text: string }) {
  return <>{nodes(parseInline(text))}</>;
}
