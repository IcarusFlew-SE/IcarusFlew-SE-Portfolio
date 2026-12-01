// Hero roundel after Goltzius's "Phaethon" (1588): a circle of sky, an inscription ring,
// clouds, and the figure at rest. Server-rendered; the interactive view parts the clouds
// and lets the figure fall (components/experience/Effects.tsx).

import { withBase } from "@/lib/basePath";

export const PHAETHON = {
  src: withBase("/art/phaethon"),
  widths: [480, 800],
  alt: "Phaethon falling headfirst, after Hendrick Goltzius's 1588 engraving.",
} as const;

export const phaethonSrcSet = (ext: string) =>
  PHAETHON.widths.map((w) => `${PHAETHON.src}-${w}.${ext} ${w}w`).join(", ");

export function Roundel({ inscription }: { inscription?: string }) {
  // The ring repeats the text to fill the circle; textLength fits it exactly.
  const ring = inscription ? `${inscription} · ${inscription} ·` : "";
  return (
    <div className="roundel">
      {ring && (
        <svg
          className="roundel-ring spin"
          style={{ ["--spin" as string]: "90s" }}
          viewBox="0 0 400 400"
          aria-hidden="true"
        >
          <defs>
            <path
              id="inscription"
              d="M200,200 m-176,0 a176,176 0 1,1 352,0 a176,176 0 1,1 -352,0"
            />
          </defs>
          <circle cx="200" cy="200" r="194" strokeWidth="1" />
          <circle cx="200" cy="200" r="160" strokeWidth="1" />
          <text>
            <textPath
              href="#inscription"
              textLength="1090"
              lengthAdjust="spacing"
            >
              {ring}
            </textPath>
          </text>
        </svg>
      )}
      <div className="sky" aria-hidden="true">
        <div className="sky-sun" />
        <div className="cloud cloud-l" data-cloud="-1" />
        <div className="cloud cloud-r" data-cloud="1" />
        <div className="cloud cloud-b" data-cloud="0" />
      </div>
      <picture className="roundel-figure" id="phaethon-rest">
        <source
          type="image/avif"
          srcSet={phaethonSrcSet("avif")}
          sizes="(min-width: 60rem) 27vw, 66vw"
        />
        <img
          className="engraving"
          src={`${PHAETHON.src}-480.webp`}
          srcSet={phaethonSrcSet("webp")}
          sizes="(min-width: 60rem) 27vw, 66vw"
          width={480}
          height={503}
          alt={PHAETHON.alt}
          fetchPriority="high"
          decoding="async"
        />
      </picture>
    </div>
  );
}
