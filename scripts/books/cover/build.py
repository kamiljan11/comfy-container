"""Everything a cover needs, from the drawing in door.py:

    python3 scripts/books/cover/build.py front
        public/books/cover-{short,full}.jpg         1600 x 2560, for the site, the e-book and the shops
        public/books/plates/cover-{short,full}.svg  the art without letters, A5 with 3 mm bleed
        scripts/books/cover/letters.json            the letters that stand on it, in mm, for the PDF
    python3 scripts/books/cover/build.py jacket <short|full> <pages> <file.svg>
        back, spine and front in one piece for print; jacket.mjs calls it with the number of pages.

In the vector files shapes are shapes, Blake's lines are traced to paths and type is type. The grain
of the JPG is left out on purpose: the printer adds real paper.
"""

import json
import sys
from pathlib import Path

import cv2
import door
import numpy as np
from door import (
    CREAM,
    DEEP,
    GOLD,
    LAMP_BODY,
    LAMP_GOLD,
    NIGHT,
    PAPER,
    SCALE,
    TEAL,
    WORDS,
)

BOOKS = door.HERE.parents[2] / "public" / "books"
KEYS = ("short", "full")
GOLD_LINE = (192, 143, 58)

TRIM_W, TRIM_H, BLEED = 148.0, 210.0, 3.0
#: 154 x 216 mm, the front with its bleed.
SHEET_PX = 2244
MM = (TRIM_W + 2 * BLEED) / door.WIDTH

#: Thickness of one page (half a leaf) in mm, as print-on-demand services publish it for 90 gsm
#: stock: white 0.0572 (0.002252 in), cream 0.0635 (0.0025 in). Another printer gives its own figure.
PAGE_MM = {"white": 0.0572, "cream": 0.0635}
STOCK = "cream"


def spine_mm(pages: int) -> float:
    return round(pages * PAGE_MM[STOCK], 2)


def color(rgb: tuple[int, int, int]) -> str:
    return "#{:02x}{:02x}{:02x}".format(*rgb)


def points(line: list[tuple[float, float]]) -> str:
    return " ".join(f"{x / SCALE:.1f},{y / SCALE:.1f}" for x, y in line)


def trace(mask: np.ndarray, at: tuple[float, float, float]) -> str:
    """The lines of the mask as one path; specks under six pixels are dust."""
    x0, y0, scale = (v / SCALE for v in at)
    found, _ = cv2.findContours(
        mask.astype(np.uint8), cv2.RETR_CCOMP, cv2.CHAIN_APPROX_TC89_L1
    )
    out = []
    for contour in found:
        if cv2.contourArea(contour) < 6:
            continue
        line = cv2.approxPolyDP(contour, 0.7, True)[:, 0, :]
        if len(line) >= 3:
            spots = (f"{x0 + x * scale:.1f},{y0 + y * scale:.1f}" for x, y in line)
            out.append("M" + " ".join(spots) + "Z")
    return "".join(out)


def man(front: door.Front) -> tuple[str, str, str]:
    """Three paths: what is cream (the man, the hand), what is gold (the lamp), and what of the man
    is still below the doorway. That part is cut from the mask and not by a clipping path: Inkscape
    fills a clipping path with a hole in it."""
    gx, gy, r = door.GLOBE
    h, w = front.lines.shape
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    beam, hand = door.gold_zone(xx - gx, yy - gy, r, 1)
    zone = ((np.hypot(xx - gx, yy - gy) < r) | beam) & ~hand
    hard = front.lines > 0.5
    _, top, scale = front.walker
    below = yy * scale + top >= max(y for _, y in front.door)
    return (
        trace(hard & ~zone, front.walker),
        trace(hard & zone, front.walker),
        trace(hard & ~zone & below, front.walker),
    )


