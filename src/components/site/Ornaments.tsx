import type { ReactNode } from "react";
import { ChapterLink } from "./ChapterLink";

// Four-point star, like the sparks in Goltzius's engravings. Decorative only.
export function Star() {
  return (
    <svg viewBox="-10 -10 20 20" aria-hidden="true">
      <path
        d="M0-10C1.2-2.4 2.4-1.2 10 0 2.4 1.2 1.2 2.4 0 10-1.2 2.4-2.4 1.2-10 0-2.4-1.2-1.2-2.4 0-10Z"
        fill="currentColor"
      />
    </svg>
  );
}

// The sun: menu button, loader and emblem are all this one object.
export function Sun({ bars = false }: { bars?: boolean }) {
  return (
    <svg viewBox="-50 -50 100 100" aria-hidden="true">
      {/* Wrapper: the interactive view turns it with scroll speed; the inner group keeps its CSS spin. */}
      <g className="sun-rays-wrap">
        <g
          className="sun-rays spin"
          style={{ ["--spin" as string]: "40s" }}
          stroke="#d9a441"
          strokeWidth="2.4"
          strokeLinecap="round"
        >
          <line y1="-47" y2="-37" />
          <line y1="47" y2="37" />
          <line x1="-47" x2="-37" />
          <line x1="47" x2="37" />
          <line x1="-33" y1="-33" x2="-26" y2="-26" />
          <line x1="33" y1="33" x2="26" y2="26" />
          <line x1="33" y1="-33" x2="26" y2="-26" />
          <line x1="-33" y1="33" x2="-26" y2="26" />
        </g>
      </g>
      <circle r="28" fill="#e4b65c" />
      <circle r="28" fill="none" stroke="#a87423" strokeWidth="1.2" />
      {bars && (
        <g stroke="#221811" strokeWidth="2.6" strokeLinecap="round">
          <line x1="-11" x2="11" y1="-6" y2="-6" />
          <line x1="-11" x2="11" y1="2" y2="2" />
          <line x1="-11" x2="4" y1="10" y2="10" />
        </g>
      )}
    </svg>
  );
}

type ChapterProps = {
  children: ReactNode;
  id: string;
  numeral: string; // chapter number, e.g. "II": read as part of the title
  as?: "h1" | "h2";
  anchor?: string; // id of the section it opens: adds a "copy link to this chapter" control
};

// Section title (DESIGN.md section 4): gilt numeral on the double rule, then the title.
// Left-aligned with the content it opens; the numeral is part of the accessible name.
export function ChapterHeading({
  children,
  id,
  numeral,
  as: Tag = "h2",
  anchor,
}: ChapterProps) {
  const heading = (
    <Tag id={id} className="chapter">
      <span className="chapter-num">
        {numeral}
        <span className="sr-only">.</span>
      </span>
      <span className="chapter-rule" aria-hidden="true">
        <Star />
      </span>
      <span className="chapter-title">{children}</span>
    </Tag>
  );
  if (!anchor) return heading;
  // The link sits outside the heading, so the heading's name stays just the title.
  return (
    <div className="chapter-head">
      {heading}
      <ChapterLink
        id={anchor}
        title={typeof children === "string" ? children : "this chapter"}
      />
    </div>
  );
}

export const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII"];

// Link label that rolls up to a gilt copy of itself on hover or keyboard focus (CSS only, .roll).
// The copy is CSS generated content with empty alt text, so the link's name is read once.
export function Roll({ children }: { children: string }) {
  return (
    <span className="roll" data-label={children}>
      <span>{children}</span>
    </span>
  );
}
