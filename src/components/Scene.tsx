"use client";

import { Suspense, useRef, useEffect } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { Environment, ContactShadows } from "@react-three/drei";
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
    cam.position.set(0, 5, 10);
    cam.lookAt(0, 1, 0);

    const timeline = gsap.timeline({
      onComplete,
    });

    // Phase 1: Approach the desk (2s)
    timeline.to(cam.position, {
      x: 0,
      y: 3,
      z: 5,
      duration: 2,
      ease: "power2.inOut",
      onUpdate: () => cam.lookAt(0, 1.5, 0),
    });

    // Phase 2: Zoom into the screen (1.5s)
    timeline.to(cam.position, {
      x: 0,
      y: 2,
      z: 1.5,
      duration: 1.5,
      ease: "power2.inOut",
      onUpdate: () => cam.lookAt(0, 1.8, 0),
    });

    // Phase 3: Fill viewport with screen (1s)
    timeline.to(cam.position, {
      x: 0,
      y: 1.8,
      z: 0.3,
      duration: 1,
      ease: "power3.in",
      onUpdate: () => cam.lookAt(0, 1.8, -0.5),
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
      shadows
      camera={{ fov: 45, near: 0.1, far: 100, position: [0, 5, 10] }}
      className="h-screen w-screen"
    >
      {/* Lighting */}
      <ambientLight intensity={0.5} />
      <directionalLight
        position={[3, 5, 4]}
        intensity={1.0}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      <directionalLight position={[-2, 3, 1]} intensity={0.3} />
      <pointLight position={[0, 3, 0]} intensity={0.5} color="#00ff00" />

      {/* Environment for realistic reflections */}
      <Environment preset="city" environmentIntensity={0.3} />

      {/* Contact shadow */}
      <ContactShadows
        position={[0, -0.01, 0]}
        opacity={0.4}
        scale={10}
        blur={2}
        far={5}
      />

      <Suspense fallback={null}>
        <MacbookModel />
      </Suspense>
      <CameraAnimation onComplete={onAnimationComplete} />
    </Canvas>
  );
}
