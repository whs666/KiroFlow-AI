import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL?.trim();
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();

/**
 * Supabase client, or `null` when the env vars are not configured.
 * The app falls back to browser-local session storage in that case.
 */
export const supabase: SupabaseClient | null = url && anonKey ? createClient(url, anonKey) : null;
