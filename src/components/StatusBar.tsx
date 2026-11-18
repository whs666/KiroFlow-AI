import { GitBranch, Circle, Check, Loader2, AlertCircle, TerminalSquare, Zap } from "lucide-react";
import type { GenerationStep } from "../types";

interface Props {
  steps: GenerationStep[];
  isRunning: boolean;
}

export function StatusBar({ steps, isRunning }: Props) {
  const doneCount = steps.filter((s) => s.status === "done").length;
  const totalCount = steps.length;
  const failed = steps.some((s) => s.status === "failed");
  const allDone = doneCount === totalCount && !isRunning;
  const totalArtifacts = steps.filter((s) => s.status === "done").reduce((sum, s) => sum + (s.artifacts ?? 0), 0);
  const totalTests = 7;

  return (
    <div className="flex h-6 items-center justify-between border-t border-zinc-800 bg-sky-700 px-3 text-[11px] text-white">
      <div className="flex items-center gap-4">
        <span className="flex items-center gap-1">
          <GitBranch size={11} /> feat/spec-project-accelerator
        </span>
        <span className="flex items-center gap-1">
          {failed ? (
            <><AlertCircle size={11} /> Pipeline failed</>
          ) : allDone ? (
            <><Check size={11} /> Pipeline complete</>
          ) : isRunning ? (
            <><Loader2 size={11} className="animate-spin" /> Running {doneCount}/{totalCount}</>
          ) : (
            <><Circle size={11} /> Idle</>
          )}
        </span>
      </div>
      <div className="flex items-center gap-4">
        <span className="flex items-center gap-1">
          <Zap size={11} /> {totalArtifacts} artifacts
        </span>
        <span className="flex items-center gap-1">
          <Check size={11} /> {totalTests} tests passed
        </span>
        <span className="flex items-center gap-1">
          <TerminalSquare size={11} /> Kiro v1.0.0
        </span>
      </div>
    </div>
  );
}
