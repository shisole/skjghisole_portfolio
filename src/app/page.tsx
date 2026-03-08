"use client";

import { useState, useEffect, useCallback } from "react";
import dynamic from "next/dynamic";
import Terminal from "@/components/Terminal";
import MobileMessage from "@/components/MobileMessage";

const Scene = dynamic(() => import("@/components/Scene"), { ssr: false });

type Phase =
  | "scene"       // Initial load — camera zooms in automatically
  | "zooming-in"  // Camera animates toward screen (re-open)
  | "fading-in"   // Cross-fade scene → terminal
  | "terminal"    // Terminal fully visible
  | "fading-out"  // Cross-fade terminal → scene
  | "zooming-out" // Camera animates back to wide shot
  | "idle";        // Resting at wide shot, "click to interact"

export default function Home() {
  const [isMobile, setIsMobile] = useState(false);
  const [phase, setPhase] = useState<Phase>("scene");

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 1024);
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  // Scene animation completed
  const handleAnimationComplete = useCallback(() => {
    if (phase === "scene" || phase === "zooming-in") {
      setPhase("fading-in");
    } else if (phase === "zooming-out") {
      setPhase("idle");
    }
  }, [phase]);

  // Fade timers
  useEffect(() => {
    if (phase === "fading-in") {
      const timeout = setTimeout(() => setPhase("terminal"), 700);
      return () => clearTimeout(timeout);
    }
    if (phase === "fading-out") {
      const timeout = setTimeout(() => setPhase("zooming-out"), 700);
      return () => clearTimeout(timeout);
    }
  }, [phase]);

  // Terminal close → start fading out
  const handleClose = useCallback(() => {
    setPhase("fading-out");
  }, []);

  // Click on laptop screen → start zooming in
  const handleScreenClick = useCallback(() => {
    setPhase("zooming-in");
  }, []);

  if (isMobile) {
    return <MobileMessage />;
  }

  // Determine animation direction for Scene
  const animationDirection =
    phase === "scene" || phase === "zooming-in"
      ? "in"
      : phase === "zooming-out"
        ? "out"
        : "idle";

  // Scene visible when not in terminal-only phase
  const sceneVisible = phase !== "terminal" && phase !== "fading-in";
  // Terminal visible during fade-in, terminal, and fade-out
  const terminalVisible =
    phase === "fading-in" || phase === "terminal" || phase === "fading-out";

  return (
    <main className="h-screen w-screen bg-black relative">
      {/* 3D Scene — always mounted, hidden via opacity */}
      <div
        className={`absolute inset-0 transition-opacity duration-700 ${
          sceneVisible ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
      >
        <Scene
          animationDirection={animationDirection}
          onAnimationComplete={handleAnimationComplete}
          onScreenClick={handleScreenClick}
        />
      </div>

      {/* Terminal */}
      {terminalVisible && (
        <div
          className={`absolute inset-0 transition-opacity duration-700 ${
            phase === "terminal" ? "opacity-100" : "opacity-0"
          }`}
        >
          <Terminal onClose={handleClose} />
        </div>
      )}
    </main>
  );
}
