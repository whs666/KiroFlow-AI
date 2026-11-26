import { FileCode, Check, Copy, ExternalLink } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { GeneratedArtifact } from "@/types";
import { CodeView } from "@/components/CodeView";

interface Props {
  artifacts: GeneratedArtifact[];
  /** While running, the viewer follows the newest artifact. */
  follow: boolean;
  onOpen: (path: string) => void;
}

export function CodePreview({ artifacts, follow, onOpen }: Props) {
  const [activePath, setActivePath] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const copyTimer = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => () => clearTimeout(copyTimer.current), []);

  // Jump to each newly generated file while the pipeline runs.
  useEffect(() => {
    if (follow) setActivePath(null);
  }, [follow, artifacts.length]);

  const latest = artifacts[artifacts.length - 1];
  const current = artifacts.find((a) => a.path === activePath) ?? latest ?? null;

  const copy = async () => {
    if (!current) return;
    try {
      await navigator.clipboard.writeText(current.content);
      setCopied(true);
      clearTimeout(copyTimer.current);
      copyTimer.current = setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  };

  if (!current) {
    return (
      <div className="flex h-full items-center justify-center bg-zinc-950 text-zinc-700">
        <div className="text-center">
          <FileCode size={36} className="mx-auto mb-2" strokeWidth={1} />
          <p className="text-xs">Generated artifacts will appear here</p>
          <p className="mt-1 text-[11px] text-zinc-800">Run the pipeline to start</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col bg-zinc-950">
      <div className="flex items-center justify-between border-b border-zinc-800 px-3 py-1.5">
        <span className="truncate text-[11px] text-zinc-500">
          <span className="font-semibold uppercase tracking-wider">{current.agent}</span>
          <span className="ml-2 font-mono text-zinc-600">{artifacts.length} files</span>
        </span>
        <div className="flex items-center gap-1">
          <button
            onClick={() => onOpen(current.path)}
            className="flex items-center gap-1 rounded px-2 py-0.5 text-[10px] text-zinc-500 hover:bg-zinc-800 hover:text-zinc-300"
          >
            <ExternalLink size={11} /> Open
          </button>
          <button
            onClick={copy}
            className="flex items-center gap-1 rounded px-2 py-0.5 text-[10px] text-zinc-500 hover:bg-zinc-800 hover:text-zinc-300"
          >
            {copied ? <Check size={11} className="text-emerald-400" /> : <Copy size={11} />}
            {copied ? "Copied" : "Copy"}
          </button>
        </div>
      </div>
      <div className="flex items-stretch overflow-x-auto border-b border-zinc-800">
        {artifacts.map((f) => (
          <button
            key={f.path}
            onClick={() => setActivePath(f.path)}
            title={f.path}
            className={`whitespace-nowrap border-r border-zinc-800 px-3 py-1.5 text-[11px] transition-colors ${
              f.path === current.path ? "bg-zinc-900 text-zinc-200" : "text-zinc-600 hover:text-zinc-400"
            }`}
          >
            {f.name}
          </button>
        ))}
      </div>
      <div className="flex-1 overflow-auto">
        <CodeView content={current.content} language={current.language} size="sm" />
      </div>
    </div>
  );
}