def art(key: str, front: door.Front) -> tuple[str, str]:
    """Definitions and drawing of a front in px of the page, without its letters."""
    w, h = front.width / SCALE, front.height / SCALE
    dark, near = (NIGHT, DEEP) if key == "full" else (DEEP, TEAL)
    lx, ly, lr = (v / SCALE for v in front.lamp)
    floor = front.floor / SCALE
    shape = "M" + " L".join(points(front.door).split(" ")) + "Z"
    if key == "full":
        shape += f"M0,{floor:.1f}H{w:.0f}V{h:.0f}H0Z"

    def glow(
        name: str, reach: float, rgb: tuple, stops: list[tuple[float, float]]
    ) -> str:
        steps = "".join(
            f'<stop offset="{at}" stop-color="{color(rgb)}" stop-opacity="{share}"/>'
            for at, share in stops
        )
        place = f'gradientUnits="userSpaceOnUse" cx="{lx:.1f}" cy="{ly:.1f}" r="{reach:.1f}"'
        return f'<radialGradient id="{key}-{name}" {place}>{steps}</radialGradient>'

    defs = [
        glow(
            "lit",
            950 if key == "full" else 1050,
            near,
            [(0, 0.82), (0.45, 0.2), (1, 0)],
        ),
        glow("halo", lr * 2.5, GOLD, [(0, 0.5), (0.5, 0.12), (1, 0)]),
        f'<clipPath id="{key}-in"><path d="{shape}"/></clipPath>',
    ]
    inside = f'clip-path="url(#{key}-in)"'
    draw = [
        f'<path d="{shape}" fill="{fill}"/>'
        for fill in (color(dark), f"url(#{key}-lit)", f"url(#{key}-halo)")
    ]
    if key == "full":
        pen = f'stroke="{color(CREAM)}" stroke-opacity="0.8" stroke-width="2"'
        draw.append(
            f'<polyline fill="none" {pen} points="{points(front.floor_line)}"/>'
        )
    else:
        pen = f'stroke="{color(NIGHT)}" stroke-opacity="0.9" stroke-width="2.2"'
        draw += [
            f'<polyline fill="none" {pen} points="{points(line)}"/>'
            for line in (front.floor_line, *front.jambs)
        ]
    body = f'fill="{color(LAMP_BODY)}" fill-opacity="0.82"'
    draw.append(f'<circle cx="{lx:.1f}" cy="{ly:.1f}" r="{lr:.1f}" {body}/>')
    cream, gold, foot = man(front)
    draw.append(
        f'<g fill-rule="evenodd"><path {inside} fill="{color(CREAM)}" d="{cream}"/>'
    )
    if key == "short":
        draw.append(f'<path fill="{color(NIGHT)}" d="{foot}"/>')
    draw.append(f'<path {inside} fill="{color(LAMP_GOLD)}" d="{gold}"/></g>')
    draw.append(
        f'<g fill="none" stroke="{color(LAMP_GOLD)}" stroke-linecap="round" {inside}>'
    )
    draw += [
        f'<polyline stroke-width="{width / SCALE:.1f}" points="{points(line)}"/>'
        for line, width in front.rays
    ]
    return "\n".join(defs), "\n".join([*draw, "</g>"])


def type_of(front: door.Front) -> str:
    """The letters of a front as SVG text, in px of the page."""
    out = []
    for t in front.letters:
        x, y, size, track = (v / SCALE for v in (t.x, t.y, t.size, t.track))
        style = ' font-style="italic"' if t.italic else ""
        if t.stroke:
            style += (
                f' stroke="{color(t.fill)}" stroke-width="{2 * t.stroke / SCALE:.1f}"'
            )
        out.append(
            f'<text x="{x:.1f}" y="{y:.1f}" font-size="{size:.1f}" letter-spacing="{track:.2f}" '
            f'fill="{color(t.fill)}"{style}>{t.text}</text>'
        )
    return "\n".join(out)


