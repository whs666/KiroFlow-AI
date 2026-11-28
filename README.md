# KiroFlow AI — Autonomous Project Accelerator

An interactive in-browser workspace that demonstrates **Kiro's spec-driven development workflow**, built around `.kiro` spec files, steering rules, custom agents, and quality gate hooks.

> Built for Kiroween 2026 to showcase Kiro's spec-first agentic workflow from requirements to commit.

## What's inside

### `.kiro/` — The spec-driven workspace

```text
.kiro/
├── config.json              # Kiro project config
├── specs/                   # Spec-first development artifacts
│   └── project-accelerator/
│       ├── requirements.md  # Parsed intent
│       ├── design.md        # Architecture + conventions
│       └── tasks.md         # Ordered, verifiable build tasks
├── steering/                # Persistent guidance rules
│   ├── product.md
│   └── tech.md
├── agents/                  # Custom agents
│   ├── backend-agent.md
│   ├── frontend-agent.md
│   └── qa-agent.md
└── hooks/                   # Quality gates
    ├── on-spec-change.md
    └── pre-build.md
```

### Web app (`src/`)

An interactive in-browser recreation of the Kiro IDE that walks through the full `spec → design → task → generate → test → commit` lifecycle.

In the app, **Settings → Quality gate scenario** switches the pre-build gate between:
* **Pass** — completes cleanly on the first run
* **Fail once** — automatically recovered by the self-healing auto-fix pass
* **Fail twice** — escalates to a human reviewer

*(Note: The agent pipeline itself runs as an interactive simulation in the browser; no external git remote or live agent runtime is invoked.)*

## Running locally

```bash
npm install
npm run dev        # http://localhost:5173
```

Quality gates:

```bash
npm run typecheck
npm run lint
npm test
npm run build
```

Run history is stored in browser `localStorage` by default. To persist run history to Supabase, apply the migrations in `supabase/migrations/*` to your Supabase project and copy `.env.example` to `.env.local` with `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` filled in.

## How we built it

* **Kiro Spec-Driven Architecture (`.kiro/`)**: Structured the entire workflow around Kiro specs (`requirements.md`, `design.md`, `tasks.md`), steering documents, custom agent definitions, and pre-build/on-spec-change hooks.
* **Frontend & Tooling**: Built with **TypeScript**, **Vite**, **Tailwind CSS**, and **ESLint** to deliver a fast, responsive IDE-like workspace directly in the browser.
* **State & Persistence**: Uses browser `localStorage` out of the box with optional **Supabase** database integration (with SQL migrations included under `supabase/migrations/`).

## Challenges we faced

* Designing an intuitive UI that makes multi-stage spec-to-commit execution and agent handoffs easy to inspect without overwhelming the user.
* Modeling realistic quality-gate failure states, auto-fix recovery loops, and human escalation flows cleanly in client-side state.

## What's next

* Connecting the simulated pipeline to live Kiro CLI execution and real Git repository hooks.
* Adding customizable spec templates, additional agent roles, and shareable run reports via Supabase.

## License

This project is licensed under the [MIT License](LICENSE).

