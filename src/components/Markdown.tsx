import ReactMarkdown, { type Components } from "react-markdown";
import { withBase } from "@/lib/basePath";
import { imageSize } from "@/lib/images";

const components: Components = {
  img: ({ src, alt }) => (
    // eslint-disable-next-line @next/next/no-img-element -- static export, no image optimizer
    <img
      src={typeof src === "string" ? withBase(src) : undefined}
      alt={alt ?? ""}
      {...(typeof src === "string" ? imageSize(src) : {})}
      loading="lazy"
      decoding="async"
      className="border-line block h-auto w-full rounded border"
    />
  ),
};

// Server component: renders trusted repo content to HTML, ships no JS. Raw HTML in markdown is ignored.
export function Markdown({ children }: { children: string }) {
  return (
    <div className="prose">
      <ReactMarkdown components={components}>{children}</ReactMarkdown>
    </div>
  );
}
