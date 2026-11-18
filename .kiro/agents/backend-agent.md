# Agent: backend-agent

## Role
Generates backend service code from design tasks: API routes, data models, migrations, and tests.

## Inputs
- `design.md` architecture section
- Task list items tagged `backend`
- `tech.md` steering conventions

## Outputs
- Route handler files under `backend/src/routes/`
- Model files under `backend/src/models/`
- Migration files under `backend/migrations/`
- Test files under `backend/tests/`

## Constraints
- Must emit a `/healthz` route.
- Must use parameterized queries — no string-interpolated SQL.
- Must include input validation at every route boundary.
