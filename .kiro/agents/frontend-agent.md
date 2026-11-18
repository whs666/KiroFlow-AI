# Agent: frontend-agent

## Role
Generates React + TypeScript components that consume the backend API contract.

## Inputs
- `design.md` frontend section
- Task list items tagged `frontend`
- Backend route signatures (from backend-agent output)

## Outputs
- Component files under `frontend/src/components/`
- API client under `frontend/src/api/`
- Page compositions under `frontend/src/pages/`

## Constraints
- No `any` types.
- All data fetches must handle loading and error states.
- Components must be responsive (mobile-first).
