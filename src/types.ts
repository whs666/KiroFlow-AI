export type SpecPhase = "requirements" | "design" | "tasks" | "generate" | "test" | "commit";

export type StepStatus = "pending" | "running" | "done" | "failed";

export interface GenerationStep {
  id: string;
  phase: SpecPhase;
  agent: string;
  title: string;
  detail: string;
  status: StepStatus;
  durationMs: number;
  artifacts?: number;
  /** Number of attempts made (quality gate may retry after an auto-fix pass). */
  attempts?: number;
  /** Failure reason, set when the step fails. */
  error?: string;
}

export interface TreeNode {
  name: string;
  path: string;
  type: "file" | "folder";
  language?: string;
  children?: TreeNode[];
}

export interface LogLine {
  id: number;
  stream: "stdout" | "stderr" | "system";
  text: string;
  ts: number;
}

export interface SpecFile {
  name: string;
  path: string;
  phase: SpecPhase;
  language: string;
  content: string;
}

/** A file emitted by an agent during a pipeline step. */
export interface GeneratedArtifact extends SpecFile {
  stepId: string;
  agent: string;
}

export type SessionStatus = "pending" | "running" | "completed" | "failed";

export interface SessionRecord {
  id: string;
  spec_name: string;
  status: SessionStatus;
  steps_total: number;
  steps_done: number;
  artifacts: number;
  tests_passed: number;
  duration_ms: number;
  created_at: string;
}

/** How the simulated pre-build quality gate behaves on the next run. */
export type GateMode = "pass" | "fail-once" | "fail-twice";

export type RunSpeed = "normal" | "fast";

export interface CommitInfo {
  sha: string;
  branch: string;
  message: string;
  files: string[];
  pushed: boolean;
}
