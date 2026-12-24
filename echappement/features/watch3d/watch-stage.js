"use client";

import { Suspense, forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { StudioLights } from "./studio-lights";
import { ProceduralWatch } from "./procedural-watch";
import { GltfWatch } from "./gltf-watch";
import { CAMERA_PRESETS } from "./camera-presets";
import { useReducedMotion } from "@/hooks/use-reduced-motion";

/*
  The canvas, studio lighting and camera for every 3D watch on the site.
  mode
    "viewer"  orbit, zoom and pan-free inspection with camera presets and part focus
    "product" orbit and zoom around a watch that keeps time
    "studio"  fixed camera, used to render the catalogue images

  A phone should not get warm because a watch is on screen. The scene is drawn at full rate only
  while something moves (a drag, a camera move, parts opening) and just often enough for the
  seconds hand the rest of the time. It stops when it is scrolled out of view, and if a device
  still cannot keep up it is drawn at a lower resolution. See Pace.
*/

export { CAMERA_PRESETS };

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

const REST_FPS = 16; // two frames for each step of a seconds hand that beats eight times a second
const MOVEMENT_FPS = 30; // the balance swings faster: used while the watch is open or seen from behind
const SLOW = 1 / 38; // seconds a frame may take before it counts as slow

// Decides when to draw. Runs one light check per screen refresh and asks for a frame if one is due.
function Pace({ active, explode, busyUntil, setDpr }) {
  const get = useThree((s) => s.get);
  const controls = useThree((s) => s.controls);
  const tally = useRef({ frames: 0, slow: 0 });

  useEffect(() => {
    if (!controls) return;
    const moving = () => {
      busyUntil.current = Math.max(busyUntil.current, performance.now() + 500);
    };
    controls.addEventListener("start", moving);
    controls.addEventListener("change", moving);
    return () => {
      controls.removeEventListener("start", moving);
      controls.removeEventListener("change", moving);
    };
  }, [controls, busyUntil]);

  useEffect(() => {
    if (!active) return;
    let id;
    let last = 0;
    let open = explode?.current ?? 0;
    const check = (now) => {
      id = requestAnimationFrame(check);
      const amount = explode?.current ?? 0;
      if (amount !== open) {
        open = amount;
        busyUntil.current = Math.max(busyUntil.current, now + 400);
      }
      const { camera, invalidate } = get();
      const rest = amount > 0.02 || camera.position.z < 0 ? MOVEMENT_FPS : REST_FPS;
      if (now > busyUntil.current && now - last < 1000 / rest) return;
      last = now;
      invalidate();
    };
    id = requestAnimationFrame(check);
    return () => cancelAnimationFrame(id);
  }, [active, explode, busyUntil, get]);

  // Half a second of slow frames while something moves: draw fewer pixels from now on.
  useFrame((_, delta) => {
    const t = tally.current;
    if (performance.now() > busyUntil.current || delta > 0.25) return;
    t.frames++;
    if (delta > SLOW) t.slow++;
    if (t.frames < 24) return;
    if (t.slow > 14) setDpr((d) => Math.max(1, d - 0.25));
    t.frames = 0;
    t.slow = 0;
  });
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

function Controls({ mode, controls, setPreset, zoom }) {
  useStopPresetOnDrag(controls, setPreset);
  if (mode === "studio") return null;
  return (
    <OrbitControls
      ref={controls}
      makeDefault
      enablePan={false}
      enableZoom={zoom}
      enableDamping
      dampingFactor={0.08}
      rotateSpeed={0.7}
      zoomSpeed={0.7}
      minDistance={mode === "viewer" ? 4.5 : 7}
      maxDistance={mode === "viewer" ? 22 : 17}
    />
  );
}

// Touch screens and machines with few cores get simpler glass and fewer pixels.
const isSmallDevice = () => typeof window !== "undefined" && ((navigator.hardwareConcurrency ?? 8) <= 4 || window.matchMedia("(pointer: coarse)").matches);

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
    windFrom,
    glass,
    dialSize,
    closed = false,
    zoom = true,
    fov = 26,
  },
  ref,
) {
  const controls = useRef();
  const watch = useRef();
  const [small] = useState(isSmallDevice);
  const [dpr, setDpr] = useState(small ? 1.5 : 1.75);
  const reduced = useReducedMotion();
  const quality = small ? "low" : "high";
  // Every render of this component means something changed (a part picked, another strap), so
  // the scene gets two seconds at full rate to settle; the first one also sets the hands.
  const busyUntil = useRef(0);
  const started = useRef(false);
  useEffect(() => {
    busyUntil.current = performance.now() + (started.current ? 2000 : 5000);
    started.current = true;
  });

  useImperativeHandle(ref, () => ({
    partWorldPosition: (key) => watch.current?.partWorldPosition(key) ?? null,
  }));

  const studio = mode === "studio";
  const initialCamera = cameraPosition ?? (mode === "viewer" ? CAMERA_PRESETS.three.position : [5.2, 2.4, 11]);
  const modelProps = { appearance, sizeMm, caption, explode, selected, hovered, onPick, onHover, time, beat, quality: qualityOverride ?? (studio ? "high" : quality), windFrom: reduced ? undefined : windFrom, glass, dialSize: dialSize ?? 1024, closed };
  const content = model3d?.url ? (
    <GltfWatch ref={watch} model={model3d} explode={explode} selected={selected} hovered={hovered} onPick={onPick} onHover={onHover} />
  ) : (
    <ProceduralWatch ref={watch} {...modelProps} interactive={mode === "viewer"} />
  );

  return (
    <Canvas
      // A finger moving up or down scrolls the page, as everywhere else; sideways turns the watch.
      className={`!touch-pan-y ${className ?? ""}`}
      frameloop={studio || active ? "demand" : "never"}
      dpr={studio ? 1 : [1, dpr]}
      camera={{ position: initialCamera, fov, near: 0.1, far: 100 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance", preserveDrawingBuffer: studio }}
      onCreated={(state) => {
        state.gl.setClearColor(0x000000, 0);
        onReady?.(state);
      }}
    >
      {!studio && <Pace active={active} explode={explode} busyUntil={busyUntil} setDpr={setDpr} />}
      <StudioLights />
      <Suspense fallback={null}>
        <group rotation={initialRotation ?? (mode === "product" ? [-0.12, -0.25, 0.08] : [0, 0, 0])}>
          {content}
        </group>
      </Suspense>
      <Controls mode={mode} controls={controls} setPreset={setPreset} zoom={zoom} />
      {studio && <StudioCamera position={cameraPosition} />}
      {(mode === "viewer" || mode === "product") && <FitFov base={fov} />}
      <CameraRig preset={preset} focusKey={focusKey} watch={watch} enabled={mode === "viewer" || mode === "product"} />
    </Canvas>
  );
});
