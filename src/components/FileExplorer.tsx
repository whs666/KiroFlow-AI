import { ChevronRight, ChevronDown, FileText, FileCode, FileJson, Folder, FolderOpen, Bot, Webhook, Settings2 } from "lucide-react";
import { useState } from "react";
import type { TreeNode } from "../types";

interface Props {
  tree: TreeNode[];
  activePath: string | null;
  onSelect: (path: string) => void;
}

function iconFor(node: TreeNode) {
  if (node.type === "folder") {
    return <Folder size={14} className="text-sky-400/80" />;
  }
  if (node.language === "markdown") return <FileText size={14} className="text-blue-400/80" />;
  if (node.language === "json") return <FileJson size={14} className="text-amber-400/80" />;
  if (node.language === "python") return <FileCode size={14} className="text-emerald-400/80" />;
  if (node.language === "typescript") return <FileCode size={14} className="text-blue-400/80" />;
  return <FileText size={14} className="text-zinc-400" />;
}

function NodeRow({ node, depth, activePath, onSelect }: { node: TreeNode; depth: number; activePath: string; onSelect: (p: string) => void }) {
  const [open, setOpen] = useState(depth < 2);
  const isActive = activePath === node.path;

  if (node.type === "folder") {
    return (
      <div>
        <button
          onClick={() => setOpen((o) => !o)}
          className="flex w-full items-center gap-1 py-[3px] pr-2 text-left text-[13px] text-zinc-300 hover:bg-zinc-800/60"
          style={{ paddingLeft: depth * 12 + 4 }}
        >
          {open ? <ChevronDown size={13} className="text-zinc-500" /> : <ChevronRight size={13} className="text-zinc-500" />}
          {open ? <FolderOpen size={14} className="text-sky-400/80" /> : <Folder size={14} className="text-sky-400/80" />}
          <span className="truncate">{node.name}</span>
        </button>
        {open && node.children && (
          <div>
            {node.children.map((child) => (
              <NodeRow key={child.path} node={child} depth={depth + 1} activePath={activePath} onSelect={onSelect} />
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <button
      onClick={() => onSelect(node.path)}
      className={`flex w-full items-center gap-1 py-[3px] pr-2 text-left text-[13px] transition-colors ${
        isActive ? "bg-sky-500/15 text-white" : "text-zinc-400 hover:bg-zinc-800/60 hover:text-zinc-200"
      }`}
      style={{ paddingLeft: depth * 12 + 20 }}
    >
      {iconFor(node)}
      <span className="truncate">{node.name}</span>
    </button>
  );
}

export function FileExplorer({ tree, activePath, onSelect }: Props) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-2 px-3 py-2 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
        Explorer
      </div>
      <div className="flex-1 overflow-y-auto pb-2">
        {tree.map((node) => (
          <NodeRow key={node.path} node={node} depth={0} activePath={activePath ?? ""} onSelect={onSelect} />
        ))}
      </div>
    </div>
  );
}

export function AgentsPanel() {
  const agents = [
    { name: "backend-agent", icon: FileCode, desc: "Generates API routes, models, migrations" },
    { name: "frontend-agent", icon: FileText, desc: "Generates React + TypeScript components" },
    { name: "qa-agent", icon: Bot, desc: "Generates and runs tests, reports coverage" },
  ];
  return (
    <div className="flex h-full flex-col">
      <div className="px-3 py-2 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">Custom Agents</div>
      <div className="flex-1 space-y-1 px-2">
        {agents.map((a) => {
          const Icon = a.icon;
          return (
            <div key={a.name} className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-3">
              <div className="flex items-center gap-2">
                <Icon size={15} className="text-sky-400" />
                <span className="text-[13px] font-medium text-zinc-200">{a.name}</span>
              </div>
              <p className="mt-1 text-[11px] leading-relaxed text-zinc-500">{a.desc}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function HooksPanel() {
  const hooks = [
    { name: "on-spec-change", icon: Webhook, desc: "Re-parses specs and invalidates caches when specs change" },
    { name: "pre-build", icon: Settings2, desc: "Runs tsc + eslint + tests before any commit" },
  ];
  return (
    <div className="flex h-full flex-col">
      <div className="px-3 py-2 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">Hooks</div>
      <div className="flex-1 space-y-1 px-2">
        {hooks.map((h) => {
          const Icon = h.icon;
          return (
            <div key={h.name} className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-3">
              <div className="flex items-center gap-2">
                <Icon size={15} className="text-emerald-400" />
                <span className="text-[13px] font-medium text-zinc-200">{h.name}</span>
              </div>
              <p className="mt-1 text-[11px] leading-relaxed text-zinc-500">{h.desc}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
