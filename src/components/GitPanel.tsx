import { GitBranch, Check, AlertCircle, Loader2, Clock, FileCode, Database, GitCommit, UploadCloud, HardDrive } from "lucide-react";
import type { CommitInfo, GeneratedArtifact, SessionRecord } from "@/types";
import { COMMIT_BRANCH } from "@/data";

interface Props {
  artifacts: GeneratedArtifact[];
  commit: CommitInfo | null;
  isRunning: boolean;
  failed: boolean;
  pushing: boolean;
  sessions: SessionRecord[];
  storeBackend: "supabase" | "local";
  onPush: () => void;
  onOpen: (path: string) => void;
}

function timeAgo(iso: string) {
  const s = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 1000));
  if (s < 60) return `${s}s ago`;
  if (s < 3600) return `${Math.round(s / 60)}m ago`;
  if (s < 86400) return `${Math.round(s / 3600)}h ago`;
  return `${Math.round(s / 86400)}d ago`;
}

export function GitPanel({ artifacts, commit, isRunning, failed, pushing, sessions, storeBackend, onPush, onOpen }: Props) {
  const status = commit
    ? commit.pushed
      ? `Pushed ${commit.sha} to origin`
      : `Committed ${commit.sha}, not pushed`
    : failed
    ? "Quality gate failed — nothing committed"
    : isRunning
    ? "Generating artifacts..."
    : artifacts.length > 0
    ? "Uncommitted changes"
    : "Pipeline idle";

  const canPush = !!commit && !commit.pushed && !pushing;

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-2 px-3 py-2 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
        <GitBranch size={13} className="text-sky-400" /> Source Control
      </div>
      <div className="flex-1 overflow-y-auto px-3 pb-2">
        <div className="mb-3 rounded-lg border border-zinc-800 bg-zinc-900/50 p-3">
          <div className="flex items-center gap-2 text-[12px] text-zinc-300">
            <GitBranch size={13} className="text-sky-400" />
            <span className="font-mono">{COMMIT_BRANCH}</span>
          </div>
          <p className={`mt-1.5 text-[11px] ${failed ? "text-rose-400" : "text-zinc-500"}`}>{status}</p>
          {commit && (
            <div className="mt-2 flex items-start gap-1.5 border-t border-zinc-800 pt-2 text-[11px] text-zinc-400">
              <GitCommit size={12} className="mt-0.5 shrink-0 text-zinc-500" />
              <span>
                <span className="font-mono text-amber-300">{commit.sha}</span> {commit.message}
              </span>
            </div>
          )}
        </div>

        <div className="mb-2 text-[10px] font-bold uppercase tracking-wider text-zinc-600">
          {commit ? "Committed files" : "Changes"} ({artifacts.length})
        </div>
        <div className="space-y-0.5">
          {artifacts.length > 0 ? (
            artifacts.map((f) => (
              <button
                key={f.path}
                onClick={() => onOpen(f.path)}
                title={f.path}
                className="flex w-full items-center gap-2 rounded py-0.5 text-left text-[12px] text-zinc-400 hover:bg-zinc-800/60 hover:text-zinc-200"
              >
                <span className="font-mono text-[10px] text-emerald-400">A</span>
                <FileCode size={12} className="shrink-0 text-zinc-600" />
                <span className="truncate">{f.path}</span>
              </button>
            ))
          ) : (
            <p className="text-[11px] text-zinc-700">Run the pipeline to generate artifacts</p>
          )}
        </div>

        <button
          onClick={onPush}
          disabled={!canPush}
          className={`mt-3 flex w-full items-center justify-center gap-1.5 rounded-lg py-2 text-[12px] font-medium transition-colors ${
            canPush ? "bg-sky-600 text-white hover:bg-sky-500" : "cursor-not-allowed bg-zinc-800 text-zinc-600"
          }`}
        >
          {pushing ? <Loader2 size={12} className="animate-spin" /> : <UploadCloud size={12} />}
          {pushing ? "Pushing..." : commit?.pushed ? "Pushed" : commit ? "Push to origin" : failed ? "Fix gate failure first" : "Pipeline incomplete"}
        </button>

        <div className="mt-4 text-[10px] font-bold uppercase tracking-wider text-zinc-600">Session History</div>
        <div className="mt-1 space-y-1">
          {sessions.length === 0 ? (
            <p className="text-[11px] text-zinc-700">No runs recorded yet</p>
          ) : (
            sessions.slice(0, 8).map((s) => (
              <div
                key={s.id}
                title={`${s.steps_done}/${s.steps_total} steps · ${(s.duration_ms / 1000).toFixed(1)}s`}
                className="flex items-center gap-2 rounded border border-zinc-800/60 bg-zinc-900/30 px-2 py-1.5"
              >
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
                <span className="ml-auto shrink-0 font-mono text-[10px] text-zinc-600">
                  {s.artifacts}f · {s.tests_passed}t · {timeAgo(s.created_at)}
                </span>
              </div>
            ))
          )}
        </div>
        <div className="mt-3 flex items-center gap-1.5 text-[10px] text-zinc-600">
          {storeBackend === "supabase" ? (
            <>
              <Database size={10} /> Persisted to Supabase
            </>
          ) : (
            <>
              <HardDrive size={10} /> Stored in this browser
            </>
          )}
        </div>
      </div>
    </div>
  );
}
