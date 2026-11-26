import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Play, RotateCcw, Bot, Sparkles, ChevronRight, Webhook, BookOpen, X, Square } from "lucide-react";
import { ActivityBar, type ActivityView } from "@/components/ActivityBar";
import { FileExplorer, AgentsPanel, HooksPanel } from "@/components/FileExplorer";
import { EditorTabs, EditorPane } from "@/components/EditorPane";
import { AgentPanel } from "@/components/AgentPanel";
import { TerminalPanel } from "@/components/TerminalPanel";
import { StatusBar } from "@/components/StatusBar";
import { GitPanel } from "@/components/GitPanel";
import { CodePreview } from "@/components/CodePreview";
import { SearchPanel } from "@/components/SearchPanel";
import { DebugPanel } from "@/components/DebugPanel";
import { SettingsPanel } from "@/components/SettingsPanel";
import { TOTAL_ARTIFACTS } from "@/artifacts";
import { COMMIT_BRANCH, PIPELINE_STEPS, SPEC_FILES, SPEC_NAME } from "@/data";
import type { CommitInfo, GateMode, GeneratedArtifact, GenerationStep, LogLine, RunSpeed, SessionRecord, SpecFile } from "@/types";
import { supabase } from "@/lib/supabase";
import { createSessionStore, type SessionPatch } from "@/lib/sessionStore";
import { isAbortError, runPipeline, sleepWithSignal } from "@/lib/pipeline";
import { buildTree } from "@/lib/tree";
import { loadKiroConfig } from "@/lib/config";

const store = createSessionStore(supabase);
const KIRO_CONFIG = loadKiroConfig();
const SESSION_LIMIT = 20;
const LINE_DELAY_MS: Record<RunSpeed, number> = { normal: 200, fast: 35 };
const INITIAL_PATH = ".kiro/specs/project-accelerator/requirements.md";

const freshSteps = (): GenerationStep[] => PIPELINE_STEPS.map((s) => ({ ...s, status: "pending", durationMs: 0 }));

