"use client";

import { Environment, Lightformer } from "@react-three/drei";

/*
  The lighting shared by every 3D scene on the site: a photographer's light tent for a page of
  paper and linen. Steel only looks like steel when it mirrors something bright, so the room is
  pale; the dark cards standing in it draw the edges and keep the metal from turning to chalk.
*/
const FLAG = "#0b0a09";

export function StudioLights({ intensity = 1 }) {
  return (
    <>
      <Environment resolution={512} frames={1} environmentIntensity={intensity}>
        <color attach="background" args={["#6e6a65"]} />
        {/* Key strip on the left with a softer sheet in front of it, fill on the right, ceiling,
            floor and a warm wall. A flat face turned to the key mirrors the sheet, not the strip. */}
        <Lightformer form="rect" intensity={3.2} position={[-7, 1, -0.6]} rotation-y={Math.PI / 2} scale={[2.6, 12, 1]} color="#fff4e6" />
        <Lightformer form="rect" intensity={0.62} position={[-7, 1.5, 3.4]} rotation-y={Math.PI / 2.6} scale={[4.2, 11, 1]} color="#fbf6ee" />
        <Lightformer form="rect" intensity={1.8} position={[7, 0, 1.5]} rotation-y={-Math.PI / 2.4} scale={[2.6, 10, 1]} color="#f1f4f8" />
        <Lightformer form="rect" intensity={1.2} position={[0, 7, -0.5]} rotation-x={Math.PI / 2} scale={[12, 6, 1]} color="#fffaf2" />
        <Lightformer form="rect" intensity={0.95} position={[0, 1, -8]} scale={[12, 5, 1]} color="#eadcc4" />
        <Lightformer form="rect" intensity={0.5} position={[0, -7, 0]} rotation-x={-Math.PI / 2} scale={[12, 8, 1]} color="#f3eee5" />
        {/* Flags, and the camera's own grey card. */}
        <Lightformer form="rect" intensity={1} position={[-3.4, 0, 6.8]} rotation-y={Math.PI * 0.85} scale={[1.4, 12, 1]} color={FLAG} />
        <Lightformer form="rect" intensity={1} position={[4.6, 0, 5.2]} rotation-y={-Math.PI * 0.77} scale={[1.4, 12, 1]} color={FLAG} />
        <Lightformer form="rect" intensity={1} position={[0, 4.6, 5.4]} rotation-x={Math.PI * 0.78} scale={[3.4, 0.7, 1]} color={FLAG} />
        <Lightformer form="rect" intensity={1} position={[0, -4.8, 5.4]} rotation-x={-Math.PI * 0.76} scale={[3.4, 0.9, 1]} color={FLAG} />
        <Lightformer form="rect" intensity={1} position={[0, 0.2, 8]} rotation-y={Math.PI} scale={[4.6, 5, 1]} color="#8d8983" />
      </Environment>
      <directionalLight position={[4, 6, 8]} intensity={1.2 * intensity} color="#fff6ea" />
      <directionalLight position={[-6, -2, 4]} intensity={0.4 * intensity} color="#e9ecf5" />
      <ambientLight intensity={0.12} />
    </>
  );
}
