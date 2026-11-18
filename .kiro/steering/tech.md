# Technology Steering

## Stack
- **Frontend**: React + TypeScript, Tailwind CSS, Vite
- **Backend templates**: Python (FastAPI), Go (net/http), Java (Spring)
- **Data**: PostgreSQL via Supabase
- **CI/CD**: GitHub Actions
- **Containerization**: Docker

## Conventions
- All generated code passes `tsc --noEmit` and the project ESLint config.
- Backend services expose a `/healthz` endpoint.
- Frontend components are named `PascalCase` and colocated with styles.
- Database changes go through versioned migrations only.

## Constraints
- No secrets in generated code or committed files.
- No `any` types in generated TypeScript.
- Every public API route has at least one test.
