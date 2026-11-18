# Project memory

## Product intent & audience

- Demo project for a hackathon application showcasing Kiro's spec-driven agentic development workflow.
- Mimics Kiro IDE in the browser to demonstrate how `.kiro` files (specs, steering, agents, hooks) drive autonomous code generation.
- Target audience: hackathon judges evaluating Kiro integration and spec-first workflow.

## Brand personality & voice

- Developer-tool aesthetic — technical, precise, credible.
- IDE-like UX language; should feel like a real IDE, not a marketing page.
- Tone: professional, spec-driven, autonomous-agent-oriented.

## Visual design & UX direction

- IDE shell layout: activity bar (left rail with icons), file explorer, code editor with syntax highlighting + line numbers, bottom terminal panel.
- Agent Orchestrator panel showing animated 8-step pipeline: parse requirements → synthesize design → plan tasks → generate backend → generate frontend → run tests → quality gate → git commit.
- Terminal streams real-time agent output during pipeline execution.
- Generated artifacts viewer displays Python, TypeScript, SQL, YAML, Dockerfile code.
- Source control panel with session history.
- Welcome modal explaining the spec-driven workflow on first load.
- Icons via lucide-react; styling via Tailwind CSS.
- Code editor needs realistic syntax highlighting and line-number gutter.

## Decisions, constraints & rationale

- Vite + React + Tailwind + Lucide React only; no extra UI/icon packages (per authoritative `.bolt/prompt`).
- `@/` path alias maps to `src/`.
- `.kiro/` workspace contains real spec files: `specs/project-accelerator/` (requirements.md, design.md, tasks.md), `steering/` (product.md, tech.md), `agents/` (backend, frontend, qa), `hooks/` (on-spec-change, pre-build), `config.json`, `workspaces/sample-app/` (generated artifacts).
- Supabase used for persisting generation session history; env vars in `.gitignore`.
- Build and typecheck both pass clean.
- Git push to GitHub cannot be performed from this environment — user must export/push manually (Bolt Export to GitHub or local `git init && push`).

## Open questions & assumptions

- User's GitHub repo URL and credentials not yet provided; push is user's responsibility.
- Supabase project credentials assumed to be set via `.env`; verify keys are valid before deployment.
- No live AI backend — pipeline is a simulated/animated demo, not real agent execution.