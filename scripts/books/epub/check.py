"""Checks an EPUB against the parts of EPUB 3.3 that can be read from the files (no epubcheck here).

    python3 -I scripts/books/epub/check.py book.epub ...

Covers: the OCF container, the package document, manifest and spine, the navigation document, links and
fragments, pictures and their alternative texts, and our own rules: no fixed sizes, no colours, no scripts;
pictures that also a weak black-and-white reader shows: baseline JPEG or plain PNG, no SVG, no long side
over 1600, no tall picture without a limit to its width. How they look without colour: grey.mjs.
Does not cover: the full XHTML and CSS schemas, and how a given e-reader draws the book.
"""
import posixpath
import re
import struct
import sys
import xml.etree.ElementTree as ET
import zipfile
from itertools import pairwise
from pathlib import Path

X = "{http://www.w3.org/1999/xhtml}"
OPF = "{http://www.idpf.org/2007/opf}"
DC = "{http://purl.org/dc/elements/1.1/}"
EPUB = "{http://www.idpf.org/2007/ops}"
XML_TYPES = {"application/xhtml+xml", "application/x-dtbncx+xml"}
CORE = {"application/xhtml+xml", "application/x-dtbncx+xml", "image/jpeg", "image/png", "text/css"}
SVG = "{http://www.w3.org/2000/svg}"
LONGEST = 1600
# Width to height of the page of the oldest readers (600x800), and the width style.css leaves a tall picture there.
PAGE = 800 / 600
TALL = 0.8
SIGN = re.compile(r"/sign-[a-z]+\.png$")


def jpeg(data):
    """Size and faults of a JPEG, read from its header."""
    at = 2
    while at + 9 < len(data) and data[at] == 0xFF:
        kind = data[at + 1]
        if kind == 0xFF:  # filling
            at += 1
            continue
        if 0xC0 <= kind <= 0xCF and kind not in (0xC4, 0xC8, 0xCC):
            bits, high, wide, colours = struct.unpack(">BHHB", data[at + 4 : at + 10])
            bad = [] if kind in (0xC0, 0xC1) else ["JPEG is not baseline (progressive?)"]
            return wide, high, bad + ([] if bits == 8 and colours in (1, 3) else ["JPEG is not 8-bit RGB or grey"])
        at += 2 + struct.unpack(">H", data[at + 2 : at + 4])[0]
    return 0, 0, ["JPEG without a size"]


def png(data, sign):
    """Size and faults of a PNG. Only a sign may be transparent: it stands out on white and on black."""
    wide, high, bits, colour, _, _, interlace = struct.unpack(">IIBBBBB", data[16:29])
    bad = [] if bits <= 8 and not interlace else ["PNG is interlaced or has more than 8 bits"]
    clear = colour in (4, 6) or b"tRNS" in data[: data.index(b"IDAT")]
    return wide, high, bad + (["PNG is transparent, so its look hangs on the page"] if clear and not sign else [])


def picture(name, kind, data):
    """Size of a picture and what a weak reader would not take."""
    if kind == "image/jpeg" and data[:3] == b"\xff\xd8\xff":
        wide, high, bad = jpeg(data)
    elif kind == "image/png" and data[:8] == b"\x89PNG\r\n\x1a\n":
        wide, high, bad = png(data, SIGN.search(name))
    else:
        return 0, 0, [f"file is not what the manifest says: {kind}"]
    return wide, high, bad + ([] if max(wide, high) <= LONGEST else [f"{wide}x{high}, over {LONGEST}"])


def must(found, what="part of the package"):
    """The value, or a clear stop when the file does not have it at all."""
    if found is None:
        raise SystemExit(f"FAULT missing: {what}")
    return found


