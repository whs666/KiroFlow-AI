import {
  ChevronRight,
  ChevronDown,
  FileText,
  FileCode,
  FileJson,
  Folder,
  FolderOpen,
  Bot,
  Webhook,
  Settings2,
  Database,
  Container,
  Boxes,
} from "lucide-react";
import { useState } from "react";
import type { TreeNode } from "@/types";

interface Props {
  tree: TreeNode[];
  activePath: string | null;
  generatedPaths: ReadonlySet<string>;
  onSelect: (path: string) => void;
}

function iconFor(node: TreeNode) {
  switch (node.language) {
    case "markdown":
      return <FileText size={14} className="text-blue-400/80" />;
    case "json":
      return <FileJson size={14} className="text-amber-400/80" />;
    case "python":
      return <FileCode size={14} className="text-emerald-400/80" />;
    case "typescript":
      return <FileCode size={14} className="text-blue-400/80" />;
    case "sql":
      return <Database size={14} className="text-orange-400/80" />;
    case "yaml":
      return <Settings2 size={14} className="text-rose-400/80" />;
    case "dockerfile":
      return <Container size={14} className="text-sky-400/80" />;
    default:
      return <FileText size={14} className="text-zinc-400" />;
  }
}

interface RowProps {
  node: TreeNode;
  depth: number;
  activePath: string;
  generatedPaths: ReadonlySet<string>;
  onSelect: (p: string) => void;
}

function NodeRow({ node, depth, activePath, generatedPaths, onSelect }: RowProps) {
  const [open, setOpen] = useState(depth < 3);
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
        {open &&
          node.children?.map((child) => (
            <NodeRow
              key={child.path}
              node={child}
              depth={depth + 1}
              activePath={activePath}
              generatedPaths={generatedPaths}
              onSelect={onSelect}
            />
          ))}
      </div>
    );
  }

  const generated = generatedPaths.has(node.path);
  return (
    <button
      onClick={() => onSelect(node.path)}
      title={node.path}
      className={`flex w-full items-center gap-1 py-[3px] pr-2 text-left text-[13px] transition-colors ${
        isActive ? "bg-sky-500/15 text-white" : "text-zinc-400 hover:bg-zinc-800/60 hover:text-zinc-200"
      }`}
      style={{ paddingLeft: depth * 12 + 20 }}
    >
      {iconFor(node)}
      <span className={`truncate ${generated && !isActive ? "text-emerald-300/90" : ""}`}>{node.name}</span>
      {generated && <span className="ml-auto font-mono text-[10px] text-emerald-400">A</span>}
    </button>
  );
}

export function FileExplorer({ tree, activePath, generatedPaths, onSelect }: Props) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between px-3 py-2 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
        Explorer
        {generatedPaths.size > 0 && (
          <span className="rounded-full bg-emerald-500/15 px-1.5 font-mono text-[10px] normal-case tracking-normal text-emerald-400">
            +{generatedPaths.size}
          </span>
        )}
      </div>
      <div className="flex-1 overflow-y-auto pb-2">
        {tree.map((node) => (
          <NodeRow
            key={node.path}
            node={node}
            depth={0}
            activePath={activePath ?? ""}
            generatedPaths={generatedPaths}
            onSelect={onSelect}
          />
        ))}
      </div>
    </div>
  );
}

const AGENTS = [
  { name: "backend-agent", icon: FileCode, desc: "Generates API routes, models, migrations" },
  { name: "frontend-agent", icon: FileText, desc: "Generates React + TypeScript components" },
  { name: "infra-agent", icon: Boxes, desc: "Generates Dockerfile + CI workflow" },
  { name: "qa-agent", icon: Bot, desc: "Generates and runs tests, reports coverage" },
];

const HOOKS = [
  { name: "on-spec-change", icon: Webhook, desc: "Re-parses specs and invalidates caches when specs change" },
  { name: "pre-build", icon: Settings2, desc: "Runs tsc + eslint + tests before any commit" },
];

interface CardListProps {
  title: string;
  dir: string;
  items: { name: string; icon: typeof Bot; desc: string }[];
  iconClass: string;
  onOpen: (path: string) => void;
}

function CardList({ title, dir, items, iconClass, onOpen }: CardListProps) {
  return (
    <div className="flex flex-col">
      <div className="px-3 py-2 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">{title}</div>
      <div className="space-y-1 px-2 pb-2">
        {items.map((a) => {
          const Icon = a.icon;
          return (
            <button
              key={a.name}
              onClick={() => onOpen(`${dir}/${a.name}.md`)}
              className="w-full rounded-lg border border-zinc-800 bg-zinc-900/50 p-3 text-left transition-colors hover:border-zinc-700 hover:bg-zinc-800/50"
            >
              <div className="flex items-center gap-2">
                <Icon size={15} className={iconClass} />
                <span className="text-[13px] font-medium text-zinc-200">{a.name}</span>
              </div>
              <p className="mt-1 text-[11px] leading-relaxed text-zinc-500">{a.desc}</p>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function AgentsPanel({ onOpen }: { onOpen: (path: string) => void }) {
  return <CardList title="Custom Agents" dir=".kiro/agents" items={AGENTS} iconClass="text-sky-400" onOpen={onOpen} />;
}

export function HooksPanel({ onOpen }: { onOpen: (path: string) => void }) {
  return <CardList title="Hooks" dir=".kiro/hooks" items={HOOKS} iconClass="text-emerald-400" onOpen={onOpen} />;
}
