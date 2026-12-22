"use client";

import { Environment, Lightformer } from "@react-three/drei";

// The lighting shared by every 3D scene on the site.
export function StudioLights({ intensity = 1 }) {
  return (
    <>
      {/* A dark room with strip softboxes: black dials stay black, metal gets long clean highlights. */}
      <Environment resolution={512} frames={1} environmentIntensity={intensity}>
        <color attach="background" args={["#060607"]} />
        <Lightformer form="rect" intensity={1.4} position={[0, 7, -1]} rotation-x={Math.PI / 2} scale={[9, 3, 1]} />
        <Lightformer form="rect" intensity={2.2} position={[-6.5, 1.5, 2.5]} rotation-y={Math.PI / 2.4} scale={[1.6, 11, 1]} color="#fff4e6" />
        <Lightformer form="rect" intensity={1.5} position={[6.5, -0.5, 1.5]} rotation-y={-Math.PI / 2.4} scale={[1.2, 10, 1]} color="#eef2f8" />
        <Lightformer form="rect" intensity={0.9} position={[0, 2.5, -8]} scale={[10, 2, 1]} color="#d9c39a" />
        <Lightformer form="rect" intensity={0.35} position={[0, -7, 1]} rotation-x={-Math.PI / 2} scale={[10, 2, 1]} />
      </Environment>
      <directionalLight position={[4, 6, 8]} intensity={1.1 * intensity} color="#fff6ea" />
      <directionalLight position={[-6, -2, 4]} intensity={0.35 * intensity} color="#cfd8ff" />
      <ambientLight intensity={0.08} />
    </>
  );
}
