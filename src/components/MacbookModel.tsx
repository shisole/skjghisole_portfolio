"use client";

import { useGLTF } from "@react-three/drei";

export default function MacbookModel() {
  const { scene } = useGLTF("/models/macbook_pro_m3_16_inch_2024.glb");

  return <primitive object={scene} scale={1} position={[0, 0, 0]} />;
}

useGLTF.preload("/models/macbook_pro_m3_16_inch_2024.glb");
