"use client";

import { Suspense, forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, OrbitControls, PerformanceMonitor } from "@react-three/drei";
import { ProceduralWatch } from "./procedural-watch";
import { GltfWatch } from "./gltf-watch";
import { CAMERA_PRESETS } from "./camera-presets";
import { useReducedMotion } from "@/hooks/use-reduced-motion";

/*
  The canvas, studio lighting and camera for every 3D watch on the site.
  mode
    "hero"    no orbit controls; the watch turns slowly and leans toward the pointer
    "viewer"  orbit, zoom and pan-free inspection with camera presets and part focus
    "product" orbit and zoom, gentle auto-rotation until the visitor takes over
    "scroll"  no controls; the page turns the watch through `progress` as the visitor scrolls
    "studio"  fixed camera, used to render the catalogue images
*/

export { CAMERA_PRESETS };

function StudioLights({ intensity = 1 }) {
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

function HeroMotion({ children, reduced }) {
  const group = useRef();
  const pointer = useThree((s) => s.pointer);
  useFrame((state, delta) => {
    const g = group.current;
    if (!g) return;
    const t = state.clock.elapsedTime;
    const targetY = reduced ? -0.42 : -0.42 + Math.sin(t * 0.18) * 0.22 + pointer.x * 0.28;
    const targetX = reduced ? -0.28 : -0.28 + pointer.y * 0.16 + Math.sin(t * 0.23) * 0.04;
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, targetY, 2.2, delta);
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, targetX, 2.2, delta);
    g.rotation.z = 0.12;
  });
  return <group ref={group}>{children}</group>;
}

function CameraRig({ preset, focusKey, watch, enabled }) {
  const goal = useRef(null);
  const target = useRef(new THREE.Vector3());
  useEffect(() => {
    if (!enabled || !preset) return;
    goal.current = new THREE.Vector3(...CAMERA_PRESETS[preset].position);
  }, [preset, enabled]);
  useFrame((state, delta) => {
    if (!enabled) return;
    // The frame state's camera and default controls are the live scene objects, ours to move.
    const { camera, controls: c } = state;
    if (goal.current) {
      camera.position.x = THREE.MathUtils.damp(camera.position.x, goal.current.x, 3.2, delta);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, goal.current.y, 3.2, delta);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, goal.current.z, 3.2, delta);
      if (camera.position.distanceTo(goal.current) < 0.02) goal.current = null;
    }
    if (c) {
      // Follow the focused part as it travels, but only part of the way, so the watch stays in frame.
      const p = focusKey ? watch.current?.partWorldPosition(focusKey) : null;
      if (p) target.current.copy(p).multiplyScalar(0.6);
      else target.current.set(0, 0, 0);
      c.target.x = THREE.MathUtils.damp(c.target.x, target.current.x, 3, delta);
      c.target.y = THREE.MathUtils.damp(c.target.y, target.current.y, 3, delta);
      c.target.z = THREE.MathUtils.damp(c.target.z, target.current.z, 3, delta);
      c.update();
    }
  });
  return null;
}

// Portrait canvases (phones) would crop the watch's sides at a fixed vertical field of view.
// Widen it so the horizontal framing matches a square canvas.
function FitFov({ base = 26 }) {
  const get = useThree((s) => s.get);
  const aspect = useThree((s) => s.size.width / Math.max(1, s.size.height));
  useEffect(() => {
    const { camera } = get();
    const fov = aspect >= 1 ? base : (2 * Math.atan(Math.tan((base * Math.PI) / 360) / aspect) * 180) / Math.PI;
    camera.fov = Math.min(fov, 40);
    camera.updateProjectionMatrix();
  }, [get, aspect, base]);
  return null;
}

// Studio renders move the camera between shots without remounting the scene.
function StudioCamera({ position }) {
  const camera = useThree((s) => s.camera);
  const key = position?.join(",");
  useEffect(() => {
    if (!position) return;
    camera.position.set(...position);
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [camera, key]);
  return null;
}

// Scroll-driven turn for the homepage feature: `progress` is a ref the page moves from 0 to 1.
function ScrollMotion({ children, progress }) {
  const group = useRef();
  useFrame((_, delta) => {
    const g = group.current;
    if (!g) return;
    const p = progress?.current ?? 0;
    // Three-quarter front, to profile, to the display back, then back toward the dial to open it.
    const turn = p < 0.7 ? THREE.MathUtils.lerp(-0.55, Math.PI + 0.35, THREE.MathUtils.smoothstep(p, 0, 0.7)) : THREE.MathUtils.lerp(Math.PI + 0.35, 2 * Math.PI - 0.5, THREE.MathUtils.smoothstep(p, 0.7, 0.86));
    const tilt = THREE.MathUtils.lerp(-0.18, -0.32, p);
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, turn, 6, delta);
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, tilt, 6, delta);
    g.rotation.z = 0.06;
  });
  return <group ref={group}>{children}</group>;
}

