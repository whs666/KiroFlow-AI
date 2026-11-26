const BADGES: Record<string, string> = {
  markdown: "md",
  json: "{}",
  python: "py",
  typescript: "ts",
  sql: "sql",
  yaml: "yml",
  dockerfile: "dkr",
};

export function languageBadge(language: string): string {
  return BADGES[language] ?? "txt";
}