def check(path):
    bad = []

    def need(ok, what):
        if not ok:
            bad.append(what)

    raw = Path(path).read_bytes()
    method, name_len, extra_len = struct.unpack("<8xH16xHH", raw[:30])
    need(raw[:4] == b"PK\x03\x04" and raw[30 : 30 + name_len] == b"mimetype", "mimetype is not the first entry")
    need(method == 0, "mimetype is compressed")
    need(extra_len == 0, "mimetype has an extra field")
    z = zipfile.ZipFile(path)
    need(z.testzip() is None, "damaged entry")
    need(z.read("mimetype") == b"application/epub+zip", "wrong content of mimetype")
    names = z.namelist()
    need(len({n.casefold() for n in names}) == len(names), "names differ only by case")
    need(not any(re.search(r'[:*?"<>|\\]', n) or n.endswith(".") for n in names), "forbidden sign in a name")

    box = ET.fromstring(z.read("META-INF/container.xml"))
    c = "{urn:oasis:names:tc:opendocument:xmlns:container}"
    root = must(box.find(f"{c}rootfiles/{c}rootfile"), "rootfile")
    need(box.get("version") == "1.0" and root.get("media-type") == "application/oebps-package+xml", "container.xml")
    opf_path = must(root.get("full-path"), "full-path")
    base = posixpath.dirname(opf_path)
    opf = ET.fromstring(z.read(opf_path))
    need(opf.tag == f"{OPF}package" and opf.get("version") == "3.0", "package version")
    need([e.tag for e in opf][:3] == [f"{OPF}metadata", f"{OPF}manifest", f"{OPF}spine"], "order in package")
    md = must(opf.find(f"{OPF}metadata"), "metadata")
    ident = must(md.find(f"{DC}identifier[@id='{opf.get('unique-identifier')}']"), "unique identifier")
    need(ident.text, "unique identifier")
    for tag in ("title", "language"):
        need((md.findtext(f"{DC}{tag}") or "").strip(), f"dc:{tag}")
    modified = [m.text or "" for m in md.findall(f"{OPF}meta[@property='dcterms:modified']")]
    need(len(modified) == 1 and re.fullmatch(r"\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ", modified[0]), "dcterms:modified")
    for prop in ("accessMode", "accessibilityFeature", "accessibilityHazard", "accessibilitySummary"):
        need(md.find(f"{OPF}meta[@property='schema:{prop}']") is not None, f"schema:{prop}")

    items = opf.findall(f"{OPF}manifest/{OPF}item")
    ids = [must(i.get("id"), "id in manifest") for i in items]
    by_path = {posixpath.normpath(posixpath.join(base, must(i.get("href"), "href"))): i for i in items}
    need(len(set(ids)) == len(ids) and len(by_path) == len(items), "double id or href in manifest")
    need(all(re.match(r"[A-Za-z_]", i) for i in ids), "id starts with a digit")
    listed = set(by_path) | {"mimetype", "META-INF/container.xml", opf_path}
    need(set(names) == listed, f"files and manifest differ: {sorted(set(names) ^ listed)}")
    need(all(i.get("media-type") in CORE for i in items), "not a core media type")
    props = [p for i in items for p in (i.get("properties") or "").split()]
    need(props.count("nav") == 1 and props.count("cover-image") == 1, "nav or cover-image")
    cover_id = next((i.get("id") for i in items if "cover-image" in (i.get("properties") or "").split()), None)
    old_cover = md.find(f"{OPF}meta[@name='cover']")
    need(cover_id and old_cover is not None and old_cover.get("content") == cover_id, "cover not marked for old readers")
    sizes = {}
    for p, i in by_path.items():
        if (i.get("media-type") or "").startswith("image/") and p in names:
            *sizes[p], faults = picture(p, i.get("media-type"), z.read(p))
            bad.extend(f"{p}: {f}" for f in faults)
    spine = must(opf.find(f"{OPF}spine"), "spine")
    refs = [r.get("idref") for r in spine]
    need(refs and set(refs) <= set(ids) and len(set(refs)) == len(refs), "spine")
    need(spine.get("toc") in ids, "spine toc")
    in_spine = {p for p, i in by_path.items() if i.get("id") in refs}

    trees, anchors = {}, {}
    for p, i in by_path.items():
        if i.get("media-type") in XML_TYPES:
            try:
                trees[p] = ET.fromstring(z.read(p))
            except ET.ParseError as e:
                bad.append(f"{p}: not well formed: {e}")
                continue
            found = [e.get("id") for e in trees[p].iter() if e.get("id")]
            need(len(set(found)) == len(found), f"{p}: double id")
            anchors[p] = set(found)

    def target(page, href):
        file, _, frag = href.partition("#")
        full = posixpath.normpath(posixpath.join(posixpath.dirname(page), file)) if file else page
        need(full in by_path, f"{page}: link to nothing: {href}")
        need(not frag or frag in anchors.get(full, set()), f"{page}: no such place: {href}")
        return posixpath.normpath(posixpath.join(posixpath.dirname(page), href)) if file else f"{page}{href}"

    used = set()
    pictures = 0
    for p, t in trees.items():
        if by_path[p].get("media-type") != "application/xhtml+xml":
            continue
        need(t.get("lang") == "en" and t.find(f"{X}head/{X}title").text, f"{p}: lang or title")
        need(t.find(f"{X}body") is not None and len(t) == 2, f"{p}: head and body")
        need(not any(str(e.tag).startswith(SVG) for e in t.iter()), f"{p}: SVG, which old readers do not draw")
        limited = {e for d in t.iter(f"{X}div") if d.get("class") == "cover" for e in d.iter(f"{X}img")}
        levels = [int(e.tag[-1]) for e in t.iter() if re.fullmatch(re.escape(X) + "h[1-6]", str(e.tag))]
        need(all(b - a <= 1 for a, b in pairwise(levels)), f"{p}: heading level skipped {levels}")
        for e in t.iter():
            need(not e.get("style") and e.tag != f"{X}script", f"{p}: style attribute or script")
            if e.tag == f"{X}img":
                pictures += 1
                file = target(p, e.get("src"))
                used.add(file)
                if SIGN.search(file):  # silent where it repeats the words beside it, but never without "alt"
                    need(e.get("alt") is not None and e.get("width"), f"{p}: sign without alt or width")
                    continue
                need(e.get("alt"), f"{p}: picture without alternative text: {e.get('src')}")
                wide, high = sizes.get(file, (0, 0))
                share = TALL if e in limited or e.get("class") == "tall" else 1
                need(high * share <= wide * PAGE, f"{p}: higher than the page of an old reader: {e.get('src')}")
            if e.tag == f"{X}link":
                used.add(target(p, e.get("href")))
            if e.tag == f"{X}a":
                href = e.get("href") or ""
                need("".join(e.itertext()).strip(), f"{p}: link without words: {href}")
                if not re.match(r"(https?|mailto):", href):
                    target(p, href)
    for p, i in by_path.items():
        if (i.get("media-type") or "").startswith("image/") and i.get("properties") != "cover-image":
            need(p in used, f"{p}: picture nobody shows")

    nav_path = next(p for p, i in by_path.items() if "nav" in (i.get("properties") or "").split())
    navs = {n.get(f"{EPUB}type"): n for n in trees[nav_path].iter(f"{X}nav")}
    need({"toc", "landmarks"} <= set(navs), "toc and landmarks")

    def walk(ol, out):
        need(len(ol) > 0 and all(li.tag == f"{X}li" for li in ol), "nav: ol without li")
        for li in ol:
            kids = [k.tag for k in li]
            need(kids in ([f"{X}a"], [f"{X}a", f"{X}ol"]), f"nav: li holds {kids}")
            need("".join(li[0].itertext()).strip(), "nav: entry without words")
            out.append(target(nav_path, li[0].get("href")))
            if len(kids) > 1:
                walk(li[1], out)
        return out

    for n in navs.values():
        need(sum(k.tag == f"{X}ol" for k in n) == 1, "nav without exactly one ol")
    toc = walk(navs["toc"].find(f"{X}ol"), [])
    marks = walk(navs["landmarks"].find(f"{X}ol"), [])
    # An entry may lead to a place inside a page; the page itself comes before its places.
    toc_pages = list(dict.fromkeys(e.partition("#")[0] for e in toc))
    need(len(set(toc)) == len(toc), "two entries of the contents lead to one place")
    need(all(p in toc for p in toc_pages), "contents lead into a page, but not to its beginning")
    need(set(toc_pages) | {m.partition("#")[0] for m in marks} <= in_spine, "nav points outside the spine")
    need(set(toc_pages) >= in_spine - {nav_path} - set(marks[:2]), "a page is missing from the contents")
    order = [posixpath.normpath(posixpath.join(base, must(next(i for i in items if i.get("id") == r).get("href")))) for r in refs]
    need([p for p in order if p in toc_pages] == toc_pages, "contents and spine in another order")
    for p in toc_pages:
        places = [e.partition("#")[2] for e in toc if e.startswith(f"{p}#")]
        there = [e.get("id") for e in trees[p].iter() if e.get("id") in places]
        need(there == places, f"{p}: contents and headings in another order")
    n = "{http://www.daisy.org/z3986/2005/ncx/}"
    ncx = next(t for p, t in trees.items() if p.endswith(".ncx"))
    need([target(opf_path, e.get("src")) for e in ncx.iter(f"{n}content")] == toc, "ncx and nav differ")
    need(ncx.find(f"{n}head/{n}meta[@name='dtb:uid']").get("content") == ident.text, "ncx identifier")

    css = re.sub(r"/\*.*?\*/", "", z.read(posixpath.join(base, "style.css")).decode(), flags=re.DOTALL)
    limit = re.search(r"img\.tall,\s*\.cover img\s*\{\s*max-width: (\d+)%", css)
    need(limit and int(limit[1]) <= TALL * 100, "css: tall pictures without a limit")
    need(not re.search(r"font-size:\s*[\d.]+(px|pt|cm|mm)", css), "fixed font size")
    need(not re.search(r"#[0-9a-f]{3,6}\b|rgb|background|font-family|url\(", css), "colour, face or file in css")
    need(all(v.strip() == "inherit" for v in re.findall(r"[^-]color:([^;]+)", css)), "colour in css")
    words = sum(
        len(re.findall(r"[^\W_]+", " ".join(trees[p].find(f"{X}body").itertext()))) for p in order if p != nav_path
    )
    print(f"{path}: {len(raw) / 1e6:.1f} MB, {len(refs)} pages, {pictures} pictures, {len(toc)} entries, {words} words")
    for b in bad:
        print("  FAULT", b)
    return not bad


results = [check(p) for p in sys.argv[1:]]
sys.exit(0 if results and all(results) else 1)
