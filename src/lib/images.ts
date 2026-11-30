// Image helpers with no Node imports, so client components can use them too.

// Static hosting cannot resize images, so each thumbnail is pre-exported to public/
// as `${src}-${w}.avif` and `${src}-${w}.webp` for every width below.
export const THUMBNAIL_WIDTHS = [800, 1600] as const;

// Body images name their size in the file, e.g. `shot-1505x907.webp`, so the
// browser reserves the space before the image loads (no layout shift).
export function imageSize(src: string) {
  const m = /-(\d+)x(\d+)\.\w+$/.exec(src);
  return m ? { width: Number(m[1]), height: Number(m[2]) } : {};
}
