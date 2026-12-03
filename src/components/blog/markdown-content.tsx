import type { ReactNode } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { slugify } from "@/lib/markdown";

function textOf(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join("");
  if (node && typeof node === "object" && "props" in node) return textOf((node as { props: { children?: ReactNode } }).props.children);
  return "";
}

/**
 * Markdown → React. react-markdown never renders raw HTML (no XSS surface), so CMS-authored content is safe.
 * Heading ids replicate extractHeadings() (same slug + de-duplication) so the TOC anchors line up.
 */
export function MarkdownContent({ source }: { source: string }) {
  const seen = new Map<string, number>();
  const idFor = (children: ReactNode) => {
    const base = slugify(textOf(children));
    const n = seen.get(base) ?? 0;
    seen.set(base, n + 1);
    return n === 0 ? base : `${base}-${n}`;
  };

  return (
    <div className="prose-vora">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h2: ({ children }) => <h2 id={idFor(children)}>{children}</h2>,
          h3: ({ children }) => <h3 id={idFor(children)}>{children}</h3>,
          a: ({ href, children }) => (
            <a href={href} {...(href?.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
              {children}
            </a>
          ),
          table: ({ children }) => (
            <div className="overflow-x-auto">
              <table>{children}</table>
            </div>
          ),
        }}
      >
        {source}
      </ReactMarkdown>
    </div>
  );
}
