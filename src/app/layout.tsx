import type { Metadata } from "next";
import { Cormorant_Garamond, Geist, Geist_Mono } from "next/font/google";
import { BASE_PATH, SITE_URL } from "@/lib/basePath";
import { STORAGE } from "@/lib/storage";
import { TabTitle } from "@/components/site/TabTitle";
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
  metadataBase: new URL(SITE_URL),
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
// 2. on the home page (the only page with the fall), the interactive view without reduced motion
//    reserves the right strip for Phaethon's fall (.fall-room), so the page never reflows when the effects load;
// 3. the home loader shows only on the first visit per session, in the interactive view,
//    without reduced motion. Anything that fails falls back to "no loader".
const headScript = `(function(){var d=document.documentElement;try{var t=localStorage.getItem("${STORAGE.theme}");if(t==="light"||t==="dark")d.dataset.theme=t;var q=new URLSearchParams(location.search).get("mode"),m=localStorage.getItem("${STORAGE.mode}"),c=navigator.connection,h=location.pathname==="${BASE_PATH}/",s=q==="static"||(q!=="dynamic"&&m==="static"),r=matchMedia("(prefers-reduced-motion: reduce)").matches;if(h&&!s&&!r)d.classList.add("fall-room");if(!h||sessionStorage.getItem("${STORAGE.loaded}")||s||r||(c&&c.saveData))d.classList.add("no-loader");else d.classList.add("loading")}catch(e){d.classList.add("no-loader")}})()`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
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
        <TabTitle />
      </body>
    </html>
  );
}
