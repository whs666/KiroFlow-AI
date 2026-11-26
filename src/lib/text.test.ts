import { describe, expect, it } from "vitest";
import { highlightLine, highlightLines } from "@/lib/highlight";
import { searchFiles } from "@/lib/search";
import { buildTree } from "@/lib/tree";
import type { SpecFile } from "@/types";

const file = (path: string, content: string): SpecFile => ({
  name: path.split("/").pop() ?? path,
  path,
  phase: "generate",
  language: "markdown",
  content,
});

describe("buildTree", () => {
  it("nests paths and sorts folders before files", () => {
    const tree = buildTree([
      { path: "Dockerfile", language: "dockerfile" },
      { path: "backend/src/routes/healthz.py", language: "python" },
      { path: "backend/src/models/task.py", language: "python" },
      { path: ".kiro/config.json", language: "json" },
    ]);
    expect(tree.map((n) => n.name)).toEqual([".kiro", "backend", "Dockerfile"]);
    const src = tree[1].children?.[0];
    expect(src?.children?.map((n) => n.name)).toEqual(["models", "routes"]);
    expect(src?.children?.[1].children?.[0]).toMatchObject({ type: "file", path: "backend/src/routes/healthz.py" });
  });
});

describe("searchFiles", () => {
  const files = [file("a/one.md", "Hello World\nhello again"), file("b/two.md", "nothing here")];

  it("finds case-insensitive matches with line numbers", () => {
    const [r] = searchFiles(files, "hello");
    expect(r.file.path).toBe("a/one.md");
    expect(r.matches.map((m) => [m.line, m.column])).toEqual([[1, 0], [2, 0]]);
  });

  it("supports case-sensitive search", () => {
    expect(searchFiles(files, "Hello", { caseSensitive: true })[0].matches).toHaveLength(1);
  });

  it("matches on path and ignores blank queries", () => {
    expect(searchFiles(files, "two.md").map((r) => r.file.path)).toEqual(["b/two.md"]);
    expect(searchFiles(files, "   ")).toEqual([]);
  });
});

describe("highlight", () => {
  it("classifies python tokens", () => {
    const tokens = highlightLine('def healthz() -> dict:  # probe', "python");
    expect(tokens.find((t) => t.text === "def")?.kind).toBe("keyword");
    expect(tokens.find((t) => t.text === "healthz")?.kind).toBe("function");
    expect(tokens[tokens.length - 1]).toEqual({ kind: "comment", text: "# probe" });
  });

  it("keeps the original text intact", () => {
    const line = 'const r = await fetch(`${BASE}/x`); // go';
    expect(highlightLine(line, "typescript").map((t) => t.text).join("")).toBe(line);
  });

  it("treats markdown fences as code blocks", () => {
    const lines = highlightLines("# Title\n```\ncode\n```\ntext", "markdown");
    expect(lines[0][0].kind).toBe("heading");
    expect(lines[2][0].kind).toBe("code");
    expect(lines[4][0].kind).toBe("plain");
  });
});
