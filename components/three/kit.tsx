"use client";

import * as THREE from "three";
import { useMemo, useRef, useEffect, type ReactNode } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

/* ------------------------------------------------------------------ */
/* Geometry helpers                                                    */
/* ------------------------------------------------------------------ */

export type V3 = [number, number, number];

/** Right-angle routed path with radiused bends, like real bent pipe. */
export function routedCurve(points: V3[], bend = 0.6): THREE.CurvePath<THREE.Vector3> {
  const pts = points.map((p) => new THREE.Vector3(...p));
  const path = new THREE.CurvePath<THREE.Vector3>();
  let cursor = pts[0].clone();
  for (let i = 1; i < pts.length; i++) {
    const cur = pts[i];
    const next = pts[i + 1];
    if (!next) {
      path.add(new THREE.LineCurve3(cursor, cur.clone()));
      break;
    }
    const dIn = cur.clone().sub(pts[i - 1]);
    const dOut = next.clone().sub(cur);
    const r = Math.min(bend, dIn.length() / 2, dOut.length() / 2);
    const a = cur.clone().sub(dIn.normalize().multiplyScalar(r));
    const b = cur.clone().add(dOut.normalize().multiplyScalar(r));
    path.add(new THREE.LineCurve3(cursor, a));
    path.add(new THREE.QuadraticBezierCurve3(a, cur.clone(), b));
    cursor = b;
  }
  return path;
}

export function tubeGeometry(curve: THREE.Curve<THREE.Vector3>, radius: number, radial = 24) {
  const len = curve.getLength();
  const segs = Math.max(16, Math.ceil(len * 10));
  return { geo: new THREE.TubeGeometry(curve, segs, radius, radial, false), len };
}

const UP = new THREE.Vector3(0, 1, 0);
export function frameAt(curve: THREE.Curve<THREE.Vector3>, t: number) {
  const p = curve.getPointAt(t);
  const tan = curve.getTangentAt(t).normalize();
  const q = new THREE.Quaternion().setFromUnitVectors(UP, tan);
  return { p, q, tan };
}

/* ------------------------------------------------------------------ */
/* Materials                                                           */
/* ------------------------------------------------------------------ */

