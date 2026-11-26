import { Check, Loader2, Circle, AlertCircle, Bot, Cog, GitBranch, FileCode, Terminal, Boxes } from "lucide-react";
import type { GenerationStep, SpecPhase } from "@/types";

interface Props {
  steps: GenerationStep[];
}

const PHASE_LABELS: Record<SpecPhase, string> = {
  requirements: "Requirements",
  design: "Design",
  tasks: "Tasks",
  generate: "Generate",
  test: "Test & QA",
  commit: "Commit",
};

function StatusIcon({ status }: { status: GenerationStep["status"] }) {
  if (status === "done") return <Check size={14} className="text-emerald-400" />;
  if (status === "running") return <Loader2 size={14} className="animate-spin text-sky-400" />;
  if (status === "failed") return <AlertCircle size={14} className="text-rose-400" />;
  return <Circle size={14} className="text-zinc-600" />;
}

function agentIcon(agent: string) {
  if (agent.includes("backend")) return <FileCode size={13} className="text-emerald-400" />;
  if (agent.includes("frontend")) return <FileCode size={13} className="text-blue-400" />;
  if (agent.includes("infra")) return <Boxes size={13} className="text-orange-300" />;
  if (agent.includes("qa")) return <Bot size={13} className="text-violet-400" />;
  if (agent.includes("hook")) return <Cog size={13} className="text-amber-400" />;
  if (agent.includes("Runtime")) return <GitBranch size={13} className="text-orange-400" />;
  return <Terminal size={13} className="text-sky-400" />;
}

export function AgentPanel({ steps }: Props) {
  const phases = Object.keys(PHASE_LABELS) as SpecPhase[];
  const doneCount = steps.filter((s) => s.status === "done").length;
  const progress = steps.length > 0 ? (doneCount / steps.length) * 100 : 0;

  return (
    <div className="flex h-full flex-col bg-zinc-900">
      <div className="flex items-center justify-between border-b border-zinc-800 px-3 py-2">
        <div className="flex items-center gap-2">
          <Bot size={15} className="text-sky-400" />
          <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">Agent Orchestrator</span>
        </div>
        <span className="font-mono text-[11px] text-zinc-500">
          {doneCount}/{steps.length}
        </span>
      </div>

      <div className="h-0.5 w-full bg-zinc-800">
        <div
          className="h-full bg-gradient-to-r from-sky-500 to-emerald-400 transition-all duration-500"
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-3">
        {phases.map((phase) => {
          const phaseSteps = steps.filter((s) => s.phase === phase);
          if (phaseSteps.length === 0) return null;
          const phaseDone = phaseSteps.every((s) => s.status === "done");
          const phaseRunning = phaseSteps.some((s) => s.status === "running");

          return (
            <div key={phase} className="mb-4">
              <div className="mb-2 flex items-center gap-2">
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    phaseDone ? "bg-emerald-400" : phaseRunning ? "bg-sky-400" : "bg-zinc-700"
                  }`}
                />
                <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                  {PHASE_LABELS[phase]}
                </span>
              </div>
              <div className="space-y-1.5">
                {phaseSteps.map((step) => (
                  <div
                    key={step.id}
                    className={`rounded-lg border p-2.5 transition-colors ${
                      step.status === "running"
                        ? "border-sky-500/40 bg-sky-500/5"
                        : step.status === "done"
                        ? "border-zinc-800 bg-zinc-900/40"
                        : step.status === "failed"
                        ? "border-rose-500/40 bg-rose-500/5"
                        : "border-zinc-800/60 bg-transparent"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <StatusIcon status={step.status} />
                      {agentIcon(step.agent)}
                      <span
                        className={`text-[12px] font-medium ${
                          step.status === "pending" ? "text-zinc-500" : "text-zinc-200"
                        }`}
                      >
                        {step.title}
                      </span>
                      {(step.attempts ?? 0) > 1 && (
                        <span className="rounded-full bg-amber-500/15 px-1.5 py-0.5 font-mono text-[10px] text-amber-400">
                          attempt {step.attempts}
                        </span>
                      )}
                      {step.artifacts && step.status === "done" && (
                        <span className="ml-auto rounded-full bg-emerald-500/15 px-1.5 py-0.5 font-mono text-[10px] text-emerald-400">
                          +{step.artifacts} files
                        </span>
                      )}
                    </div>
                    {step.status !== "pending" && (
                      <p className="mt-1.5 pl-6 text-[11px] leading-relaxed text-zinc-500">{step.detail}</p>
                    )}
                    {step.error && (
                      <p className="mt-1 pl-6 font-mono text-[10.5px] leading-relaxed text-rose-300/90">{step.error}</p>
                    )}
                    {step.status === "done" && step.durationMs > 0 && (
                      <p className="mt-1 pl-6 font-mono text-[10px] text-zinc-600">
                        {step.durationMs < 1000 ? `${step.durationMs}ms` : `${(step.durationMs / 1000).toFixed(1)}s`}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
