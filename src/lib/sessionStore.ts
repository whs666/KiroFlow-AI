import type { SupabaseClient } from "@supabase/supabase-js";
import type { SessionRecord, SessionStatus } from "@/types";

export type SessionPatch = Partial<Omit<SessionRecord, "id" | "created_at">>;

export interface SessionStore {
  readonly backend: "supabase" | "local";
  list(limit: number): Promise<SessionRecord[]>;
  create(record: SessionRecord): Promise<void>;
  update(id: string, patch: SessionPatch): Promise<void>;
}

const TABLE = "kiro_sessions";
const STATUSES: readonly SessionStatus[] = ["pending", "running", "completed", "failed"];

function normalize(row: SessionRecord): SessionRecord {
  return { ...row, status: STATUSES.includes(row.status) ? row.status : "pending" };
}

export function createSupabaseStore(client: SupabaseClient): SessionStore {
  return {
    backend: "supabase",
    async list(limit) {
      const { data, error } = await client
        .from(TABLE)
        .select("*")
        .order("created_at", { ascending: false })
        .limit(limit);
      if (error) throw new Error(error.message);
      return ((data ?? []) as SessionRecord[]).map(normalize);
    },
    async create(record) {
      const { error } = await client.from(TABLE).insert(record);
      if (error) throw new Error(error.message);
    },
    async update(id, patch) {
      const { error } = await client.from(TABLE).update(patch).eq("id", id);
      if (error) throw new Error(error.message);
    },
  };
}

/** Minimal storage surface so tests can inject an in-memory implementation. */
export interface KeyValueStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

const LOCAL_KEY = "kiro.sessions.v1";
const LOCAL_MAX = 50;

function memoryStorage(): KeyValueStorage {
  const map = new Map<string, string>();
  return {
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => void map.set(k, v),
  };
}

function defaultStorage(): KeyValueStorage {
  try {
    const probe = "__kiro_probe__";
    window.localStorage.setItem(probe, probe);
    window.localStorage.removeItem(probe);
    return window.localStorage;
  } catch {
    return memoryStorage();
  }
}

export function createLocalStore(storage: KeyValueStorage = defaultStorage()): SessionStore {
  const read = (): SessionRecord[] => {
    try {
      const raw = storage.getItem(LOCAL_KEY);
      const parsed: unknown = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? (parsed as SessionRecord[]).map(normalize) : [];
    } catch {
      return [];
    }
  };
  const write = (rows: SessionRecord[]) => storage.setItem(LOCAL_KEY, JSON.stringify(rows.slice(0, LOCAL_MAX)));

  // A run still marked "running" in storage was interrupted by a reload or tab close.
  const existing = read();
  if (existing.some((r) => r.status === "running")) {
    write(existing.map((r) => (r.status === "running" ? { ...r, status: "failed" } : r)));
  }

  return {
    backend: "local",
    async list(limit) {
      return read()
        .sort((a, b) => b.created_at.localeCompare(a.created_at))
        .slice(0, limit);
    },
    async create(record) {
      write([record, ...read().filter((r) => r.id !== record.id)]);
    },
    async update(id, patch) {
      write(read().map((r) => (r.id === id ? { ...r, ...patch } : r)));
    },
  };
}

export function createSessionStore(client: SupabaseClient | null): SessionStore {
  return client ? createSupabaseStore(client) : createLocalStore();
}
