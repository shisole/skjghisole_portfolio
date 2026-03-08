"use client";

import { useRef, useEffect } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { type PerspectiveCamera as PerspectiveCameraType } from "three";
import gsap from "gsap";
import MacbookModel from "./MacbookModel";

function CameraAnimation({ onComplete }: { onComplete: () => void }) {
  const { camera } = useThree();
  const hasStarted = useRef(false);

  useEffect(() => {
    if (hasStarted.current) return;
    hasStarted.current = true;

    const cam = camera as PerspectiveCameraType;

    // Start position: far back, above
    cam.position.set(0, 4, 8);
    cam.lookAt(0, 0.5, 0);

    const timeline = gsap.timeline({
      onComplete,
    });

    // Phase 1: Approach the desk (2s)
    timeline.to(cam.position, {
      x: 0,
      y: 2,
      z: 4,
      duration: 2,
      ease: "power2.inOut",
      onUpdate: () => cam.lookAt(0, 0.8, 0),
    });

    // Phase 2: Zoom into the screen (1.5s)
    timeline.to(cam.position, {
      x: 0,
      y: 1.2,
      z: 0.5,
      duration: 1.5,
      ease: "power2.inOut",
      onUpdate: () => cam.lookAt(0, 1.2, -0.92),
    });

    // Phase 3: Fill viewport with screen (1s)
    timeline.to(cam.position, {
      x: 0,
      y: 1.2,
      z: -0.3,
      duration: 1,
      ease: "power3.in",
      onUpdate: () => cam.lookAt(0, 1.2, -0.92),
    });

    return () => {
      timeline.kill();
    };
  }, [camera, onComplete]);

  return null;
}

interface SceneProps {
  onAnimationComplete: () => void;
}

export default function Scene({ onAnimationComplete }: SceneProps) {
  return (
    <Canvas
      camera={{ fov: 50, near: 0.1, far: 100, position: [0, 4, 8] }}
      className="h-screen w-screen"
    >
      <ambientLight intensity={0.7} />
      <directionalLight position={[5, 5, 5]} intensity={1.2} />
      <directionalLight position={[-3, 3, 2]} intensity={0.4} />
      <pointLight position={[0, 2, 0]} intensity={0.8} color="#00ff00" />
      <MacbookModel />
      <CameraAnimation onComplete={onAnimationComplete} />
    </Canvas>
  );
}
