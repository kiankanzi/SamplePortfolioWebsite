"use client";

import { Suspense, forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, PerformanceMonitor } from "@react-three/drei";
import { StudioLights } from "./studio-lights";
import { ProceduralWatch } from "./procedural-watch";
import { GltfWatch } from "./gltf-watch";
import { CAMERA_PRESETS } from "./camera-presets";
import { SHOTS, newShot, shotAt } from "./cinema-shots";
import { useReducedMotion } from "@/hooks/use-reduced-motion";

/*
  The canvas, studio lighting and camera for every 3D watch on the site.
  mode
    "viewer"  orbit, zoom and pan-free inspection with camera presets and part focus
    "product" orbit and zoom, gentle auto-rotation until the visitor takes over
    "cinema"  no controls; the homepage film, played by scrolling through `progress`
              (cinema-shots.js holds the framing)
    "studio"  fixed camera, used to render the catalogue images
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

/*
  The homepage film. One damped playhead drives everything, so a fast flick of the wheel is
  still a single smooth camera move. The picture is shifted on screen with a view offset, which
  moves the watch without bending its perspective. Exposure is the light switch.
*/
function CinemaMotion({ children, progress, explodeRef, watch, labels, reduced }) {
  const group = useRef();
  const head = useRef(null);
  const shot = useRef(null);
  const point = useRef(null);
  useFrame((state, delta) => {
    const g = group.current;
    if (!g) return;
    const { camera, size, pointer, gl, scene } = state;
    shot.current ??= newShot();
    point.current ??= new THREE.Vector3();
    const target = progress?.current ?? 0;
    head.current = head.current == null ? target : THREE.MathUtils.damp(head.current, target, 5.5, Math.min(delta, 0.1));
    const s = shotAt(size.width >= size.height ? SHOTS.landscape : SHOTS.portrait, head.current, shot.current);

    // At rest in the opening shot the watch leans toward the pointer; that fades as the film starts.
    const idle = reduced ? 0 : 1 - Math.min(1, head.current / 0.1);
    const t = state.clock.elapsedTime;
    g.rotation.set(
      THREE.MathUtils.damp(g.rotation.x, s.turn[0] + idle * pointer.y * 0.12, 7, delta),
      THREE.MathUtils.damp(g.rotation.y, s.turn[1] + idle * (pointer.x * 0.24 + Math.sin(t * 0.35) * 0.05), 7, delta),
      s.turn[2],
    );
    camera.position.set(s.look[0], s.look[1], s.dist);
    camera.setViewOffset(size.width, size.height, -s.frame[0] * size.width, -s.frame[1] * size.height, size.width, size.height);
    if (explodeRef) explodeRef.current = s.open;

    // The room turns slowly around the watch, so light travels over the metal.
    scene.environmentRotation.y = Math.sin(t * 0.22) * 0.22 + s.room;
    gl.toneMappingExposure = s.light;

    // Part names follow their parts across the screen.
    if (labels?.current) {
      const show = s.open > 0.72 && size.width >= 1024;
      for (const [key, el] of Object.entries(labels.current)) {
        if (!el) continue;
        if (!show) {
          if (el.dataset.on) delete el.dataset.on;
          continue;
        }
        const side = el.dataset.side === "up" ? 1 : -1;
        const p = watch.current?.partAnchor?.(key, side, point.current);
        if (!p) continue;
        p.project(camera);
        el.style.transform = `translate3d(${((p.x + 1) / 2) * size.width}px, ${((1 - p.y) / 2) * size.height}px, 0)`;
        el.dataset.on = "1";
      }
    }
  });
  return <group ref={group} rotation={SHOTS.landscape[0].turn}>{children}</group>;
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

function Controls({ mode, controls, setPreset, autoRotate, reduced, zoom }) {
  useStopPresetOnDrag(controls, setPreset);
  if (mode === "studio" || mode === "cinema") return null;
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
    labels,
    windFrom,
    glass,
    dialSize,
    spin = mode === "product",
    zoom = true,
    fov = 26,
  },
  ref,
) {
  const controls = useRef();
  const watch = useRef();
  const [dpr, setDpr] = useState(1.5);
  const reduced = useReducedMotion();
  const [autoRotate, setAutoRotate] = useState(spin);
  const quality = typeof navigator !== "undefined" && (navigator.hardwareConcurrency ?? 8) <= 4 ? "low" : "high";

  useImperativeHandle(ref, () => ({
    partWorldPosition: (key) => watch.current?.partWorldPosition(key) ?? null,
  }));

  const studio = mode === "studio";
  const initialCamera = cameraPosition ?? (mode === "cinema" ? [0, 0, 17] : mode === "viewer" ? CAMERA_PRESETS.three.position : [5.2, 2.4, 11]);
  const modelProps = { appearance, sizeMm, caption, explode, selected, hovered, onPick, onHover, time, beat, quality: qualityOverride ?? (studio ? "high" : quality), windFrom, glass, dialSize };
  // The film fills the screen and moves in close: a finer dial, and glass that costs one pass instead of two.
  if (mode === "cinema") Object.assign(modelProps, { glass: "simple", dialSize: quality === "high" ? 2048 : 1024 });

  const content = model3d?.url ? (
    <GltfWatch ref={watch} model={model3d} explode={explode} selected={selected} hovered={hovered} onPick={onPick} onHover={onHover} />
  ) : (
    <ProceduralWatch ref={watch} {...modelProps} interactive={mode === "viewer"} />
  );

  return (
    <Canvas
      className={className}
      frameloop={studio ? "demand" : active ? "always" : "never"}
      dpr={studio ? 1 : [1, dpr]}
      camera={{ position: initialCamera, fov, near: 0.1, far: 100 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance", preserveDrawingBuffer: studio }}
      onCreated={(state) => {
        state.gl.setClearColor(0x000000, 0);
        onReady?.(state);
      }}
      onPointerDown={() => setAutoRotate(false)}
    >
      <PerformanceMonitor onDecline={() => setDpr(1)} onIncline={() => setDpr(2)} />
      <StudioLights />
      <Suspense fallback={null}>
        <group rotation={initialRotation ?? (mode === "product" ? [-0.12, -0.25, 0.08] : [0, 0, 0])}>
          {mode === "cinema" ? (
            <CinemaMotion progress={progress} explodeRef={explode} watch={watch} labels={labels} reduced={reduced}>
              {content}
            </CinemaMotion>
          ) : (
            content
          )}
        </group>
      </Suspense>
      <Controls mode={mode} controls={controls} setPreset={setPreset} autoRotate={autoRotate} reduced={reduced} zoom={zoom} />
      {studio && <StudioCamera position={cameraPosition} />}
      {(mode === "viewer" || mode === "product") && <FitFov base={fov} />}
      <CameraRig preset={preset} focusKey={focusKey} watch={watch} enabled={mode === "viewer" || mode === "product"} />
    </Canvas>
  );
});
