import { describe, expect, it } from "vitest";
import { createLocalStore, type KeyValueStorage } from "@/lib/sessionStore";
import type { SessionRecord } from "@/types";

function memory(): KeyValueStorage & { map: Map<string, string> } {
  const map = new Map<string, string>();
  return { map, getItem: (k) => map.get(k) ?? null, setItem: (k, v) => void map.set(k, v) };
}

const record = (id: string, created_at: string, status: SessionRecord["status"] = "completed"): SessionRecord => ({
  id,
  spec_name: "project-accelerator",
  status,
  steps_total: 9,
  steps_done: 9,
  artifacts: 12,
  tests_passed: 7,
  duration_ms: 1000,
  created_at,
});

describe("createLocalStore", () => {
  it("creates, updates and lists newest first", async () => {
    const store = createLocalStore(memory());
    await store.create(record("a", "2025-01-01T00:00:00Z"));
    await store.create(record("b", "2025-01-02T00:00:00Z", "running"));
    await store.update("b", { status: "completed", steps_done: 9 });
    const rows = await store.list(10);
    expect(rows.map((r) => r.id)).toEqual(["b", "a"]);
    expect(rows[0].status).toBe("completed");
  });

  it("respects the list limit", async () => {
    const store = createLocalStore(memory());
    for (let i = 0; i < 5; i++) await store.create(record(String(i), `2025-01-0${i + 1}T00:00:00Z`));
    expect(await store.list(2)).toHaveLength(2);
  });

  it("marks runs interrupted by a reload as failed", async () => {
    const storage = memory();
    await createLocalStore(storage).create(record("x", "2025-01-01T00:00:00Z", "running"));
    const rows = await createLocalStore(storage).list(10);
    expect(rows[0].status).toBe("failed");
  });

  it("ignores corrupt storage", async () => {
    const storage = memory();
    storage.setItem("kiro.sessions.v1", "{not json");
    expect(await createLocalStore(storage).list(10)).toEqual([]);
  });
});
