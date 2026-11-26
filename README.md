# Kiro IDE Demo — Autonomous Project Accelerator

This repository is a demo that mimics the **Kiro IDE** spec-driven development workflow. It is built entirely on Kiro's concepts: `.kiro` spec files, steering files, custom agents, and hooks.

> Built for a hackathon to showcase the Kiro "spec-first agentic workflow."

## What's inside

### `.kiro/` — the spec-driven workspace
```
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
An interactive in-browser recreation of the Kiro IDE that walks through the full spec → design → task → generate → test → commit lifecycle.

## Running locally

```bash
npm install
npm run dev        # http://localhost:5173
```

Quality gates: `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`.

Run history is stored in browser `localStorage` by default. To persist it to Supabase, apply
`supabase/migrations/*` to your project and copy `.env.example` to `.env.local` with
`VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` filled in.

In the app, **Settings → Quality gate scenario** switches the pre-build gate between pass,
fail once (recovered by the auto-fix pass) and fail twice (escalated to a human). The
pipeline itself is simulated in the browser; no real agents or git remote are called.

## How we built it
- **AI Agentic Engine**: Powered by Kiro's spec-driven framework for autonomous task execution and multi-tier code generation.
- **Backend & APIs**: Built with Python, Go, and Java, leveraging asynchronous task orchestration for reliable background process handling.
- **Developer Integration**: Connected with local development environments, terminal automation scripts, and Git repositories for seamless developer experience.

## Challenges we faced
- Maintaining consistency across multi-tiered software architectures during automated code generation.
- Optimizing context handling and state synchronization between the spec engine and local runtime environments.

## What's next
- Expanding custom agent skills and integration adapters for broader ecosystem support.
- Enhancing automated testing and spec-driven documentation generation.
