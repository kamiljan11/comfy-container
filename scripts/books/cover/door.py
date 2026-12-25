"""The fronts of the two books, "The Door": one man with his own lamp walks into a dark doorway.

The picture is from William Blake's frontispiece to "Jerusalem", white line (about 1804-20), The
Metropolitan Museum of Art 17.3.2978, public domain (CC0). walker.png holds its lines as a mask: the
man and his lamp, without wall and writing. Letters: Instrument Serif (OFL, see fonts/).

All measures are written for a page 1600 x 2264 px (A5 with 3 mm bleed has the same shape). The
taller shop format, 1600 x 2560, only gets more wall above and more door below. `front(key, height)`
gives the picture and everything the vector files need (build.py).
"""

import json
import math
import random
from dataclasses import dataclass, field
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

HERE = Path(__file__).resolve().parent
WORDS = json.loads((HERE / "words.json").read_text(encoding="utf-8"))
SERIF = "InstrumentSerif-Regular.ttf"
ITALIC = "InstrumentSerif-Italic.ttf"

NIGHT = (7, 21, 29)
DEEP = (13, 50, 57)
TEAL = (28, 102, 107)
GOLD = (226, 178, 91)
LAMP_GOLD = (246, 208, 120)
LAMP_BODY = (140, 96, 34)
CREAM = (243, 234, 214)
PAPER = (231, 220, 194)

WIDTH = 1600
HEIGHT = 2264
#: The page is drawn twice as large and then reduced.
SCALE = 2

#: The globe of the lamp in walker.png: centre x, y and radius.
GLOBE = (1051, 1620, 234)
MARGIN = 110
TOP = 118
SPRING = 360
FLOOR = HEIGHT - 152
CAPITALS = 166
LEADING = 1.3
TRACK = 0.02
SMALL = 132
#: Where the author's name stands above the foot of the picture, and where on a sheet of which 3 mm
#: are cut away: there it keeps 3.3 mm to the cut, as printers ask for letters.
AUTHOR_FOOT = 54
AUTHOR_FOOT_CUT = 66


@dataclass
class Letters:
    """One line of type: left end of its baseline, in px of the large drawing."""

    text: str
    x: float
    y: float
    size: float
    track: float
    fill: tuple[int, int, int]
    italic: bool = False
    stroke: int = 0


@dataclass
class Front:
    """What a front is made of. `lines` is the mask of the man, `image` the finished picture; both are
    empty until full() or short() has drawn them."""

    width: int
    height: int
    door: list[tuple[float, float]] = field(default_factory=list)
    floor: float = 0
    floor_line: list[tuple[float, float]] = field(default_factory=list)
    jambs: list[list[tuple[float, float]]] = field(default_factory=list)
    walker: tuple[float, float, float] = (0, 0, 1)
    lines: np.ndarray = field(default_factory=lambda: np.zeros((1, 1), np.float32))
    lamp: tuple[float, float, float] = (0, 0, 1)
    rays: list[tuple[list[tuple[float, float]], int]] = field(default_factory=list)
    letters: list[Letters] = field(default_factory=list)
    image: Image.Image = field(default_factory=lambda: Image.new("RGB", (1, 1)))


def font(name: str, px: float) -> ImageFont.FreeTypeFont:
    return ImageFont.truetype(HERE / "fonts" / name, round(px))


def capital_height(name: str) -> float:
    """Height of a capital as a share of the size."""
    return -font(name, 100).getbbox("H", anchor="ls")[1] / 100


def ruler() -> ImageDraw.ImageDraw:
    return ImageDraw.Draw(Image.new("L", (4, 4)))


def line_width(text: str, face: ImageFont.FreeTypeFont, track: float = 0) -> float:
    return ruler().textlength(text, font=face, features=["kern"]) + track * (
        len(text) - 1
    )


