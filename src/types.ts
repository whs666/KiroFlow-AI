export type SpecPhase = "requirements" | "design" | "tasks" | "generate" | "test" | "commit";

export interface GenerationStep {
  id: string;
  phase: SpecPhase;
  agent: string;
  title: string;
  detail: string;
  status: "pending" | "running" | "done" | "failed";
  durationMs: number;
  artifacts?: number;
}

export interface TreeNode {
  name: string;
  path: string;
  type: "file" | "folder";
  language?: string;
  children?: TreeNode[];
  content?: string;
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

export interface SessionRecord {
  id: string;
  spec_name: string;
  status: string;
  steps_total: number;
  steps_done: number;
  artifacts: number;
  tests_passed: number;
  duration_ms: number;
  created_at: string;
}
