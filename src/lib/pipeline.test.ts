import { describe, expect, it } from "vitest";
import { GENERATED_ARTIFACTS, TESTS_PER_RUN } from "@/artifacts";
import { GATE_STEP_ID, PIPELINE_STEPS } from "@/data";
import type { GateMode, GenerationStep, LogLine } from "@/types";
import { isAbortError, runPipeline, sleepWithSignal } from "@/lib/pipeline";

function harness(gateMode: GateMode, sleep: (ms: number) => Promise<void> = async () => {}) {
  const steps = new Map<string, Partial<GenerationStep>>();
  const statusHistory: Record<string, string[]> = {};
  const logs: { stream: LogLine["stream"]; text: string }[] = [];
  let artifactCount = 0;
  const progress: number[] = [];
  const run = runPipeline(
    PIPELINE_STEPS,
    { gateMode, lineDelayMs: 0, sleep, makeSha: () => "abc1234" },
    {
      onStep: (id, patch) => {
        steps.set(id, { ...steps.get(id), ...patch });
        if (patch.status) (statusHistory[id] ??= []).push(patch.status);
      },
      onLog: (stream, text) => logs.push({ stream, text }),
      onArtifacts: (list) => (artifactCount = list.length),
      onProgress: (p) => void progress.push(p.stepsDone),
    },
  );
  return { run, steps, statusHistory, logs, progress, artifactCount: () => artifactCount };
}

describe("runPipeline", () => {
  it("completes every step, emits all artifacts and commits them", async () => {
    const h = harness("pass");
    const result = await h.run;
    expect(result.status).toBe("completed");
    if (result.status !== "completed") return;
    expect(result.stepsDone).toBe(PIPELINE_STEPS.length);
    expect(result.artifacts).toBe(GENERATED_ARTIFACTS.length);
    expect(result.testsPassed).toBe(TESTS_PER_RUN);
    expect(result.commit.sha).toBe("abc1234");
    expect(result.commit.files).toEqual(GENERATED_ARTIFACTS.map((a) => a.path));
    expect(h.artifactCount()).toBe(GENERATED_ARTIFACTS.length);
    expect(h.progress).toEqual(PIPELINE_STEPS.map((_, i) => i + 1));
    expect(h.logs.some((l) => l.stream === "stderr")).toBe(false);
  });

  it("artifact counts declared on steps match the emitted files", () => {
    for (const step of PIPELINE_STEPS) {
      const emitted = GENERATED_ARTIFACTS.filter((a) => a.stepId === step.id).length;
      expect(emitted, step.id).toBe(step.artifacts ?? 0);
    }
  });

  it("recovers from one gate failure through the auto-fix pass", async () => {
    const h = harness("fail-once");
    const result = await h.run;
    expect(result.status).toBe("completed");
    expect(h.statusHistory[GATE_STEP_ID]).toEqual(["running", "failed", "running", "done"]);
    expect(h.steps.get(GATE_STEP_ID)?.attempts).toBe(2);
    expect(h.steps.get(GATE_STEP_ID)?.error).toBeUndefined();
    expect(h.logs.some((l) => l.stream === "stderr")).toBe(true);
  });

  it("halts and escalates after a second gate failure", async () => {
    const h = harness("fail-twice");
    const result = await h.run;
    expect(result.status).toBe("failed");
    if (result.status !== "failed") return;
    expect(result.failedStepId).toBe(GATE_STEP_ID);
    expect(result.stepsDone).toBe(PIPELINE_STEPS.findIndex((s) => s.id === GATE_STEP_ID));
    expect(h.steps.get(GATE_STEP_ID)?.status).toBe("failed");
    expect(h.steps.has("s9")).toBe(false);
    expect(h.logs[h.logs.length - 1]?.text).toMatch(/escalating to human reviewer/);
  });

  it("stops with an AbortError when cancelled", async () => {
    const controller = new AbortController();
    const h = harness("pass", sleepWithSignal(controller.signal));
    controller.abort();
    const err = await h.run.catch((e: unknown) => e);
    expect(isAbortError(err)).toBe(true);
    expect(h.progress).toEqual([]);
  });
});
