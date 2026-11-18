# Hook: pre-build

Runs before the orchestrator commits generated code.

## Gate Sequence
1. `tsc --noEmit` — type-check all generated TypeScript.
2. `eslint . --max-warnings 0` — enforce lint rules.
3. `npm test -- --runInBand` — run the test suite.

## Behavior
- Any non-zero exit halts the pipeline and surfaces the failing log to the agent.
- The agent may attempt one automated fix pass, then re-runs the gate.
- A second failure escalates to the human reviewer.

## Rationale
Keeping quality gates in a hook (not inline in agents) means the same rules apply whether code is generated or hand-written.
