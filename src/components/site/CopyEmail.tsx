"use client";

import { useState } from "react";

// Click-to-copy with a visible result. The address itself stays plain, selectable text.
export function CopyEmail({ email }: { email: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");

  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setState("copied");
    } catch {
      setState("failed");
    }
    setTimeout(() => setState("idle"), 2200);
  }

  return (
    <button
      type="button"
      onClick={copy}
      className="border-line hover:text-accent min-h-11 rounded border px-3 font-mono text-xs tracking-wider uppercase"
    >
      <span aria-live="polite">
        {state === "copied"
          ? "Copied"
          : state === "failed"
            ? "Select and copy"
            : "Copy"}
      </span>
    </button>
  );
}