def walker_lines() -> np.ndarray:
    mask = cv2.imread(str(HERE / "walker.png"), cv2.IMREAD_GRAYSCALE)
    return mask.astype(np.float32) / 255


def paper(w: int, h: int) -> Image.Image:
    rng = np.random.default_rng(7)
    grain = rng.normal(0, 1, (h // 2, w // 2)).astype(np.float32)
    grain = cv2.GaussianBlur(grain, (0, 0), 0.8)
    grain = cv2.resize(grain, (w, h), interpolation=cv2.INTER_CUBIC)
    cloud = rng.normal(0, 1, (h // 40, w // 40)).astype(np.float32)
    cloud = cv2.GaussianBlur(cloud, (0, 0), 2)
    cloud = cv2.resize(cloud, (w, h), interpolation=cv2.INTER_CUBIC)
    sheet = np.ones((h, w, 3), np.float32) * np.array(PAPER, np.float32)
    sheet += (grain * 5 + cloud * 5 * 1.6)[:, :, None]
    return Image.fromarray(np.clip(sheet, 0, 255).astype(np.uint8))


def arch(
    x0: float, x1: float, top: float, spring: float, bottom: float
) -> list[tuple[float, float]]:
    """Outline of the door, clockwise from its lower left corner; the head is half an ellipse."""
    steps = 120
    cx, half, rise = (x0 + x1) / 2, (x1 - x0) / 2, spring - top
    turns = [math.pi - math.pi * i / steps for i in range(1, steps)]
    head = [(cx + half * math.cos(t), spring - rise * math.sin(t)) for t in turns]
    return [(x0, bottom), (x0, spring), *head, (x1, spring), (x1, bottom)]


def tint(
    img: Image.Image, alpha: np.ndarray, color: tuple[int, int, int]
) -> Image.Image:
    """Lays one colour over the picture through a mask."""
    under = np.asarray(img).astype(np.float32)
    share = np.clip(alpha, 0, 1)[:, :, None]
    over = under * (1 - share) + np.array(color, np.float32) * share
    return Image.fromarray(over.astype(np.uint8))


def stamp(
    size: tuple[int, int], mask: np.ndarray, x: float, y: float, scale: float
) -> np.ndarray:
    """The mask, scaled, with its upper left corner at x, y on an empty page."""
    page = np.zeros((size[1], size[0]), np.float32)
    h, w = mask.shape
    nw, nh = max(1, round(w * scale)), max(1, round(h * scale))
    how = cv2.INTER_AREA if scale < 1 else cv2.INTER_CUBIC
    small = cv2.resize(mask, (nw, nh), interpolation=how)
    x, y = round(x), round(y)
    left, up = max(0, -x), max(0, -y)
    right, down = min(nw, size[0] - x), min(nh, size[1] - y)
    page[y + up : y + down, x + left : x + right] = np.clip(
        small[up:down, left:right], 0, 1
    )
    return page


def rays(
    cx: float, cy: float, r: float, count: int, width: float
) -> list[tuple[list[tuple[float, float]], int]]:
    """Rays in the manner of the plate: uneven in length and a little bent."""
    rng = random.Random(1907)
    out = []
    for i in range(count):
        turn = math.radians(
            -48 + 86 * (i + rng.uniform(-0.35, 0.35)) / max(1, count - 1)
        )
        length = rng.uniform(r * 0.3, r * 0.9)
        start = r * rng.uniform(1.05, 1.12)
        bend = rng.uniform(-0.035, 0.035)
        points = []
        for j in range(6):
            u = j / 5
            at = start + (r + length - start) * u
            t = turn + bend * u * u
            points.append((cx + at * math.cos(t), cy + at * math.sin(t)))
        out.append((points, max(1, round(width * rng.uniform(0.8, 1.15)))))
    return out


def light(
    img: Image.Image,
    door: np.ndarray,
    far: np.ndarray,
    reach: float,
    dark: tuple[int, int, int],
    lit: tuple[int, int, int],
    strength: float,
) -> Image.Image:
    """Fills the doorway; the lamp lifts its colour a little around itself."""
    glow = (np.clip(1 - far / reach, 0, 1) ** 2.1)[:, :, None]
    base, near = np.array(dark, np.float32), np.array(lit, np.float32)
    inside = base * (1 - glow * strength) + near * glow * strength
    rng = np.random.default_rng(11)
    h, w = door.shape
    grain = rng.normal(0, 1, (h // 2, w // 2)).astype(np.float32)
    grain = cv2.GaussianBlur(grain, (0, 0), 0.7)
    grain = cv2.resize(grain, (w, h), interpolation=cv2.INTER_CUBIC)[:, :, None]
    inside = inside * (1 + grain * 0.045) + grain * 1.2
    under = np.asarray(img).astype(np.float32)
    share = door[:, :, None]
    mixed = under * (1 - share) + inside * share
    return Image.fromarray(np.clip(mixed, 0, 255).astype(np.uint8))


def gold_zone(
    dx: np.ndarray, dy: np.ndarray, r: float, scale: float
) -> tuple[np.ndarray, np.ndarray]:
    """Where the lines are the lamp's (its globe, then its rays) and not the hand that carries it."""
    far = np.hypot(dx, dy)
    turn = np.degrees(np.arctan2(dy, dx))
    beam = (far >= r * 0.98) & (far < r * 2.3) & (turn > -74) & (turn < 106)
    hand = (
        (dx > -66 * scale)
        & (dx < 62 * scale)
        & (dy > -400 * scale)
        & (dy < -172 * scale)
    )
    return beam, hand


def colour_lamp(
    img: Image.Image,
    lines: np.ndarray,
    door: np.ndarray,
    grid: tuple[np.ndarray, np.ndarray],
    out: Front,
    scale: float,
    ray_width: float,
    count: int,
) -> Image.Image:
    """Cream for the man and his hand, gold for the globe and its rays."""
    lx, ly, r = out.lamp
    dx, dy = grid[0] - lx, grid[1] - ly
    far = np.hypot(dx, dy)
    img = tint(img, np.clip(1 - far / (r * 2.5), 0, 1) ** 2 * 0.5 * door, GOLD)
    globe = cv2.GaussianBlur((far < r).astype(np.float32), (0, 0), max(1.0, r * 0.012))
    img = tint(img, globe * 0.82 * door, LAMP_BODY)
    beam, hand = gold_zone(dx, dy, r, scale)
    hand = cv2.GaussianBlur(hand.astype(np.float32), (0, 0), 2)
    zone = np.maximum(globe, beam.astype(np.float32)) * (1 - hand)
    out.rays = rays(lx, ly, r, count, ray_width)
    drawn = Image.new("L", img.size, 0)
    pen = ImageDraw.Draw(drawn)
    for points, width in out.rays:
        pen.line(points, fill=255, width=width, joint="curve")
    soft = drawn.filter(ImageFilter.GaussianBlur(0.45 * SCALE))
    beams = np.asarray(soft).astype(np.float32) / 255 * door
    img = tint(img, lines * (1 - zone), CREAM)
    return tint(img, np.maximum(lines * zone, beams), LAMP_GOLD)


def set_line(img: Image.Image, out: Front, at: Letters) -> float:
    """Sets one line of type and notes it; gives back its right end."""
    out.letters.append(at)
    pen = ImageDraw.Draw(img)
    face = font(ITALIC if at.italic else SERIF, at.size)
    x = at.x
    if at.stroke:
        pen.text(
            (x, at.y),
            at.text,
            font=face,
            fill=at.fill,
            anchor="ls",
            stroke_width=at.stroke,
            stroke_fill=at.fill,
        )
        return x + pen.textlength(at.text, font=face)
    if not at.track:
        pen.text(
            (x, at.y),
            at.text,
            font=face,
            fill=at.fill,
            anchor="ls",
            features=["kern"],
        )
        return x + pen.textlength(at.text, font=face, features=["kern"])
    for i, letter in enumerate(at.text):
        pen.text((x, at.y), letter, font=face, fill=at.fill, anchor="ls")
        pair = at.text[i : i + 2]
        step = pen.textlength(pair, font=face, features=["kern"])
        if len(pair) == 2:
            step -= pen.textlength(pair[1], font=face)
        x += step + at.track
    return x - at.track


def set_title(
    img: Image.Image, out: Front, x: float, y: float, k: float, *, squared: bool
) -> None:
    """Three lines of one size, in the middle around x or, for the short book, from x on with its ²."""
    cap = CAPITALS * k
    size = cap / capital_height(SERIF)
    track = TRACK * size
    face = font(SERIF, size)
    for i, word in enumerate(WORDS["title"]):
        left = x if squared else x - line_width(word, face, track) / 2
        color = GOLD if i == 0 else CREAM
        base = y + i * cap * LEADING
        right = set_line(img, out, Letters(word, left, base, size, track, color))
        if squared and i == 2:
            # the small figure gets the weight of the capitals
            weight = max(1, round(size * 0.62 * 0.011))
            two = Letters(
                "2", right + cap * 0.06, base - cap * 0.5, size * 0.62, 0, GOLD
            )
            two.stroke = weight
            set_line(img, out, two)


def set_author(
    img: Image.Image, out: Front, x: float, y: float, k: float, fill: tuple
) -> None:
    size = 56 * k / capital_height(SERIF)
    set_line(img, out, Letters(WORDS["author"], x, y, size, 0.16 * size, fill))


def grid_of(w: int, h: int) -> tuple[np.ndarray, np.ndarray]:
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    return xx, yy


def full(height: int, author_foot: int) -> Front:
    k = SCALE
    w, h = WIDTH * SCALE, height * SCALE
    extra = (height - HEIGHT) * SCALE
    above = extra * 0.45
    below = extra - above
    hand = random.Random(7)
    out = Front(w, h)
    img = paper(w, h)
    left, right = MARGIN * k, (WIDTH - MARGIN) * k
    outline = arch(MARGIN, WIDTH - MARGIN, TOP, SPRING, HEIGHT + 800)
    out.door = [(x * k, y * k + above) for x, y in outline]
    out.floor = FLOOR * k + above + below
    shape = Image.new("L", (w, h), 0)
    pen = ImageDraw.Draw(shape)
    pen.polygon(out.door, fill=255)
    # the floor runs on to both edges: a doorway, not a slab
    pen.rectangle([0, out.floor, w, h], fill=255)
    door = np.asarray(shape).astype(np.float32) / 255
    grid = grid_of(w, h)
    out.lines = walker_lines()
    scale = 1050 * k / out.lines.shape[0]
    fx = 700 * k
    fy = (HEIGHT - 44) * k + above + below - out.lines.shape[0] * scale
    out.walker = (fx, fy, scale)
    out.lamp = (fx + GLOBE[0] * scale, fy + GLOBE[1] * scale, GLOBE[2] * scale)
    far = np.hypot(grid[0] - out.lamp[0], grid[1] - out.lamp[1])
    img = light(img, door, far, 950 * k, NIGHT, DEEP, 0.85)
    out.floor_line = [
        (x + hand.uniform(-0.9, 0.9) * k, out.floor + hand.uniform(-0.9, 0.9) * k)
        for x in np.linspace(left, right, 70)
    ]
    sill = Image.new("L", (w, h), 0)
    ImageDraw.Draw(sill).line(
        out.floor_line, fill=235, width=round(2.0 * k), joint="curve"
    )
    soft = sill.filter(ImageFilter.GaussianBlur(0.35 * SCALE))
    img = tint(img, np.asarray(soft).astype(np.float32) / 255 * door * 0.85, CREAM)
    middle = (left + right) / 2
    set_title(img, out, middle, 318 * k + above + CAPITALS * k, k, squared=False)
    man = stamp((w, h), out.lines, fx, fy, scale)
    img = colour_lamp(img, man, door, grid, out, scale, 2.0 * k, 10)
    edition = WORDS["full"]["edition"]
    x = middle - line_width(edition, font(ITALIC, SMALL * k)) / 2
    set_line(
        img,
        out,
        Letters(edition, x, 1066 * k + above, SMALL * k, 0, CREAM, italic=True),
    )
    set_author(img, out, 236 * k, (HEIGHT - author_foot) * k + above + below, k, CREAM)
    out.image = img.resize((WIDTH, height), Image.Resampling.LANCZOS)
    return out


def short(height: int, author_foot: int) -> Front:
    k = SCALE
    w, h = WIDTH * SCALE, height * SCALE
    above = (height - HEIGHT) * SCALE * 0.45
    hand = random.Random(7)
    out = Front(w, h)
    img = paper(w, h)
    left, top = MARGIN * k, TOP * k + above
    side = w - 2 * left
    right, foot = left + side, top + side
    out.door = [(left, top), (right, top), (right, foot), (left, foot)]
    door = np.zeros((h, w), np.float32)
    door[round(top) : round(foot), round(left) : round(right)] = 1
    grid = grid_of(w, h)
    # the same man, further off; at this size his lines need a little more weight
    out.lines = cv2.dilate(
        walker_lines(), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (3, 3))
    )
    scale = 640 * k / out.lines.shape[0]
    fx = 1010 * k
    fy = foot + 60 * k - out.lines.shape[0] * scale
    out.walker = (fx, fy, scale)
    out.lamp = (fx + GLOBE[0] * scale, fy + GLOBE[1] * scale, GLOBE[2] * scale)
    far = np.hypot(grid[0] - out.lamp[0], grid[1] - out.lamp[1])
    img = light(img, door, far, 1050 * k, DEEP, TEAL, 0.8)
    man = stamp((w, h), out.lines, fx, fy, scale)
    img = colour_lamp(img, man * door, door, grid, out, scale, 2.0 * k, 9)
    # his trailing foot is still on the paper
    img = tint(img, man * (1 - door), NIGHT)
    out.floor = h - 152 * k
    rest = Image.new("L", (w, h), 0)
    pen = ImageDraw.Draw(rest)
    width = round(2.2 * k)
    for x in (left, right):
        jamb = [
            (x + hand.uniform(-0.8, 0.8) * k, y)
            for y in np.linspace(foot, out.floor, 24)
        ]
        pen.line(jamb, fill=255, width=width, joint="curve")
        out.jambs.append([(x, foot), (x, out.floor)])
    out.floor_line = [
        (x, out.floor + hand.uniform(-0.8, 0.8) * k) for x in np.linspace(0, w, 80)
    ]
    pen.line(out.floor_line, fill=255, width=width, joint="curve")
    soft = rest.filter(ImageFilter.GaussianBlur(0.35 * SCALE))
    img = tint(img, np.asarray(soft).astype(np.float32) / 255 * 0.9, NIGHT)
    x = left + 126 * k
    set_title(img, out, x, top + 124 * k + CAPITALS * k, k, squared=True)
    edition = WORDS["short"]["edition"]
    set_line(
        img, out, Letters(edition, x, foot + 230 * k, SMALL * k, 0, NIGHT, italic=True)
    )
    set_author(img, out, x, h - author_foot * k, k, NIGHT)
    out.image = img.resize((WIDTH, height), Image.Resampling.LANCZOS)
    return out


def front(key: str, height: int = HEIGHT, author_foot: int = AUTHOR_FOOT) -> Front:
    return (full if key == "full" else short)(height, author_foot)