// Cancels a camera preset as soon as the visitor drags, so the two never fight.
function useStopPresetOnDrag(controls, setPreset) {
  useEffect(() => {
    const c = controls.current;
    if (!c) return;
    const onStart = () => setPreset?.(null);
    c.addEventListener("start", onStart);
    return () => c.removeEventListener("start", onStart);
  }, [controls, setPreset]);
}

function Controls({ mode, controls, setPreset, autoRotate, reduced }) {
  useStopPresetOnDrag(controls, setPreset);
  if (mode === "hero" || mode === "studio" || mode === "scroll") return null;
  return (
    <OrbitControls
      ref={controls}
      makeDefault
      enablePan={false}
      enableDamping
      dampingFactor={0.08}
      rotateSpeed={0.7}
      zoomSpeed={0.7}
      minDistance={mode === "viewer" ? 4.5 : 7}
      maxDistance={mode === "viewer" ? 22 : 17}
      autoRotate={autoRotate && !reduced}
      autoRotateSpeed={0.6}
    />
  );
}

export const WatchStage = forwardRef(function WatchStage(
  {
    mode = "product",
    appearance,
    sizeMm,
    caption,
    model3d,
    explode,
    selected,
    hovered,
    onPick,
    onHover,
    preset,
    setPreset,
    focusKey,
    time,
    beat,
    active = true,
    onReady,
    className,
    initialRotation,
    cameraPosition,
    quality: qualityOverride,
    progress,
  },
  ref,
) {
  const controls = useRef();
  const watch = useRef();
  const [dpr, setDpr] = useState(1.5);
  const reduced = useReducedMotion();
  const [autoRotate, setAutoRotate] = useState(mode === "product");
  const quality = typeof navigator !== "undefined" && (navigator.hardwareConcurrency ?? 8) <= 4 ? "low" : "high";

  useImperativeHandle(ref, () => ({
    partWorldPosition: (key) => watch.current?.partWorldPosition(key) ?? null,
  }));

  const studio = mode === "studio";
  const initialCamera = cameraPosition ?? (mode === "hero" ? [0, 0, 16] : mode === "scroll" ? [0, 0.6, 16] : mode === "viewer" ? CAMERA_PRESETS.three.position : [5.2, 2.4, 11]);
  const modelProps = { appearance, sizeMm, caption, explode, selected, hovered, onPick, onHover, time, beat, quality: qualityOverride ?? (studio ? "high" : quality) };

  const content = model3d?.url ? (
    <GltfWatch ref={watch} model={model3d} explode={explode} selected={selected} hovered={hovered} onPick={onPick} onHover={onHover} />
  ) : (
    <ProceduralWatch ref={watch} {...modelProps} interactive={mode === "viewer"} />
  );

  return (
    <Canvas
      className={className}
      frameloop={active ? "always" : "never"}
      dpr={studio ? 1 : [1, dpr]}
      camera={{ position: initialCamera, fov: 26, near: 0.1, far: 100 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance", preserveDrawingBuffer: studio }}
      onCreated={({ gl }) => {
        gl.setClearColor(0x000000, 0);
        onReady?.();
      }}
      onPointerDown={() => setAutoRotate(false)}
    >
      <PerformanceMonitor onDecline={() => setDpr(1)} onIncline={() => setDpr(2)} />
      <StudioLights />
      <Suspense fallback={null}>
        <group rotation={initialRotation ?? (mode === "product" ? [-0.12, -0.25, 0.08] : [0, 0, 0])}>
          {mode === "hero" ? (
            <HeroMotion reduced={reduced}>{content}</HeroMotion>
          ) : mode === "scroll" ? (
            <ScrollMotion progress={progress}>{content}</ScrollMotion>
          ) : (
            content
          )}
        </group>
      </Suspense>
      <Controls mode={mode} controls={controls} setPreset={setPreset} autoRotate={autoRotate} reduced={reduced} />
      {studio && <StudioCamera position={cameraPosition} />}
      {(mode === "viewer" || mode === "product") && <FitFov />}
      <CameraRig preset={preset} focusKey={focusKey} watch={watch} enabled={mode === "viewer" || mode === "product"} />
    </Canvas>
  );
});
