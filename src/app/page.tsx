"use client";

import { useState, useEffect, useCallback } from "react";
import dynamic from "next/dynamic";
import Terminal from "@/components/Terminal";
import MobileMessage from "@/components/MobileMessage";
import LandingOverlay from "@/components/LandingOverlay";
import GUIPortfolio from "@/components/GUIPortfolio";

const Scene = dynamic(() => import("@/components/Scene"), { ssr: false });

type Phase =
  | "landing"       // Initial — 3D scene backdrop with mode picker overlay
  | "zooming-in"    // Camera animates toward screen (terminal path)
  | "fading-in"     // Cross-fade scene → terminal
  | "terminal"      // Terminal fully visible
  | "fading-out"    // Cross-fade terminal → scene
  | "zooming-out"   // Camera animates back to wide shot
  | "fading-to-gui" // Cross-fade scene → GUI
  | "gui"           // GUI bento grid fully visible
  | "fading-from-gui"; // Cross-fade GUI → scene (back to landing)

export default function Home() {
  const [isMobile, setIsMobile] = useState(false);
  const [phase, setPhase] = useState<Phase>("landing");

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 1024);
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  // Scene animation completed
  const handleAnimationComplete = useCallback(() => {
    if (phase === "zooming-in") {
      setPhase("fading-in");
    } else if (phase === "zooming-out") {
      setPhase("landing");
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
    if (phase === "fading-to-gui") {
      const timeout = setTimeout(() => setPhase("gui"), 700);
      return () => clearTimeout(timeout);
    }
    if (phase === "fading-from-gui") {
      const timeout = setTimeout(() => setPhase("landing"), 700);
      return () => clearTimeout(timeout);
    }
  }, [phase]);

  // Terminal close → start fading out
  const handleClose = useCallback(() => {
    setPhase("fading-out");
  }, []);

  // Landing mode selection callbacks
  const handleSelectTerminal = useCallback(() => {
    setPhase("zooming-in");
  }, []);

  const handleSelectGUI = useCallback(() => {
    setPhase("fading-to-gui");
  }, []);

  const handleGUIBack = useCallback(() => {
    setPhase("fading-from-gui");
  }, []);

  if (isMobile) {
    return <MobileMessage />;
  }

  // Animation direction: only zoom for terminal path
  const animationDirection =
    phase === "zooming-in"
      ? "in"
      : phase === "zooming-out"
        ? "out"
        : "idle";

  // Scene visible during landing and terminal transitions (not during GUI)
  const sceneVisible = phase === "landing" || phase === "zooming-in" || phase === "zooming-out" || phase === "fading-out" || phase === "fading-to-gui";

  // Terminal visible during its phases
  const terminalVisible =
    phase === "fading-in" || phase === "terminal" || phase === "fading-out";

  // GUI visible during its phases
  const guiVisible =
    phase === "fading-to-gui" || phase === "gui" || phase === "fading-from-gui";

  return (
    <main className="h-screen w-screen bg-black relative">
      {/* 3D Scene */}
      <div
        className={`absolute inset-0 transition-opacity duration-700 ${
          sceneVisible ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
      >
        <Scene
          animationDirection={animationDirection}
          onAnimationComplete={handleAnimationComplete}
          showScreenContent={phase !== "landing"}
        />
      </div>

      {/* Landing overlay — always mounted, fades via opacity */}
      <div
        className={`absolute inset-0 transition-opacity duration-700 ${
          phase === "landing" ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
      >
        <LandingOverlay
          onSelectTerminal={handleSelectTerminal}
          onSelectGUI={handleSelectGUI}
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

      {/* GUI Portfolio */}
      {guiVisible && (
        <div
          className={`absolute inset-0 transition-opacity duration-700 ${
            phase === "gui" ? "opacity-100" : "opacity-0"
          }`}
        >
          <GUIPortfolio onBack={handleGUIBack} />
        </div>
      )}
    </main>
  );
}
