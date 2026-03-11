"use client";

import { useState, useCallback, useRef } from "react";
import { type FSNode, resolvePath, listDirectory } from "@/lib/filesystem";

export interface TerminalLine {
  id: number;
  type: "command" | "output" | "error" | "welcome";
  content: string;
  clickTargets?: { name: string; isDirectory: boolean }[];
}

const WELCOME_LINES: TerminalLine[] = [
  {
    id: 0,
    type: "welcome",
    content: [
      "     _             _                      _              _",
      " ___| |_ ___ _ __ | |__   ___ _ __       | | ____ _ _ __| |",
      "/ __| __/ _ \\ '_ \\| '_ \\ / _ \\ '_ \\ _____| |/ / _` | '__| |",
      "\\__ \\ ||  __/ |_) | | | |  __/ | | |_____|   < (_| | |  | |",
      "|___/\\__\\___| .__/|_| |_|\\___|_| |_|     |_|\\_\\__,_|_|  |_|",
      "            |_|",
    ].join("\n"),
  },
  { id: 1, type: "welcome", content: "" },
  { id: 2, type: "welcome", content: "Welcome to stephen-karl.dev" },
  {
    id: 3,
    type: "welcome",
    content:
      '"Building things on the internet while pretending to understand what I\'m doing."',
  },
  { id: 4, type: "welcome", content: "" },
  {
    id: 5,
    type: "welcome",
    content:
      "Type 'help' for available commands or click a folder to navigate.",
  },
  { id: 6, type: "welcome", content: "" },
];

export function useTerminal(onExit?: () => void) {
  const [currentPath, setCurrentPath] = useState<string[]>(["~"]);
  const [lines, setLines] = useState<TerminalLine[]>(WELCOME_LINES);
  const lineCounterRef = useRef(WELCOME_LINES.length);

  const getPrompt = useCallback(() => {
    return `stephen@portfolio:${currentPath.join("/")}$`;
  }, [currentPath]);

  const getCurrentNode = useCallback((): FSNode | null => {
    return resolvePath(currentPath);
  }, [currentPath]);

  const addLines = useCallback(
    (newLines: Omit<TerminalLine, "id">[]) => {
      const startId = lineCounterRef.current;
      lineCounterRef.current += newLines.length;
      setLines((old) => [
        ...old,
        ...newLines.map((line, i) => ({ ...line, id: startId + i })),
      ]);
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

        case "exit":
          if (onExit) onExit();
          return;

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
                "  exit        Exit the terminal",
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

  const getCompletions = useCallback(
    (input: string): string[] => {
      const node = getCurrentNode();
      if (!node || !node.children) return [];

      const parts = input.trimStart().split(/\s+/);
      const cmd = parts[0] ?? "";
      const partial = parts.length > 1 ? parts.slice(1).join(" ") : "";

      // If no command yet or still typing the command, match commands
      if (parts.length <= 1) {
        const commands = ["ls", "cd", "cat", "clear", "exit", "help"];
        if (!cmd) return commands;
        return commands.filter((c) => c.startsWith(cmd));
      }

      // Filter children based on command
      const lowerPartial = partial.toLowerCase();
      return node.children
        .filter((child) => {
          if (cmd === "cd" && child.type !== "directory") return false;
          if (cmd === "cat" && child.type !== "file") return false;
          return child.name.toLowerCase().startsWith(lowerPartial);
        })
        .map((child) => child.name);
    },
    [getCurrentNode],
  );

  return {
    lines,
    currentPath,
    getPrompt,
    executeCommand,
    navigateTo,
    getCompletions,
  };
}
