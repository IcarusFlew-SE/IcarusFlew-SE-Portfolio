"use client";

import { useEffect } from "react";

// A setting sun: half a disc on the horizon.
const SETTING =
  "data:image/svg+xml," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path d="M5 22a11 11 0 0 1 22 0Z" fill="#e4b65c" stroke="#a87423"/><path d="M2 22h28M7 26h18" stroke="#a87423" stroke-width="2" stroke-linecap="round"/></svg>',
  );

// While the tab is hidden: "The sun is setting..." and a setting-sun favicon. Both are put back
// exactly on return (the page's own title may have changed by then, so it is read at hide time).
export function TabTitle() {
  useEffect(() => {
    let saved: { title: string; icons: [HTMLLinkElement, string][] } | null =
      null;
    const onChange = () => {
      if (document.hidden && !saved) {
        const icons = [
          ...document.querySelectorAll<HTMLLinkElement>('link[rel~="icon"]'),
        ];
        saved = { title: document.title, icons: icons.map((l) => [l, l.href]) };
        document.title = "The sun is setting…";
        for (const l of icons) l.href = SETTING;
      } else if (!document.hidden && saved) {
        document.title = saved.title;
        for (const [l, href] of saved.icons) l.href = href;
        saved = null;
      }
    };
    document.addEventListener("visibilitychange", onChange);
    return () => document.removeEventListener("visibilitychange", onChange);
  }, []);
  return null;
}
