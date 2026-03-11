"use client";

import {
  useState,
  useRef,
  useEffect,
  useCallback,
  type KeyboardEvent,
} from "react";
import { useTerminal } from "@/hooks/useTerminal";

let nextTabId = 1;

interface Tab {
  id: number;
  label: string;
}

// ─── Single tab with its own terminal instance ───────────────────────────────

function TerminalTab({
  isActive,
  tabId,
  onPathChange,
  onExit,
}: {
  isActive: boolean;
  tabId: number;
  onPathChange: (tabId: number, path: string) => void;
  onExit?: () => void;
}) {
  const {
    lines,
    currentPath,
    getPrompt,
    executeCommand,
    navigateTo,
    getCompletions,
  } = useTerminal(onExit);
  const [input, setInput] = useState("");
  const [booting, setBooting] = useState(true);
  const [visibleLines, setVisibleLines] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Tab-completion state
  const completionIndexRef = useRef(-1);
  const completionsRef = useRef<string[]>([]);
  const lastCompletedInputRef = useRef<string | null>(null);

  // Notify parent of path changes for tab label
  useEffect(() => {
    onPathChange(tabId, currentPath.join("/"));
  }, [currentPath, tabId, onPathChange]);

  // Boot sequence
  useEffect(() => {
    if (!booting) return;

    const welcomeLineCount = lines.filter((l) => l.type === "welcome").length;

    if (visibleLines < welcomeLineCount) {
      const timeout = setTimeout(() => {
        setVisibleLines((v) => v + 1);
      }, 150);
      return () => clearTimeout(timeout);
    }

    const timeout = setTimeout(() => {
      executeCommand("ls");
      setBooting(false);
    }, 300);
    return () => clearTimeout(timeout);
  }, [booting, visibleLines, lines, executeCommand]);

  // Auto-scroll
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [lines, visibleLines]);

  // Focus input when tab becomes active or boot completes
  useEffect(() => {
    if (isActive && !booting) {
      inputRef.current?.focus();
    }
  }, [isActive, booting]);

  // Reset completion cycle when input changes manually
  const handleInputChange = (value: string) => {
    setInput(value);
    // If the change wasn't from tab completion, reset
    if (value !== lastCompletedInputRef.current) {
      completionIndexRef.current = -1;
      completionsRef.current = [];
      lastCompletedInputRef.current = null;
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      executeCommand(input);
      setInput("");
      completionIndexRef.current = -1;
      completionsRef.current = [];
      lastCompletedInputRef.current = null;
      return;
    }

    if (e.key === "Tab") {
      e.preventDefault();

      // If we're not in a completion cycle, start one
      if (completionIndexRef.current === -1) {
        const matches = getCompletions(input);
        if (matches.length === 0) return;
        completionsRef.current = matches;
        completionIndexRef.current = 0;
      } else {
        // Cycle to next
        completionIndexRef.current =
          (completionIndexRef.current + 1) % completionsRef.current.length;
      }

      const match = completionsRef.current[completionIndexRef.current];
      const parts = input.trimStart().split(/\s+/);

      let newInput: string;
      if (parts.length <= 1) {
        // Completing a command name
        newInput = match;
      } else {
        // Completing an argument — keep the command
        newInput = `${parts[0]} ${match}`;
      }

      lastCompletedInputRef.current = newInput;
      setInput(newInput);
    }
  };

  const handleContainerClick = () => {
    inputRef.current?.focus();
  };

  if (!isActive) return null;

  return (
    <div
      className="flex-1 bg-[#1e1e1e] font-mono text-4xl text-white p-6 flex flex-col cursor-text overflow-hidden"
      onClick={handleContainerClick}
    >
      <div ref={scrollRef} className="flex-1 overflow-y-auto scrollbar-hide">
        {(booting
          ? lines.filter((l) => l.type === "welcome").slice(0, visibleLines)
          : lines
        ).map((line) => (
          <div key={line.id} className="whitespace-pre-wrap mb-0.5">
            {line.type === "command" && (
              <span className="text-white">{line.content}</span>
            )}
            {line.type === "welcome" && (
              <span className="text-green-400">{line.content}</span>
            )}
            {line.type === "error" && (
              <span className="text-red-400">{line.content}</span>
            )}
            {line.type === "output" && !line.clickTargets && (
              <span className="text-white">{line.content}</span>
            )}
            {line.type === "output" && line.clickTargets && (
              <span>
                {line.clickTargets.map((target, i) => (
                  <span key={target.name}>
                    <button
                      className="text-green-400 hover:underline hover:text-green-300 transition-colors"
                      onClick={(e) => {
                        e.stopPropagation();
                        navigateTo(target.name, target.isDirectory);
                      }}
                    >
                      {target.isDirectory
                        ? `${target.name}/`
                        : target.name}
                    </button>
                    {i < line.clickTargets!.length - 1 && "    "}
                  </span>
                ))}
              </span>
            )}
          </div>
        ))}

        {/* Input line */}
        {!booting && (
          <div className="flex items-center">
            <span className="text-white mr-1">{getPrompt()}</span>
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => handleInputChange(e.target.value)}
              onKeyDown={handleKeyDown}
              className="flex-1 bg-transparent outline-none text-white caret-green-400 font-mono text-4xl"
              spellCheck={false}
              autoComplete="off"
            />
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Multi-tab container ─────────────────────────────────────────────────────

export default function Terminal({ onClose }: { onClose?: () => void }) {
  const [tabs, setTabs] = useState<Tab[]>([
    { id: nextTabId++, label: "~" },
  ]);
  const [activeTabId, setActiveTabId] = useState(tabs[0].id);

  const updateTabLabel = useCallback((tabId: number, path: string) => {
    setTabs((prev) =>
      prev.map((t) => (t.id === tabId ? { ...t, label: path } : t)),
    );
  }, []);

  const addTab = useCallback(() => {
    const newId = nextTabId++;
    setTabs((prev) => [...prev, { id: newId, label: "~" }]);
    setActiveTabId(newId);
  }, []);

  const closeTab = useCallback(
    (tabId: number) => {
      setTabs((prev) => {
        if (prev.length <= 1) return prev;
        const idx = prev.findIndex((t) => t.id === tabId);
        const next = prev.filter((t) => t.id !== tabId);
        if (tabId === activeTabId) {
          const newActive =
            next[Math.min(idx, next.length - 1)]?.id ?? next[0].id;
          setActiveTabId(newActive);
        }
        return next;
      });
    },
    [activeTabId],
  );

  return (
    <div className="h-screen w-screen bg-black flex flex-col">
      {/* Title bar */}
      <div className="flex items-center bg-[#3a3a3a] h-11 px-4 shrink-0">
        <div className="flex items-center gap-2 mr-4">
          <button
            onClick={onClose}
            className="w-3 h-3 rounded-full bg-[#ff5f57] hover:brightness-110 transition-all"
            aria-label="Close terminal"
          />
          <div className="w-3 h-3 rounded-full bg-[#febc2e]" />
          <div className="w-3 h-3 rounded-full bg-[#28c840]" />
        </div>
        <div className="flex-1" />
        <span className="text-[#9a9a9a] text-sm font-medium absolute left-1/2 -translate-x-1/2">
          stephen-karl.dev
        </span>
        <div className="flex-1" />
      </div>

      {/* Tab bar */}
      <div className="flex items-center bg-[#2d2d2d] h-9 px-2 shrink-0 border-b border-[#1a1a1a] gap-1">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTabId(tab.id)}
            className={`flex items-center gap-2 rounded-t-md px-4 py-1.5 text-xs border border-b-0 transition-colors ${
              tab.id === activeTabId
                ? "bg-[#1e1e1e] text-[#ccc] border-[#444]"
                : "bg-[#2d2d2d] text-[#777] border-transparent hover:text-[#aaa]"
            }`}
          >
            <span className="truncate max-w-[200px]">
              stephen@portfolio: {tab.label}
            </span>
            {tabs.length > 1 && (
              <span
                onClick={(e) => {
                  e.stopPropagation();
                  closeTab(tab.id);
                }}
                className="text-[#666] hover:text-white ml-1 leading-none"
              >
                ×
              </span>
            )}
          </button>
        ))}
        {/* New tab button */}
        <button
          onClick={addTab}
          className="text-[#666] hover:text-[#ccc] text-lg px-2 py-0.5 transition-colors"
          title="New tab"
        >
          +
        </button>
      </div>

      {/* Terminal tabs — each rendered independently to preserve state */}
      {tabs.map((tab) => (
        <TerminalTab
          key={tab.id}
          tabId={tab.id}
          isActive={tab.id === activeTabId}
          onPathChange={updateTabLabel}
          onExit={onClose}
        />
      ))}
    </div>
  );
}
