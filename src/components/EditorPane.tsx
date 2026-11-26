import { X, Circle, Lock } from "lucide-react";
import type { SpecFile } from "@/types";
import { CodeView } from "@/components/CodeView";
import { languageBadge } from "@/lib/languages";

interface TabsProps {
  files: SpecFile[];
  activePath: string | null;
  generatedPaths: ReadonlySet<string>;
  onSelect: (path: string) => void;
  onClose: (path: string) => void;
}

export function EditorTabs({ files, activePath, generatedPaths, onSelect, onClose }: TabsProps) {
  return (
    <div className="flex h-9 items-stretch overflow-x-auto border-b border-zinc-800 bg-zinc-900">
      {files.map((file) => {
        const isActive = file.path === activePath;
        return (
          <div
            key={file.path}
            onClick={() => onSelect(file.path)}
            title={file.path}
            className={`group flex cursor-pointer items-center gap-2 border-r border-zinc-800 px-3 text-[12px] transition-colors ${
              isActive ? "bg-zinc-950 text-zinc-100" : "bg-zinc-900 text-zinc-500 hover:text-zinc-300"
            }`}
          >
            <span className="rounded bg-zinc-800 px-1 text-[9px] font-bold uppercase text-zinc-400">
              {languageBadge(file.language)}
            </span>
            <span className={`whitespace-nowrap ${generatedPaths.has(file.path) ? "text-emerald-300/90" : ""}`}>
              {file.name}
            </span>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onClose(file.path);
              }}
              aria-label={`Close ${file.name}`}
              className={`ml-1 rounded p-0.5 transition-opacity hover:bg-zinc-700 ${
                isActive ? "opacity-70" : "opacity-0 group-hover:opacity-100"
              }`}
            >
              <X size={12} />
            </button>
          </div>
        );
      })}
    </div>
  );
}

interface PaneProps {
  file: SpecFile | null;
  revealLine?: number | null;
  generated?: boolean;
}

export function EditorPane({ file, revealLine, generated }: PaneProps) {
  if (!file) {
    return (
      <div className="flex flex-1 items-center justify-center bg-zinc-950 text-zinc-600">
        <div className="text-center">
          <Circle size={40} className="mx-auto mb-3 text-zinc-700" strokeWidth={1} />
          <p className="text-sm">Select a file to preview</p>
          <p className="mt-1 text-xs text-zinc-700">Kiro spec-driven workspace</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col overflow-hidden bg-zinc-950">
      <div className="flex items-center gap-2 border-b border-zinc-800/60 px-3 py-1 text-[11px] text-zinc-500">
        <span className="truncate font-mono">{file.path.split("/").join(" › ")}</span>
        <span className="ml-auto flex shrink-0 items-center gap-1 text-zinc-600">
          <Lock size={10} /> {generated ? "generated · read-only" : "read-only"}
        </span>
      </div>
      <div className="flex-1 overflow-auto">
        <CodeView content={file.content} language={file.language} revealLine={revealLine} />
      </div>
    </div>
  );
}
