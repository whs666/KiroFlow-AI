import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Play, RotateCcw, Bot, Sparkles, ChevronRight, Cog, Webhook, BookOpen, X } from "lucide-react";
import { ActivityBar, type ActivityView } from "./components/ActivityBar";
import { FileExplorer, AgentsPanel, HooksPanel } from "./components/FileExplorer";
import { EditorTabs, EditorPane } from "./components/EditorPane";
import { AgentPanel } from "./components/AgentPanel";
import { TerminalPanel } from "./components/TerminalPanel";
import { StatusBar } from "./components/StatusBar";
import { GitPanel } from "./components/GitPanel";
import { CodePreview, TOTAL_ARTIFACTS } from "./components/CodePreview";
import { PIPELINE_STEPS, SPEC_FILES, WORKSPACE_TREE } from "./data";
import type { GenerationStep, LogLine, SessionRecord, SpecFile } from "./types";
import { supabase } from "./lib/supabase";

const STEP_LOGS: Record<string, string[]> = {
  s1: [
    "kiro spec-engine --parse requirements.md",
    "→ extracting user stories... 3 found",
    "→ extracting functional requirements... 7 found",
    "→ building intent graph (12 nodes)",
    "✓ parse complete",
  ],
  s2: [
    "kiro spec-engine --synthesize design",
    "→ loading steering/product.md + steering/tech.md",
    "→ generating 3-tier architecture diagram",
    "→ deriving 4 key decisions from steering context",
    "✓ design.md written",
  ],
  s3: [
    "kiro spec-engine --plan-tasks",
    "→ decomposing design into ordered tasks",
    "→ T1–T12 generated with verification criteria",
    "✓ tasks.md written",
  ],
  s4: [
    "kiro agent run backend-agent",
    "→ reading task T4: generate API route handlers + models",
    "→ generating routes/healthz.py",
    "→ generating routes/tasks.py",
    "→ generating models/task.py",
    "→ generating migrations/001_init.sql",
    "✓ 4 artifacts emitted",
  ],
  s5: [
    "kiro agent run frontend-agent",
    "→ reading backend route signatures",
    "→ generating components/TaskList.tsx",
    "→ generating api/client.ts",
    "→ generating pages/TasksPage.tsx",
    "✓ 3 artifacts emitted",
  ],
  s6: [
    "kiro agent run qa-agent",
    "→ generating tests for each route + component",
    "→ running pytest + vitest...",
    "✓ 7 tests passed, 0 failed",
    "✓ coverage: 94.2% (report at reports/coverage.json)",
  ],
  s7: [
    "kiro hook run pre-build",
    "→ tsc --noEmit .......... ✓ pass",
    "→ eslint . --max-warnings 0 ..... ✓ pass",
    "→ npm test --runInBand .... 7 passed",
    "✓ all quality gates passed",
  ],
  s8: [
    "kiro git commit --branch feat/spec-project-accelerator",
    "→ staging 12 files",
    "→ commit: 'feat: generate project-accelerator scaffold from spec'",
    "✓ committed and pushed",
  ],
};

const PHASE_ORDER = ["requirements", "design", "tasks", "generate", "test", "commit"] as const;
const ARTIFACTS_PER_STEP: Record<string, number> = { s4: 4, s5: 3, s6: 5 };

