// What Chrome leaves out of the PDF: tags that read well (tags.mjs), page labels, "show the
// title, not the file name", author and title, and for a printer the boxes of every page.
import { PdfFile, dict, name, textOf } from "./pdf-file.mjs";
import { retag } from "./tags.mjs";

const LANG = "en-GB";
const CREATOR = "scripts/books/pdf";
const PRODUCER = "Skia/PDF";

/** The boxes a printer reads: the cut, and the bleed around it. */
export function setBoxes(file, bleed) {
  for (const ref of file.pages()) {
    const page = file.get(ref);
    const [x0, y0, x1, y1] = file.get(page.get("MediaBox"));
    page.set("TrimBox", [x0 + bleed, y0 + bleed, x1 - bleed, y1 - bleed]);
    page.set("BleedBox", [x0, y0, x1, y1]);
  }
}

export function finish(pdf, { title, author, pages, bleed = 0 }) {
  const file = new PdfFile(pdf);
  const count = file.pages().length;
  if (count !== pages) throw new Error(`${count} pages found, the book has ${pages}`);
  retag(file, { title, author, creator: CREATOR, producer: PRODUCER, lang: LANG });
  if (bleed) setBoxes(file, bleed);
  file.root.set("Lang", textOf(LANG));
  file.root.set("ViewerPreferences", dict({ DisplayDocTitle: true }));
  file.root.set("PageMode", name("UseOutlines"));
  file.root.set("PageLabels", dict({ Nums: [0, dict({ S: name("D"), St: 1 })] }));
  file.trailer.set(
    "Info",
    file.add(
      dict({
        Title: textOf(title),
        Author: textOf(author),
        Creator: textOf(CREATOR),
        Producer: textOf(PRODUCER),
      }),
    ),
  );
  // The file for a printer keeps the version it always had.
  return file.write(bleed ? "1.4" : "1.7");
}
