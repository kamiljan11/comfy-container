// A ZIP file as EPUB wants it: the entry "mimetype" first, stored, without extra fields; the rest deflated.
import { crc32, deflateRawSync } from "node:zlib";

/** Every entry carries the same date, so the same book gives the same bytes. */
const DATE = ((2026 - 1980) << 9) | (1 << 5) | 1;
const UTF8_NAMES = 0x0800;

/** @param {{ name: string, data: Buffer | string }[]} files */
export function zip(files) {
  const parts = [];
  const directory = [];
  let offset = 0;
  for (const [i, { name, data }] of files.entries()) {
    const raw = Buffer.from(data);
    // pictures are compressed already; "mimetype" must not be
    const stored = i === 0 || /\.(jpe?g|png|webp)$/.test(name);
    const body = stored ? raw : deflateRawSync(raw, { level: 9 });
    const path = Buffer.from(name, "utf8");
    const common = Buffer.alloc(26);
    common.writeUInt16LE(20, 0); // version needed
    common.writeUInt16LE(i === 0 ? 0 : UTF8_NAMES, 2);
    common.writeUInt16LE(stored ? 0 : 8, 4);
    common.writeUInt16LE(0, 6); // time
    common.writeUInt16LE(DATE, 8);
    common.writeUInt32LE(crc32(raw), 10);
    common.writeUInt32LE(body.length, 14);
    common.writeUInt32LE(raw.length, 18);
    common.writeUInt16LE(path.length, 22);
    common.writeUInt16LE(0, 24); // no extra field
    const local = Buffer.concat([Buffer.from("PK\x03\x04", "latin1"), common, path, body]);
    const rest = Buffer.alloc(14); // comment, disk, attributes
    rest.writeUInt32LE(offset, 10);
    directory.push(
      Buffer.concat([Buffer.from("PK\x01\x02\x14\x00", "latin1"), common, rest, path]),
    );
    parts.push(local);
    offset += local.length;
  }
  const dir = Buffer.concat(directory);
  const end = Buffer.alloc(22);
  end.write("PK\x05\x06", 0, "latin1");
  end.writeUInt16LE(files.length, 8);
  end.writeUInt16LE(files.length, 10);
  end.writeUInt32LE(dir.length, 12);
  end.writeUInt32LE(offset, 16);
  return Buffer.concat([...parts, dir, end]);
}
