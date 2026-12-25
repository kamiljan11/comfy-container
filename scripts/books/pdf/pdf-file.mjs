// Reads and writes the PDF files Chrome makes: plain objects, one classic cross-reference
// table, no object streams. Values are JS numbers, booleans, null, arrays, Maps (dictionaries),
// and the three small classes below. Streams keep their bytes as they are.
import { deflateSync, inflateSync } from "node:zlib";

export class Name {
  constructor(name) {
    this.name = name;
  }
}
export class Ref {
  constructor(no) {
    this.no = no;
  }
}
/** A string of the file as latin1 characters, one per byte. */
export class Text {
  constructor(raw) {
    this.raw = raw;
  }
  toString() {
    if (!this.raw.startsWith("\xFE\xFF")) return this.raw;
    let out = "";
    for (let i = 2; i + 1 < this.raw.length; i += 2)
      out += String.fromCharCode((this.raw.charCodeAt(i) << 8) | this.raw.charCodeAt(i + 1));
    return out;
  }
}
/** Any text as a string object: plain when it is plain English, else in UTF-16. */
export const textOf = (s) => {
  if (/^[\x20-\x7e]*$/.test(s)) return new Text(s);
  return new Text(
    "\xFE\xFF" +
      [...Array(s.length).keys()]
        .map((i) => String.fromCharCode(s.charCodeAt(i) >> 8, s.charCodeAt(i) & 255))
        .join(""),
  );
};
export const name = (n) => new Name(n);
export const dict = (entries) =>
  new Map(Object.entries(entries).filter(([, v]) => v !== undefined));

const SPACE = /[\0\t\n\f\r ]/;
const PLAIN = /[^\0\t\n\f\r ()<>[\]{}/%]/;
const ESCAPES = { n: "\n", r: "\r", t: "\t", b: "\b", f: "\f" };

/** One value or operator at `at`; returns [value, end]. An operator comes back as { op }. */
export function readValue(s, at) {
  let i = at;
  for (;;) {
    while (i < s.length && SPACE.test(s[i])) i++;
    if (s[i] !== "%") break;
    while (i < s.length && s[i] !== "\n" && s[i] !== "\r") i++;
  }
  if (i >= s.length) return [undefined, i];
  const c = s[i];
  if (c === "<" && s[i + 1] === "<") {
    const map = new Map();
    i += 2;
    for (;;) {
      while (SPACE.test(s[i])) i++;
      if (s.startsWith(">>", i)) return [map, i + 2];
      const [key, k] = readValue(s, i);
      const [value, v] = readValue(s, k);
      if (!(key instanceof Name)) throw new Error(`Dictionary without a name at ${i}`);
      map.set(key.name, value);
      i = v;
    }
  }
  if (c === "[") {
    const list = [];
    i += 1;
    for (;;) {
      while (SPACE.test(s[i])) i++;
      if (s[i] === "]") return [list, i + 1];
      const [value, v] = readValue(s, i);
      list.push(value);
      i = v;
    }
  }
  if (c === "/") {
    let j = i + 1;
    while (j < s.length && PLAIN.test(s[j])) j++;
    return [new Name(s.slice(i + 1, j)), j];
  }
  if (c === "<") {
    const j = s.indexOf(">", i);
    const hex = s.slice(i + 1, j).replace(/\s/g, "");
    const bytes = hex.length % 2 ? `${hex}0` : hex;
    return [new Text(Buffer.from(bytes, "hex").toString("latin1")), j + 1];
  }
  if (c === "(") return readString(s, i + 1);
  let j = i;
  while (j < s.length && PLAIN.test(s[j])) j++;
  if (j === i) throw new Error(`Unexpected sign ${JSON.stringify(c)} at ${i}`);
  const word = s.slice(i, j);
  if (/^[+-]?(\d+\.?\d*|\.\d+)$/.test(word)) {
    const ref = /^\d+$/.test(word) && /^\s+\d+\s+R(?![\w])/.exec(s.slice(j, j + 24));
    return ref ? [new Ref(Number(word)), j + ref[0].length] : [Number(word), j];
  }
  if (word === "true" || word === "false") return [word === "true", j];
  if (word === "null") return [null, j];
  return [{ op: word }, j];
}

function readString(s, from) {
  let out = "";
  let deep = 1;
  for (let i = from; ; i++) {
    const c = s[i];
    if (c === undefined) throw new Error("String without an end");
    if (c === "\\") {
      const octal = /^[0-7]{1,3}/.exec(s.slice(i + 1, i + 4));
      if (octal) {
        out += String.fromCharCode(Number.parseInt(octal[0], 8) & 255);
        i += octal[0].length;
      } else {
        const next = s[++i];
        if (next !== "\n") out += ESCAPES[next] ?? next;
      }
      continue;
    }
    if (c === "(") deep += 1;
    if (c === ")" && --deep === 0) return [new Text(out), i + 1];
    out += c;
  }
}

