// Built-in drawings used until a PNG exists. Origin = feet at bottom center, facing right, ~150 px tall.
import { Graphics } from "pixi.js";

export interface NinjaPalette {
  outfit: number;
  /** Legs / shading. */
  outfitDark: number;
  hair: number;
  skin: number;
}

const DEFAULT_PALETTE: NinjaPalette = { outfit: 0x2f4f6e, outfitDark: 0x24384e, hair: 0x3a2a22, skin: 0xf1c9a5 };

/**
 * Placeholder colors per character id, so fighters are told apart until real art exists.
 * Generic, element-themed colors — not the characters' real outfits.
 */
export const PLACEHOLDER_PALETTES: Readonly<Record<string, NinjaPalette>> = {
  genin: DEFAULT_PALETTE,
  naruto: { outfit: 0x2f6e52, outfitDark: 0x214d3a, hair: 0x6b4a2a, skin: 0xf1c9a5 }, // wind: green
  sasuke: { outfit: 0x4a2f6e, outfitDark: 0x33214d, hair: 0x1e1a24, skin: 0xefd2b8 }, // fire + lightning: violet
  kakashi: { outfit: 0x55606b, outfitDark: 0x3c444c, hair: 0x8a8f94, skin: 0xefd2b8 }, // all elements: grey
  sakura: { outfit: 0x7a2f45, outfitDark: 0x55202f, hair: 0x5a3a2a, skin: 0xf3cfb0 }, // earth + water: wine
  gaara: { outfit: 0x8a5a2e, outfitDark: 0x5f3e20, hair: 0x7a2e22, skin: 0xefd8c0 }, // wind + earth: sand
};

export function paletteFor(characterId: string | null): NinjaPalette {
  return (characterId && PLACEHOLDER_PALETTES[characterId]) || DEFAULT_PALETTE;
}

/** Original ninja design (no real character), recolored per character. */
export function drawNinja(palette: NinjaPalette = DEFAULT_PALETTE): Graphics {
  const { outfit, outfitDark, hair, skin } = palette;
  const g = new Graphics();
  g.ellipse(0, 0, 34, 7).fill(0x3e2f24);
  g.roundRect(-14, -32, 12, 30, 4).fill(outfitDark);
  g.roundRect(2, -32, 12, 30, 4).fill(outfitDark);
  g.roundRect(-18, -90, 36, 62, 10).fill(outfit);
  g.moveTo(18, -76).lineTo(42, -84).stroke({ width: 8, color: skin, cap: "round" });
  g.moveTo(-16, -74).lineTo(-28, -60).stroke({ width: 8, color: skin, cap: "round" });
  g.circle(0, -110, 20).fill(skin);
  g.moveTo(-18, -116)
    .quadraticCurveTo(-16, -134, 0, -134)
    .quadraticCurveTo(16, -134, 18, -118)
    .lineTo(-18, -116)
    .fill(hair);
  g.roundRect(-22, -122, 44, 9, 3).fill(0x8fa3b5);
  g.roundRect(-6, -121, 12, 7, 2).fill(0xc9d4dd);
  g.poly([-20, -118, -34, -106, -22, -112]).fill(0x8fa3b5);
  g.circle(8, -108, 2.5).fill(0x2b1e2f);
  return g;
}

/** Straw training dummy on a post. */
export function drawDummy(): Graphics {
  const g = new Graphics();
  g.ellipse(0, 0, 30, 6).fill(0x3e2f24);
  g.rect(-4, -82, 8, 82).fill(0x8a6a4a);
  g.roundRect(-34, -66, 68, 8, 3).fill(0x8a6a4a);
  g.ellipse(0, -50, 24, 30).fill(0xc9a66b);
  g.moveTo(-22, -62).lineTo(22, -62).moveTo(-24, -38).lineTo(24, -38).stroke({ width: 2, color: 0x8a6a4a });
  g.circle(0, -50, 11).stroke({ width: 4, color: 0xc0392b });
  g.circle(0, -50, 3).fill(0xc0392b);
  g.circle(0, -100, 16).fill(0xc9a66b);
  return g;
}

/** Dusk dojo backdrop, 680×280. */
export function drawBackdrop(): Graphics {
  const g = new Graphics();
  g.rect(0, 0, 680, 280).fill(0x2b1e2f);
  g.circle(560, 96, 46).fill(0xe8874a);
  g.poly([
    0, 170, 90, 128, 170, 166, 260, 120, 350, 168, 440, 132, 540, 170, 620, 140, 680, 160, 680, 212, 0, 212,
  ]).fill(0x33212f);
  g.rect(0, 210, 680, 70).fill(0x5b4636);
  g.rect(0, 210, 680, 5).fill(0x6e5642);
  g.moveTo(0, 245).lineTo(680, 245);
  for (const [x1, x2] of [
    [120, 108],
    [270, 264],
    [420, 426],
    [580, 592],
  ] as const)
    g.moveTo(x1, 215).lineTo(x2, 280);
  g.stroke({ width: 2, color: 0x4b392c });
  return g;
}
