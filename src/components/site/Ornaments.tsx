import clsx from "clsx";
import type { ReactNode } from "react";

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

type BandProps = {
  children: ReactNode;
  as?: "h2" | "p";
  id?: string;
  small?: boolean;
  numeral?: string; // chapter number, e.g. "I": read as part of the title
};

// Gilt band with a double rule: the section title (DESIGN.md section 4).
export function Band({
  children,
  as: Tag = "h2",
  id,
  small,
  numeral,
}: BandProps) {
  return (
    <div className={clsx("band", small && "band-sm")}>
      <Star />
      <Tag id={id}>
        {numeral && <span className="band-num">{numeral}.</span>}
        {children}
      </Tag>
      <Star />
    </div>
  );
}

export const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII"];
