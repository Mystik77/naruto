"""Split a grid of arena backgrounds (panels separated by dark lines) into one PNG per background.

    python scripts/split-backgrounds.py SHEET --names leaf-village,valley-falls,rain-village,ruins

Panels are read left to right, then top to bottom. Each one is written to
frontend/public/art-private/backgrounds/<name>.png (git-ignored), cropped to the arena's 17:7 shape
(centered, keeping the bottom so the floor stays) and resized to 1360x560, as
frontend/public/art-private/README.md asks.

Separator lines are found as rows and columns that are almost entirely dark, so the panels must be
split by such lines. Needs Pillow (pip install pillow).
"""

from __future__ import annotations

import argparse
import sys
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
DEFAULT_OUT = ROOT / "frontend" / "public" / "art-private" / "backgrounds"

DARK = 40  # brightness (0–255) below which a pixel counts as part of a separator line
LINE_SHARE = 0.9  # share of a row or column that must be dark for it to be a separator
EDGE_TRIM = 2  # pixels shaved off each panel edge, to drop the anti-aliased rim of the line
WIDTH, HEIGHT = 1360, 560  # arena background size (17:7)


def spans(dark: list[bool]) -> list[tuple[int, int]]:
    """[start, end) ranges between separator lines (runs of False in `dark`)."""
    out: list[tuple[int, int]] = []
    start = None
    for i, is_line in enumerate(dark + [True]):
        if not is_line and start is None:
            start = i
        elif is_line and start is not None:
            out.append((start, i))
            start = None
    return [(a + EDGE_TRIM, b - EDGE_TRIM) for a, b in out if b - a > 4 * EDGE_TRIM + 20]


def find_panels(sheet: Image.Image) -> list[tuple[int, int, int, int]]:
    gray = sheet.convert("L")
    w, h = gray.size
    px = gray.load()
    dark_cols = [sum(px[x, y] < DARK for y in range(h)) > LINE_SHARE * h for x in range(w)]
    dark_rows = [sum(px[x, y] < DARK for x in range(w)) > LINE_SHARE * w for y in range(h)]
    return [(x0, y0, x1, y1) for y0, y1 in spans(dark_rows) for x0, x1 in spans(dark_cols)]


def to_arena(panel: Image.Image) -> Image.Image:
    """Crop to 17:7 (centered horizontally, keeping the bottom where the floor is), then resize."""
    w, h = panel.size
    target = WIDTH / HEIGHT
    if w / h > target:
        cw = round(h * target)
        x0 = (w - cw) // 2
        panel = panel.crop((x0, 0, x0 + cw, h))
    else:
        ch = round(w / target)
        panel = panel.crop((0, h - ch, w, h))
    return panel.resize((WIDTH, HEIGHT), Image.LANCZOS)


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("sheet", type=Path, help="the image with the backgrounds in a grid")
    parser.add_argument("--names", required=True, help="background names, left to right then top to bottom")
    parser.add_argument("--out", type=Path, default=DEFAULT_OUT, help="folder (default: art-private/backgrounds)")
    parser.add_argument("--force", action="store_true", help="overwrite existing files")
    args = parser.parse_args()

    names = [n.strip() for n in args.names.split(",") if n.strip()]
    sheet = Image.open(args.sheet).convert("RGB")
    panels = find_panels(sheet)
    if len(panels) != len(names):
        print(f"Found {len(panels)} panels {panels}, but got {len(names)} names.", file=sys.stderr)
        return 1

    args.out.mkdir(parents=True, exist_ok=True)
    for name, box in zip(names, panels):
        out = args.out / f"{name}.png"
        if out.exists() and not args.force:
            print(f"skip {out.relative_to(ROOT)} (exists; use --force to overwrite)")
            continue
        to_arena(sheet.crop(box)).save(out)
        print(f"wrote {out.relative_to(ROOT)}  from panel {box}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
