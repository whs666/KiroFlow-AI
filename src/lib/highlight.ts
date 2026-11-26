/**
 * Small line-based syntax highlighter for the languages the demo displays.
 * It is deliberately approximate: good enough to read code, no dependencies.
 */

export type TokenKind =
  | "plain"
  | "comment"
  | "string"
  | "keyword"
  | "number"
  | "type"
  | "function"
  | "decorator"
  | "property"
  | "heading"
  | "emphasis"
  | "code"
  | "punctuation";

export interface Token {
  kind: TokenKind;
  text: string;
}

type Rule = [TokenKind | "ident", RegExp];

const PY_KEYWORDS = new Set(
  "and as assert async await break class continue def del elif else except False finally for from global if import in is lambda None nonlocal not or pass raise return True try while with yield".split(" "),
);
const TS_KEYWORDS = new Set(
  "as async await break case catch class const continue default delete do else export extends false finally for from function if implements import in instanceof interface let new null of return static super switch this throw true try type typeof undefined var void while yield".split(" "),
);
const SQL_KEYWORDS = new Set(
  "add alter and as between boolean by check create default delete enable exists from grant if index insert int into key level not null on or policy primary references row security select table text timestamptz to update uuid values where with".split(" "),
);
const DOCKER_KEYWORDS = new Set(
  "FROM AS WORKDIR COPY RUN EXPOSE CMD ENTRYPOINT ENV ARG HEALTHCHECK LABEL USER VOLUME".split(" "),
);
const LITERALS = new Set(["true", "false", "null"]);

const STRINGS: Rule = ["string", /"(?:[^"\\]|\\.)*"?|'(?:[^'\\]|\\.)*'?/y];
const NUMBER: Rule = ["number", /\b\d+(?:\.\d+)?\b/y];
const IDENT: Rule = ["ident", /[A-Za-z_$][\w$]*/y];
const PUNCT: Rule = ["punctuation", /[{}()[\]<>;:,.=+\-*/|&!?%]/y];

const RULES: Record<string, Rule[]> = {
  python: [["comment", /#.*/y], ["decorator", /@[\w.]+/y], ["string", /"""[\s\S]*?(?:"""|$)|'''[\s\S]*?(?:'''|$)/y], STRINGS, NUMBER, IDENT, PUNCT],
  typescript: [["comment", /\/\/.*/y], ["comment", /\/\*.*?(?:\*\/|$)/y], ["string", /`(?:[^`\\]|\\.)*`?/y], STRINGS, NUMBER, IDENT, PUNCT],
  sql: [["comment", /--.*/y], STRINGS, NUMBER, IDENT, PUNCT],
  yaml: [["comment", /#.*/y], ["property", /^\s*-?\s*[\w.-]+(?=:)/y], STRINGS, NUMBER, IDENT, PUNCT],
  dockerfile: [["comment", /#.*/y], STRINGS, NUMBER, IDENT, PUNCT],
  json: [["property", /"(?:[^"\\]|\\.)*"(?=\s*:)/y], STRINGS, NUMBER, IDENT, PUNCT],
  markdown: [["code", /`[^`]*`/y], ["emphasis", /\*\*[^*]+\*\*/y], ["punctuation", /^\s*(?:[-*]|\d+\.)\s(?:\[[ x]\]\s)?/y], ["punctuation", /\|/y]],
};

function classifyIdent(word: string, language: string, rest: string, atLineStart: boolean): TokenKind {
  switch (language) {
    case "python":
      if (PY_KEYWORDS.has(word)) return "keyword";
      break;
    case "typescript":
      if (TS_KEYWORDS.has(word)) return "keyword";
      break;
    case "sql":
      if (SQL_KEYWORDS.has(word.toLowerCase())) return "keyword";
      break;
    case "dockerfile":
      if (atLineStart && DOCKER_KEYWORDS.has(word)) return "keyword";
      return "plain";
    case "json":
    case "yaml":
      return LITERALS.has(word) ? "keyword" : "plain";
  }
  if (/^\s*\(/.test(rest)) return "function";
  if (/^[A-Z][a-z]\w*$/.test(word)) return "type";
  return "plain";
}

function push(tokens: Token[], kind: TokenKind, text: string) {
  const last = tokens[tokens.length - 1];
  if (last && last.kind === kind) last.text += text;
  else tokens.push({ kind, text });
}

export function highlightLine(line: string, language: string): Token[] {
  if (language === "markdown" && /^#{1,6}\s/.test(line)) return [{ kind: "heading", text: line }];

  const rules = RULES[language];
  if (!rules) return [{ kind: "plain", text: line }];

  const tokens: Token[] = [];
  let i = 0;
  while (i < line.length) {
    let matched = false;
    for (const [kind, re] of rules) {
      if (re.source.startsWith("^") && i !== 0) continue;
      re.lastIndex = i;
      const m = re.exec(line);
      if (!m || m[0].length === 0) continue;
      const text = m[0];
      const tokenKind =
        kind === "ident" ? classifyIdent(text, language, line.slice(i + text.length), line.slice(0, i).trim() === "") : kind;
      push(tokens, tokenKind, text);
      i += text.length;
      matched = true;
      break;
    }
    if (!matched) {
      push(tokens, "plain", line[i]);
      i += 1;
    }
  }
  return tokens;
}

/** Highlights a whole file; markdown fenced code blocks render as code. */
export function highlightLines(content: string, language: string): Token[][] {
  let inFence = false;
  return content.split("\n").map((line) => {
    if (language === "markdown") {
      if (/^\s*```/.test(line)) {
        inFence = !inFence;
        return [{ kind: "punctuation", text: line }];
      }
      if (inFence) return [{ kind: "code", text: line }];
    }
    return highlightLine(line, language);
  });
}

export const TOKEN_CLASS: Record<TokenKind, string> = {
  plain: "text-zinc-300",
  comment: "text-zinc-500 italic",
  string: "text-emerald-300",
  keyword: "text-violet-400",
  number: "text-amber-300",
  type: "text-sky-300",
  function: "text-blue-300",
  decorator: "text-amber-400",
  property: "text-sky-300",
  heading: "text-sky-400 font-semibold",
  emphasis: "text-zinc-100 font-semibold",
  code: "text-amber-200",
  punctuation: "text-zinc-500",
};