export default function App() {
  const [activityView, setActivityView] = useState<ActivityView>("explorer");
  const [openPaths, setOpenPaths] = useState<string[]>([
    ".kiro/specs/project-accelerator/requirements.md",
  ]);
  const [activePath, setActivePath] = useState<string | null>(
    ".kiro/specs/project-accelerator/requirements.md",
  );
  const [steps, setSteps] = useState<GenerationStep[]>(() =>
    PIPELINE_STEPS.map((s) => ({ ...s })),
  );
  const [logs, setLogs] = useState<LogLine[]>([
    { id: 0, stream: "system", text: "Kiro IDE v1.0.0 — spec-driven agentic workflow", ts: Date.now() },
    { id: 1, stream: "system", text: "Workspace: .kiro/ loaded. Ready.", ts: Date.now() },
  ]);
  const [isRunning, setIsRunning] = useState(false);
  const [sessions, setSessions] = useState<SessionRecord[]>([]);
  const [visibleArtifacts, setVisibleArtifacts] = useState(0);
  const [showWelcome, setShowWelcome] = useState(true);
  const [rightPanel, setRightPanel] = useState<"agent" | "code">("agent");
  const logIdRef = useRef(2);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const openFiles = useMemo(
    () => SPEC_FILES.filter((f) => openPaths.includes(f.path)),
    [openPaths],
  );
  const activeFile = useMemo(
    () => SPEC_FILES.find((f) => f.path === activePath) ?? null,
    [activePath],
  );

  const addLog = useCallback((stream: LogLine["stream"], text: string) => {
    setLogs((prev) => [...prev, { id: logIdRef.current++, stream, text, ts: Date.now() }]);
  }, []);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
  }, []);

  useEffect(() => {
    return () => clearTimers();
  }, [clearTimers]);

  // Load sessions from Supabase on mount
  useEffect(() => {
    supabase
      .from("kiro_sessions")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(20)
      .then(({ data }) => {
        if (data) setSessions(data as SessionRecord[]);
      });
  }, []);

  const selectFile = useCallback((path: string) => {
    setActivePath(path);
    setOpenPaths((prev) => (prev.includes(path) ? prev : [...prev, path]));
  }, []);

  const closeFile = useCallback(
    (path: string) => {
      setOpenPaths((prev) => {
        const next = prev.filter((p) => p !== path);
        if (activePath === path) {
          setActivePath(next[next.length - 1] ?? null);
        }
        return next;
      });
    },
    [activePath],
  );

  const runPipeline = useCallback(() => {
    if (isRunning) return;
    setShowWelcome(false);
    clearTimers();
    setIsRunning(true);
    setVisibleArtifacts(0);

    const resetSteps = PIPELINE_STEPS.map((s) => ({ ...s, status: "pending" as const, durationMs: 0 }));
    setSteps(resetSteps);
    setLogs([
      { id: logIdRef.current++, stream: "system", text: "═══ Starting spec-driven pipeline ═══", ts: Date.now() },
    ]);

    const stepDelay = 1400;
    const startTime = Date.now();

    const sessionId = crypto.randomUUID();

    // Insert pending session
    supabase.from("kiro_sessions").insert({
      id: sessionId,
      spec_name: "project-accelerator",
      status: "running",
      steps_total: PIPELINE_STEPS.length,
      steps_done: 0,
      artifacts: 0,
      tests_passed: 0,
      duration_ms: 0,
    }).then(({ error }) => {
      if (error) console.error("Failed to insert session:", error);
    });

    let cumulativeArtifacts = 0;

    PIPELINE_STEPS.forEach((step, idx) => {
      // Set running
      const runT = setTimeout(() => {
        setSteps((prev) =>
          prev.map((s) => (s.id === step.id ? { ...s, status: "running" } : s)),
        );
        const lines = STEP_LOGS[step.id] ?? [];
        lines.forEach((line, li) => {
          const t = setTimeout(() => addLog(line.startsWith("✓") ? "system" : "stdout", line), li * 250);
          timersRef.current.push(t);
        });
      }, idx * stepDelay);
      timersRef.current.push(runT);

      // Set done
      const doneT = setTimeout(() => {
        const duration = Math.round(800 + Math.random() * 1200);
        setSteps((prev) =>
          prev.map((s) =>
            s.id === step.id ? { ...s, status: "done", durationMs: duration } : s,
          ),
        );

        if (ARTIFACTS_PER_STEP[step.id]) {
          cumulativeArtifacts += ARTIFACTS_PER_STEP[step.id];
          setVisibleArtifacts(cumulativeArtifacts);
          if (step.phase === "generate" || step.phase === "test") {
            setRightPanel("code");
          }
        }

        // Update session
        const doneCount = idx + 1;
        supabase.from("kiro_sessions").update({
          steps_done: doneCount,
          artifacts: cumulativeArtifacts,
          tests_passed: step.id === "s6" ? 7 : 0,
        }).eq("id", sessionId).then(() => {});

        if (idx === PIPELINE_STEPS.length - 1) {
          const totalMs = Date.now() - startTime;
          setIsRunning(false);
          setRightPanel("agent");
          addLog("system", `═══ Pipeline complete: ${PIPELINE_STEPS.length} steps, ${cumulativeArtifacts} artifacts, 7 tests passed in ${(totalMs / 1000).toFixed(1)}s ═══`);

          supabase.from("kiro_sessions").update({
            status: "completed",
            steps_done: PIPELINE_STEPS.length,
            artifacts: cumulativeArtifacts,
            tests_passed: 7,
            duration_ms: totalMs,
          }).eq("id", sessionId).then(() => {
            // Refresh sessions
            supabase
              .from("kiro_sessions")
              .select("*")
              .order("created_at", { ascending: false })
              .limit(20)
              .then(({ data }) => {
                if (data) setSessions(data as SessionRecord[]);
              });
          });
        }
      }, idx * stepDelay + stepDelay - 200);
      timersRef.current.push(doneT);
    });
  }, [isRunning, clearTimers, addLog]);

  const reset = useCallback(() => {
    clearTimers();
    setIsRunning(false);
    setSteps(PIPELINE_STEPS.map((s) => ({ ...s, status: "pending" as const, durationMs: 0 })));
    setVisibleArtifacts(0);
    setLogs([
      { id: logIdRef.current++, stream: "system", text: "Workspace reset. Ready.", ts: Date.now() },
    ]);
  }, [clearTimers]);

  const handlePush = useCallback(() => {
    addLog("system", "→ git push origin feat/spec-project-accelerator");
    addLog("system", "✓ pushed to remote");
  }, [addLog]);

  const doneCount = steps.filter((s) => s.status === "done").length;
  const allDone = doneCount === steps.length && !isRunning;

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-zinc-900 font-sans text-zinc-200">
      {/* Title bar */}
      <header className="flex h-9 items-center justify-between border-b border-zinc-800 bg-zinc-950 px-3">
        <div className="flex items-center gap-2">
          <div className="flex gap-1.5">
            <span className="h-3 w-3 rounded-full bg-rose-500/80" />
            <span className="h-3 w-3 rounded-full bg-amber-500/80" />
            <span className="h-3 w-3 rounded-full bg-emerald-500/80" />
          </div>
          <span className="ml-3 text-[12px] font-medium text-zinc-400">
            Kiro IDE — autonomous-project-accelerator
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={runPipeline}
            disabled={isRunning}
            className={`flex items-center gap-1.5 rounded-md px-3 py-1 text-[12px] font-medium transition-colors ${
              isRunning
                ? "cursor-not-allowed bg-zinc-800 text-zinc-600"
                : "bg-sky-600 text-white hover:bg-sky-500"
            }`}
          >
            <Play size={12} /> {isRunning ? "Running..." : "Run Pipeline"}
          </button>
          <button
            onClick={reset}
            disabled={isRunning}
            className="flex items-center gap-1.5 rounded-md bg-zinc-800 px-2.5 py-1 text-[12px] text-zinc-400 transition-colors hover:bg-zinc-700 hover:text-zinc-200 disabled:opacity-50"
          >
            <RotateCcw size={12} /> Reset
          </button>
        </div>
      </header>

      {/* Main IDE body */}
      <div className="flex flex-1 overflow-hidden">
        <ActivityBar active={activityView} onSelect={setActivityView} />

        {/* Sidebar */}
        <aside className="flex w-60 flex-col border-r border-zinc-800 bg-zinc-900">
          {activityView === "explorer" && (
            <FileExplorer tree={WORKSPACE_TREE} activePath={activePath} onSelect={selectFile} />
          )}
          {activityView === "agents" && (
            <div className="flex h-full flex-col">
              <AgentsPanel />
              <div className="border-t border-zinc-800">
                <HooksPanel />
              </div>
            </div>
          )}
          {activityView === "search" && (
            <div className="flex h-full flex-col items-center justify-center px-4 text-center">
              <BookOpen size={28} className="mb-2 text-zinc-700" />
              <p className="text-[12px] text-zinc-600">Full-text spec search</p>
              <p className="mt-1 text-[11px] text-zinc-700">Browse .kiro files in the Explorer</p>
            </div>
          )}
          {activityView === "git" && (
            <GitPanel steps={steps} isRunning={isRunning} sessions={sessions} onPush={handlePush} />
          )}
          {activityView === "debug" && (
            <div className="flex h-full flex-col items-center justify-center px-4 text-center">
              <Cog size={28} className="mb-2 text-zinc-700" />
              <p className="text-[12px] text-zinc-600">Run & Debug</p>
              <p className="mt-1 text-[11px] text-zinc-700">Pipeline steps trace here on failure</p>
            </div>
          )}
          {activityView === "settings" && (
            <div className="flex h-full flex-col px-4 py-3">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">Settings</div>
              <div className="mt-3 space-y-2">
                <div className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-3">
                  <div className="flex items-center gap-2">
                    <Sparkles size={14} className="text-sky-400" />
                    <span className="text-[13px] text-zinc-300">Spec Engine</span>
                  </div>
                  <p className="mt-1 text-[11px] text-zinc-600">Max context: 120k tokens</p>
                  <p className="text-[11px] text-zinc-600">Auto-fix passes: 1</p>
                </div>
                <div className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-3">
                  <div className="flex items-center gap-2">
                    <Bot size={14} className="text-violet-400" />
                    <span className="text-[13px] text-zinc-300">Agents</span>
                  </div>
                  <p className="mt-1 text-[11px] text-zinc-600">3 active: backend, frontend, qa</p>
                </div>
                <div className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-3">
                  <div className="flex items-center gap-2">
                    <Webhook size={14} className="text-emerald-400" />
                    <span className="text-[13px] text-zinc-300">Hooks</span>
                  </div>
                  <p className="mt-1 text-[11px] text-zinc-600">2 active: on-spec-change, pre-build</p>
                </div>
              </div>
            </div>
          )}
        </aside>

        {/* Center: editor + bottom panel */}
        <main className="flex flex-1 flex-col overflow-hidden">
          <div className="flex items-center gap-1 border-b border-zinc-800 bg-zinc-900 px-3 py-1">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
              {rightPanel === "agent" ? "Agent Orchestrator" : "Generated Artifacts"}
            </span>
            <div className="ml-auto flex gap-1">
              <button
                onClick={() => setRightPanel("agent")}
                className={`flex items-center gap-1 rounded px-2 py-0.5 text-[10px] transition-colors ${
                  rightPanel === "agent" ? "bg-zinc-800 text-zinc-300" : "text-zinc-600 hover:text-zinc-400"
                }`}
              >
                <Bot size={11} /> Pipeline
              </button>
              <button
                onClick={() => setRightPanel("code")}
                className={`flex items-center gap-1 rounded px-2 py-0.5 text-[10px] transition-colors ${
                  rightPanel === "code" ? "bg-zinc-800 text-zinc-300" : "text-zinc-600 hover:text-zinc-400"
                }`}
              >
                <Sparkles size={11} /> Artifacts
              </button>
            </div>
          </div>

          <div className="flex flex-1 overflow-hidden">
            {/* Editor */}
            <div className="flex flex-1 flex-col overflow-hidden">
              <EditorTabs files={openFiles} activePath={activePath} onSelect={setActivePath} onClose={closeFile} />
              <EditorPane file={activeFile} />
            </div>

            {/* Right panel: agent or code */}
            <aside className="flex w-[340px] flex-col border-l border-zinc-800">
              {rightPanel === "agent" ? (
                <AgentPanel steps={steps} isRunning={isRunning} currentPhase={null} />
              ) : (
                <CodePreview visibleArtifacts={visibleArtifacts} />
              )}
            </aside>
          </div>

          {/* Bottom: terminal */}
          <div className="h-44 border-t border-zinc-800">
            <TerminalPanel logs={logs} onClear={() => setLogs([])} />
          </div>
        </main>
      </div>

      {/* Status bar */}
      <StatusBar steps={steps} isRunning={isRunning} />

      {/* Welcome overlay */}
      {showWelcome && (
        <WelcomeOverlay onStart={runPipeline} onClose={() => setShowWelcome(false)} />
      )}
    </div>
  );
}

