import { useEffect, useRef } from "react";
import { TerminalSquare, Trash2 } from "lucide-react";
import type { LogLine } from "../types";

interface Props {
  logs: LogLine[];
  onClear: () => void;
}

export function TerminalPanel({ logs, onClear }: Props) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  return (
    <div className="flex h-full flex-col bg-zinc-950">
      <div className="flex items-center justify-between border-b border-zinc-800 px-3 py-1.5">
        <div className="flex items-center gap-2">
          <TerminalSquare size={13} className="text-emerald-400" />
          <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">Terminal</span>
        </div>
        <button
          onClick={onClear}
          className="flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] text-zinc-600 hover:bg-zinc-800 hover:text-zinc-400"
        >
          <Trash2 size={11} /> Clear
        </button>
      </div>
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-3 py-2 font-mono text-[11.5px] leading-[1.6]">
        {logs.length === 0 ? (
          <p className="text-zinc-700">$ waiting for agent output...</p>
        ) : (
          logs.map((line) => (
            <div
              key={line.id}
              className={
                line.stream === "stderr"
                  ? "text-rose-400"
                  : line.stream === "system"
                  ? "text-sky-400"
                  : "text-zinc-400"
              }
            >
              {line.stream === "system" ? "" : "$ "}
              {line.text}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
