const TOKEN = /\[([^\]]+)\]\(([^)\s]+)\)|`([^`]+)`|\*\*([^*]+)\*\*/g;
const SAFE_HREF = /^(https?:\/\/|\/)/;
function inlineSegments(input) {
  const out = [];
  let last = 0;
  for (const m of input.matchAll(TOKEN)) {
    const at = m.index;
    if (at > last) out.push({ kind: "text", text: input.slice(last, at) });
    const [whole, label, href, code, bold] = m;
    if (code !== void 0) out.push({ kind: "code", text: code });
    else if (bold !== void 0) out.push({ kind: "bold", text: bold });
    else if (label !== void 0 && href !== void 0 && SAFE_HREF.test(href))
      out.push({ kind: "link", text: label, href });
    else out.push({ kind: "text", text: whole });
    last = at + whole.length;
  }
  if (last < input.length) out.push({ kind: "text", text: input.slice(last) });
  return out;
}
export {
  inlineSegments as i
};
