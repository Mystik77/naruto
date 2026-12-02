# scripts

Developer helpers that aren't part of the game build or CI.

## split-sprites.py

Splits a sheet of characters standing side by side into one arena sprite per character
(`frontend/public/art-private/<name>/<state>.png`, git-ignored). It handles both transparent sheets and
sheets on a white background, centers each canvas on the character's feet and scales to 512 px tall.

```
pip install pillow
python scripts/split-sprites.py frontend/public/art-private/_sheets/team7-gaara-kakashi.webp --names naruto,sakura,gaara,kakashi
```

- `--names`: character ids, left to right, as in `shared/src/data/characters/`.
- `--state`: `idle` (default), `cast`, `hurt` or `ko`.
- `--force`: overwrite existing sprites (otherwise they're skipped).

The characters must not overlap horizontally; the script finds them by the empty columns between them.
