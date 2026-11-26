# Agent: infra-agent
## Role
Generates container and CI configuration so generated services build and gate the same way everywhere.
## Inputs
- `design.md` architecture section
- Task list items tagged `infra`
- `tech.md` steering conventions (Docker, GitHub Actions)
## Outputs
- `Dockerfile` for the backend service
- CI workflow under `.github/workflows/`
## Constraints
- Container must expose a health check against `/healthz`.
- CI must run the same gates as the `pre-build` hook.
- No secrets in generated files; read them from the CI secret store.
