import { useMemo, useState } from "react";
import { CaseSensitive, Search, X } from "lucide-react";
import type { SpecFile } from "@/types";
import { searchFiles } from "@/lib/search";

interface Props {
  files: SpecFile[];
  onReveal: (path: string, line: number | null) => void;
}

export function SearchPanel({ files, onReveal }: Props) {
  const [query, setQuery] = useState("");
  const [caseSensitive, setCaseSensitive] = useState(false);

  const results = useMemo(() => searchFiles(files, query, { caseSensitive }), [files, query, caseSensitive]);
  const total = results.reduce((n, r) => n + r.matches.length, 0);

  return (
    <div className="flex h-full flex-col">
      <div className="px-3 py-2 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">Search</div>
      <div className="px-2">
        <div className="flex items-center gap-1 rounded-md border border-zinc-700 bg-zinc-950 px-2 focus-within:border-sky-500">
          <Search size={12} className="shrink-0 text-zinc-500" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search workspace"
            aria-label="Search workspace"
            className="min-w-0 flex-1 bg-transparent py-1.5 text-[12px] text-zinc-200 placeholder:text-zinc-600 focus:outline-none"
          />
          {query && (
            <button onClick={() => setQuery("")} aria-label="Clear search" className="text-zinc-500 hover:text-zinc-300">
              <X size={12} />
            </button>
          )}
          <button
            onClick={() => setCaseSensitive((c) => !c)}
            aria-pressed={caseSensitive}
            title="Match case"
            className={`rounded p-0.5 ${caseSensitive ? "bg-sky-500/20 text-sky-300" : "text-zinc-500 hover:text-zinc-300"}`}
          >
            <CaseSensitive size={14} />
          </button>
        </div>
        <p className="mt-1.5 px-1 text-[11px] text-zinc-600">
          {query.trim() === ""
            ? `${files.length} files indexed`
            : `${total} result${total === 1 ? "" : "s"} in ${results.length} file${results.length === 1 ? "" : "s"}`}
        </p>
      </div>
      <div className="mt-1 flex-1 overflow-y-auto pb-2">
        {results.map(({ file, matches }) => (
          <div key={file.path} className="mb-1">
            <button
              onClick={() => onReveal(file.path, matches[0]?.line ?? null)}
              className="flex w-full items-center gap-1.5 px-3 py-1 text-left text-[12px] text-zinc-300 hover:bg-zinc-800/60"
            >
              <span className="truncate font-medium">{file.name}</span>
              <span className="truncate text-[10px] text-zinc-600">{file.path}</span>
              {matches.length > 0 && (
                <span className="ml-auto rounded-full bg-zinc-800 px-1.5 font-mono text-[10px] text-zinc-400">
                  {matches.length}
                </span>
              )}
            </button>
            {matches.slice(0, 8).map((m) => {
              const start = Math.max(0, m.column - 20);
              const before = m.text.slice(start, m.column);
              const hit = m.text.slice(m.column, m.column + m.length);
              const after = m.text.slice(m.column + m.length, m.column + m.length + 40);
              return (
                <button
                  key={`${m.line}:${m.column}`}
                  onClick={() => onReveal(file.path, m.line)}
                  className="flex w-full gap-2 py-0.5 pl-6 pr-2 text-left font-mono text-[11px] text-zinc-500 hover:bg-zinc-800/60"
                >
                  <span className="w-6 shrink-0 text-right text-zinc-700">{m.line}</span>
                  <span className="truncate whitespace-pre">
                    {start > 0 ? "…" : ""}
                    {before.trimStart()}
                    <mark className="rounded-sm bg-amber-500/30 text-amber-100">{hit}</mark>
                    {after}
                  </span>
                </button>
              );
            })}
            {matches.length > 8 && <p className="pl-14 text-[10px] text-zinc-600">+{matches.length - 8} more</p>}
          </div>
        ))}
      </div>
    </div>
  );
}
