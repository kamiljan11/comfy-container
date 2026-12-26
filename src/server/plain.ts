// Closing tags of any name, and the opening tags a model is likely to write.
const HTML_TAG =
  /<\/[a-z][a-z0-9_-]*\s*>|<(?:p|div|span|b|i|u|s|em|strong|mark|small|a|ul|ol|li|sup|sub|code|pre|hr|img|blockquote|table|thead|tbody|tr|td|th|h[1-6]|answer|response|thinking|reasoning)(?:\s[^<>]*)?\/?>/gi;

/**
 * The chat windows render raw text, so any markdown the model emits shows up as
 * literal `**asterisks**`, and so does a stray HTML tag. The system prompt forbids
 * both; this makes it true regardless of whether the model obeys.
 */
export function plain(s: string): string {
  return s
    .replace(/```[\s\S]*?```/g, (b) => b.replace(/```\w*\n?/g, "")) // fenced code
    .replace(/(\*\*\*|___)(.+?)\1/g, "$2") // bold+italic
    .replace(/(\*\*|__)(.+?)\1/g, "$2") // bold
    .replace(/(?<![\w*])\*(?!\s)([^*\n]+?)(?<!\s)\*(?![\w*])/g, "$1") // italic
    .replace(/(?<![\w_])_(?!\s)([^_\n]+?)(?<!\s)_(?![\w_])/g, "$1") // italic, underscores
    .replace(/`([^`\n]+)`/g, "$1") // inline code
    .replace(/<\/?br\s*\/?>/gi, "\n") // line breaks written as HTML, "</br>" too
    .replace(HTML_TAG, "") // other tags; "<name>" or "a < b" stay
    .replace(/^\s{0,3}#{1,6}\s+/gm, "") // headings
    .replace(/^\s{0,3}[-*+]\s+/gm, "") // bullets
    .replace(/^\s{0,3}>\s?/gm, "") // block quotes
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g, "$1 ($2)") // links
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}
