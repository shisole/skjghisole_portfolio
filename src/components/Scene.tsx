"use client";

import { Suspense, useRef, useMemo, useEffect } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useGLTF, Html } from "@react-three/drei";
import * as THREE from "three";

function MacbookModel({
  showClickMessage,
  showScreenContent = true,
  onScreenClick,
}: {
  showClickMessage: boolean;
  showScreenContent?: boolean;
  onScreenClick?: () => void;
}) {
  const { scene } = useGLTF("/models/macbook.glb");

  useEffect(() => {
    // Find the screen mesh and replace its material with black
    scene.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        // The screen wallpaper mesh has an emissive texture — find it
        const mat = mesh.material as THREE.MeshStandardMaterial;
        if (mat && mat.emissiveMap) {
          // This is the screen — replace with black emissive
          mesh.material = new THREE.MeshBasicMaterial({ color: "#000000" });
        }
      }
    });
  }, [scene]);

  return (
    <group>
      <primitive object={scene} scale={0.1} position={[0, 0, 0]} />
      {/* Terminal overlay on screen */}
      {showScreenContent && <Html
        transform
        position={[0, 1.18, -1.31]}
        rotation={[-0.38, 0, 0]}
        distanceFactor={1.6}
      >
        {showClickMessage ? (
          <div
            onClick={onScreenClick}
            style={{
              width: 690,
              height: 440,
              background: "#1e1e1e",
              color: "#fff",
              fontFamily: "monospace",
              borderRadius: 8,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              pointerEvents: "auto",
            }}
          >
            <div style={{ textAlign: "center" }}>
              <p
                style={{
                  color: "#4ade80",
                  fontSize: 18,
                  margin: "0 0 8px",
                  animation: "blink 1.5s ease-in-out infinite",
                }}
              >
                Click here to interact
              </p>
              <p style={{ color: "#666", fontSize: 11 }}>stephen-karl.dev</p>
            </div>
          </div>
        ) : (
          <div
            style={{
              width: 690,
              height: 440,
              background: "#1e1e1e",
              color: "#fff",
              fontFamily: "monospace",
              overflow: "hidden",
              pointerEvents: "none",
              borderRadius: 8,
              display: "flex",
              flexDirection: "column",
            }}
          >
            {/* Title bar */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                background: "#3a3a3a",
                height: 28,
                padding: "0 10px",
                flexShrink: 0,
                borderRadius: "8px 8px 0 0",
              }}
            >
              <div style={{ display: "flex", gap: 6 }}>
                <div style={{ width: 10, height: 10, borderRadius: "50%", background: "#ff5f57" }} />
                <div style={{ width: 10, height: 10, borderRadius: "50%", background: "#febc2e" }} />
                <div style={{ width: 10, height: 10, borderRadius: "50%", background: "#28c840" }} />
              </div>
              <span
                style={{
                  flex: 1,
                  textAlign: "center",
                  color: "#9a9a9a",
                  fontSize: 11,
                }}
              >
                stephen-karl.dev
              </span>
            </div>
            {/* Tab bar */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                background: "#2d2d2d",
                height: 24,
                padding: "0 8px",
                flexShrink: 0,
                borderBottom: "1px solid #1a1a1a",
                gap: 4,
              }}
            >
              <div
                style={{
                  background: "#1e1e1e",
                  borderRadius: "4px 4px 0 0",
                  padding: "2px 10px",
                  fontSize: 10,
                  color: "#ccc",
                  border: "1px solid #444",
                  borderBottom: "none",
                }}
              >
                stephen@portfolio: ~
              </div>
              <div
                style={{
                  color: "#666",
                  fontSize: 14,
                  padding: "0 6px",
                  cursor: "default",
                }}
              >
                +
              </div>
            </div>
            {/* Terminal content */}
            <div style={{ flex: 1, padding: 16, fontSize: 13, lineHeight: 1.5 }}>
              <pre style={{ color: "#4ade80", margin: "0 0 6px", fontSize: 7, lineHeight: 1.2 }}>{
` ___| |_ ___ _ __ | |__   ___ _ __       | | ____ _ _ __| |
/ __| __/ _ \\ '_ \\| '_ \\ / _ \\ '_ \\ _____| |/ / _\` | '__| |
\\__ \\ ||  __/ |_) | | | |  __/ | | |_____|   < (_| | |  | |
|___/\\__\\___| .__/|_| |_|\\___|_| |_|     |_|\\_\\__,_|_|  |_|
            |_|`
              }</pre>
              <p style={{ color: "#4ade80", margin: "0 0 4px" }}>Welcome to stephen-karl.dev</p>
              <p style={{ color: "#4ade80", margin: "0 0 4px", fontStyle: "italic", fontSize: 10 }}>
                &quot;Building things on the internet while pretending to
                understand what I&apos;m doing.&quot;
              </p>
              <p style={{ color: "#4ade80", margin: "4px 0 6px", fontSize: 10 }}>
                Type &apos;help&apos; for available commands or click a folder to navigate.
              </p>
              <p style={{ margin: "0 0 4px" }}>
                <span>stephen@portfolio:~$ ls</span>
              </p>
              <p style={{ margin: "0 0 4px" }}>
                <span style={{ color: "#4ade80" }}>About Me/&nbsp;&nbsp;&nbsp;&nbsp;</span>
                <span style={{ color: "#4ade80" }}>Projects/&nbsp;&nbsp;&nbsp;&nbsp;</span>
                <span style={{ color: "#4ade80" }}>Work/&nbsp;&nbsp;&nbsp;&nbsp;</span>
                <span style={{ color: "#4ade80" }}>Skills/&nbsp;&nbsp;&nbsp;&nbsp;</span>
                <span style={{ color: "#4ade80" }}>Contact</span>
              </p>
              <br />
              <p style={{ margin: 0 }}>
                <span>stephen@portfolio:~$&nbsp;</span>
                <span
                  style={{
                    display: "inline-block",
                    width: 7,
                    height: 14,
                    background: "#4ade80",
                    animation: "blink 1s step-end infinite",
                  }}
                />
              </p>
            </div>
          </div>
        )}
      </Html>}
    </group>
  );
}

