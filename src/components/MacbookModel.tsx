"use client";

import { useRef } from "react";
import { type Group } from "three";
import { RoundedBox } from "@react-three/drei";

export default function MacbookModel() {
  const group = useRef<Group>(null);

  return (
    <group ref={group} position={[0, 0, 0]}>
      {/* Table surface */}
      <mesh position={[0, -0.25, 0]} receiveShadow>
        <boxGeometry args={[8, 0.05, 5]} />
        <meshStandardMaterial color="#3d2517" roughness={0.85} metalness={0.0} />
      </mesh>

      {/* Table legs - front left */}
      <mesh position={[-3.5, -1.5, 2]}>
        <cylinderGeometry args={[0.06, 0.06, 2.5, 8]} />
        <meshStandardMaterial color="#2a1a0e" roughness={0.9} />
      </mesh>
      {/* Table legs - front right */}
      <mesh position={[3.5, -1.5, 2]}>
        <cylinderGeometry args={[0.06, 0.06, 2.5, 8]} />
        <meshStandardMaterial color="#2a1a0e" roughness={0.9} />
      </mesh>
      {/* Table legs - back left */}
      <mesh position={[-3.5, -1.5, -2]}>
        <cylinderGeometry args={[0.06, 0.06, 2.5, 8]} />
        <meshStandardMaterial color="#2a1a0e" roughness={0.9} />
      </mesh>
      {/* Table legs - back right */}
      <mesh position={[3.5, -1.5, -2]}>
        <cylinderGeometry args={[0.06, 0.06, 2.5, 8]} />
        <meshStandardMaterial color="#2a1a0e" roughness={0.9} />
      </mesh>

      {/* Macbook base */}
      <RoundedBox
        args={[2.8, 0.06, 1.8]}
        radius={0.03}
        smoothness={4}
        position={[0, -0.19, 0.1]}
        castShadow
      >
        <meshPhysicalMaterial
          color="#8c8c8c"
          metalness={0.9}
          roughness={0.15}
          clearcoat={0.3}
          clearcoatRoughness={0.2}
        />
      </RoundedBox>

      {/* Keyboard recess */}
      <mesh position={[0, -0.155, 0.05]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.4, 1.2]} />
        <meshStandardMaterial color="#1a1a1a" roughness={0.95} />
      </mesh>

      {/* Trackpad */}
      <RoundedBox
        args={[0.9, 0.005, 0.55]}
        radius={0.01}
        smoothness={4}
        position={[0, -0.153, 0.55]}
      >
        <meshPhysicalMaterial
          color="#7a7a7a"
          metalness={0.7}
          roughness={0.2}
          clearcoat={0.5}
        />
      </RoundedBox>

      {/* Hinge */}
      <mesh position={[0, -0.05, -0.85]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.03, 0.03, 2.6, 12]} />
        <meshStandardMaterial color="#666666" metalness={0.9} roughness={0.2} />
      </mesh>

      {/* Screen lid - back */}
      <RoundedBox
        args={[2.8, 1.9, 0.04]}
        radius={0.02}
        smoothness={4}
        position={[0, 0.88, -0.97]}
        rotation={[-0.08, 0, 0]}
        castShadow
      >
        <meshPhysicalMaterial
          color="#8c8c8c"
          metalness={0.9}
          roughness={0.15}
          clearcoat={0.3}
          clearcoatRoughness={0.2}
        />
      </RoundedBox>

      {/* Screen bezel */}
      <mesh position={[0, 0.88, -0.94]} rotation={[-0.08, 0, 0]}>
        <planeGeometry args={[2.65, 1.75]} />
        <meshStandardMaterial color="#0a0a0a" roughness={0.95} />
      </mesh>

      {/* Screen display */}
      <mesh position={[0, 0.88, -0.935]} rotation={[-0.08, 0, 0]}>
        <planeGeometry args={[2.5, 1.6]} />
        <meshStandardMaterial
          color="#000000"
          emissive="#002200"
          emissiveIntensity={0.6}
        />
      </mesh>

      {/* Apple logo glow on lid back */}
      <mesh position={[0, 0.88, -1.0]} rotation={[-0.08, 0, 0]}>
        <circleGeometry args={[0.12, 32]} />
        <meshStandardMaterial
          color="#ffffff"
          emissive="#ffffff"
          emissiveIntensity={0.3}
          transparent
          opacity={0.4}
        />
      </mesh>
    </group>
  );
}
