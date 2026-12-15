"use client";

import * as THREE from "three";
import { useEffect, useMemo, useRef, type ReactNode } from "react";
import { useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { Pipe, Valve, Flange, Particles, GridFloor, StudioEnvironment, useMaterials, useQuality, range, easeOutExpo, easeInOut, type V3, type FlowState, type Mats } from "./kit";

export type Cat = "supply" | "geyser" | "valves" | "joints" | "drainage" | "industrial";

export const CATEGORIES: { id: Cat; label: string; title: string; text: string; anchor: V3 }[] = [
  {
    id: "supply",
    label: "01",
    title: "Water supply pipes",
    text: "Pressurised hot and cold lines that carry water from the municipal connection to every tap, shower and appliance. Leaks here can waste water around the clock.",
    anchor: [-4.6, -0.2, 0.8],
  },
  {
    id: "geyser",
    label: "02",
    title: "Geyser connections",
    text: "The hot water cylinder with its cold inlet, hot outlet, thermostat and safety valves. Faulty connections show up as leaks, dripping overflows or no hot water.",
    anchor: [-1, 3.4, 0],
  },
  {
    id: "valves",
    label: "03",
    title: "Valves",
    text: "Isolation and control valves let a section be shut off for safe repairs without cutting water to the whole property. Seized or passing valves are a common fault.",
    anchor: [3.7, 0.4, 0],
  },
  {
    id: "joints",
    label: "04",
    title: "Pipe joints & fittings",
    text: "Elbows, tees and couplings join the system together. Joints are where most slow leaks start, often hidden inside walls or ceilings.",
    anchor: [2.6, 2.2, 0],
  },
  {
    id: "drainage",
    label: "05",
    title: "Drainage systems",
    text: "Gravity waste lines that carry water away. They need the correct fall to flow freely, and blockages build up at bends and junctions.",
    anchor: [-1, -1.5, -1.6],
  },
  {
    id: "industrial",
    label: "06",
    title: "Industrial connections",
    text: "Large-bore flanged manifolds and branch lines used on commercial and industrial sites, where planned isolation and downtime matter.",
    anchor: [5.2, 3.6, -3.2],
  },
];

type Mode = "explore" | "assemble";

type Shared = {
  active: Cat | null;
  levels: Record<Cat, number>; // smoothed highlight 0..1
  dims: Record<Cat, number>; // smoothed dimming 0..1
  progress: number; // assembly progress 0..1
};

/* Routes (module constants so geometry is stable) */
const SUPPLY: V3[] = [[-7, -2.8, 0.8], [-4.6, -2.8, 0.8], [-4.6, 1.5, 0.8], [-3.3, 1.5, 0.8], [-3.3, 1.5, 0]];
const HOT: V3[] = [[1.3, 2.2, 0], [2.6, 2.2, 0], [2.6, -0.4, 0], [7, -0.4, 0]];
const DRAIN: V3[] = [[-5.6, 3.4, -1.6], [-5.6, -1.2, -1.6], [3.2, -1.75, -1.6], [3.2, -3.7, -1.6], [7, -3.7, -1.6]];
const MANIFOLD: V3[] = [[5.4, -4.2, -3.2], [5.4, 3.6, -3.2]];
const BRANCHES: V3[][] = [-2.4, 0.2, 2.4].map((y) => [[5.4, y, -3.2], [8.2, y, -3.2]] as V3[]);
const OVERFLOW: V3[] = [[-0.2, 3.25, 0], [-0.2, 4.2, 0], [-6.6, 4.2, 0]];

const SUPPLY_FL = [0.12, 0.92];
const SUPPLY_V: number[] = [];
const HOT_FL = [0.85];
const DRAIN_FL = [0.3, 0.75];
const MAN_FL = [0.14, 0.42, 0.68, 0.94];
const BR_FL = [0.6];

/** Applies highlight/dim/assembly to everything inside it. */
function Part({
  cat,
  shared,
  explode = [0, 0, 0],
  spin = [0, 0, 0],
  index = 0,
  mode,
  children,
  onHover,
  onSelect,
}: {
  cat: Cat;
  shared: React.MutableRefObject<Shared>;
  explode?: V3;
  spin?: V3;
  index?: number;
  mode: Mode;
  children: ReactNode;
  onHover: (c: Cat | null) => void;
  onSelect: (c: Cat) => void;
}) {
  const g = useRef<THREE.Group>(null);
  const mats = useRef<{ m: THREE.Material; base: number }[]>([]);

  useEffect(() => {
    // clone materials so this category can glow / dim independently
    const list: { m: THREE.Material; base: number }[] = [];
    g.current?.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      const src = mesh.material as THREE.Material;
      const m = src.clone();
      // share animated uniforms with the source so flow keeps updating; own opacity only
      if (m instanceof THREE.ShaderMaterial && src instanceof THREE.ShaderMaterial) m.uniforms = { ...src.uniforms, uOpacity: { value: src.uniforms.uOpacity?.value ?? 1 } };
      mesh.material = m;
      list.push({ m, base: (m as THREE.MeshPhysicalMaterial).opacity ?? 1 });
    });
    mats.current = list;
  }, []);

  useFrame((state) => {
    const s = shared.current;
    const h = s.levels[cat];
    const d = s.dims[cat];
    for (const { m, base } of mats.current) {
      if (m instanceof THREE.ShaderMaterial) {
        const base0 = (m.userData.baseOpacity ??= m.uniforms.uOpacity?.value ?? 1) as number;
        if (m.uniforms.uOpacity) m.uniforms.uOpacity.value = base0 * (1 - d * 0.8);
        continue;
      }
      const pm = m as THREE.MeshPhysicalMaterial;
      if (pm.emissive) {
        pm.emissive.setRGB(0.1 * h, 0.7 * h, 0.95 * h);
        pm.emissiveIntensity = 0.55 * h;
      }
      const isGlass = pm.transmission > 0;
      if (!isGlass) {
        pm.transparent = d > 0.02;
        pm.opacity = base * (1 - d * 0.82);
        pm.depthWrite = d < 0.4;
      }
    }
    if (!g.current) return;
    if (mode === "assemble") {
      const p = s.progress;
      const appear = easeOutExpo(range(p, 0.0 + index * 0.012, 0.14 + index * 0.012));
      const connect = easeInOut(range(p, 0.2 + index * 0.015, 0.48 + index * 0.01));
      const k = 1 - connect;
      g.current.position.set(explode[0] * k, explode[1] * k, explode[2] * k);
      g.current.rotation.set(spin[0] * k, spin[1] * k, spin[2] * k);
      g.current.scale.setScalar(0.001 + appear * 0.999);
      g.current.visible = appear > 0.002;
    } else {
      g.current.position.y = Math.sin(state.clock.elapsedTime * 1.2 + index) * 0.02 * h;
    }
  });

  const over = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    onHover(cat);
  };
  const out = () => onHover(null);
  const click = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    onSelect(cat);
  };

  return (
    <group ref={g} onPointerOver={mode === "explore" ? over : undefined} onPointerOut={mode === "explore" ? out : undefined} onClick={mode === "explore" ? click : undefined}>
      {children}
    </group>
  );
}

