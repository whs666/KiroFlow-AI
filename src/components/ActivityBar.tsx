import { FileCode2, FolderTree, GitBranch, Settings, TerminalSquare, Bug, Files, Bot } from "lucide-react";

export type ActivityView = "explorer" | "agents" | "search" | "git" | "debug" | "settings";

interface Props {
  active: ActivityView;
  onSelect: (view: ActivityView) => void;
}

const ITEMS: { id: ActivityView; icon: typeof FileCode2; label: string }[] = [
  { id: "explorer", icon: Files, label: "Explorer" },
  { id: "agents", icon: Bot, label: "Agents" },
  { id: "search", icon: FolderTree, label: "Search" },
  { id: "git", icon: GitBranch, label: "Source Control" },
  { id: "debug", icon: Bug, label: "Run & Debug" },
  { id: "settings", icon: Settings, label: "Settings" },
];

export function ActivityBar({ active, onSelect }: Props) {
  return (
    <div className="flex w-12 flex-col items-center border-r border-zinc-800 bg-zinc-950 py-2">
      {ITEMS.map((item) => {
        const Icon = item.icon;
        const isActive = active === item.id;
        return (
          <button
            key={item.id}
            onClick={() => onSelect(item.id)}
            title={item.label}
            className={`group relative mb-1 flex h-10 w-10 items-center justify-center rounded-lg transition-colors ${
              isActive ? "text-white" : "text-zinc-500 hover:text-zinc-300"
            }`}
          >
            {isActive && (
              <span className="absolute left-0 top-1/2 h-6 w-0.5 -translate-y-1/2 rounded-full bg-sky-400" />
            )}
            <Icon size={22} strokeWidth={1.6} />
          </button>
        );
      })}
    </div>
  );
}

export function TerminalActivityIcon() {
  return <TerminalSquare size={22} />;
}
