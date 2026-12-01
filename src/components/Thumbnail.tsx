import type { Project } from "@/lib/content";
import { withBase } from "@/lib/basePath";
import { THUMBNAIL_WIDTHS } from "@/lib/images";

type Props = {
  image: NonNullable<Project["thumbnail"]>;
  // true for the image likely in the first screen (it is the LCP candidate).
  eager?: boolean;
  className?: string;
  sizes?: string;
};

// Server component, no JS. Default size: the case-study reading column (max-w-3xl minus padding).
const DEFAULT_SIZES = "(min-width: 768px) 720px, calc(100vw - 3rem)";
const srcSet = (src: string, ext: string) =>
  THUMBNAIL_WIDTHS.map((w) => `${withBase(src)}-${w}.${ext} ${w}w`).join(", ");

export function Thumbnail({
  image,
  eager = false,
  className = "border-line block h-auto w-full rounded border",
  sizes = DEFAULT_SIZES,
}: Props) {
  const largest = THUMBNAIL_WIDTHS[THUMBNAIL_WIDTHS.length - 1];
  return (
    <picture>
      <source
        type="image/avif"
        srcSet={srcSet(image.src, "avif")}
        sizes={sizes}
      />
      <img
        src={`${withBase(image.src)}-${largest}.webp`}
        srcSet={srcSet(image.src, "webp")}
        sizes={sizes}
        alt={image.alt}
        width={image.width}
        height={image.height}
        loading={eager ? "eager" : "lazy"}
        fetchPriority={eager ? "high" : undefined}
        decoding="async"
        className={className}
      />
    </picture>
  );
}
