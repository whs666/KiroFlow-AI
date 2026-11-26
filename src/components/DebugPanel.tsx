import { AlertCircle, Bug, Check, Circle, Loader2, Play, RotateCw } from "lucide-react";
import type { GenerationStep, LogLine } from "@/types";

interface Props {
  steps: GenerationStep[];
  logs: LogLine[];
  isRunning: boolean;
  onRun: () => void;
  onOpenHook: () => void;
}

function formatMs(ms: number) {
  return ms < 1000 ? `${ms}ms` : `${(ms / 1000).toFixed(1)}s`;
}

export function DebugPanel({ steps, logs, isRunning, onRun, onOpenHook }: Props) {
  const failed = steps.find((s) => s.status === "failed");
  const retried = steps.filter((s) => (s.attempts ?? 0) > 1);
  const stderr = logs.filter((l) => l.stream === "stderr");
  const started = steps.some((s) => s.status !== "pending");

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between px-3 py-2 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
        Run &amp; Debug
        <button
          onClick={onRun}
          disabled={isRunning}
          className="flex items-center gap-1 rounded bg-sky-600 px-2 py-0.5 text-[10px] normal-case tracking-normal text-white hover:bg-sky-500 disabled:cursor-not-allowed disabled:bg-zinc-800 disabled:text-zinc-600"
        >
          <Play size={10} /> {failed ? "Re-run" : "Run"}
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-3 pb-3">
        {!started ? (
          <div className="mt-8 text-center">
            <Bug size={28} className="mx-auto mb-2 text-zinc-700" />
            <p className="text-[12px] text-zinc-600">No run yet</p>
            <p className="mt-1 text-[11px] text-zinc-700">Step trace and gate failures appear here</p>
          </div>
        ) : (
          <>
            {failed && (
              <div className="mb-3 rounded-lg border border-rose-500/40 bg-rose-500/5 p-3">
                <div className="flex items-center gap-2 text-[12px] font-medium text-rose-300">
                  <AlertCircle size={13} /> {failed.title} failed
                </div>
                <p className="mt-1 break-all font-mono text-[11px] leading-relaxed text-rose-200/80">{failed.error}</p>
                <p className="mt-2 text-[11px] text-zinc-500">
                  Auto-fix pass did not resolve it. Per <code className="text-zinc-400">pre-build.md</code> this escalates
                  to a human reviewer.
                </p>
                <button onClick={onOpenHook} className="mt-2 text-[11px] text-sky-400 hover:underline">
                  Open pre-build.md
                </button>
              </div>
            )}
            {!failed && retried.length > 0 && (
              <div className="mb-3 rounded-lg border border-amber-500/30 bg-amber-500/5 p-3 text-[11px] text-amber-200/80">
                <div className="flex items-center gap-2 font-medium text-amber-300">
                  <RotateCw size={12} /> Recovered by auto-fix
                </div>
                {retried.map((s) => (
                  <p key={s.id} className="mt-1">
                    {s.title}: passed on attempt {s.attempts}
                  </p>
                ))}
              </div>
            )}

            <div className="mb-1 text-[10px] font-bold uppercase tracking-wider text-zinc-600">Step trace</div>
            <ol className="space-y-0.5">
              {steps.map((s, i) => (
                <li key={s.id} className="flex items-center gap-2 py-0.5 text-[11px]">
                  <span className="w-4 text-right font-mono text-zinc-700">{i + 1}</span>
                  {s.status === "done" ? (
                    <Check size={11} className="text-emerald-400" />
                  ) : s.status === "running" ? (
                    <Loader2 size={11} className="animate-spin text-sky-400" />
                  ) : s.status === "failed" ? (
                    <AlertCircle size={11} className="text-rose-400" />
                  ) : (
                    <Circle size={11} className="text-zinc-700" />
                  )}
                  <span className={`truncate ${s.status === "pending" ? "text-zinc-600" : "text-zinc-300"}`}>{s.title}</span>
                  <span className="ml-auto shrink-0 font-mono text-[10px] text-zinc-600">
                    {(s.attempts ?? 0) > 1 && <span className="mr-1 text-amber-400">×{s.attempts}</span>}
                    {s.durationMs > 0 ? formatMs(s.durationMs) : ""}
                  </span>
                </li>
              ))}
            </ol>

            {stderr.length > 0 && (
              <>
                <div className="mb-1 mt-3 text-[10px] font-bold uppercase tracking-wider text-zinc-600">stderr</div>
                <pre className="whitespace-pre-wrap break-all rounded border border-zinc-800 bg-zinc-950 p-2 font-mono text-[10.5px] leading-relaxed text-rose-300">
                  {stderr.map((l) => l.text).join("\n")}
                </pre>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}