useGLTF.preload("/models/macbook.glb");

function Wall() {
  return (
    <mesh position={[0, 1.5, -3]}>
      <planeGeometry args={[10, 6]} />
      <meshStandardMaterial color="#1a1a1a" roughness={0.95} />
    </mesh>
  );
}

function Table() {
  return (
    <group position={[0, -0.12, 0]}>
      <mesh>
        <boxGeometry args={[5, 0.08, 3]} />
        <meshStandardMaterial color="#3d2517" roughness={0.85} />
      </mesh>
      {[
        [-2.2, -1.2, 1.2],
        [2.2, -1.2, 1.2],
        [-2.2, -1.2, -1.2],
        [2.2, -1.2, -1.2],
      ].map(([x, y, z], i) => (
        <mesh key={i} position={[x, y, z]}>
          <cylinderGeometry args={[0.05, 0.05, 2.3, 8]} />
          <meshStandardMaterial color="#2a1a0e" roughness={0.9} />
        </mesh>
      ))}
    </group>
  );
}

function CameraAnimation({
  direction,
  onComplete,
}: {
  direction: "in" | "out" | "idle";
  onComplete: () => void;
}) {
  const { camera } = useThree();
  const progress = useRef(0);
  const completed = useRef(false);
  const prevDirection = useRef(direction);

  const keyframesIn = useMemo(
    () => [
      { t: 0, pos: new THREE.Vector3(0, 3.5, 9), look: new THREE.Vector3(0, 0.8, 0) },
      { t: 0.5, pos: new THREE.Vector3(0, 2, 3.5), look: new THREE.Vector3(0, 1.08, -0.45) },
      { t: 1, pos: new THREE.Vector3(0, 1.5, 1.0), look: new THREE.Vector3(0, 1.2, -1.3) },
    ],
    [],
  );

  // Reverse keyframes for zooming out
  const keyframesOut = useMemo(
    () => [
      { t: 0, pos: new THREE.Vector3(0, 1.5, 1.0), look: new THREE.Vector3(0, 1.2, -1.3) },
      { t: 0.5, pos: new THREE.Vector3(0, 2, 3.5), look: new THREE.Vector3(0, 1.08, -0.45) },
      { t: 1, pos: new THREE.Vector3(0, 3.5, 9), look: new THREE.Vector3(0, 0.8, 0) },
    ],
    [],
  );

  const totalDuration = 4;

  // Reset when direction changes
  if (prevDirection.current !== direction) {
    prevDirection.current = direction;
    progress.current = 0;
    completed.current = false;
  }

  useFrame((_, delta) => {
    if (direction === "idle" || completed.current) {
      if (direction === "idle") {
        // Hold at wide position
        const wide = keyframesIn[0];
        camera.position.copy(wide.pos);
        camera.lookAt(wide.look);
      }
      return;
    }

    const keyframes = direction === "in" ? keyframesIn : keyframesOut;

    progress.current = Math.min(progress.current + delta / totalDuration, 1);
    const t = 1 - Math.pow(1 - progress.current, 3);

    let from = keyframes[0];
    let to = keyframes[1];
    let segmentT = 0;

    for (let i = 0; i < keyframes.length - 1; i++) {
      if (t >= keyframes[i].t && t <= keyframes[i + 1].t) {
        from = keyframes[i];
        to = keyframes[i + 1];
        segmentT = (t - from.t) / (to.t - from.t);
        break;
      }
    }

    const s = segmentT * segmentT * (3 - 2 * segmentT);
    camera.position.lerpVectors(from.pos, to.pos, s);
    const lookTarget = new THREE.Vector3().lerpVectors(from.look, to.look, s);
    camera.lookAt(lookTarget);

    if (progress.current >= 1 && !completed.current) {
      completed.current = true;
      onComplete();
    }
  });

  return null;
}

interface SceneProps {
  animationDirection: "in" | "out" | "idle";
  onAnimationComplete: () => void;
  onScreenClick?: () => void;
  showClickMessage?: boolean;
  showScreenContent?: boolean;
}

export default function Scene({
  animationDirection,
  onAnimationComplete,
  onScreenClick,
  showClickMessage = animationDirection === "idle",
  showScreenContent = true,
}: SceneProps) {
  return (
    <Canvas
      gl={{ antialias: true, powerPreference: "default" }}
      camera={{ fov: 45, near: 0.01, far: 100, position: [0, 3.5, 9] }}
      style={{ width: "100vw", height: "100vh", background: "#000" }}
    >
      <ambientLight intensity={1.5} />
      <directionalLight position={[3, 5, 4]} intensity={1.0} />
      <directionalLight position={[-2, 3, 1]} intensity={0.5} />

      <CameraAnimation direction={animationDirection} onComplete={onAnimationComplete} />

      <Suspense fallback={null}>
        <MacbookModel
          showClickMessage={showClickMessage}
          showScreenContent={showScreenContent}
          onScreenClick={onScreenClick}
        />
      </Suspense>
      <Wall />
      <Table />
    </Canvas>
  );
}
