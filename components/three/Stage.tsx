"use client";

import { Canvas, type CanvasProps } from "@react-three/fiber";
import * as THREE from "three";
import { useEffect, useRef, useState, type ReactNode } from "react";

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

/**
 * WebGL stage: mounts when near the viewport, pauses rendering when off-screen,
 * caps pixel ratio on mobile and falls back to static artwork with no WebGL.
 */
export function Stage({
  children,
  fallback,
  className = "",
  camera,
  eager = false,
  onCreated,
  dpr,
}: {
  children: ReactNode;
  fallback?: ReactNode;
  className?: string;
  camera?: CanvasProps["camera"];
  eager?: boolean;
  onCreated?: CanvasProps["onCreated"];
  dpr?: [number, number];
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(eager);
  const [ok, setOk] = useState<boolean | null>(null);

  useEffect(() => {
    setOk(hasWebGL());
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        setVisible(e.isIntersecting);
        if (e.isIntersecting) setMounted(true);
      },
      { rootMargin: "300px 0px" }
    );
    io.observe(el);
    if (eager) setMounted(true);
    return () => io.disconnect();
  }, [eager]);

  const mobile = typeof window !== "undefined" && window.innerWidth < 768;

  return (
    <div ref={ref} className={className}>
      {ok === false && fallback}
      {ok && mounted && (
        <Canvas
          frameloop={visible ? "always" : "never"}
          dpr={dpr ?? (mobile ? [1, 1.5] : [1, 1.75])}
          camera={camera}
          gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
          onCreated={(state) => {
            state.gl.toneMapping = THREE.ACESFilmicToneMapping;
            state.gl.toneMappingExposure = 1.05;
            state.gl.outputColorSpace = THREE.SRGBColorSpace;
            onCreated?.(state);
          }}
          style={{ position: "absolute", inset: 0 }}
        >
          {children}
        </Canvas>
      )}
    </div>
  );
}
