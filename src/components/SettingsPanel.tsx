import type { ReactNode } from "react";
import { Bot, Database, Gauge, ShieldCheck, Sparkles, Webhook } from "lucide-react";
import type { GateMode, RunSpeed } from "@/types";
import type { KiroConfig } from "@/lib/config";

interface Props {
  config: KiroConfig;
  gateMode: GateMode;
  speed: RunSpeed;
  storeBackend: "supabase" | "local";
  disabled: boolean;
  onGateModeChange: (mode: GateMode) => void;
  onSpeedChange: (speed: RunSpeed) => void;
}

const GATE_OPTIONS: { value: GateMode; label: string; hint: string }[] = [
  { value: "pass", label: "Pass", hint: "All gates green on the first attempt" },
  { value: "fail-once", label: "Fail once", hint: "eslint fails, auto-fix pass repairs it" },
  { value: "fail-twice", label: "Fail twice", hint: "Auto-fix fails, run escalates to a human" },
];

function Card({ icon: Icon, iconClass, title, children }: { icon: typeof Bot; iconClass: string; title: string; children: ReactNode }) {
  return (
    <div className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-3">
      <div className="flex items-center gap-2">
        <Icon size={14} className={iconClass} />
        <span className="text-[13px] text-zinc-300">{title}</span>
      </div>
      <div className="mt-1.5 space-y-0.5 text-[11px] text-zinc-500">{children}</div>
    </div>
  );
}

export function SettingsPanel({ config, gateMode, speed, storeBackend, disabled, onGateModeChange, onSpeedChange }: Props) {
  return (
    <div className="flex h-full flex-col overflow-y-auto px-3 py-2">
      <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">Settings</div>
      <div className="mt-3 space-y-2 pb-3">
        <Card icon={ShieldCheck} iconClass="text-amber-400" title="Quality gate scenario">
          <div className="mt-1 space-y-1" role="radiogroup" aria-label="Quality gate scenario">
            {GATE_OPTIONS.map((o) => (
              <label
                key={o.value}
                className={`flex cursor-pointer items-start gap-2 rounded p-1 ${disabled ? "opacity-50" : "hover:bg-zinc-800/50"}`}
              >
                <input
                  type="radio"
                  name="gate-mode"
                  value={o.value}
                  checked={gateMode === o.value}
                  disabled={disabled}
                  onChange={() => onGateModeChange(o.value)}
                  className="mt-0.5 accent-sky-500"
                />
                <span>
                  <span className="block text-zinc-300">{o.label}</span>
                  <span className="block text-zinc-600">{o.hint}</span>
                </span>
              </label>
            ))}
          </div>
        </Card>

        <Card icon={Gauge} iconClass="text-sky-400" title="Run speed">
          <div className="mt-1 flex gap-1">
            {(["normal", "fast"] as const).map((s) => (
              <button
                key={s}
                disabled={disabled}
                onClick={() => onSpeedChange(s)}
                className={`flex-1 rounded px-2 py-1 capitalize transition-colors disabled:opacity-50 ${
                  speed === s ? "bg-sky-600 text-white" : "bg-zinc-800 text-zinc-400 hover:bg-zinc-700"
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </Card>

        <Card icon={Sparkles} iconClass="text-sky-400" title="Spec Engine">
          <p>Project: {config.project}</p>
          <p>Max context: {Math.round(config.orchestrator.max_context_tokens / 1000)}k tokens</p>
          <p>Auto-fix passes: {config.orchestrator.auto_fix_passes}</p>
          <p>Resume on interrupt: {config.orchestrator.resume_on_interrupt ? "on" : "off"}</p>
        </Card>

        <Card icon={Bot} iconClass="text-violet-400" title="Agents">
          <p>
            {config.agents.length} active: {config.agents.join(", ")}
          </p>
        </Card>

        <Card icon={Webhook} iconClass="text-emerald-400" title="Hooks">
          <p>
            {config.hooks.length} active: {config.hooks.join(", ")}
          </p>
        </Card>

        <Card icon={Database} iconClass="text-orange-400" title="Session history">
          {storeBackend === "supabase" ? (
            <p>Persisted to Supabase (kiro_sessions)</p>
          ) : (
            <>
              <p>Stored in this browser (localStorage)</p>
              <p className="text-zinc-600">Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to use Supabase.</p>
            </>
          )}
        </Card>
      </div>
    </div>
  );
}
