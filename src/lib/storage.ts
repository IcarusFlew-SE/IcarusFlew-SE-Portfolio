// Every browser storage key in one place: the head script in layout.tsx is built from these too.
export const STORAGE = {
  theme: "theme", // localStorage: "light" | "dark"; absent = follow the OS
  mode: "mode", // localStorage: "static" | "dynamic"
  loaded: "loaded", // sessionStorage: the loader already ran this session
  typecut: "typecut", // sessionStorage: JSON list of image URLs whose type-cut already played
} as const;
