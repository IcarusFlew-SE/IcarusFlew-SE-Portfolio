// Type-cut (docs/09 item 1), pure part: image pixels -> glyph grid. Shared ramp with scripts/bake-typecut.mjs.
export const RAMP = " .:-=+*#%@"; // paper -> dense ink

// rgba: ImageData.data for a cols x rows sample. Returns one string per row.
// light: glyphs drawn light on a dark ground, so bright pixels get the dense glyphs.
export function toGlyphs(
  rgba: ArrayLike<number>,
  cols: number,
  rows: number,
  light = false,
) {
  const out: string[] = [];
  for (let y = 0; y < rows; y++) {
    let line = "";
    for (let x = 0; x < cols; x++) {
      const i = (y * cols + x) * 4;
      const lum =
        (0.2126 * rgba[i] + 0.7152 * rgba[i + 1] + 0.0722 * rgba[i + 2]) / 255;
      const ink = (light ? lum : 1 - lum) * (rgba[i + 3] / 255);
      line += RAMP[Math.min(RAMP.length - 1, Math.floor(ink * RAMP.length))];
    }
    out.push(line);
  }
  return out;
}
