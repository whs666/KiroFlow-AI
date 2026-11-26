import { SPEC_FILES } from "@/data";

export interface KiroConfig {
  version: string;
  project: string;
  agents: string[];
  hooks: string[];
  orchestrator: {
    max_context_tokens: number;
    resume_on_interrupt: boolean;
    auto_fix_passes: number;
  };
}

/** Parses the workspace `.kiro/config.json` shown in the explorer. */
export function loadKiroConfig(): KiroConfig {
  const file = SPEC_FILES.find((f) => f.path === ".kiro/config.json");
  if (!file) throw new Error(".kiro/config.json missing from workspace");
  return JSON.parse(file.content) as KiroConfig;
}
