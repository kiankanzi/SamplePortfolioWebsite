"use client";

import { Suspense, forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, OrbitControls } from "@react-three/drei";
import { ProceduralWatch } from "./procedural-watch";
import { GltfWatch } from "./gltf-watch";
import { CAMERA_PRESETS } from "./camera-presets";
import { useReducedMotion } from "@/hooks/use-reduced-motion";

/*
  The canvas, studio lighting and camera for every 3D watch on the site.
  mode
    "viewer"  orbit, zoom and pan-free inspection with camera presets and part focus
    "product" orbit and zoom, gentle auto-rotation until the visitor takes over
    "studio"  fixed camera, used to render the catalogue images
*/

export { CAMERA_PRESETS };

function StudioLights({ intensity = 1, resolution = 512 }) {
  return (
    <>
      {/* A dark room with strip softboxes: black dials stay black, metal gets long clean highlights. */}
      <Environment resolution={resolution} frames={1} environmentIntensity={intensity}>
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

/*
  Draws only when there is something to see. While the visitor turns the watch, a part moves or
  the camera travels, every frame is drawn; at rest the seconds hand steps a few times a second,
  and an open movement runs a little faster. That leaves the processor free for scrolling, and
  the battery alone. If full-rate drawing can't keep up, `onSlow` lowers the resolution once.
*/
const AWAKE_MS = 1800;

function Pacer({ explode, signal, continuous, onSlow }) {
  const invalidate = useThree((s) => s.invalidate);
  const canvas = useThree((s) => s.gl.domElement);
  const until = useRef(0);
  const slow = useRef({ frames: 0, time: 0, told: false });

  const wake = useCallback(() => {
    until.current = performance.now() + AWAKE_MS;
    invalidate();
  }, [invalidate]);

  useEffect(wake, [wake, signal, continuous]);

  useEffect(() => {
    const onMove = (e) => (e.buttons || e.pointerType === "touch") && wake();
    canvas.addEventListener("pointerdown", wake);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("wheel", wake, { passive: true });
    let last = explode?.current ?? 0;
    let tick = 0;
    const id = setInterval(() => {
      const now = explode?.current ?? 0;
      if (now !== last) {
        last = now;
        wake();
      } else if (now > 0.02 || ++tick % 3 === 0) invalidate();
    }, 45);
    return () => {
      clearInterval(id);
      canvas.removeEventListener("pointerdown", wake);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("wheel", wake);
    };
  }, [canvas, explode, invalidate, wake]);

  useFrame((_, delta) => {
    const s = slow.current;
    if (!continuous && performance.now() > until.current) {
      s.frames = s.time = 0;
      return;
    }
    invalidate();
    if (s.told || delta > 0.25) return;
    s.time += delta;
    if (++s.frames < 45) return;
    if (s.time / s.frames > 1 / 40) {
      s.told = true;
      onSlow();
    }
    s.frames = s.time = 0;
  });
  return null;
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
  if (mode === "studio") return null;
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
  },
  ref,
) {
  const controls = useRef();
  const watch = useRef();
  const [dpr, setDpr] = useState(1.5);
  const reduced = useReducedMotion();
  // Phones and small machines get the lighter build: plain glass, half-size textures, no idle turning.
  const light = typeof window !== "undefined" && ((navigator.hardwareConcurrency ?? 8) <= 4 || window.matchMedia("(pointer: coarse)").matches);
  const quality = light ? "low" : "high";
  const [autoRotate, setAutoRotate] = useState(mode === "product" && !light);

  useImperativeHandle(ref, () => ({
    partWorldPosition: (key) => watch.current?.partWorldPosition(key) ?? null,
  }));

  const studio = mode === "studio";
  const initialCamera = cameraPosition ?? (mode === "viewer" ? CAMERA_PRESETS.three.position : [5.2, 2.4, 11]);
  const modelProps = { appearance, sizeMm, caption, explode, selected, hovered, onPick, onHover, time, beat, quality: qualityOverride ?? (studio ? "high" : quality) };

  const content = model3d?.url ? (
    <GltfWatch ref={watch} model={model3d} explode={explode} selected={selected} hovered={hovered} onPick={onPick} onHover={onHover} />
  ) : (
    <ProceduralWatch ref={watch} {...modelProps} interactive={mode === "viewer"} />
  );

  return (
    <Canvas
      className={className}
      frameloop={!active ? "never" : studio ? "always" : "demand"}
      dpr={studio ? 1 : [1, dpr]}
      camera={{ position: initialCamera, fov: 26, near: 0.1, far: 100 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance", preserveDrawingBuffer: studio }}
      onCreated={({ gl }) => {
        gl.setClearColor(0x000000, 0);
        onReady?.();
      }}
      onPointerDown={() => setAutoRotate(false)}
    >
      {!studio && active && (
        <Pacer explode={explode} signal={`${selected}|${hovered}|${preset}|${dpr}`} continuous={autoRotate && !reduced} onSlow={() => setDpr(1)} />
      )}
      <StudioLights resolution={light && !studio ? 256 : 512} />
      <Suspense fallback={null}>
        <group rotation={initialRotation ?? (mode === "product" ? [-0.12, -0.25, 0.08] : [0, 0, 0])}>
          {content}
        </group>
      </Suspense>
      <Controls mode={mode} controls={controls} setPreset={setPreset} autoRotate={autoRotate} reduced={reduced} />
      {studio && <StudioCamera position={cameraPosition} />}
      {(mode === "viewer" || mode === "product") && <FitFov />}
      <CameraRig preset={preset} focusKey={focusKey} watch={watch} enabled={mode === "viewer" || mode === "product"} />
    </Canvas>
  );
});
