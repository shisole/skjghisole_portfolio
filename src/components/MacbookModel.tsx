"use client";

import { useRef } from "react";
import { type Group } from "three";

export default function MacbookModel() {
  const group = useRef<Group>(null);

  return (
    <group ref={group} position={[0, 0, 0]}>
      {/* Base / body */}
      <mesh position={[0, 0.02, 0]} rotation={[0, 0, 0]}>
        <boxGeometry args={[3, 0.04, 2]} />
        <meshStandardMaterial color="#333333" metalness={0.6} roughness={0.3} />
      </mesh>

      {/* Screen back */}
      <mesh position={[0, 1.2, -0.95]} rotation={[-0.1, 0, 0]}>
        <boxGeometry args={[3, 2, 0.04]} />
        <meshStandardMaterial color="#444444" metalness={0.6} roughness={0.3} />
      </mesh>

      {/* Screen display */}
      <mesh position={[0, 1.2, -0.92]} rotation={[-0.1, 0, 0]}>
        <planeGeometry args={[2.7, 1.7]} />
        <meshStandardMaterial
          color="#000000"
          emissive="#003300"
          emissiveIntensity={0.5}
        />
      </mesh>

      {/* Keyboard area */}
      <mesh position={[0, 0.05, 0.2]}>
        <planeGeometry args={[2.5, 1.4]} />
        <meshStandardMaterial color="#222222" />
      </mesh>

      {/* Trackpad */}
      <mesh position={[0, 0.05, 0.7]}>
        <planeGeometry args={[1, 0.6]} />
        <meshStandardMaterial color="#1a1a1a" metalness={0.5} roughness={0.3} />
      </mesh>

      {/* Table */}
      <mesh position={[0, -0.2, 0]} rotation={[0, 0, 0]}>
        <boxGeometry args={[6, 0.1, 4]} />
        <meshStandardMaterial color="#4a2c1a" roughness={0.8} />
      </mesh>
    </group>
  );
}
