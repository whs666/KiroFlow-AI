import { X, Circle } from "lucide-react";
import type { SpecFile } from "../types";

interface Props {
  files: SpecFile[];
  activePath: string | null;
  onSelect: (path: string) => void;
  onClose: (path: string) => void;
}

function fileIcon(lang: string) {
  if (lang === "markdown") return "md";
  if (lang === "json") return "{}";
  if (lang === "python") return "py";
  if (lang === "typescript") return "ts";
  return "txt";
}

export function EditorTabs({ files, activePath, onSelect, onClose }: Props) {
  return (
    <div className="flex h-9 items-stretch overflow-x-auto border-b border-zinc-800 bg-zinc-900">
      {files.map((file) => {
        const isActive = file.path === activePath;
        return (
          <div
            key={file.path}
            onClick={() => onSelect(file.path)}
            className={`group flex cursor-pointer items-center gap-2 border-r border-zinc-800 px-3 text-[12px] transition-colors ${
              isActive ? "bg-zinc-950 text-zinc-100" : "bg-zinc-900 text-zinc-500 hover:text-zinc-300"
            }`}
          >
            <span className="rounded bg-zinc-800 px-1 text-[9px] font-bold uppercase text-zinc-400">
              {fileIcon(file.language)}
            </span>
            <span className="whitespace-nowrap">{file.name}</span>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onClose(file.path);
              }}
              className="ml-1 rounded p-0.5 opacity-0 transition-opacity hover:bg-zinc-700 group-hover:opacity-100"
            >
              <X size={12} />
            </button>
          </div>
        );
      })}
    </div>
  );
}

export function EditorPane({ file }: { file: SpecFile | null }) {
  if (!file) {
    return (
      <div className="flex flex-1 items-center justify-center bg-zinc-950 text-zinc-600">
        <div className="text-center">
          <Circle size={40} className="mx-auto mb-3 text-zinc-700" strokeWidth={1} />
          <p className="text-sm">Select a spec file to preview</p>
          <p className="mt-1 text-xs text-zinc-700">Kiro spec-driven workspace</p>
        </div>
      </div>
    );
  }

  const lines = file.content.split("\n");

  return (
    <div className="flex flex-1 flex-col bg-zinc-950">
      <div className="flex-1 overflow-auto">
        <div className="flex min-h-full">
          <div className="select-none border-r border-zinc-800/60 px-3 py-3 text-right font-mono text-[12px] leading-[1.6] text-zinc-700">
            {lines.map((_, i) => (
              <div key={i}>{i + 1}</div>
            ))}
          </div>
          <pre className="flex-1 overflow-x-auto py-3 pl-4 pr-8 font-mono text-[12.5px] leading-[1.6] text-zinc-300">
            <code>{file.content}</code>
          </pre>
        </div>
      </div>
    </div>
  );
}
