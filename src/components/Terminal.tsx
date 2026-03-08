"use client";

import { useState, useRef, useEffect, type KeyboardEvent } from "react";
import { useTerminal } from "@/hooks/useTerminal";

export default function Terminal() {
  const { lines, getPrompt, executeCommand, navigateTo } = useTerminal();
  const [input, setInput] = useState("");
  const [booting, setBooting] = useState(true);
  const [visibleLines, setVisibleLines] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Boot sequence: reveal welcome lines one by one, then auto-run `ls`
  useEffect(() => {
    if (!booting) return;

    const welcomeLineCount = lines.filter((l) => l.type === "welcome").length;

    if (visibleLines < welcomeLineCount) {
      const timeout = setTimeout(() => {
        setVisibleLines((v) => v + 1);
      }, 150);
      return () => clearTimeout(timeout);
    }

    // After welcome lines shown, auto-run `ls`
    const timeout = setTimeout(() => {
      executeCommand("ls");
      setBooting(false);
    }, 300);
    return () => clearTimeout(timeout);
  }, [booting, visibleLines, lines, executeCommand]);

  // Auto-scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [lines, visibleLines]);

  // Auto-focus input when boot completes
  useEffect(() => {
    if (!booting) {
      inputRef.current?.focus();
    }
  }, [booting]);

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      executeCommand(input);
      setInput("");
    }
  };

  const handleContainerClick = () => {
    inputRef.current?.focus();
  };

  return (
    <div
      className="h-screen w-screen bg-black font-mono text-sm text-white p-4 flex flex-col cursor-text"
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
                      {target.isDirectory ? `${target.name}/` : target.name}
                    </button>
                    {i < line.clickTargets!.length - 1 && "    "}
                  </span>
                ))}
              </span>
            )}
          </div>
        ))}

        {/* Input line — hidden during boot */}
        {!booting && (
          <div className="flex items-center">
            <span className="text-white mr-1">{getPrompt()}</span>
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              className="flex-1 bg-transparent outline-none text-white caret-green-400 font-mono text-sm"
              spellCheck={false}
              autoComplete="off"
            />
          </div>
        )}
      </div>
    </div>
  );
}