function WelcomeOverlay({ onStart, onClose }: { onStart: () => void; onClose: () => void }) {
  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-zinc-950/80 backdrop-blur-sm">
      <div className="relative w-full max-w-2xl rounded-2xl border border-zinc-800 bg-zinc-900 p-8 shadow-2xl">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 rounded-lg p-1.5 text-zinc-600 hover:bg-zinc-800 hover:text-zinc-400"
        >
          <X size={18} />
        </button>

        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500 to-emerald-500">
            <Sparkles size={26} className="text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">Kiro IDE — Spec-Driven Agentic Workflow</h1>
            <p className="text-[13px] text-zinc-500">Autonomous Project Accelerator</p>
          </div>
        </div>

        <p className="mt-5 text-[14px] leading-relaxed text-zinc-400">
          This demo recreates the Kiro IDE experience: write specs, let agents generate
          multi-tier code, and gate everything with hooks. The full lifecycle runs in your browser —
          requirements, design, tasks, code generation, testing, and commit.
        </p>

        <div className="mt-5 grid grid-cols-3 gap-3">
          {[
            { icon: BookOpen, label: "Spec-First", desc: "Requirements → Design → Tasks" },
            { icon: Bot, label: "3 Agents", desc: "Backend, Frontend, QA" },
            { icon: Webhook, label: "2 Hooks", desc: "on-spec-change, pre-build" },
          ].map((f) => {
            const Icon = f.icon;
            return (
              <div key={f.label} className="rounded-xl border border-zinc-800 bg-zinc-950/50 p-3">
                <Icon size={18} className="mb-2 text-sky-400" />
                <div className="text-[13px] font-medium text-zinc-300">{f.label}</div>
                <div className="text-[11px] text-zinc-600">{f.desc}</div>
              </div>
            );
          })}
        </div>

        <div className="mt-6 flex items-center gap-3">
          <button
            onClick={onStart}
            className="flex items-center gap-2 rounded-lg bg-sky-600 px-5 py-2.5 text-[14px] font-medium text-white transition-colors hover:bg-sky-500"
          >
            <Play size={16} /> Run Spec-Driven Pipeline
          </button>
          <button
            onClick={onClose}
            className="flex items-center gap-1.5 rounded-lg bg-zinc-800 px-4 py-2.5 text-[14px] text-zinc-400 transition-colors hover:bg-zinc-700"
          >
            Explore Workspace <ChevronRight size={14} />
          </button>
        </div>
        <p className="mt-3 text-[11px] text-zinc-600">
          Pipeline generates {TOTAL_ARTIFACTS} artifacts across 8 steps. Sessions persist to Supabase.
        </p>
      </div>
    </div>
  );
}
