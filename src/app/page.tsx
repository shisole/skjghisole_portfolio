"use client";

import { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import Terminal from "@/components/Terminal";
import MobileMessage from "@/components/MobileMessage";

const Scene = dynamic(() => import("@/components/Scene"), { ssr: false });

export default function Home() {
  const [isMobile, setIsMobile] = useState(false);
  const [phase, setPhase] = useState<"scene" | "fading" | "terminal">("scene");

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 1024);
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  const handleAnimationComplete = () => {
    setPhase("fading");
  };

  useEffect(() => {
    if (phase === "fading") {
      const timeout = setTimeout(() => setPhase("terminal"), 800);
      return () => clearTimeout(timeout);
    }
  }, [phase]);

  if (isMobile) {
    return <MobileMessage />;
  }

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