def letters_of(front: door.Front) -> list[dict]:
    """The same letters for a page of HTML: `middle` is the middle of the font's own line box, where
    a line of the height 0 has to stand for its baseline to fall in the right place. The hair of weight
    that the small 2 gets is left out: Chrome would put an outlined letter into the PDF as a drawing."""
    out = []
    for t in front.letters:
        up, down = door.font(door.ITALIC if t.italic else door.SERIF, 1000).getmetrics()
        size = t.size / SCALE * MM
        out.append(
            {
                "text": t.text,
                "left": round(t.x / SCALE * MM, 3),
                "middle": round(t.y / SCALE * MM - (up - down) / 2000 * size, 3),
                "size": round(size, 3),
                "track": round(t.track / t.size, 4),
                "color": color(t.fill),
                "italic": t.italic,
            }
        )
    return out


def fronts() -> None:
    letters = {}
    for key in KEYS:
        shop = door.front(key, 2560).image
        shop.save(BOOKS / f"cover-{key}.jpg", quality=90, subsampling=0, optimize=True)
        sheet = door.front(key, SHEET_PX, door.AUTHOR_FOOT_CUT)
        defs, drawing = art(key, sheet)
        w, h = door.WIDTH, SHEET_PX
        (BOOKS / "plates" / f"cover-{key}.svg").write_text(
            f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="154mm" height="216mm">\n'
            f'<defs>{defs}</defs>\n<rect width="{w}" height="{h}" fill="{color(PAPER)}"/>\n{drawing}\n</svg>\n',
            encoding="utf-8",
        )
        letters[key] = letters_of(sheet)
        print(f"cover-{key}: jpg {w} x 2560, svg, {len(letters[key])} lines of type")
    text = json.dumps(letters, indent=2, ensure_ascii=False)
    (door.HERE / "letters.json").write_text(text + "\n", encoding="utf-8")


def wrapped(text: str, size: float, width: float) -> list[str]:
    """Breaks a paragraph into lines of at most `width` mm."""
    face = door.font(door.SERIF, 200)
    lines, line = [], ""
    for word in text.split(" "):
        longer = f"{line} {word}".strip()
        if line and door.ruler().textlength(longer, font=face) * size / 200 > width:
            lines.append(line)
            line = word
        else:
            line = longer
    return [*lines, line]


def spine_type(key: str, middle: float, width: float) -> str:
    """Title from the top, author towards the foot, read with the head to the right."""
    capital = min(width * 0.40, 4.4)
    size = capital / door.capital_height(door.SERIF)
    first, *rest = WORDS["title"]
    two = ""
    if key == "short":
        place = f'font-size="{size * 0.62:.2f}" dy="{-capital * 0.5:.2f}" dx="{size * 0.03:.2f}"'
        two = f'<tspan fill="{color(GOLD)}" {place}>2</tspan>'
    turn = f"translate({middle - capital / 2:.2f},{BLEED + 14:.2f}) rotate(90)"
    small = size * 0.72
    end = f'x="{TRIM_H - 44:.2f}" y="{-(capital - capital * 0.72) / 2:.2f}" text-anchor="end"'
    return (
        f'<g transform="{turn}" font-size="{size:.2f}" letter-spacing="{size * 0.03:.3f}">'
        f'<text x="0" y="0"><tspan fill="{color(GOLD)}">{first}</tspan>'
        f'<tspan fill="{color(CREAM)}" dx="{size * 0.22:.2f}">{" ".join(rest)}</tspan>{two}</text>'
        f'<text {end} font-size="{small:.2f}" letter-spacing="{small * 0.14:.3f}" '
        f'fill="{color(CREAM)}">{WORDS["author"]}</text></g>'
    )