const number = (n) =>
  Number.isInteger(n) ? String(n) : n.toFixed(8).replace(/0+$/, "").replace(/\.$/, "");

export function writeValue(v) {
  if (v === null) return "null";
  if (typeof v === "number") return number(v);
  if (typeof v === "boolean") return String(v);
  if (v instanceof Ref) return `${v.no} 0 R`;
  if (v instanceof Name) return `/${v.name}`;
  if (v instanceof Text)
    return /^[\x20-\x7e]*$/.test(v.raw)
      ? `(${v.raw.replace(/([\\()])/g, "\\$1")})`
      : `<${Buffer.from(v.raw, "latin1").toString("hex").toUpperCase()}>`;
  if (Array.isArray(v)) return `[${v.map(writeValue).join(" ")}]`;
  if (v instanceof Map) return `<<${[...v].map(([k, x]) => `/${k} ${writeValue(x)}`).join("\n")}>>`;
  throw new Error(`Cannot write ${JSON.stringify(v)}`);
}

export class PdfFile {
  constructor(buffer) {
    const s = buffer.toString("latin1");
    /** number -> { value, stream? (Buffer) } */
    this.objects = new Map();
    this.trailer = new Map();
    let table = Number([...s.matchAll(/startxref\s+(\d+)/g)].at(-1)[1]);
    // The newest table first; what an update replaced is not read again.
    while (table !== undefined) {
      if (!s.startsWith("xref", table)) throw new Error("No classic cross-reference table");
      const end = s.indexOf("trailer", table);
      const rows = s
        .slice(table + 4, end)
        .trim()
        .split(/\s*\n/);
      for (let r = 0; r < rows.length;) {
        const [first, count] = rows[r++].trim().split(/\s+/).map(Number);
        for (let k = 0; k < count; k++) {
          const [offset, , kind] = rows[r++].trim().split(/\s+/);
          if (kind === "n" && !this.objects.has(first + k))
            this.objects.set(first + k, readObject(s, buffer, Number(offset)));
        }
      }
      const [trailer] = readValue(s, end + 7);
      for (const [k, v] of trailer) if (!this.trailer.has(k)) this.trailer.set(k, v);
      table = trailer.get("Prev");
    }
    this.next = Math.max(...this.objects.keys()) + 1;
  }

  /** The value behind a reference (or the value itself). */
  get(v) {
    return v instanceof Ref ? this.objects.get(v.no)?.value : v;
  }
  /** An entry of a dictionary, references followed. */
  at(v, ...keys) {
    return keys.reduce((d, k) => this.get(this.get(d)?.get?.(k)), v);
  }
  add(value, stream) {
    const no = this.next++;
    this.objects.set(no, { value, stream });
    return new Ref(no);
  }
  /** Bytes of a stream as latin1 text, unpacked. */
  streamText(ref) {
    const { value, stream } = this.objects.get(ref.no);
    const filter = this.get(value.get("Filter"));
    if (!filter) return stream.toString("latin1");
    if (filter.name !== "FlateDecode") throw new Error(`Filter ${writeValue(filter)}`);
    return inflateSync(stream).toString("latin1");
  }
  setStream(ref, text) {
    const packed = deflateSync(Buffer.from(text, "latin1"), { level: 9 });
    const { value } = this.objects.get(ref.no);
    value.set("Filter", name("FlateDecode"));
    value.set("Length", packed.length);
    this.objects.set(ref.no, { value, stream: packed });
  }
  get root() {
    return this.get(this.trailer.get("Root"));
  }
  /** The page objects in order, as references. */
  pages() {
    const out = [];
    const walk = (ref) => {
      const d = this.get(ref);
      if (d.get("Type").name === "Page") out.push(ref);
      else for (const kid of this.get(d.get("Kids"))) walk(kid);
    };
    walk(this.root.get("Pages"));
    return out;
  }

