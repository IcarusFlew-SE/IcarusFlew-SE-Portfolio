import { THUMBNAIL_WIDTHS, type Project } from "@/lib/content";

type Props = {
  image: NonNullable<Project["thumbnail"]>;
  // true for the image likely in the first screen (it is the LCP candidate).
  eager?: boolean;
};

// Server component, no JS. Reading column is max-w-3xl (768px) minus padding.
const sizes = "(min-width: 768px) 720px, calc(100vw - 3rem)";
const srcSet = (src: string, ext: string) =>
  THUMBNAIL_WIDTHS.map((w) => `${src}-${w}.${ext} ${w}w`).join(", ");

export function Thumbnail({ image, eager = false }: Props) {
  const largest = THUMBNAIL_WIDTHS[THUMBNAIL_WIDTHS.length - 1];
  return (
    <picture>
      <source
        type="image/avif"
        srcSet={srcSet(image.src, "avif")}
        sizes={sizes}
      />
      <img
        src={`${image.src}-${largest}.webp`}
        srcSet={srcSet(image.src, "webp")}
        sizes={sizes}
        alt={image.alt}
        width={image.width}
        height={image.height}
        loading={eager ? "eager" : "lazy"}
        fetchPriority={eager ? "high" : undefined}
        decoding="async"
        className="border-line block h-auto w-full rounded border"
      />
    </picture>
  );
}
