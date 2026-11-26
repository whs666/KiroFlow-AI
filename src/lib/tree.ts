import type { TreeNode } from "@/types";

interface FileEntry {
  path: string;
  language: string;
}

/** Builds a folder tree from flat file paths. Folders sort before files, both alphabetically. */
export function buildTree(files: FileEntry[]): TreeNode[] {
  const root: TreeNode[] = [];

  for (const file of files) {
    const parts = file.path.split("/");
    let level = root;
    parts.forEach((name, i) => {
      const path = parts.slice(0, i + 1).join("/");
      const isFile = i === parts.length - 1;
      let node = level.find((n) => n.name === name && n.type === (isFile ? "file" : "folder"));
      if (!node) {
        node = isFile
          ? { name, path, type: "file", language: file.language }
          : { name, path, type: "folder", children: [] };
        level.push(node);
      }
      if (!isFile) level = node.children ?? (node.children = []);
    });
  }

  const sort = (nodes: TreeNode[]): TreeNode[] =>
    nodes
      .sort((a, b) => (a.type === b.type ? a.name.localeCompare(b.name) : a.type === "folder" ? -1 : 1))
      .map((n) => (n.children ? { ...n, children: sort(n.children) } : n));

  return sort(root);
}
