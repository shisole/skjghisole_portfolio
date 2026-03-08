"use client";

import { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import Terminal from "@/components/Terminal";

const Scene = dynamic(() => import("@/components/Scene"), { ssr: false });

export default function Home() {
  const [phase, setPhase] = useState<"scene" | "fading" | "terminal">("scene");

  const handleAnimationComplete = () => {
    setPhase("fading");
  };

  useEffect(() => {
    if (phase === "fading") {
      const timeout = setTimeout(() => setPhase("terminal"), 800);
      return () => clearTimeout(timeout);
    }
  }, [phase]);

  return (
    <main className="h-screen w-screen bg-black relative">
      {/* 3D Scene */}
      {phase !== "terminal" && (
        <div
          className={`absolute inset-0 transition-opacity duration-700 ${
            phase === "fading" ? "opacity-0" : "opacity-100"
          }`}
        >
          <Scene onAnimationComplete={handleAnimationComplete} />
        </div>
      )}

      {/* Terminal */}
      {(phase === "fading" || phase === "terminal") && (
        <div
          className={`absolute inset-0 transition-opacity duration-700 ${
            phase === "terminal" ? "opacity-100" : "opacity-0"
          }`}
        >
          <Terminal />
        </div>
      )}
    </main>
  );
}