export function useMaterials() {
  return useMemo(() => {
    const metal = new THREE.MeshPhysicalMaterial({
      color: "#c3cbd6",
      metalness: 1,
      roughness: 0.26,
      clearcoat: 0.6,
      clearcoatRoughness: 0.2,
      envMapIntensity: 1.25,
    });
    const darkMetal = new THREE.MeshPhysicalMaterial({
      color: "#4a515c",
      metalness: 0.95,
      roughness: 0.42,
      envMapIntensity: 0.9,
    });
    const graphite = new THREE.MeshPhysicalMaterial({
      color: "#22262d",
      metalness: 0.6,
      roughness: 0.5,
      clearcoat: 0.3,
      envMapIntensity: 0.7,
    });
    const brass = new THREE.MeshPhysicalMaterial({
      color: "#b7c4d4",
      metalness: 1,
      roughness: 0.18,
      envMapIntensity: 1.6,
    });
    const glass = new THREE.MeshPhysicalMaterial({
      color: "#dff6ff",
      metalness: 0,
      roughness: 0.06,
      transmission: 0.96,
      thickness: 0.25,
      ior: 1.45,
      transparent: true,
      opacity: 1,
      envMapIntensity: 1.4,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const accent = new THREE.MeshBasicMaterial({ color: "#3ee6ff", toneMapped: false });
    const handle = new THREE.MeshPhysicalMaterial({ color: "#1d4fff", metalness: 0.3, roughness: 0.35, clearcoat: 1 });
    return { metal, darkMetal, graphite, brass, glass, accent, handle };
  }, []);
}

export type Mats = ReturnType<typeof useMaterials>;

/* Flowing water shader ------------------------------------------------ */

const waterVert = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vN;
  varying vec3 vV;
  void main() {
    vUv = uv;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vN = normalize(normalMatrix * normal);
    vV = -mv.xyz;
    gl_Position = projectionMatrix * mv;
  }
`;

const waterFrag = /* glsl */ `
  uniform float uTime;
  uniform float uSpeed;
  uniform float uFill;
  uniform float uLength;
  uniform float uOpacity;
  uniform float uPulse;
  uniform vec3 uColA;
  uniform vec3 uColB;
  varying vec2 vUv;
  varying vec3 vN;
  varying vec3 vV;

  float hash(float n) { return fract(sin(n) * 43758.5453123); }

  void main() {
    float along = vUv.x * uLength;
    float s = along * 0.9 - uTime * uSpeed;
    // lanes around the circumference each carry their own streaks -> fibrous flow
    float lane = floor(vUv.y * 14.0);
    float ph = hash(lane * 7.13);
    float st = fract(s * (0.28 + ph * 0.12) + ph);
    float streak = smoothstep(0.0, 0.04, st) * pow(1.0 - st, 5.0);
    float lane2 = floor(vUv.y * 22.0 + 3.0);
    float ph2 = hash(lane2 * 3.71);
    float st2 = fract(s * (0.6 + ph2 * 0.3) + ph2 * 5.0);
    float fine = smoothstep(0.0, 0.03, st2) * pow(1.0 - st2, 12.0);
    float body = 0.5 + 0.5 * sin(along * 0.35 - uTime * uSpeed * 0.4);
    float fres = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 2.2);

    vec3 col = mix(uColB, uColA, clamp(streak * 0.9 + fine * 0.7 + body * 0.15, 0.0, 1.0));
    float a = 0.16 + body * 0.06 + streak * 0.75 + fine * 0.45 + fres * 0.45;

    // advancing water front
    float frontPos = uFill * (uLength + 1.0);
    float behind = 1.0 - smoothstep(frontPos - 0.6, frontPos, along);
    float edge = exp(-pow((along - frontPos + 0.3) * 2.2, 2.0));
    a = a * behind + edge * 0.9 * step(0.001, uFill) * step(uFill, 0.999);
    col += vec3(0.6, 0.95, 1.0) * edge * 1.2;

    // travelling illumination pulse
    float pulsePos = fract(uTime * 0.08 + uPulse) * (uLength + 6.0) - 3.0;
    float pulse = exp(-pow((along - pulsePos) * 0.9, 2.0));
    col += vec3(0.7, 0.95, 1.0) * pulse * 0.9;
    a += pulse * 0.35 * behind;

    gl_FragColor = vec4(col * (1.0 + fres * 0.8), clamp(a, 0.0, 1.0) * uOpacity);
  }
`;

export function makeWaterMaterial(length: number, colA = "#9ff4ff", colB = "#1f6dff", pulse = Math.random()) {
  return new THREE.ShaderMaterial({
    vertexShader: waterVert,
    fragmentShader: waterFrag,
    uniforms: {
      uTime: { value: 0 },
      uSpeed: { value: 2.2 },
      uFill: { value: 1 },
      uLength: { value: length },
      uOpacity: { value: 1 },
      uPulse: { value: pulse },
      uColA: { value: new THREE.Color(colA) },
      uColB: { value: new THREE.Color(colB) },
    },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
  });
}

/* ------------------------------------------------------------------ */
/* Shared runtime state (speed boost from scroll etc.)                 */
/* ------------------------------------------------------------------ */

export type FlowState = { speed: number; time: number };

export function easeOutExpo(x: number) {
  return x >= 1 ? 1 : 1 - Math.pow(2, -10 * x);
}
export function easeInOut(x: number) {
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}
export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const range = (x: number, a: number, b: number) => clamp01((x - a) / (b - a));

/* ------------------------------------------------------------------ */
/* Components                                                          */
/* ------------------------------------------------------------------ */

/** PMREM studio environment for believable metal reflections (no network). */
export function StudioEnvironment({ intensity = 1 }: { intensity?: number }) {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = env;
    scene.environmentIntensity = intensity;
    return () => {
      env.dispose();
      pmrem.dispose();
      scene.environment = null;
    };
  }, [gl, scene, intensity]);
  return null;
}

export function Flange({ radius, mats, bolts = 8, thick = 0.12, glow = false }: { radius: number; mats: Mats; bolts?: number; thick?: number; glow?: boolean }) {
  const boltPos = useMemo(() => {
    const out: V3[] = [];
    for (let i = 0; i < bolts; i++) {
      const a = (i / bolts) * Math.PI * 2;
      out.push([Math.cos(a) * radius * 1.55, 0, Math.sin(a) * radius * 1.55]);
    }
    return out;
  }, [bolts, radius]);
  return (
    <group>
      <mesh material={mats.darkMetal}>
        <cylinderGeometry args={[radius * 1.85, radius * 1.85, thick, 40]} />
      </mesh>
      <mesh material={mats.metal} position={[0, thick * 0.9, 0]}>
        <cylinderGeometry args={[radius * 1.18, radius * 1.4, thick * 0.9, 32]} />
      </mesh>
      <mesh material={mats.metal} position={[0, -thick * 0.9, 0]}>
        <cylinderGeometry args={[radius * 1.4, radius * 1.18, thick * 0.9, 32]} />
      </mesh>
      {boltPos.map((p, i) => (
        <mesh key={i} position={p} material={mats.brass}>
          <cylinderGeometry args={[radius * 0.12, radius * 0.12, thick * 2.2, 6]} />
        </mesh>
      ))}
      {glow && (
        <mesh material={mats.accent}>
          <torusGeometry args={[radius * 1.86, 0.012, 6, 64]} />
        </mesh>
      )}
    </group>
  );
}

export function Valve({ radius, mats, wheelRef }: { radius: number; mats: Mats; wheelRef?: React.Ref<THREE.Group> }) {
  // Gate valve: body + bonnet + stem + handwheel. Local +Y is the pipe axis.
  return (
    <group>
      <mesh material={mats.darkMetal}>
        <cylinderGeometry args={[radius * 1.55, radius * 1.55, radius * 2.6, 32]} />
      </mesh>
      <mesh material={mats.metal} rotation={[0, 0, Math.PI / 2]} position={[radius * 1.3, 0, 0]}>
        <cylinderGeometry args={[radius * 0.9, radius * 1.3, radius * 1.6, 24]} />
      </mesh>
      <mesh material={mats.brass} rotation={[0, 0, Math.PI / 2]} position={[radius * 2.6, 0, 0]}>
        <cylinderGeometry args={[radius * 0.16, radius * 0.16, radius * 1.6, 12]} />
      </mesh>
      <group ref={wheelRef} position={[radius * 3.3, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <mesh material={mats.handle} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[radius * 1.25, radius * 0.13, 12, 48]} />
        </mesh>
        {[0, 1, 2].map((i) => (
          <mesh key={i} material={mats.handle} rotation={[0, (i * Math.PI) / 3, 0]}>
            <boxGeometry args={[radius * 2.5, radius * 0.14, radius * 0.14]} />
          </mesh>
        ))}
        <mesh material={mats.accent}>
          <cylinderGeometry args={[radius * 0.22, radius * 0.22, radius * 0.3, 16]} />
        </mesh>
      </group>
    </group>
  );
}

export type PipeKind = "metal" | "dark" | "glass" | "graphite";

export type PipeProps = {
  points: V3[];
  radius?: number;
  kind?: PipeKind;
  bend?: number;
  flanges?: number[]; // t positions along curve
  valves?: number[];
  water?: { colA?: string; colB?: string; speed?: number } | false;
  mats: Mats;
  radial?: number;
  /** returns 0..1 build progress */
  getBuild?: () => number;
  /** returns 0..1 water fill */
  getFill?: () => number;
  flow?: React.MutableRefObject<FlowState>;
  from?: V3; // offset the part flies in from
  highlight?: () => number; // 0..1 emissive highlight
  dim?: () => number; // 0..1 dimming
  children?: ReactNode;
  glowFlanges?: boolean;
};

export function Pipe({
  points,
  radius = 0.32,
  kind = "metal",
  bend = 0.7,
  flanges = [],
  valves = [],
  water = false,
  mats,
  radial = 28,
  getBuild,
  getFill,
  flow,
  from = [0, 0, 0],
  highlight,
  dim,
  glowFlanges = false,
}: PipeProps) {
  const group = useRef<THREE.Group>(null);
  const wheels = useRef<(THREE.Group | null)[]>([]);
  const curve = useMemo(() => routedCurve(points, bend), [points, bend]);
  const outer = useMemo(() => tubeGeometry(curve, radius, radial), [curve, radius, radial]);
  const inner = useMemo(() => (water ? tubeGeometry(curve, radius * (kind === "glass" ? 0.72 : 1.04), Math.max(12, radial - 8)) : null), [curve, radius, water, kind, radial]);
  const halo = useMemo(() => (water && kind === "glass" ? tubeGeometry(curve, radius * 1.6, 16) : null), [curve, radius, water, kind]);
  const waterMat = useMemo(() => (water && inner ? makeWaterMaterial(inner.len, water.colA, water.colB) : null), [water, inner]);
  const haloMat = useMemo(() => {
    if (!halo) return null;
    const m = makeWaterMaterial(halo.len, "#3ee6ff", "#0a2a6b");
    m.uniforms.uOpacity.value = 0.12;
    return m;
  }, [halo]);

  const baseMat = useMemo(() => {
    const src = kind === "glass" ? mats.glass : kind === "dark" ? mats.darkMetal : kind === "graphite" ? mats.graphite : mats.metal;
    return highlight || dim ? (src.clone() as THREE.MeshPhysicalMaterial) : src;
  }, [kind, mats, highlight, dim]);

  const flangeFrames = useMemo(() => flanges.map((t) => frameAt(curve, t)), [curve, flanges]);
  const valveFrames = useMemo(() => valves.map((t) => frameAt(curve, t)), [curve, valves]);

  useEffect(() => () => {
    outer.geo.dispose();
    inner?.geo.dispose();
    halo?.geo.dispose();
    waterMat?.dispose();
    haloMat?.dispose();
  }, [outer, inner, halo, waterMat, haloMat]);

  useFrame((state) => {
    const b = getBuild ? getBuild() : 1;
    const e = easeOutExpo(b);
    if (group.current) {
      group.current.visible = b > 0.001;
      group.current.position.set(from[0] * (1 - e), from[1] * (1 - e), from[2] * (1 - e));
      const s = 0.6 + 0.4 * e;
      group.current.scale.setScalar(s);
    }
    const f = getFill ? getFill() : 1;
    const t = flow?.current.time ?? state.clock.elapsedTime * 1;
    const sp = (water && water.speed) || 1;
    if (waterMat) {
      waterMat.uniforms.uTime.value = t * sp;
      waterMat.uniforms.uFill.value = f;
    }
    if (haloMat) {
      haloMat.uniforms.uTime.value = t * sp;
      haloMat.uniforms.uFill.value = f;
    }
    if (highlight && "emissive" in baseMat) {
      const h = highlight();
      (baseMat as THREE.MeshPhysicalMaterial).emissive.setRGB(0.05 * h, 0.55 * h, 0.75 * h);
      (baseMat as THREE.MeshPhysicalMaterial).emissiveIntensity = h;
    }
    if (dim && "opacity" in baseMat && kind !== "glass") {
      const d = dim();
      const m = baseMat as THREE.MeshPhysicalMaterial;
      m.transparent = d > 0.01;
      m.opacity = 1 - d * 0.75;
      m.depthWrite = d < 0.5;
    }
    if (waterMat && dim) waterMat.uniforms.uOpacity.value = 1 - dim() * 0.7;
    wheels.current.forEach((w) => {
      if (w) w.rotation.y = (1 - e) * Math.PI * 4;
    });
  });

  return (
    <group ref={group}>
      <mesh geometry={outer.geo} material={baseMat} renderOrder={kind === "glass" ? 3 : 0} />
      {inner && waterMat && <mesh geometry={inner.geo} material={waterMat} renderOrder={2} />}
      {halo && haloMat && <mesh geometry={halo.geo} material={haloMat} renderOrder={4} />}
      {flangeFrames.map((f, i) => (
        <group key={`f${i}`} position={f.p} quaternion={f.q}>
          <Flange radius={radius} mats={mats} glow={glowFlanges} />
        </group>
      ))}
      {valveFrames.map((f, i) => (
        <group key={`v${i}`} position={f.p} quaternion={f.q}>
          <Valve radius={radius} mats={mats} wheelRef={(g) => { wheels.current[i] = g; }} />
        </group>
      ))}
    </group>
  );
}

/** Soft drifting particles: dust / mist in the light. */
export function Particles({ count = 600, spread = [30, 14, 40] as V3, center = [0, 0, -8] as V3, color = "#9fe9ff", size = 0.06 }) {
  const ref = useRef<THREE.Points>(null);
  const { geo, mat } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const seed = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = center[0] + (Math.random() - 0.5) * spread[0];
      pos[i * 3 + 1] = center[1] + (Math.random() - 0.5) * spread[1];
      pos[i * 3 + 2] = center[2] + (Math.random() - 0.5) * spread[2];
      seed[i] = Math.random();
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
    const m = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { uTime: { value: 0 }, uColor: { value: new THREE.Color(color) }, uSize: { value: size }, uPR: { value: 1 } },
      vertexShader: /* glsl */ `
        attribute float aSeed; uniform float uTime; uniform float uSize; uniform float uPR; varying float vA;
        void main(){
          vec3 p = position;
          p.y += sin(uTime*0.25 + aSeed*30.0)*0.35;
          p.x += cos(uTime*0.18 + aSeed*20.0)*0.25;
          vec4 mv = modelViewMatrix*vec4(p,1.0);
          gl_PointSize = uSize * uPR * (300.0 / -mv.z) * (0.5 + aSeed);
          vA = 0.25 + 0.75*fract(aSeed*7.0 + uTime*0.05);
          gl_Position = projectionMatrix*mv;
        }`,
      fragmentShader: /* glsl */ `
        uniform vec3 uColor; varying float vA;
        void main(){ float d = length(gl_PointCoord-0.5); float a = smoothstep(0.5,0.0,d); gl_FragColor = vec4(uColor, a*a*vA*0.8); }`,
    });
    return { geo: g, mat: m };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [count]);
  useFrame((s) => {
    mat.uniforms.uTime.value = s.clock.elapsedTime;
    mat.uniforms.uPR.value = s.gl.getPixelRatio();
  });
  return <points ref={ref} geometry={geo} material={mat} />;
}

/** Faint technical grid floor. */
export function GridFloor({ y = -6, size = 80, opacity = 0.18 }: { y?: number; size?: number; opacity?: number }) {
  const grid = useMemo(() => {
    const g = new THREE.GridHelper(size, size / 2, "#3ee6ff", "#1b2a3a");
    const m = g.material as THREE.LineBasicMaterial;
    m.transparent = true;
    m.opacity = opacity;
    m.depthWrite = false;
    return g;
  }, [size, opacity]);
  return <primitive object={grid} position={[0, y, 0]} />;
}

/** Render only while on screen; detects low-power devices. */
export function useQuality() {
  return useMemo(() => {
    if (typeof window === "undefined") return { low: false, mobile: false };
    const mobile = window.matchMedia("(max-width: 768px)").matches || /Mobi|Android/i.test(navigator.userAgent);
    const cores = navigator.hardwareConcurrency ?? 4;
    const mem = (navigator as unknown as { deviceMemory?: number }).deviceMemory ?? 8;
    const low = cores <= 4 || mem <= 4;
    return { low, mobile };
  }, []);
}
