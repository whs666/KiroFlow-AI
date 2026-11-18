import type { GenerationStep, SpecFile, TreeNode } from "./types";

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
  "agents": ["backend-agent", "frontend-agent", "qa-agent"],
  "hooks": ["on-spec-change", "pre-build"],
  "orchestrator": {
    "max_context_tokens": 120000,
    "resume_on_interrupt": true,
    "auto_fix_passes": 1
  }
}`,
  },
];

export const WORKSPACE_TREE: TreeNode[] = [
  {
    name: ".kiro",
    path: ".kiro",
    type: "folder",
    children: [
      {
        name: "specs",
        path: ".kiro/specs",
        type: "folder",
        children: [
          {
            name: "project-accelerator",
            path: ".kiro/specs/project-accelerator",
            type: "folder",
            children: [
              { name: "requirements.md", path: ".kiro/specs/project-accelerator/requirements.md", type: "file", language: "markdown" },
              { name: "design.md", path: ".kiro/specs/project-accelerator/design.md", type: "file", language: "markdown" },
              { name: "tasks.md", path: ".kiro/specs/project-accelerator/tasks.md", type: "file", language: "markdown" },
            ],
          },
        ],
      },
      {
        name: "steering",
        path: ".kiro/steering",
        type: "folder",
        children: [
          { name: "product.md", path: ".kiro/steering/product.md", type: "file", language: "markdown" },
          { name: "tech.md", path: ".kiro/steering/tech.md", type: "file", language: "markdown" },
        ],
      },
      {
        name: "agents",
        path: ".kiro/agents",
        type: "folder",
        children: [
          { name: "backend-agent.md", path: ".kiro/agents/backend-agent.md", type: "file", language: "markdown" },
          { name: "frontend-agent.md", path: ".kiro/agents/frontend-agent.md", type: "file", language: "markdown" },
          { name: "qa-agent.md", path: ".kiro/agents/qa-agent.md", type: "file", language: "markdown" },
        ],
      },
      {
        name: "hooks",
        path: ".kiro/hooks",
        type: "folder",
        children: [
          { name: "on-spec-change.md", path: ".kiro/hooks/on-spec-change.md", type: "file", language: "markdown" },
          { name: "pre-build.md", path: ".kiro/hooks/pre-build.md", type: "file", language: "markdown" },
        ],
      },
      { name: "config.json", path: ".kiro/config.json", type: "file", language: "json" },
    ],
  },
  {
    name: "backend",
    path: "backend",
    type: "folder",
    children: [
      {
        name: "src",
        path: "backend/src",
        type: "folder",
        children: [
          {
            name: "routes",
            path: "backend/src/routes",
            type: "folder",
            children: [{ name: "healthz.py", path: "backend/src/routes/healthz.py", type: "file", language: "python" }],
          },
        ],
      },
    ],
  },
  {
    name: "frontend",
    path: "frontend",
    type: "folder",
    children: [
      {
        name: "src",
        path: "frontend/src",
        type: "folder",
        children: [
          {
            name: "components",
            path: "frontend/src/components",
            type: "folder",
            children: [{ name: "TaskList.tsx", path: "frontend/src/components/TaskList.tsx", type: "file", language: "typescript" }],
          },
        ],
      },
    ],
  },
];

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
    detail: "FastAPI routes + models + /healthz endpoint from task T4",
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
    phase: "test",
    agent: "qa-agent",
    title: "Generate + run tests",
    detail: "Colocated test files for each route and component, coverage report",
    status: "pending",
    durationMs: 0,
    artifacts: 5,
  },
  {
    id: "s7",
    phase: "test",
    agent: "pre-build hook",
    title: "Quality gate: tsc + eslint + test",
    detail: "tsc --noEmit | eslint . --max-warnings 0 | npm test --runInBand",
    status: "pending",
    durationMs: 0,
  },
  {
    id: "s8",
    phase: "commit",
    agent: "Runtime Bridge",
    title: "Git commit + branch summary",
    detail: "Branch feat/spec-project-accelerator, 12 files, auto-commit message",
    status: "pending",
    durationMs: 0,
  },
];
