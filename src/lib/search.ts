import type { SpecFile } from "@/types";

export interface SearchMatch {
  line: number; // 1-based
  column: number; // 0-based
  length: number;
  text: string;
}

export interface SearchResult {
  file: SpecFile;
  matches: SearchMatch[];
}

export interface SearchOptions {
  caseSensitive?: boolean;
  maxMatchesPerFile?: number;
}

/** Plain-text (non-regex) search across file contents and paths. */
export function searchFiles(files: SpecFile[], query: string, options: SearchOptions = {}): SearchResult[] {
  const { caseSensitive = false, maxMatchesPerFile = 50 } = options;
  if (query.trim() === "") return [];
  const needle = caseSensitive ? query : query.toLowerCase();

  const results: SearchResult[] = [];
  for (const file of files) {
    const matches: SearchMatch[] = [];
    const lines = file.content.split("\n");
    for (let i = 0; i < lines.length && matches.length < maxMatchesPerFile; i++) {
      const hay = caseSensitive ? lines[i] : lines[i].toLowerCase();
      let from = 0;
      let col: number;
      while ((col = hay.indexOf(needle, from)) !== -1 && matches.length < maxMatchesPerFile) {
        matches.push({ line: i + 1, column: col, length: query.length, text: lines[i] });
        from = col + Math.max(needle.length, 1);
      }
    }
    const pathHit = (caseSensitive ? file.path : file.path.toLowerCase()).includes(needle);
    if (matches.length > 0 || pathHit) results.push({ file, matches });
  }
  return results;
}
