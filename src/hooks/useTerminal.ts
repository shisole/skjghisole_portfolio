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
  const [, setLineCounter] = useState(WELCOME_LINES.length);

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

  const autoDisplayDirectory = useCallback(
    (node: FSNode) => {
      if (node.children?.length === 1 && node.children[0].name === "README.md") {
        addLines([{ type: "output", content: node.children[0].content ?? "" }]);
      } else {
        const items = listDirectory(node);
        const clickTargets =
          node.children?.map((c) => ({
            name: c.name,
            isDirectory: c.type === "directory",
          })) ?? [];
        addLines([{ type: "output", content: items.join("    "), clickTargets }]);
      }
    },
    [addLines],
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
          autoDisplayDirectory(targetNode);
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
    [currentPath, getCurrentNode, addLines, autoDisplayDirectory],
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
          autoDisplayDirectory(targetNode);
        }
      } else {
        executeCommand(`cat ${name}`);
      }
    },
    [currentPath, addLines, executeCommand, autoDisplayDirectory],
  );

  return {
    lines,
    currentPath,
    getPrompt,
    executeCommand,
    navigateTo,
  };
}
