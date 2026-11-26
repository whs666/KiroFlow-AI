import { useEffect, useMemo, useRef } from "react";
import { highlightLines, TOKEN_CLASS } from "@/lib/highlight";

interface Props {
  content: string;
  language: string;
  /** 1-based line to scroll to and highlight. */
  revealLine?: number | null;
  size?: "sm" | "md";
}

/** Read-only code view with a line-number gutter and syntax highlighting. */
export function CodeView({ content, language, revealLine, size = "md" }: Props) {
  const lines = useMemo(() => highlightLines(content, language), [content, language]);
  const lineRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    lineRef.current?.scrollIntoView({ block: "center" });
  }, [revealLine, content]);

  const text = size === "sm" ? "text-[11.5px]" : "text-[12.5px]";

  return (
    <div className={`min-w-full py-3 font-mono leading-[1.6] ${text}`}>
      {lines.map((tokens, i) => {
        const n = i + 1;
        const revealed = n === revealLine;
        return (
          <div
            key={i}
            ref={revealed ? lineRef : undefined}
            className={`flex ${revealed ? "bg-sky-500/10" : ""}`}
          >
            <span
              className={`sticky left-0 w-12 shrink-0 select-none border-r border-zinc-800/60 bg-zinc-950 pr-3 text-right ${
                revealed ? "text-sky-400" : "text-zinc-700"
              }`}
            >
              {n}
            </span>
            <span className="whitespace-pre pl-4 pr-8">
              {tokens.length === 0 ? " " : tokens.map((t, j) => (
                <span key={j} className={TOKEN_CLASS[t.kind]}>
                  {t.text}
                </span>
              ))}
            </span>
          </div>
        );
      })}
    </div>
  );
}