  /** The whole file anew: only what can be reached, one table, nothing left over from before. */
  write(version = "1.7") {
    const reached = new Set();
    const queue = [this.trailer.get("Root"), this.trailer.get("Info")];
    while (queue.length) {
      const v = queue.pop();
      if (v instanceof Ref) {
        if (reached.has(v.no)) continue;
        reached.add(v.no);
        const object = this.objects.get(v.no);
        if (!object) throw new Error(`Object ${v.no} is named and does not exist`);
        queue.push(object.value);
      } else if (Array.isArray(v)) for (const x of v) queue.push(x);
      else if (v instanceof Map) for (const x of v.values()) queue.push(x);
    }
    const parts = [Buffer.from(`%PDF-${version}\n%\xD3\xEB\xE9\xE1\n`, "latin1")];
    let length = parts[0].length;
    const put = (b) => {
      parts.push(b);
      length += b.length;
    };
    const old = [...reached].sort((a, b) => a - b);
    const size = old.at(-1) + 1;
    const rows = new Array(size).fill("0000000000 65535 f \n");
    for (const no of old) {
      const { value, stream } = this.objects.get(no);
      rows[no] = `${String(length).padStart(10, "0")} 00000 n \n`;
      put(Buffer.from(`${no} 0 obj\n${writeValue(value)}\n`, "latin1"));
      if (stream) {
        put(Buffer.from("stream\n", "latin1"));
        put(stream);
        put(Buffer.from("\nendstream\n", "latin1"));
      }
      put(Buffer.from("endobj\n", "latin1"));
    }
    const trailer = dict({
      Size: size,
      Root: this.trailer.get("Root"),
      Info: this.trailer.get("Info"),
    });
    const table = length;
    put(
      Buffer.from(
        `xref\n0 ${size}\n${rows.join("")}trailer\n${writeValue(trailer)}\nstartxref\n${table}\n%%EOF\n`,
        "latin1",
      ),
    );
    return Buffer.concat(parts);
  }
}

function readObject(s, buffer, offset) {
  const head = /^\s*\d+\s+\d+\s+obj/.exec(s.slice(offset, offset + 40));
  if (!head) throw new Error(`No object at ${offset}`);
  const [value, end] = readValue(s, offset + head[0].length);
  const open = /^\s*stream(\r\n|\n)/.exec(s.slice(end, end + 20));
  if (!open) return { value };
  const from = end + open[0].length;
  const long = value.get("Length");
  // A length of its own object is read directly: "12 0 obj <number> endobj".
  const bytes = long instanceof Ref ? readNumber(s, long.no) : long;
  return { value, stream: buffer.subarray(from, from + bytes) };
}

/** The number that stands alone in object `no`, which begins a line of the file. */
function readNumber(s, no) {
  const mark = `${no} 0 obj`;
  const at = s.startsWith(mark) ? 0 : s.indexOf(`\n${mark}`) + 1;
  const found = s.startsWith(mark, at) && /^\s+(\d+)/.exec(s.slice(at + mark.length).slice(0, 40));
  if (!found) throw new Error(`No number in object ${no}`);
  return Number(found[1]);
}

/** What a font's codes stand for: Map code -> text, read from its ToUnicode table. */
export function readCodes(table) {
  const codes = new Map();
  const unicode = (hex) =>
    new Text(`\xFE\xFF${Buffer.from(hex, "hex").toString("latin1")}`).toString();
  for (const [, block] of table.matchAll(/beginbfchar([\s\S]*?)endbfchar/g))
    for (const [, a, b] of block.matchAll(/<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]*)>/g))
      codes.set(Number.parseInt(a, 16), unicode(b));
  for (const [, block] of table.matchAll(/beginbfrange([\s\S]*?)endbfrange/g))
    for (const [, a, b, c] of block.matchAll(
      /<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]*)>/g,
    )) {
      const first = unicode(c);
      const from = Number.parseInt(a, 16);
      for (let code = from; code <= Number.parseInt(b, 16); code++)
        codes.set(
          code,
          first.slice(0, -1) +
            String.fromCharCode(first.charCodeAt(first.length - 1) + code - from),
        );
    }
  return codes;
}

/** A ToUnicode table for two-byte codes. */
export function writeCodes(codes) {
  const hex = (n) => n.toString(16).toUpperCase().padStart(4, "0");
  const rows = [...codes]
    .sort((a, b) => a[0] - b[0])
    .map(
      ([code, t]) =>
        `<${hex(code)}> <${[...Array(t.length).keys()].map((i) => hex(t.charCodeAt(i))).join("")}>`,
    );
  let out =
    "/CIDInit /ProcSet findresource begin\n12 dict begin\nbegincmap\n" +
    "/CIDSystemInfo\n<<  /Registry (Adobe)\n/Ordering (UCS)\n/Supplement 0\n>> def\n" +
    "/CMapName /Adobe-Identity-UCS def\n/CMapType 2 def\n" +
    "1 begincodespacerange\n<0000> <FFFF>\nendcodespacerange\n";
  for (let i = 0; i < rows.length; i += 100) {
    const some = rows.slice(i, i + 100);
    out += `${some.length} beginbfchar\n${some.join("\n")}\nendbfchar\n`;
  }
  return `${out}endcmap\nCMapName currentdict /CMap defineresource pop\nend\nend`;
}