export default function App() {
  const [activityView, setActivityView] = useState<ActivityView>("explorer");
  const [openPaths, setOpenPaths] = useState<string[]>([INITIAL_PATH]);
  const [activePath, setActivePath] = useState<string | null>(INITIAL_PATH);
  const [reveal, setReveal] = useState<{ path: string; line: number } | null>(null);
  const [steps, setSteps] = useState<GenerationStep[]>(freshSteps);
  const [logs, setLogs] = useState<LogLine[]>(() => [
    { id: 0, stream: "system", text: "Kiro IDE v1.0.0 — spec-driven agentic workflow", ts: Date.now() },
    {
      id: 1,
      stream: "system",
      text: `Workspace: .kiro/ loaded. Session history: ${store.backend === "supabase" ? "Supabase" : "browser storage"}. Ready.`,
      ts: Date.now(),
    },
  ]);
  const [isRunning, setIsRunning] = useState(false);
  const [sessions, setSessions] = useState<SessionRecord[]>([]);
  const [artifacts, setArtifacts] = useState<GeneratedArtifact[]>([]);
  const [testsPassed, setTestsPassed] = useState(0);
  const [commit, setCommit] = useState<CommitInfo | null>(null);
  const [pushing, setPushing] = useState(false);
  const [showWelcome, setShowWelcome] = useState(true);
  const [rightPanel, setRightPanel] = useState<"agent" | "code">("agent");
  const [gateMode, setGateMode] = useState<GateMode>("pass");
  const [speed, setSpeed] = useState<RunSpeed>("normal");

  const logIdRef = useRef(2);
  const abortRef = useRef<AbortController | null>(null);
  const pushTimerRef = useRef<ReturnType<typeof setTimeout>>();

  const allFiles = useMemo<SpecFile[]>(() => [...SPEC_FILES, ...artifacts], [artifacts]);
  const generatedPaths = useMemo(() => new Set(artifacts.map((a) => a.path)), [artifacts]);
  const tree = useMemo(() => buildTree(allFiles), [allFiles]);
  const openFiles = useMemo(
    () => openPaths.map((p) => allFiles.find((f) => f.path === p)).filter((f): f is SpecFile => !!f),
    [openPaths, allFiles],
  );
  const activeFile = useMemo(() => allFiles.find((f) => f.path === activePath) ?? null, [activePath, allFiles]);

  const addLog = useCallback((stream: LogLine["stream"], text: string) => {
    setLogs((prev) => [...prev, { id: logIdRef.current++, stream, text, ts: Date.now() }]);
  }, []);

  const refreshSessions = useCallback(async () => {
    try {
      setSessions(await store.list(SESSION_LIMIT));
    } catch (e) {
      addLog("stderr", `session history unavailable: ${e instanceof Error ? e.message : String(e)}`);
    }
  }, [addLog]);

  useEffect(() => {
    void refreshSessions();
  }, [refreshSessions]);

  useEffect(
    () => () => {
      abortRef.current?.abort();
      clearTimeout(pushTimerRef.current);
    },
    [],
  );

  const selectFile = useCallback((path: string) => {
    setActivePath(path);
    setReveal(null);
    setOpenPaths((prev) => (prev.includes(path) ? prev : [...prev, path]));
  }, []);

  const revealFile = useCallback(
    (path: string, line: number | null) => {
      selectFile(path);
      if (line !== null) setReveal({ path, line });
    },
    [selectFile],
  );

  const closeFile = useCallback(
    (path: string) => {
      const next = openPaths.filter((p) => p !== path);
      setOpenPaths(next);
      if (activePath === path) setActivePath(next[next.length - 1] ?? null);
    },
    [openPaths, activePath],
  );

  const patchStep = useCallback((id: string, patch: Partial<GenerationStep>) => {
    setSteps((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  }, []);

  const persist = useCallback(
    async (action: () => Promise<void>) => {
      try {
        await action();
      } catch (e) {
        addLog("stderr", `session persistence failed: ${e instanceof Error ? e.message : String(e)}`);
      }
    },
    [addLog],
  );

  /** Drops generated artifacts and closes their editor tabs. */
  const discardGenerated = useCallback(() => {
    const next = openPaths.filter((p) => SPEC_FILES.some((f) => f.path === p));
    setArtifacts([]);
    setOpenPaths(next);
    setActivePath(activePath && next.includes(activePath) ? activePath : next[next.length - 1] ?? null);
  }, [openPaths, activePath]);

  const startPipeline = useCallback(async () => {
    if (abortRef.current) return;
    const controller = new AbortController();
    abortRef.current = controller;

    setShowWelcome(false);
    setIsRunning(true);
    setSteps(freshSteps());
    discardGenerated();
    setTestsPassed(0);
    setCommit(null);
    setRightPanel("agent");
    setLogs([{ id: logIdRef.current++, stream: "system", text: "═══ Starting spec-driven pipeline ═══", ts: Date.now() }]);

    const startTime = Date.now();
    const session: SessionRecord = {
      id: crypto.randomUUID(),
      spec_name: SPEC_NAME,
      status: "running",
      steps_total: PIPELINE_STEPS.length,
      steps_done: 0,
      artifacts: 0,
      tests_passed: 0,
      duration_ms: 0,
      created_at: new Date().toISOString(),
    };
    const update = (patch: SessionPatch) => persist(() => store.update(session.id, patch));
    await persist(() => store.create(session));
    void refreshSessions();

    try {
      const result = await runPipeline(
        PIPELINE_STEPS,
        { gateMode, lineDelayMs: LINE_DELAY_MS[speed], sleep: sleepWithSignal(controller.signal) },
        {
          onStep: patchStep,
          onLog: addLog,
          onArtifacts: (list) => {
            setArtifacts(list);
            setRightPanel("code");
          },
          onProgress: (p) => {
            setTestsPassed(p.testsPassed);
            void update({ steps_done: p.stepsDone, artifacts: p.artifacts, tests_passed: p.testsPassed });
          },
        },
      );

      const durationMs = Date.now() - startTime;
      const seconds = (durationMs / 1000).toFixed(1);
      if (result.status === "completed") {
        setCommit(result.commit);
        setRightPanel("agent");
        addLog(
          "system",
          `═══ Pipeline complete: ${result.stepsDone} steps, ${result.artifacts} artifacts, ${result.testsPassed} tests passed in ${seconds}s ═══`,
        );
      } else {
        setRightPanel("agent");
        addLog("stderr", `═══ Pipeline halted at quality gate after ${seconds}s — see Run & Debug ═══`);
        setActivityView("debug");
      }
      await update({
        status: result.status,
        steps_done: result.stepsDone,
        artifacts: result.artifacts,
        tests_passed: result.testsPassed,
        duration_ms: durationMs,
      });
    } catch (e) {
      const aborted = isAbortError(e);
      if (!aborted) addLog("stderr", `pipeline crashed: ${e instanceof Error ? e.message : String(e)}`);
      await update({ status: "failed", duration_ms: Date.now() - startTime });
    } finally {
      if (abortRef.current === controller) abortRef.current = null;
      setIsRunning(false);
      void refreshSessions();
    }
  }, [gateMode, speed, addLog, patchStep, persist, refreshSessions, discardGenerated]);

  const stopPipeline = useCallback(() => {
    if (!abortRef.current) return;
    abortRef.current.abort();
    setSteps((prev) =>
      prev.map((s) => (s.status === "running" ? { ...s, status: "failed", error: "cancelled by user" } : s)),
    );
    addLog("stderr", "✗ pipeline cancelled by user");
  }, [addLog]);

  const reset = useCallback(() => {
    abortRef.current?.abort();
    clearTimeout(pushTimerRef.current);
    setIsRunning(false);
    setPushing(false);
    setSteps(freshSteps());
    discardGenerated();
    setTestsPassed(0);
    setCommit(null);
    setRightPanel("agent");
    setLogs([{ id: logIdRef.current++, stream: "system", text: "Workspace reset. Ready.", ts: Date.now() }]);
  }, [discardGenerated]);

  const handlePush = useCallback(() => {
    if (!commit || commit.pushed || pushing) return;
    setPushing(true);
    addLog("stdout", `git push origin ${COMMIT_BRANCH}`);
    pushTimerRef.current = setTimeout(() => {
      addLog("stdout", `→ ${commit.files.length} files, commit ${commit.sha}`);
      addLog("system", `✓ pushed ${COMMIT_BRANCH} → origin (simulated remote)`);
      setCommit({ ...commit, pushed: true });
      setPushing(false);
    }, 700);
  }, [commit, pushing, addLog]);

  const runFailed = !isRunning && steps.some((s) => s.status === "failed");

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
          <span className="ml-3 text-[12px] font-medium text-zinc-400">Kiro IDE — {KIRO_CONFIG.project}</span>
        </div>
        <div className="flex items-center gap-2">
          {isRunning ? (
            <button
              onClick={stopPipeline}
              className="flex items-center gap-1.5 rounded-md bg-rose-600/90 px-3 py-1 text-[12px] font-medium text-white transition-colors hover:bg-rose-500"
            >
              <Square size={11} /> Stop
            </button>
          ) : (
            <button
              onClick={() => void startPipeline()}
              className="flex items-center gap-1.5 rounded-md bg-sky-600 px-3 py-1 text-[12px] font-medium text-white transition-colors hover:bg-sky-500"
            >
              <Play size={12} /> Run Pipeline
            </button>
          )}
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
        <aside className="flex w-64 flex-col border-r border-zinc-800 bg-zinc-900">
          {activityView === "explorer" && (
            <FileExplorer tree={tree} activePath={activePath} generatedPaths={generatedPaths} onSelect={selectFile} />
          )}
          {activityView === "agents" && (
            <div className="flex h-full flex-col overflow-y-auto">
              <AgentsPanel onOpen={selectFile} />
              <div className="border-t border-zinc-800">
                <HooksPanel onOpen={selectFile} />
              </div>
            </div>
          )}
          {activityView === "search" && <SearchPanel files={allFiles} onReveal={revealFile} />}
          {activityView === "git" && (
            <GitPanel
              artifacts={artifacts}
              commit={commit}
              isRunning={isRunning}
              failed={runFailed}
              pushing={pushing}
              sessions={sessions}
              storeBackend={store.backend}
              onPush={handlePush}
              onOpen={selectFile}
            />
          )}
          {activityView === "debug" && (
            <DebugPanel
              steps={steps}
              logs={logs}
              isRunning={isRunning}
              onRun={() => void startPipeline()}
              onOpenHook={() => selectFile(".kiro/hooks/pre-build.md")}
            />
          )}
          {activityView === "settings" && (
            <SettingsPanel
              config={KIRO_CONFIG}
              gateMode={gateMode}
              speed={speed}
              storeBackend={store.backend}
              disabled={isRunning}
              onGateModeChange={setGateMode}
              onSpeedChange={setSpeed}
            />
          )}
        </aside>

        {/* Center: editor + bottom panel */}
        <main className="flex flex-1 flex-col overflow-hidden">
          <div className="flex flex-1 overflow-hidden">
            {/* Editor */}
            <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
              <EditorTabs
                files={openFiles}
                activePath={activePath}
                generatedPaths={generatedPaths}
                onSelect={selectFile}
                onClose={closeFile}
              />
              <EditorPane
                file={activeFile}
                generated={!!activePath && generatedPaths.has(activePath)}
                revealLine={reveal && reveal.path === activePath ? reveal.line : null}
              />
            </div>

            {/* Right panel: agent pipeline or generated artifacts */}
            <aside className="flex w-[360px] flex-col border-l border-zinc-800">
              <div className="flex items-center gap-1 border-b border-zinc-800 bg-zinc-900 px-2 py-1">
                <button
                  onClick={() => setRightPanel("agent")}
                  className={`flex items-center gap-1 rounded px-2 py-0.5 text-[11px] transition-colors ${
                    rightPanel === "agent" ? "bg-zinc-800 text-zinc-200" : "text-zinc-500 hover:text-zinc-300"
                  }`}
                >
                  <Bot size={12} /> Pipeline
                </button>
                <button
                  onClick={() => setRightPanel("code")}
                  className={`flex items-center gap-1 rounded px-2 py-0.5 text-[11px] transition-colors ${
                    rightPanel === "code" ? "bg-zinc-800 text-zinc-200" : "text-zinc-500 hover:text-zinc-300"
                  }`}
                >
                  <Sparkles size={12} /> Artifacts
                  {artifacts.length > 0 && <span className="font-mono text-[10px] text-emerald-400">{artifacts.length}</span>}
                </button>
              </div>
              <div className="min-h-0 flex-1">
                {rightPanel === "agent" ? (
                  <AgentPanel steps={steps} />
                ) : (
                  <CodePreview artifacts={artifacts} follow={isRunning} onOpen={selectFile} />
                )}
              </div>
            </aside>
          </div>

          {/* Bottom: terminal */}
          <div className="h-44 border-t border-zinc-800">
            <TerminalPanel logs={logs} onClear={() => setLogs([])} />
          </div>
        </main>
      </div>

      <StatusBar steps={steps} isRunning={isRunning} artifacts={artifacts.length} testsPassed={testsPassed} />

      {showWelcome && (
        <WelcomeOverlay
          storeBackend={store.backend}
          onStart={() => void startPipeline()}
          onClose={() => setShowWelcome(false)}
        />
      )}
    </div>
  );
}

interface WelcomeProps {
  storeBackend: "supabase" | "local";
  onStart: () => void;
  onClose: () => void;
}

function WelcomeOverlay({ storeBackend, onStart, onClose }: WelcomeProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="welcome-title"
      className="absolute inset-0 z-50 flex items-center justify-center bg-zinc-950/80 p-4 backdrop-blur-sm"
    >
      <div className="relative w-full max-w-2xl rounded-2xl border border-zinc-800 bg-zinc-900 p-8 shadow-2xl">
        <button
          onClick={onClose}
          aria-label="Close"
          className="absolute right-4 top-4 rounded-lg p-1.5 text-zinc-600 hover:bg-zinc-800 hover:text-zinc-400"
        >
          <X size={18} />
        </button>
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500 to-emerald-500">
            <Sparkles size={26} className="text-white" />
          </div>
          <div>
            <h1 id="welcome-title" className="text-xl font-bold text-white">
              Kiro IDE — Spec-Driven Agentic Workflow
            </h1>
            <p className="text-[13px] text-zinc-500">Autonomous Project Accelerator</p>
          </div>
        </div>
        <p className="mt-5 text-[14px] leading-relaxed text-zinc-400">
          This demo recreates the Kiro IDE experience: write specs, let agents generate multi-tier code, and gate
          everything with hooks. The full lifecycle runs in your browser — requirements, design, tasks, code
          generation, testing, and commit.
        </p>
        <div className="mt-5 grid grid-cols-3 gap-3">
          {[
            { icon: BookOpen, label: "Spec-First", desc: "Requirements → Design → Tasks" },
            { icon: Bot, label: `${KIRO_CONFIG.agents.length} Agents`, desc: "Backend, Frontend, Infra, QA" },
            { icon: Webhook, label: `${KIRO_CONFIG.hooks.length} Hooks`, desc: KIRO_CONFIG.hooks.join(", ") },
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
          Pipeline generates {TOTAL_ARTIFACTS} artifacts across {PIPELINE_STEPS.length} steps. Run history is{" "}
          {storeBackend === "supabase" ? "persisted to Supabase" : "stored in this browser"}.
        </p>
      </div>
    </div>
  );
}
