"use client";

import { useEffect, useRef, useState } from "react";
import { unscramble } from "@/lib/email";
import { CopyEmail } from "./CopyEmail";

// Contact row: a chip reading "Email" that flips over to the address (and Copy) on click.
// The address is rebuilt from `code` only then, so it is not in the page for harvesters.
export function EmailChip({ code }: { code: string }) {
  const [email, setEmail] = useState<string | null>(null);
  const link = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    if (email) link.current?.focus(); // the button is gone; keep the keyboard user in place
  }, [email]);

  if (!email)
    return (
      <>
        <button
          type="button"
          onClick={() => setEmail(unscramble(code))}
          className="email-chip font-display hover:text-accent border-line inline-flex min-h-12 items-center gap-3 rounded border px-4 text-[clamp(1.4rem,2.6vw,1.9rem)]"
        >
          Email
          <span className="text-muted font-sans text-sm">Show address</span>
        </button>
        <noscript>
          <span className="text-muted text-sm">
            The address appears with JavaScript on; LinkedIn works without it.
          </span>
        </noscript>
      </>
    );
  return (
    <>
      <a
        ref={link}
        href={`mailto:${email}`}
        className="flip-in font-display hover:text-accent text-[clamp(1.4rem,2.6vw,1.9rem)] [overflow-wrap:anywhere]"
      >
        {email}
      </a>
      <CopyEmail email={email} />
    </>
  );
}
