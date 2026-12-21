"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import dynamic from "next/dynamic";
import { normalizeAppearance } from "@/features/watch3d/appearance";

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
  const angle = ANGLES[angleKey];
  const size = Number(params.get("size") || 40);
  const caption = params.get("caption") || "";
  const explode = useRef(Number(params.get("explode") || (angleKey === "exploded" ? 1 : 0)));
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
    // Give textures and the environment a few frames, then signal the renderer script.
    const id = setTimeout(() => {
      document.body.dataset.ready = "1";
    }, 1200);
    return () => clearTimeout(id);
  }, [ready]);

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
        onReady={() => setReady(true)}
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