def back_type(key: str) -> str:
    x, width = BLEED + 18, TRIM_W - 36
    y = BLEED + 40
    out = [f'<g fill="{color(NIGHT)}">']
    for goal in WORDS["goals"]:
        out.append(
            f'<text x="{x}" y="{y:.2f}" font-size="7.6" font-style="italic">{goal}</text>'
        )
        y += 10.4
    y += 4
    pen = f'stroke="{color(GOLD_LINE)}" stroke-width="0.5"'
    out.append(f'<line x1="{x}" y1="{y:.2f}" x2="{x + 22}" y2="{y:.2f}" {pen}/>')
    y += 13
    for paragraph in WORDS[key]["quote"]:
        for line in wrapped(paragraph, 5.0, width):
            out.append(f'<text x="{x}" y="{y:.2f}" font-size="5">{line}</text>')
            y += 7.1
        y += 3.4
    y += 2.5
    out.append(
        f'<text x="{x}" y="{y:.2f}" font-size="4.3" font-style="italic">{WORDS["from"]}</text>'
    )
    site = f'font-size="4.6" letter-spacing="0.25" fill="{color(CREAM if key == "full" else NIGHT)}"'
    out.append(
        f'<text x="{x}" y="{BLEED + TRIM_H - 5.2:.2f}" {site}>{WORDS["site"]}</text></g>'
    )
    return "\n".join(out)


def jacket(key: str, pages: int, file: Path) -> None:
    spine = spine_mm(pages)
    front = door.front(key, SHEET_PX, door.AUTHOR_FOOT_CUT)
    defs, drawing = art(key, front)
    dark, ink = color(NIGHT if key == "full" else DEEP), color(NIGHT)
    left = BLEED + TRIM_W
    right = left + spine
    w, h = right + left, TRIM_H + 2 * BLEED
    floor = front.floor / SCALE * MM
    # the front's own left bleed lies under the spine and is cut off
    cut = f'<rect x="{BLEED / MM:.2f}" y="0" width="{(TRIM_W + BLEED) / MM + 2:.2f}" height="{h / MM:.2f}"/>'
    if key == "full":
        ground = f'<rect x="0" y="{floor:.2f}" width="{right:.2f}" height="{h - floor:.2f}" fill="{dark}"/>'
    else:
        pen = f'stroke="{ink}" stroke-opacity="0.9" stroke-width="0.21"'
        ground = (
            f'<line x1="0" y1="{floor:.2f}" x2="{left:.2f}" y2="{floor:.2f}" {pen}/>'
        )
    middle = left + spine / 2
    # an empty box for the bar code (2 x 1.2 in), standing on the floor
    box = f'x="{left - 62.8:.2f}" y="{floor - 36.5:.2f}" width="50.8" height="30.5"'
    file.write_text(
        "\n".join(
            [
                f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w:.2f} {h:.2f}" width="{w:.2f}mm" height="{h:.2f}mm">',
                f'<defs><style>text{{font-family:"Instrument Serif"}}</style>{defs}',
                f'<clipPath id="front-only">{cut}</clipPath></defs>',
                f'<rect width="{w:.2f}" height="{h:.2f}" fill="{color(PAPER)}"/>',
                f'<g transform="translate({right - BLEED:.3f},0) scale({MM:.6f})" clip-path="url(#front-only)">',
                f"{drawing}\n{type_of(front)}</g>",
                ground,
                f'<rect x="{left:.2f}" y="0" width="{spine:.2f}" height="{h:.2f}" fill="{dark}"/>',
                spine_type(key, middle, spine),
                f'<circle cx="{middle:.2f}" cy="{h - BLEED - 13:.2f}" r="{min(spine * 0.2, 2.2):.2f}" fill="{color(GOLD)}"/>',
                back_type(key),
                f'<rect {box} fill="#ffffff" stroke="{ink}" stroke-width="0.18"/>',
                "</svg>\n",
            ]
        ),
        encoding="utf-8",
    )
    size = {
        "pages": pages,
        "spine": spine,
        "width": round(w, 2),
        "height": h,
        "stock": STOCK,
    }
    print(json.dumps(size))


if __name__ == "__main__":
    match sys.argv[1:]:
        case ["front"]:
            fronts()
        case ["jacket", key, pages, file] if key in KEYS:
            jacket(key, int(pages), Path(file))
        case _:
            raise SystemExit(__doc__)
