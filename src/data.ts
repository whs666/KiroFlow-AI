import type { GenerationStep, SpecFile } from "@/types";

export const SPEC_FILES: SpecFile[] = [
  {
    name: "requirements.md",
    path: ".kiro/specs/project-accelerator/requirements.md",
    phase: "requirements",
    language: "markdown",
    content: `# Requirements: Autonomous Project Accelerator

## User Stories

### 1. Spec Author
- As a developer, I want to write a high-level requirement so that the system
  can propose an architecture without manual boilerplate.
- As a developer, I want to review a generated design document before any
  code is produced.

### 2. Code Generation
- As a developer, I want the agent to generate backend API routes from my
  design so that I get a runnable service scaffold.
- As a developer, I want the agent to generate frontend components that
  match the backend contract.

### 3. Quality Gates
- As a developer, I want hooks to run lint and tests automatically so that
  broken code never reaches the repository.

## Functional Requirements

| ID   | Requirement                                                      | Priority |
|------|------------------------------------------------------------------|----------|
| FR-1 | Parse a markdown requirement file into structured intent.        | High     |
| FR-2 | Produce a design.md with architecture + conventions.             | High     |
| FR-3 | Break design into ordered, verifiable build tasks.               | High     |
| FR-4 | Generate backend service code from tasks.                        | High     |
| FR-5 | Generate frontend component code from tasks.                     | High     |
| FR-6 | Run pre-build hooks (lint, type-check, test) and gate on result. | High     |
| FR-7 | Commit generated artifacts to a Git branch with a summary.       | Medium   |`,
  },
  {
    name: "design.md",
    path: ".kiro/specs/project-accelerator/design.md",
    phase: "design",
    language: "markdown",
    content: `# Design: Autonomous Project Accelerator

## Architecture Overview

\`\`\`
┌────────────────────────────────────────────────────┐
│  Spec Engine                                        │
│  ├─ Requirement Parser                              │
│  ├─ Design Synthesizer (architecture + conventions) │
│  └─ Task Planner (breaks specs into build steps)     │
├────────────────────────────────────────────────────┤
│  Agent Orchestrator                                 │
│  ├─ Backend Agent   (Python / Go / Java services)   │
│  ├─ Frontend Agent  (React / TypeScript components) │
│  ├─ Infra Agent     (Docker / CI / deploy configs)  │
│  └─ QA Agent        (tests + lint gates)            │
├────────────────────────────────────────────────────┤
│  Runtime Bridge                                     │
│  ├─ Terminal Automation                             │
│  ├─ Git Integration                                 │
│  └─ Hook-driven Quality Gates                       │
└────────────────────────────────────────────────────┘
\`\`\`

## Key Decisions

1. **Spec-first**: No code is generated until requirements, design, and tasks
   are written and reviewed.
2. **Agent isolation**: Each agent owns a concern and emits artifacts into a
   shared workspace tree.
3. **Hook gates**: Pre-build hooks enforce lint + type-check + tests; failures
   halt the pipeline.
4. **Idempotent generation**: Re-running a spec against an existing workspace
   diffs instead of overwriting.`,
  },
  {
    name: "tasks.md",
    path: ".kiro/specs/project-accelerator/tasks.md",
    phase: "tasks",
    language: "markdown",
    content: `# Tasks: Autonomous Project Accelerator

## Spec Engine
- [ ] T1: Implement requirement parser (markdown → intent graph)
- [ ] T2: Implement design synthesizer (intent → architecture doc)
- [ ] T3: Implement task planner (design → ordered build tasks)

## Agent Orchestrator
- [ ] T4: Backend Agent — generate API route handlers + models
- [ ] T5: Frontend Agent — generate React components consuming the API
- [ ] T6: Infra Agent — generate Dockerfile + CI workflow
- [ ] T7: QA Agent — generate test files + run them

## Runtime Bridge
- [ ] T8: Terminal automation runner
- [ ] T9: Git integration (branch, commit, diff summary)
- [ ] T10: Hook system — pre-build quality gates

## Integration
- [ ] T11: End-to-end spec → code → test → commit flow
- [ ] T12: Workspace diff viewer for re-runs`,
  },
  {
    name: "product.md",
    path: ".kiro/steering/product.md",
    phase: "requirements",
    language: "markdown",
    content: `# Product Steering

## Mission
Accelerate full-stack project delivery by turning high-level specs into
clean, tested, deployable code through an autonomous agentic workflow.

## Principles
- **Spec-first, always.** Code follows reviewed specs.
- **Show your work.** Every artifact traces to a task + design decision.
- **Fail loud, fail early.** Quality gates halt on the first real failure.
- **Keep humans in the loop** for security-sensitive operations.`,
  },
  {
    name: "tech.md",
    path: ".kiro/steering/tech.md",
    phase: "design",
    language: "markdown",
    content: `# Technology Steering

## Stack
- **Frontend**: React + TypeScript, Tailwind CSS, Vite
- **Backend templates**: Python (FastAPI), Go (net/http), Java (Spring)
- **Data**: PostgreSQL via Supabase
- **CI/CD**: GitHub Actions
- **Containerization**: Docker

## Conventions
- All generated code passes tsc --noEmit and ESLint.
- Backend services expose a /healthz endpoint.
- No any types in generated TypeScript.
- Every public API route has at least one test.`,
  },
  {
    name: "backend-agent.md",
    path: ".kiro/agents/backend-agent.md",
    phase: "generate",
    language: "markdown",
    content: `# Agent: backend-agent

## Role
Generates backend service code from design tasks: API routes, data models,
migrations, and tests.

## Inputs
- design.md architecture section
- Task list items tagged backend
- tech.md steering conventions

## Outputs
- Route handler files under backend/src/routes/
- Model files under backend/src/models/
- Migration files under backend/migrations/
- Test files under backend/tests/

## Constraints
- Must emit a /healthz route.
- Must use parameterized queries — no string-interpolated SQL.
- Must include input validation at every route boundary.`,
  },
  {
    name: "frontend-agent.md",
    path: ".kiro/agents/frontend-agent.md",
    phase: "generate",
    language: "markdown",
    content: `# Agent: frontend-agent

## Role
Generates React + TypeScript components that consume the backend API contract.

## Inputs
- design.md frontend section
- Task list items tagged frontend
- Backend route signatures (from backend-agent output)

## Outputs
- Component files under frontend/src/components/
- API client under frontend/src/api/
- Page compositions under frontend/src/pages/

## Constraints
- No any types.
- All data fetches must handle loading and error states.
- Components must be responsive (mobile-first).`,
  },
  {
    name: "infra-agent.md",
    path: ".kiro/agents/infra-agent.md",
    phase: "generate",
    language: "markdown",
    content: `# Agent: infra-agent
## Role
Generates container and CI configuration so generated services build and
gate the same way everywhere.
## Inputs
- design.md architecture section
- Task list items tagged infra
- tech.md steering conventions (Docker, GitHub Actions)
## Outputs
- Dockerfile for the backend service
- CI workflow under .github/workflows/
## Constraints
- Container must expose a health check against /healthz.
- CI must run the same gates as the pre-build hook.
- No secrets in generated files; read them from the CI secret store.`,
  },
  {
    name: "qa-agent.md",
    path: ".kiro/agents/qa-agent.md",
    phase: "test",
    language: "markdown",
    content: `# Agent: qa-agent

## Role
Generates and runs tests for backend and frontend code, then reports coverage.

## Inputs
- Generated backend + frontend source
- pre-build.md hook definition

## Outputs
- Test files colocated with source
- Coverage report at reports/coverage.json
- Pass/fail summary written to the orchestrator log

## Constraints
- Never commit a test that always passes (expect(true)).
- Each public route / component must have at least one meaningful assertion.`,
  },
  {
    name: "pre-build.md",
    path: ".kiro/hooks/pre-build.md",
    phase: "test",
    language: "markdown",
    content: `# Hook: pre-build

Runs before the orchestrator commits generated code.

## Gate Sequence
1. tsc --noEmit — type-check all generated TypeScript.
2. eslint . --max-warnings 0 — enforce lint rules.
3. npm test -- --runInBand — run the test suite.

## Behavior
- Any non-zero exit halts the pipeline and surfaces the failing log.
- The agent may attempt one automated fix pass, then re-runs the gate.
- A second failure escalates to the human reviewer.`,
  },
  {
    name: "on-spec-change.md",
    path: ".kiro/hooks/on-spec-change.md",
    phase: "requirements",
    language: "markdown",
    content: `# Hook: on-spec-change

Triggers when any file under .kiro/specs/ is modified.

## Steps
1. Re-parse the modified spec into the intent graph.
2. Invalidate cached design + task plans that depend on it.
3. Notify the orchestrator that a regeneration diff is available.

## Exit Codes
- 0 — spec parsed cleanly, cache invalidated.
- 1 — spec failed validation; halt generation until fixed.`,
  },
  {
    name: "config.json",
    path: ".kiro/config.json",
    phase: "requirements",
    language: "json",
    content: `{
  "version": "1.0.0",
  "project": "autonomous-project-accelerator",
  "spec_dir": ".kiro/specs",
  "steering_dir": ".kiro/steering",
  "agents": ["backend-agent", "frontend-agent", "infra-agent", "qa-agent"],
  "hooks": ["on-spec-change", "pre-build"],
  "orchestrator": {
    "max_context_tokens": 120000,
    "resume_on_interrupt": true,
    "auto_fix_passes": 1
  }
}`,
  },
];

