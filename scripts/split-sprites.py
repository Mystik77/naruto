"""Split a sheet of characters standing in a row into one PNG per character for the arena.

    python scripts/split-sprites.py SHEET --names naruto,sakura,gaara,kakashi [--state idle]

For each character it writes frontend/public/art-private/<name>/<state>.png (git-ignored), following the
art rules in frontend/public/art-private/README.md:
  - a white background is made transparent (flood-filled from the edges, so white inside a character,
    like Kakashi's hair, stays), and the anti-aliased edge is blended so there's no white halo; a sheet
    that is already transparent is kept as is, apart from clearing near-invisible compression noise;
  - the canvas is centered on the character's feet, with the feet on the bottom edge;
  - the image is scaled down to at most --height pixels tall.

Characters are found by the empty columns between them, so they must not overlap horizontally.
Needs Pillow (pip install pillow).
"""

from __future__ import annotations

import argparse
import sys
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
DEFAULT_OUT = ROOT / "frontend" / "public" / "art-private"

WHITE_THRESHOLD = 60  # how far from pure white still counts as background (0–255 per channel, summed)
MIN_GAP = 6  # empty columns needed between two characters
MIN_WIDTH = 40  # narrower runs are specks (stray pixels), not characters
FEET_BAND = 0.08  # bottom share of a character's height used to find where the feet are
PADDING = 8  # transparent margin around each character
ALPHA_FLOOR = 16  # pixels fainter than this are compression noise, not art


def remove_background(sheet: Image.Image) -> Image.Image:
    """Make the background transparent: everything near-white that's connected to the image border.

    Skipped when the sheet is already transparent (its corners are), so its own soft edges are kept.
    """
    img = sheet.convert("RGBA")
    w, h = img.size
    img.putalpha(img.getchannel("A").point(lambda a: 0 if a < ALPHA_FLOOR else a))
    corners = [(0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1)]
    if all(img.getpixel(c)[3] == 0 for c in corners):
        return img
    clear = (0, 0, 0, 0)
    border = [(x, 0) for x in range(w)] + [(x, h - 1) for x in range(w)]
    border += [(0, y) for y in range(h)] + [(w - 1, y) for y in range(h)]
    for x, y in border:
        r, g, b, a = img.getpixel((x, y))
        if a > 0 and (255 - r) + (255 - g) + (255 - b) <= WHITE_THRESHOLD:
            ImageDraw.floodfill(img, (x, y), clear, thresh=WHITE_THRESHOLD)
    return defringe(img)


def defringe(img: Image.Image) -> Image.Image:
    """Edge pixels are outline blended with the old white background: turn that blend into transparency.

    A pixel of brightness v on the edge is dark ink over white, so it becomes the ink color with alpha
    255 - v. Only light, grayish edge pixels are touched, so colored fills keep their color.
    """
    alpha = img.getchannel("A")
    transparent = alpha.point(lambda a: 255 if a == 0 else 0)
    near_edge = ImageChops.multiply(transparent.filter(ImageFilter.MaxFilter(3)), alpha.point(lambda a: 255 if a else 0))
    px = img.load()
    edge = near_edge.load()
    w, h = img.size
    for y in range(h):
        for x in range(w):
            if not edge[x, y]:
                continue
            r, g, b, a = px[x, y]
            lightest, darkest = max(r, g, b), min(r, g, b)
            if darkest < 120 or lightest - darkest > 40:
                continue  # dark outline or a real color: keep it
            px[x, y] = (0, 0, 0, min(a, 255 - darkest))
    return img


def column_runs(img: Image.Image) -> list[tuple[int, int]]:
    """[start, end) x ranges that contain something, split wherever MIN_GAP empty columns appear."""
    alpha = img.getchannel("A")
    w, h = img.size
    filled = [alpha.crop((x, 0, x + 1, h)).getbbox() is not None for x in range(w)]
    runs: list[tuple[int, int]] = []
    start, empty = None, 0
    for x, has in enumerate(filled + [False] * MIN_GAP):
        if has:
            if start is None:
                start = x
            empty = 0
        elif start is not None:
            empty += 1
            if empty >= MIN_GAP:
                runs.append((start, x - empty + 1))
                start, empty = None, 0
    return [r for r in runs if r[1] - r[0] >= MIN_WIDTH]


def feet_center(char: Image.Image) -> float:
    """Horizontal middle of the character's feet (the bottom band of opaque pixels)."""
    w, h = char.size
    band = char.getchannel("A").crop((0, int(h * (1 - FEET_BAND)), w, h))
    box = band.getbbox()
    return (box[0] + box[2]) / 2 if box else w / 2


def to_arena_canvas(char: Image.Image, max_height: int) -> Image.Image:
    """Center the canvas on the feet, feet on the bottom edge, then scale down to max_height."""
    w, h = char.size
    cx = feet_center(char)
    half = int(max(cx, w - cx)) + PADDING
    canvas = Image.new("RGBA", (half * 2, h + PADDING), (0, 0, 0, 0))
    canvas.paste(char, (half - round(cx), PADDING))
    if canvas.height > max_height:
        scale = max_height / canvas.height
        canvas = canvas.resize((round(canvas.width * scale), max_height), Image.LANCZOS)
    return canvas


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("sheet", type=Path, help="the image with the characters side by side")
    parser.add_argument("--names", required=True, help="character ids, left to right, e.g. naruto,sakura")
    parser.add_argument("--state", default="idle", help="sprite state to write: idle, cast, hurt or ko")
    parser.add_argument("--out", type=Path, default=DEFAULT_OUT, help="art folder (default: art-private)")
    parser.add_argument("--height", type=int, default=512, help="max output height in pixels")
    parser.add_argument("--force", action="store_true", help="overwrite existing files")
    args = parser.parse_args()

    names = [n.strip() for n in args.names.split(",") if n.strip()]
    img = remove_background(Image.open(args.sheet))
    runs = column_runs(img)
    if len(runs) != len(names):
        print(f"Found {len(runs)} characters at x ranges {runs}, but got {len(names)} names.", file=sys.stderr)
        return 1

    for name, (x0, x1) in zip(names, runs):
        piece = img.crop((x0, 0, x1, img.height))
        piece = piece.crop(piece.getbbox())
        out = args.out / name / f"{args.state}.png"
        if out.exists() and not args.force:
            print(f"skip {out.relative_to(ROOT)} (exists; use --force to overwrite)")
            continue
        out.parent.mkdir(parents=True, exist_ok=True)
        sprite = to_arena_canvas(piece, args.height)
        sprite.save(out)
        print(f"wrote {out.relative_to(ROOT)}  {sprite.width}x{sprite.height}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
