import { artifactsForStep, TESTS_PER_RUN } from "@/artifacts";
import {
  COMMIT_BRANCH,
  COMMIT_MESSAGE,
  GATE_FAIL_LOGS,
  GATE_FAILURE_REASON,
  GATE_PASS_LOGS,
  GATE_STEP_ID,
  STEP_LOGS,
} from "@/data";
import type { CommitInfo, GateMode, GeneratedArtifact, GenerationStep, LogLine } from "@/types";

export interface PipelineProgress {
  stepsDone: number;
  artifacts: number;
  testsPassed: number;
}

export interface PipelineCallbacks {
  onStep(id: string, patch: Partial<GenerationStep>): void;
  onLog(stream: LogLine["stream"], text: string): void;
  onArtifacts(artifacts: GeneratedArtifact[]): void;
  onProgress(progress: PipelineProgress): void | Promise<void>;
}

export interface PipelineOptions {
  gateMode: GateMode;
  /** Delay between streamed log lines. */
  lineDelayMs: number;
  /** Resolves after `ms`; rejects with an AbortError when the run is cancelled. */
  sleep: (ms: number) => Promise<void>;
  now?: () => number;
  makeSha?: () => string;
}

export type PipelineResult =
  | ({ status: "completed"; commit: CommitInfo } & PipelineProgress)
  | ({ status: "failed"; failedStepId: string; error: string } & PipelineProgress);

export function sleepWithSignal(signal: AbortSignal) {
  return (ms: number) =>
    new Promise<void>((resolve, reject) => {
      if (signal.aborted) return reject(new DOMException("Aborted", "AbortError"));
      const t = setTimeout(resolve, ms);
      signal.addEventListener(
        "abort",
        () => {
          clearTimeout(t);
          reject(new DOMException("Aborted", "AbortError"));
        },
        { once: true },
      );
    });
}

export function isAbortError(e: unknown): boolean {
  return e instanceof DOMException && e.name === "AbortError";
}

function randomSha(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(4));
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("").slice(0, 7);
}

/**
 * Runs the simulated spec → design → tasks → generate → test → commit pipeline.
 * Each step streams its log, reveals its artifacts, and reports progress so the
 * caller can persist the session. The pre-build gate follows pre-build.md:
 * one automated fix pass, then escalation to a human on a second failure.
 */
export async function runPipeline(
  steps: GenerationStep[],
  options: PipelineOptions,
  cb: PipelineCallbacks,
): Promise<PipelineResult> {
  const { gateMode, lineDelayMs, sleep, now = () => Date.now(), makeSha = randomSha } = options;
  const progress: PipelineProgress = { stepsDone: 0, artifacts: 0, testsPassed: 0 };
  const emitted: GeneratedArtifact[] = [];

  const stream = async (lines: string[], forceStream?: LogLine["stream"]) => {
    for (const line of lines) {
      await sleep(lineDelayMs);
      cb.onLog(forceStream ?? (line.startsWith("✓") ? "system" : "stdout"), line);
    }
  };

  for (const step of steps) {
    const started = now();
    cb.onStep(step.id, { status: "running", attempts: 1, error: undefined });
    await stream(STEP_LOGS[step.id] ?? []);

    if (step.id === GATE_STEP_ID) {
      const failuresAllowed = gateMode === "pass" ? 0 : gateMode === "fail-once" ? 1 : 2;
      let attempt = 1;
      while (attempt <= failuresAllowed) {
        await stream(GATE_FAIL_LOGS, "stderr");
        cb.onStep(step.id, { status: "failed", attempts: attempt, error: GATE_FAILURE_REASON });
        if (attempt === 2) {
          cb.onLog("stderr", "✗ quality gate failed after auto-fix pass — escalating to human reviewer");
          cb.onStep(step.id, { durationMs: now() - started });
          return { status: "failed", failedStepId: step.id, error: GATE_FAILURE_REASON, ...progress };
        }
        await stream([
          "→ gate failed (attempt 1/2), starting automated fix pass",
          "→ frontend-agent: patching frontend/src/components/TaskList.tsx",
          gateMode === "fail-once" ? "✓ replaced `any` with `unknown` + type guard" : "→ patch applied, re-running gate",
        ]);
        attempt += 1;
        cb.onStep(step.id, { status: "running", attempts: attempt });
        if (gateMode === "fail-once") break;
      }
      await stream(GATE_PASS_LOGS);
      cb.onStep(step.id, { error: undefined });
    }

    const produced = artifactsForStep(step.id);
    if (produced.length > 0) {
      for (const artifact of produced) {
        await sleep(lineDelayMs);
        cb.onLog("stdout", `→ generating ${artifact.path}`);
        emitted.push(artifact);
        cb.onArtifacts([...emitted]);
      }
      progress.artifacts = emitted.length;
      cb.onLog("system", `✓ ${produced.length} artifacts emitted`);
    }

    if (step.agent === "qa-agent") {
      await stream([
        "→ running pytest + vitest...",
        `✓ ${TESTS_PER_RUN} tests passed, 0 failed`,
      ]);
      progress.testsPassed = TESTS_PER_RUN;
    }

    let commit: CommitInfo | undefined;
    if (step.phase === "commit") {
      commit = {
        sha: makeSha(),
        branch: COMMIT_BRANCH,
        message: COMMIT_MESSAGE,
        files: emitted.map((a) => a.path),
        pushed: false,
      };
      await stream([
        `→ staging ${commit.files.length} files`,
        `→ commit ${commit.sha}: '${commit.message}'`,
        `✓ committed to ${commit.branch} (push from Source Control)`,
      ]);
    }

    progress.stepsDone += 1;
    cb.onStep(step.id, { status: "done", durationMs: now() - started });
    await cb.onProgress({ ...progress });

    if (commit && progress.stepsDone === steps.length) {
      return { status: "completed", commit, ...progress };
    }
  }

  throw new Error("pipeline definition must end with a commit step");
}
