"use client";

import { Suspense, useRef, useEffect } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import { type PerspectiveCamera as PerspectiveCameraType } from "three";
import gsap from "gsap";

function MacbookModel() {
  const { scene } = useGLTF("/models/macbook.glb");
  return <primitive object={scene} scale={0.1} position={[0, 0, 0]} />;
}

useGLTF.preload("/models/macbook.glb");

function CameraAnimation({ onComplete }: { onComplete: () => void }) {
  const { camera } = useThree();
  const hasStarted = useRef(false);

  useEffect(() => {
    if (hasStarted.current) return;
    hasStarted.current = true;

    const cam = camera as PerspectiveCameraType;

    cam.position.set(0, 3, 7);
    cam.lookAt(0, 1, 0);

    const timeline = gsap.timeline({ onComplete });

    // Phase 1: Approach the desk (2s)
    timeline.to(cam.position, {
      x: 0,
      y: 2,
      z: 3.5,
      duration: 2,
      ease: "power2.inOut",
      onUpdate: () => cam.lookAt(0, 1.08, -0.45),
    });

    // Phase 2: Zoom toward the screen (2s)
    timeline.to(cam.position, {
      x: 0,
      y: 1.5,
      z: 1.0,
      duration: 2,
      ease: "power2.inOut",
      onUpdate: () => cam.lookAt(0, 1.4, -1.5),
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
      gl={{ antialias: true, powerPreference: "default" }}
      camera={{ fov: 45, near: 0.01, far: 100, position: [0, 3, 7] }}
      style={{ width: "100vw", height: "100vh", background: "#000" }}
    >
      <ambientLight intensity={1.5} />
      <directionalLight position={[3, 5, 4]} intensity={1.0} />
      <directionalLight position={[-2, 3, 1]} intensity={0.5} />

      <Suspense fallback={null}>
        <MacbookModel />
      </Suspense>
      <CameraAnimation onComplete={onAnimationComplete} />
    </Canvas>
  );
}
