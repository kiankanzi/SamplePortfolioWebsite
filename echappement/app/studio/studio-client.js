"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import dynamic from "next/dynamic";
import { Euler, Vector3 } from "three";
import { normalizeAppearance } from "@/features/watch3d/appearance";
import { PLATES } from "@/features/watch3d/plates";

const WatchStage = dynamic(() => import("@/features/watch3d/watch-stage").then((m) => m.WatchStage), { ssr: false });

const ANGLES = {
  front: { rotation: [0, 0, 0], camera: [0, 0, 16.5] },
  hero: { rotation: [-0.32, -0.5, 0.16], camera: [0, 0, 17] },
  side: { rotation: [-0.08, -1.18, 0.05], camera: [0, 0, 16] },
  back: { rotation: [0.25, Math.PI - 0.35, -0.1], camera: [0, 0, 16.5] },
  exploded: { rotation: [-0.6, -0.72, 0.22], camera: [0, 0, 24] },
};

function nextFrames(n) {
  return new Promise((resolve) => {
    const step = (left) => (left <= 0 ? resolve() : requestAnimationFrame(() => step(left - 1)));
    step(n);
  });
}

/*
  One plate, photographed: the same moment rendered from many points across a lens opening, all
  aimed at the point in focus, then averaged. What is near that point stays sharp and the rest
  falls out of focus, as it does through a macro lens. Sums are kept in floats, premultiplied.
*/
async function shootPlate(key, { gl, scene, camera, size }, samples) {
  const s = PLATES[key];
  const aim = new Vector3(...s.aim).applyEuler(new Euler(...s.turn));
  const { width, height } = gl.domElement;
  const flat = new OffscreenCanvas(width, height).getContext("2d", { willReadFrequently: true });
  const sum = new Float32Array(width * height * 4);
  camera.setViewOffset(size.width, size.height, -s.frame[0] * size.width, -s.frame[1] * size.height, size.width, size.height);
  scene.environmentRotation.y = s.room;
  gl.toneMappingExposure = s.light;
  for (let i = 0; i < samples; i++) {
    // Sunflower spiral: even coverage of the lens for any number of samples.
    const r = s.lens * Math.sqrt((i + 0.5) / samples);
    const a = i * 2.399963;
    camera.position.set(aim.x + Math.cos(a) * r, aim.y + Math.sin(a) * r, aim.z + s.dist);
    camera.lookAt(aim);
    gl.render(scene, camera);
    flat.clearRect(0, 0, width, height);
    flat.drawImage(gl.domElement, 0, 0);
    const { data } = flat.getImageData(0, 0, width, height);
    for (let k = 0; k < data.length; k += 4) {
      const alpha = data[k + 3];
      sum[k] += data[k] * alpha;
      sum[k + 1] += data[k + 1] * alpha;
      sum[k + 2] += data[k + 2] * alpha;
      sum[k + 3] += alpha;
    }
  }
  const out = flat.createImageData(width, height);
  for (let k = 0; k < sum.length; k += 4) {
    const alpha = sum[k + 3];
    if (!alpha) continue;
    out.data[k] = sum[k] / alpha;
    out.data[k + 1] = sum[k + 1] / alpha;
    out.data[k + 2] = sum[k + 2] / alpha;
    out.data[k + 3] = alpha / samples;
  }
  flat.putImageData(out, 0, 0);
  const blob = await flat.canvas.convertToBlob({ type: "image/png" });
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.readAsDataURL(blob);
  });
}

function Studio() {
  const params = useSearchParams();
  const appearance = useMemo(() => {
    try {
      return normalizeAppearance(JSON.parse(params.get("a") || "{}"));
    } catch {
      return normalizeAppearance({});
    }
  }, [params]);
  const [angleKey, setAngleKey] = useState(ANGLES[params.get("angle")] ? params.get("angle") : "hero");
  const plate = PLATES[params.get("plate")] ? params.get("plate") : null;
  const three = useRef(null);
  const angle = plate ? { rotation: PLATES[plate].turn, camera: [0, 0, 17] } : ANGLES[angleKey];
  const size = Number(params.get("size") || 40);
  const caption = params.get("caption") || "";
  const explode = useRef(Number(params.get("explode") || PLATES[plate]?.open || (angleKey === "exploded" ? 1 : 0)));
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!ready) return;
    // window.__shoot(angle) turns the watch, waits for fresh frames and returns a PNG with alpha.
    window.__shoot = async (key) => {
      if (!ANGLES[key]) throw new Error(`Unknown angle ${key}`);
      setAngleKey(key);
      explode.current = key === "exploded" ? 1 : 0;
      await nextFrames(4);
      await new Promise((r) => setTimeout(r, 120));
      await nextFrames(2);
      return document.querySelector("canvas").toDataURL("image/png");
    };
    // window.__plate(samples) renders the plate named in the address.
    window.__plate = (samples) => shootPlate(plate, three.current, samples);
    // Give textures and the environment a few frames, then signal the renderer script.
    const id = setTimeout(() => {
      document.body.dataset.ready = "1";
    }, 1200);
    return () => clearTimeout(id);
  }, [ready, plate]);

  return (
    <div style={{ width: "100vw", height: "100vh", background: params.get("bg") || "transparent" }}>
      <WatchStage
        mode="studio"
        appearance={appearance}
        sizeMm={size}
        caption={caption}
        explode={explode}
        time={{ h: 10, m: 9, s: 36 }}
        initialRotation={angle.rotation}
        cameraPosition={angle.camera}
        quality={params.get("q") === "low" ? "low" : "high"}
        // Plates move in close: a finer dial, and glass that costs one pass instead of two.
        {...(plate ? { glass: "simple", dialSize: 2048 } : null)}
        onReady={(state) => {
          three.current = state;
          setReady(true);
        }}
      />
    </div>
  );
}

export function StudioClient() {
  return (
    <Suspense fallback={null}>
      <Studio />
    </Suspense>
  );
}
