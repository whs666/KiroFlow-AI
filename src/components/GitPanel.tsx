import { GitBranch, Check, AlertCircle, Loader2, Clock, FileCode, Database } from "lucide-react";
import type { GenerationStep, SessionRecord } from "../types";

interface Props {
  steps: GenerationStep[];
  isRunning: boolean;
  sessions: SessionRecord[];
  onPush: () => void;
}

export function GitPanel({ steps, isRunning, sessions, onPush }: Props) {
  const doneCount = steps.filter((s) => s.status === "done").length;
  const totalArtifacts = steps.filter((s) => s.status === "done").reduce((sum, s) => sum + (s.artifacts ?? 0), 0);
  const allDone = doneCount === steps.length && !isRunning;
  const hasFailed = steps.some((s) => s.status === "failed");

  const changedFiles = [
    ".kiro/specs/project-accelerator/requirements.md",
    ".kiro/specs/project-accelerator/design.md",
    ".kiro/specs/project-accelerator/tasks.md",
    "backend/src/routes/healthz.py",
    "backend/src/models/task.py",
    "backend/migrations/001_init.sql",
    "backend/tests/test_healthz.py",
    "frontend/src/components/TaskList.tsx",
    "frontend/src/api/client.ts",
    "frontend/src/pages/TasksPage.tsx",
    ".github/workflows/ci.yml",
    "Dockerfile",
  ];

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-2 px-3 py-2 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
        <GitBranch size={13} className="text-sky-400" /> Source Control
      </div>

      <div className="flex-1 overflow-y-auto px-3 pb-2">
        <div className="mb-3 rounded-lg border border-zinc-800 bg-zinc-900/50 p-3">
          <div className="flex items-center gap-2 text-[12px] text-zinc-300">
            <GitBranch size={13} className="text-sky-400" />
            <span className="font-mono">feat/spec-project-accelerator</span>
          </div>
          <p className="mt-1.5 text-[11px] text-zinc-500">
            {allDone ? "Ready to commit" : isRunning ? "Generating artifacts..." : "Pipeline idle"}
          </p>
        </div>

        <div className="mb-2 text-[10px] font-bold uppercase tracking-wider text-zinc-600">
          Changes ({allDone ? changedFiles.length : 0})
        </div>
        <div className="space-y-0.5">
          {allDone ? (
            changedFiles.map((f) => (
              <div key={f} className="flex items-center gap-2 py-0.5 text-[12px] text-zinc-400">
                <span className="font-mono text-[10px] text-emerald-400">M</span>
                <FileCode size={12} className="text-zinc-600" />
                <span className="truncate">{f}</span>
              </div>
            ))
          ) : (
            <p className="text-[11px] text-zinc-700">Run the pipeline to generate artifacts</p>
          )}
        </div>

        <button
          onClick={onPush}
          disabled={!allDone}
          className={`mt-3 w-full rounded-lg py-2 text-[12px] font-medium transition-colors ${
            allDone
              ? "bg-sky-600 text-white hover:bg-sky-500"
              : "cursor-not-allowed bg-zinc-800 text-zinc-600"
          }`}
        >
          {allDone ? "Commit & Push" : "Pipeline incomplete"}
        </button>

        <div className="mt-4 text-[10px] font-bold uppercase tracking-wider text-zinc-600">
          Session History
        </div>
        <div className="mt-1 space-y-1">
          {sessions.length === 0 ? (
            <p className="text-[11px] text-zinc-700">No runs recorded yet</p>
          ) : (
            sessions.slice(0, 8).map((s) => (
              <div key={s.id} className="flex items-center gap-2 rounded border border-zinc-800/60 bg-zinc-900/30 px-2 py-1.5">
                {s.status === "completed" ? (
                  <Check size={12} className="text-emerald-400" />
                ) : s.status === "failed" ? (
                  <AlertCircle size={12} className="text-rose-400" />
                ) : s.status === "running" ? (
                  <Loader2 size={12} className="animate-spin text-sky-400" />
                ) : (
                  <Clock size={12} className="text-zinc-600" />
                )}
                <span className="truncate text-[11px] text-zinc-400">{s.spec_name}</span>
                <span className="ml-auto font-mono text-[10px] text-zinc-600">
                  {s.artifacts}f · {s.tests_passed}t
                </span>
              </div>
            ))
          )}
        </div>

        {sessions.length > 0 && (
          <div className="mt-3 flex items-center gap-1.5 text-[10px] text-zinc-600">
            <Database size={10} /> Persisted to Supabase
          </div>
        )}
      </div>
    </div>
  );
}