export const SPEC_NAME = "project-accelerator";
export const COMMIT_BRANCH = "feat/spec-project-accelerator";
export const COMMIT_MESSAGE = "feat: generate project-accelerator scaffold from spec";

/** Step id of the pre-build quality gate (the only step that can fail). */
export const GATE_STEP_ID = "s8";

export const PIPELINE_STEPS: GenerationStep[] = [
  {
    id: "s1",
    phase: "requirements",
    agent: "Spec Engine",
    title: "Parse requirements.md",
    detail: "Extracting 7 functional requirements + 3 user stories into intent graph",
    status: "pending",
    durationMs: 0,
  },
  {
    id: "s2",
    phase: "design",
    agent: "Spec Engine",
    title: "Synthesize design.md",
    detail: "Generating 3-tier architecture + 4 key decisions from steering context",
    status: "pending",
    durationMs: 0,
  },
  {
    id: "s3",
    phase: "tasks",
    agent: "Spec Engine",
    title: "Plan build tasks",
    detail: "Decomposing design into 12 ordered, verifiable tasks (T1–T12)",
    status: "pending",
    durationMs: 0,
  },
  {
    id: "s4",
    phase: "generate",
    agent: "backend-agent",
    title: "Generate backend API",
    detail: "FastAPI routes + models + migration + /healthz endpoint from task T4",
    status: "pending",
    durationMs: 0,
    artifacts: 4,
  },
  {
    id: "s5",
    phase: "generate",
    agent: "frontend-agent",
    title: "Generate frontend components",
    detail: "React + TypeScript components consuming backend contract from task T5",
    status: "pending",
    durationMs: 0,
    artifacts: 3,
  },
  {
    id: "s6",
    phase: "generate",
    agent: "infra-agent",
    title: "Generate infra configs",
    detail: "Dockerfile + GitHub Actions CI workflow from task T6",
    status: "pending",
    durationMs: 0,
    artifacts: 2,
  },
  {
    id: "s7",
    phase: "test",
    agent: "qa-agent",
    title: "Generate + run tests",
    detail: "Colocated test files for each route and component (task T7)",
    status: "pending",
    durationMs: 0,
    artifacts: 3,
  },
  {
    id: GATE_STEP_ID,
    phase: "test",
    agent: "pre-build hook",
    title: "Quality gate: tsc + eslint + test",
    detail: "tsc --noEmit | eslint . --max-warnings 0 | npm test",
    status: "pending",
    durationMs: 0,
  },
  {
    id: "s9",
    phase: "commit",
    agent: "Runtime Bridge",
    title: "Git commit + branch summary",
    detail: `Branch ${COMMIT_BRANCH}, auto-generated commit message`,
    status: "pending",
    durationMs: 0,
  },
];

