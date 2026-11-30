import ReactMarkdown from "react-markdown";

// Server component: renders trusted repo content to HTML, ships no JS. Raw HTML in markdown is ignored.
export function Markdown({ children }: { children: string }) {
  return (
    <div className="prose">
      <ReactMarkdown>{children}</ReactMarkdown>
    </div>
  );
}
