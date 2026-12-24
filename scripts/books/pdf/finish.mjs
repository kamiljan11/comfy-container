// What Chrome leaves out of the PDF, added as an incremental update (nothing in the file is
// moved): page labels, "show the title, not the file name", author and title.
const text = (s) => {
  const hex = [...s].map((c) => c.charCodeAt(0).toString(16).padStart(4, "0")).join("");
  return `<FEFF${hex}>`;
};

export function finish(pdf, { title, author, pages }) {
  const raw = pdf.toString("latin1");
  const last = (re) => [...raw.matchAll(re)].at(-1);
  const start = Number(last(/startxref\s+(\d+)/g)[1]);
  const trailer = last(/trailer\s*<<([\s\S]*?)>>\s*startxref/g)[1];
  const size = Number(/\/Size (\d+)/.exec(trailer)[1]);
  const root = Number(/\/Root (\d+) 0 R/.exec(trailer)[1]);
  const body = new RegExp(`(?:^|\\n)${root} 0 obj\\s*<<([\\s\\S]*?)>>\\s*endobj`).exec(raw)[1];
  let catalog = body
    .replace(/\/ViewerPreferences\s*<<[\s\S]*?>>/, "")
    .replace(/\/Lang\s*\([^)]*\)/, "")
    .replace(/\/PageMode\s*\/\w+/, "");
  catalog +=
    `\n/Lang (en-GB)\n/ViewerPreferences <</DisplayDocTitle true>>\n/PageMode /UseOutlines` +
    `\n/PageLabels <</Nums [0 <</S /D /St 1>>]>>\n`;
  if (pages < 1) throw new Error("A book without pages");
  const objects = [
    [root, `<<${catalog}>>`],
    [
      size,
      `<</Title ${text(title)} /Author ${text(author)} /Creator ${text("scripts/books/pdf")} /Producer (Skia/PDF)>>`,
    ],
  ];
  let add = "\n";
  const at = objects.map(([no, content]) => {
    const offset = pdf.length + add.length;
    add += `${no} 0 obj\n${content}\nendobj\n`;
    return `${no} 1\n${String(offset).padStart(10, "0")} 00000 n \n`;
  });
  const xref = pdf.length + add.length;
  add += `xref\n${at.join("")}trailer\n<</Size ${size + 1} /Root ${root} 0 R /Info ${size} 0 R /Prev ${start}>>\nstartxref\n${xref}\n%%EOF\n`;
  return Buffer.concat([pdf, Buffer.from(add, "latin1")]);
}