function Geyser({ mats }: { mats: Mats }) {
  return (
    <group position={[-1, 2.2, 0]}>
      <mesh rotation={[0, 0, Math.PI / 2]} material={mats.metal}>
        <capsuleGeometry args={[1.05, 3.2, 16, 48]} />
      </mesh>
      {[-1.2, 1.2].map((x) => (
        <mesh key={x} position={[x, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={mats.accent}>
          <torusGeometry args={[1.07, 0.015, 8, 64]} />
        </mesh>
      ))}
      {[-1.6, 1.6].map((x) => (
        <mesh key={`s${x}`} position={[x, -1.25, 0]} material={mats.darkMetal}>
          <boxGeometry args={[0.18, 0.5, 1.6]} />
        </mesh>
      ))}
      {/* thermostat housing */}
      <mesh position={[-2.75, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={mats.darkMetal}>
        <cylinderGeometry args={[0.45, 0.45, 0.3, 32]} />
      </mesh>
      {/* T&P valve */}
      <group position={[0.8, 1.05, 0]}>
        <mesh material={mats.brass}>
          <cylinderGeometry args={[0.13, 0.13, 0.5, 16]} />
        </mesh>
        <mesh position={[0, 0.32, 0]} material={mats.handle}>
          <boxGeometry args={[0.36, 0.1, 0.18]} />
        </mesh>
      </group>
    </group>
  );
}

function Fitting({ p, r, mats }: { p: V3; r: number; mats: Mats }) {
  return (
    <group position={p}>
      <mesh material={mats.brass}>
        <sphereGeometry args={[r * 1.55, 24, 16]} />
      </mesh>
      <mesh material={mats.accent} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[r * 1.6, 0.012, 6, 40]} />
      </mesh>
    </group>
  );
}

function Rig({ mode, shared, drag }: { mode: Mode; shared: React.MutableRefObject<Shared>; drag: React.MutableRefObject<{ yaw: number; pitch: number }> }) {
  const { camera, pointer, size } = useThree();
  const look = useMemo(() => new THREE.Vector3(0.4, 0, -0.8), []);
  const sm = useRef({ x: 0, y: 0, yaw: 0 });
  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;
    const narrow = size.width < 700;
    sm.current.x += (pointer.x - sm.current.x) * Math.min(1, dt * 2);
    sm.current.y += (pointer.y - sm.current.y) * Math.min(1, dt * 2);
    let dist = narrow ? 19 : 15.5;
    let yaw = drag.current.yaw + Math.sin(t * 0.15) * 0.18 + sm.current.x * 0.12;
    let pitch = 0.22 + drag.current.pitch + sm.current.y * -0.06;
    if (mode === "assemble") {
      const p = shared.current.progress;
      const out = easeInOut(range(p, 0.82, 1));
      const spin = easeInOut(range(p, 0, 1));
      dist = (narrow ? 20 : 16.5) - spin * 2 + out * 2.5;
      yaw = -0.7 + spin * 1.05 + sm.current.x * 0.06;
      pitch = 0.32 - spin * 0.12 + out * 0.06;
    }
    sm.current.yaw += (yaw - sm.current.yaw) * Math.min(1, dt * 3);
    camera.position.set(Math.sin(sm.current.yaw) * dist + look.x, Math.sin(pitch) * dist, Math.cos(sm.current.yaw) * dist + look.z);
    camera.lookAt(look);
  });
  return null;
}

export default function PlumbingSystem({
  mode,
  progressRef,
  active,
  onHover,
  onSelect,
  anchorEls,
  drag,
}: {
  mode: Mode;
  progressRef?: React.MutableRefObject<number>;
  active?: Cat | null;
  onHover?: (c: Cat | null) => void;
  onSelect?: (c: Cat) => void;
  anchorEls?: React.MutableRefObject<Partial<Record<Cat, HTMLElement | null>>>;
  drag?: React.MutableRefObject<{ yaw: number; pitch: number }>;
}) {
  const mats = useMaterials();
  const q = useQuality();
  const { camera, size } = useThree();
  const flow = useRef<FlowState>({ speed: 1, time: 0 });
  const localDrag = useRef({ yaw: 0, pitch: 0 });
  const zero = () => 0;
  const shared = useRef<Shared>({
    active: null,
    levels: { supply: 0, geyser: 0, valves: 0, joints: 0, drainage: 0, industrial: 0 },
    dims: { supply: 0, geyser: 0, valves: 0, joints: 0, drainage: 0, industrial: 0 },
    progress: mode === "assemble" ? 0 : 1,
  });
  const valveWheels = useRef<THREE.Group[]>([]);
  const tmp = useMemo(() => new THREE.Vector3(), []);

  useFrame((_, dt) => {
    const s = shared.current;
    s.active = active ?? null;
    if (mode === "assemble" && progressRef) s.progress += (progressRef.current - s.progress) * Math.min(1, dt * 6);
    (Object.keys(s.levels) as Cat[]).forEach((c) => {
      const on = s.active === c ? 1 : 0;
      const dimT = s.active && s.active !== c ? 1 : 0;
      s.levels[c] += (on - s.levels[c]) * Math.min(1, dt * 6);
      s.dims[c] += (dimT - s.dims[c]) * Math.min(1, dt * 6);
    });
    flow.current.speed = mode === "assemble" ? 1.2 : 1;
    flow.current.time += dt * flow.current.speed;

    // valves lock into place: wheels spin while connecting
    const lock = range(s.progress, 0.42, 0.62);
    valveWheels.current.forEach((w, i) => {
      if (w) w.rotation.y = mode === "assemble" ? (1 - easeOutExpo(lock)) * Math.PI * 6 * (i % 2 ? -1 : 1) : 0;
    });

    // project hotspot anchors to screen
    if (anchorEls?.current) {
      CATEGORIES.forEach((c) => {
        const el = anchorEls.current[c.id];
        if (!el) return;
        tmp.set(...c.anchor).project(camera);
        const x = (tmp.x * 0.5 + 0.5) * size.width;
        const y = (-tmp.y * 0.5 + 0.5) * size.height;
        el.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
        el.style.opacity = tmp.z < 1 ? "1" : "0";
      });
    }
  });

  const fill = () => (mode === "assemble" ? range(shared.current.progress, 0.6, 0.86) : 1);
  const h = (c: Cat | null) => onHover?.(c);
  const sel = (c: Cat) => onSelect?.(c);
  const common = { shared, mode, onHover: h, onSelect: sel };
  const radial = q.mobile ? 16 : 28;

  return (
    <>
      <color attach="background" args={["#06070a"]} />
      <fog attach="fog" args={["#06070a", 16, 40]} />
      <StudioEnvironment intensity={1} />
      <ambientLight intensity={0.15} />
      <directionalLight position={[6, 10, 8]} intensity={1.8} />
      <pointLight position={[-6, 2, 5]} intensity={40} distance={25} color="#3ee6ff" />
      <pointLight position={[7, -2, 4]} intensity={34} distance={22} color="#2f7bff" />
      <Rig mode={mode} shared={shared} drag={drag ?? localDrag} />

      <group position={[0, 0, 0]}>
        <Part cat="supply" index={0} explode={[-5, -3, 4]} spin={[0, 0.6, 0.3]} {...common}>
          <Pipe points={SUPPLY} radius={0.24} kind="glass" water={{ speed: 1.2 }} flanges={SUPPLY_FL} valves={SUPPLY_V} mats={mats} radial={radial} flow={flow} getFill={fill} />
          <Pipe points={HOT} radius={0.22} kind="glass" water={{ speed: 1.1, colA: "#ffe1b8", colB: "#ff6a2b" }} flanges={HOT_FL} mats={mats} radial={radial} flow={flow} getFill={() => (mode === "assemble" ? range(shared.current.progress, 0.7, 0.92) : 1)} />
        </Part>

        <Part cat="geyser" index={1} explode={[0, 5, 2]} spin={[0.4, 0, 0.5]} {...common}>
          <Geyser mats={mats} />
          <Pipe points={OVERFLOW} radius={0.1} kind="metal" mats={mats} radial={12} getFill={zero} />
        </Part>

        <Part cat="valves" index={2} explode={[3, 4, 5]} spin={[1.2, 0.8, 0]} {...common}>
          <group position={[-4.6, -0.6, 0.8]}>
            <Valve radius={0.24} mats={mats} wheelRef={(g) => { if (g) valveWheels.current[0] = g; }} />
          </group>
          <group position={[4.4, -0.4, 0]} rotation={[0, 0, -Math.PI / 2]}>
            <Valve radius={0.22} mats={mats} wheelRef={(g) => { if (g) valveWheels.current[1] = g; }} />
          </group>
          <group position={[5.4, -3.1, -3.2]}>
            <Valve radius={0.5} mats={mats} wheelRef={(g) => { if (g) valveWheels.current[2] = g; }} />
          </group>
        </Part>

        <Part cat="joints" index={3} explode={[2, -3, 5]} spin={[0, 0, 1]} {...common}>
          {([[-4.6, -2.8, 0.8], [-4.6, 1.5, 0.8], [2.6, 2.2, 0], [2.6, -0.4, 0], [5.4, 0.2, -3.2]] as V3[]).map((p, i) => (
            <Fitting key={i} p={p} r={i === 4 ? 0.5 : 0.24} mats={mats} />
          ))}
        </Part>

        <Part cat="drainage" index={4} explode={[-4, -4, -3]} spin={[0, -0.6, -0.3]} {...common}>
          <Pipe points={DRAIN} radius={0.42} kind="glass" water={{ speed: 0.45, colA: "#7fd2e6", colB: "#0b3442" }} flanges={DRAIN_FL} mats={mats} radial={radial} flow={flow} getFill={() => (mode === "assemble" ? range(shared.current.progress, 0.74, 0.96) : 1)} bend={0.7} />
        </Part>

        <Part cat="industrial" index={5} explode={[6, 2, -5]} spin={[0, 1, 0.4]} {...common}>
          <Pipe points={MANIFOLD} radius={0.5} kind="dark" flanges={MAN_FL} mats={mats} radial={radial} />
          {BRANCHES.map((b, i) => (
            <Pipe key={i} points={b} radius={0.24} kind="metal" flanges={BR_FL} mats={mats} radial={radial} />
          ))}
          {[-2.4, 0.2, 2.4].map((y) => (
            <group key={y} position={[8.2, y, -3.2]} rotation={[0, 0, Math.PI / 2]}>
              <Flange radius={0.24} mats={mats} glow />
            </group>
          ))}
        </Part>
      </group>

      <Particles count={q.mobile ? 120 : 260} spread={[22, 12, 14]} center={[0, 0, -1]} size={0.05} />
      <GridFloor y={-4.6} size={40} opacity={0.2} />
    </>
  );
}
