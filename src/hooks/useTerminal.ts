"use client";

import { useState, useCallback } from "react";
import { type FSNode, resolvePath, listDirectory } from "@/lib/filesystem";

export interface TerminalLine {
  id: number;
  type: "command" | "output" | "error" | "welcome";
  content: string;
  clickTargets?: { name: string; isDirectory: boolean }[];
}

const WELCOME_LINES: TerminalLine[] = [
  { id: 0, type: "welcome", content: "Welcome to stephen-karl.dev" },
  {
    id: 1,
    type: "welcome",
    content:
      '"Building things on the internet while pretending to understand what I\'m doing."',
  },
  { id: 2, type: "welcome", content: "" },
  {
    id: 3,
    type: "welcome",
    content:
      "Type 'help' for available commands or click a folder to navigate.",
  },
  { id: 4, type: "welcome", content: "" },
];

export function useTerminal() {
  const [currentPath, setCurrentPath] = useState<string[]>(["~"]);
  const [lines, setLines] = useState<TerminalLine[]>(WELCOME_LINES);
  const [lineCounter, setLineCounter] = useState(WELCOME_LINES.length);

  const getPrompt = useCallback(() => {
    return `stephen@portfolio:${currentPath.join("/")}$`;
  }, [currentPath]);

  const getCurrentNode = useCallback((): FSNode | null => {
    return resolvePath(currentPath);
  }, [currentPath]);

  const addLines = useCallback(
    (newLines: Omit<TerminalLine, "id">[]) => {
      setLineCounter((prev) => {
        const startId = prev;
        setLines((old) => [
          ...old,
          ...newLines.map((line, i) => ({ ...line, id: startId + i })),
        ]);
        return prev + newLines.length;
      });
    },
    [],
  );

  const executeCommand = useCallback(
    (input: string) => {
      const trimmed = input.trim();
      const prompt = `stephen@portfolio:${currentPath.join("/")}$`;

      addLines([{ type: "command", content: `${prompt} ${trimmed}` }]);

      if (!trimmed) return;

      const [cmd, ...args] = trimmed.split(/\s+/);
      const arg = args.join(" ");

      switch (cmd) {
        case "ls": {
          const node = getCurrentNode();
          if (!node || node.type !== "directory") {
            addLines([{ type: "error", content: "Not a directory" }]);
            return;
          }
          const items = listDirectory(node);
          const clickTargets =
            node.children?.map((c) => ({
              name: c.name,
              isDirectory: c.type === "directory",
            })) ?? [];
          addLines([
            { type: "output", content: items.join("    "), clickTargets },
          ]);
          break;
        }

        case "cd": {
          if (!arg || arg === "~") {
            setCurrentPath(["~"]);
            return;
          }
          if (arg === "..") {
            setCurrentPath((prev) =>
              prev.length > 1 ? prev.slice(0, -1) : prev,
            );
            return;
          }
          const targetPath = [...currentPath, arg];
          const targetNode = resolvePath(targetPath);
          if (!targetNode) {
            addLines([
              { type: "error", content: `cd: no such directory: ${arg}` },
            ]);
            return;
          }
          if (targetNode.type !== "directory") {
            addLines([
              { type: "error", content: `cd: not a directory: ${arg}` },
            ]);
            return;
          }
          setCurrentPath(targetPath);

          // Auto-display content after cd
          setTimeout(() => {
            if (targetNode.children?.length === 1 && targetNode.children[0].name === "README.md") {
              // Auto-display README content
              addLines([{ type: "output", content: targetNode.children[0].content ?? "" }]);
            } else {
              // Auto-ls
              const items = listDirectory(targetNode);
              const clickTargets = targetNode.children?.map((c) => ({
                name: c.name,
                isDirectory: c.type === "directory",
              })) ?? [];
              addLines([{ type: "output", content: items.join("    "), clickTargets }]);
            }
          }, 50);
          break;
        }

        case "cat": {
          if (!arg) {
            addLines([
              { type: "error", content: "cat: missing file operand" },
            ]);
            return;
          }
          const filePath = [...currentPath, arg];
          const fileNode = resolvePath(filePath);
          if (!fileNode) {
            addLines([
              { type: "error", content: `cat: ${arg}: No such file` },
            ]);
            return;
          }
          if (fileNode.type === "directory") {
            addLines([
              { type: "error", content: `cat: ${arg}: Is a directory` },
            ]);
            return;
          }
          addLines([{ type: "output", content: fileNode.content ?? "" }]);
          break;
        }

        case "clear":
          setLines([]);
          break;

        case "help":
          addLines([
            {
              type: "output",
              content: [
                "Available commands:",
                "  ls          List directory contents",
                "  cd <dir>    Change directory",
                "  cd ..       Go back",
                "  cat <file>  View file contents",
                "  clear       Clear the terminal",
                "  help        Show this message",
              ].join("\n"),
            },
          ]);
          break;

        default:
          addLines([
            {
              type: "error",
              content: `${cmd}: command not found. Try 'help' — I promise it works.`,
            },
          ]);
      }
    },
    [currentPath, getCurrentNode, addLines],
  );

  const navigateTo = useCallback(
    (name: string, isDirectory: boolean) => {
      if (isDirectory) {
        const prompt = `stephen@portfolio:${currentPath.join("/")}$`;
        addLines([{ type: "command", content: `${prompt} cd ${name}` }]);
        const targetPath = [...currentPath, name];
        const targetNode = resolvePath(targetPath);
        if (targetNode && targetNode.type === "directory") {
          setCurrentPath(targetPath);

          // Auto-display content after navigation
          setTimeout(() => {
            if (targetNode.children?.length === 1 && targetNode.children[0].name === "README.md") {
              // Auto-display README content
              addLines([{ type: "output", content: targetNode.children[0].content ?? "" }]);
            } else {
              // Auto-ls
              const items = listDirectory(targetNode);
              const clickTargets = targetNode.children?.map((c) => ({
                name: c.name,
                isDirectory: c.type === "directory",
              })) ?? [];
              addLines([{ type: "output", content: items.join("    "), clickTargets }]);
            }
          }, 50);
        }
      } else {
        executeCommand(`cat ${name}`);
      }
    },
    [currentPath, addLines, executeCommand],
  );

  return {
    lines,
    currentPath,
    getPrompt,
    executeCommand,
    navigateTo,
  };
}