export const STEP_LOGS: Record<string, string[]> = {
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
  ],
  s5: [
    "kiro agent run frontend-agent",
    "→ reading backend route signatures",
  ],
  s6: [
    "kiro agent run infra-agent",
    "→ reading task T6: Dockerfile + CI workflow",
  ],
  s7: [
    "kiro agent run qa-agent",
    "→ generating tests for each route + component",
  ],
  s8: [
    "kiro hook run pre-build",
  ],
  s9: [
    `kiro git commit --branch ${COMMIT_BRANCH}`,
  ],
};

/** Gate output on a passing run. */
export const GATE_PASS_LOGS = [
  "→ tsc --noEmit .......... ✓ pass",
  "→ eslint . --max-warnings 0 ..... ✓ pass",
  "→ npm test .... 7 passed",
  "✓ all quality gates passed",
];

/** Gate output on a failing run (stderr). */
export const GATE_FAIL_LOGS = [
  "→ tsc --noEmit .......... ✓ pass",
  "✗ eslint . --max-warnings 0 ..... 1 error",
  "  frontend/src/components/TaskList.tsx:14:22  error  Unexpected any. Specify a different type  @typescript-eslint/no-explicit-any",
];

export const GATE_FAILURE_REASON =
  "eslint: @typescript-eslint/no-explicit-any in frontend/src/components/TaskList.tsx:14:22";
