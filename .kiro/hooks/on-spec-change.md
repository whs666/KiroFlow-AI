# Hook: on-spec-change

Triggers when any file under `.kiro/specs/` is modified.

## Steps
1. Re-parse the modified spec into the intent graph.
2. Invalidate cached design + task plans that depend on it.
3. Notify the orchestrator that a regeneration diff is available.

## Exit Codes
- `0` — spec parsed cleanly, cache invalidated.
- `1` — spec failed validation; halt generation until fixed.
