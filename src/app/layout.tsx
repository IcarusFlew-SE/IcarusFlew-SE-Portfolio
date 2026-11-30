import type { Metadata } from "next";
import { Cormorant_Garamond, Geist, Geist_Mono } from "next/font/google";
import { getProfile } from "@/lib/content";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});
// Display face: a Garamond reads as the Renaissance without becoming costume.
const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["500", "600"],
  style: ["normal", "italic"],
});

const profile = getProfile();
const fullName = profile.handle
  ? `${profile.name} (${profile.handle})`
  : profile.name;

export const metadata: Metadata = {
  metadataBase: new URL("https://icarusflew-se.github.io"),
  title: {
    default: `${fullName} - ${profile.role}`,
    template: `%s | ${profile.name}`,
  },
  description: profile.intro ?? profile.tagline,
  openGraph: {
    type: "website",
    title: `${profile.name} - ${profile.role}`,
    description: profile.tagline,
    images: [{ url: "/og.png", width: 1200, height: 630, alt: profile.name }],
  },
  twitter: { card: "summary_large_image" },
};

// Runs before first paint (no flash):
// 1. a saved theme choice overrides the OS;
// 2. the home loader shows only on the first visit per session, in the interactive view,
//    without reduced motion. Anything that fails falls back to "no loader".
const headScript = `(function(){var d=document.documentElement;try{var t=localStorage.getItem("theme");if(t==="light"||t==="dark")d.dataset.theme=t;var q=new URLSearchParams(location.search).get("mode"),m=localStorage.getItem("mode"),c=navigator.connection;if(location.pathname!=="/"||sessionStorage.getItem("loaded")||q==="static"||(q!=="dynamic"&&m==="static")||matchMedia("(prefers-reduced-motion: reduce)").matches||(c&&c.saveData))d.classList.add("no-loader");else d.classList.add("loading")}catch(e){d.classList.add("no-loader")}})()`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} ${cormorant.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: headScript }} />
        <noscript>
          <style>{`.loader,.loader-sun{display:none}`}</style>
        </noscript>
      </head>
      {/* Extensions (e.g. Grammarly) add attributes to <body> before hydration. */}
      <body suppressHydrationWarning>
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
