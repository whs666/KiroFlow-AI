import { GitBranch, Circle, Check, Loader2, AlertCircle, TerminalSquare, Zap, FlaskConical } from "lucide-react";
import type { GenerationStep } from "@/types";
import { COMMIT_BRANCH } from "@/data";

interface Props {
  steps: GenerationStep[];
  isRunning: boolean;
  artifacts: number;
  testsPassed: number;
}

export function StatusBar({ steps, isRunning, artifacts, testsPassed }: Props) {
  const doneCount = steps.filter((s) => s.status === "done").length;
  const totalCount = steps.length;
  const failed = !isRunning && steps.some((s) => s.status === "failed");
  const allDone = doneCount === totalCount && !isRunning;

  return (
    <div
      className={`flex h-6 items-center justify-between border-t border-zinc-800 px-3 text-[11px] text-white transition-colors ${
        failed ? "bg-rose-700" : "bg-sky-700"
      }`}
    >
      <div className="flex items-center gap-4">
        <span className="flex items-center gap-1">
          <GitBranch size={11} /> {COMMIT_BRANCH}
        </span>
        <span className="flex items-center gap-1">
          {failed ? (
            <>
              <AlertCircle size={11} /> Pipeline failed
            </>
          ) : allDone ? (
            <>
              <Check size={11} /> Pipeline complete
            </>
          ) : isRunning ? (
            <>
              <Loader2 size={11} className="animate-spin" /> Running {doneCount}/{totalCount}
            </>
          ) : (
            <>
              <Circle size={11} /> Idle
            </>
          )}
        </span>
      </div>
      <div className="flex items-center gap-4">
        <span className="flex items-center gap-1">
          <Zap size={11} /> {artifacts} artifacts
        </span>
        <span className="flex items-center gap-1">
          <FlaskConical size={11} /> {testsPassed} tests passed
        </span>
        <span className="flex items-center gap-1">
          <TerminalSquare size={11} /> Kiro v1.0.0
        </span>
      </div>
    </div>
  );
}
