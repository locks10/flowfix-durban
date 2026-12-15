"use client";

import * as THREE from "three";
import { useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Pipe, Particles, GridFloor, StudioEnvironment, useMaterials, useQuality, range, type V3, type FlowState, type PipeKind } from "./kit";

type Def = {
  points: V3[];
  radius: number;
  kind: PipeKind;
  water?: { colA?: string; colB?: string; speed?: number };
  flanges?: number[];
  valves?: number[];
  delay: number;
  from: V3;
  glow?: boolean;
};

// The hero pipe network. Coordinates in metres-ish; camera looks down -Z.
const NETWORK: Def[] = [
  { points: [[-20, 0.5, -3], [-1.5, 0.5, -3], [-1.5, 2.7, -3], [6.5, 2.7, -3], [6.5, -0.6, -3], [20, -0.6, -3]], radius: 0.44, kind: "glass", water: { speed: 1 }, flanges: [0.18, 0.47, 0.66, 0.86], delay: 0.15, from: [-10, 0, 0], glow: true },
  { points: [[3.6, -9, -5.5], [3.6, 0.8, -5.5], [3.6, 0.8, -11], [3.6, 9, -11]], radius: 0.52, kind: "metal", flanges: [0.3, 0.62, 0.9], delay: 0.35, from: [0, -8, 0] },
  { points: [[20, -2.7, 2.2], [8.2, -2.7, 2.2], [8.2, -2.7, -6.5], [-20, -2.7, -6.5]], radius: 0.36, kind: "metal", valves: [0.2], flanges: [0.42, 0.7], delay: 0.5, from: [10, 0, 0] },
  { points: [[-20, 5, -10], [10.5, 5, -10], [10.5, 5, -17], [10.5, -9, -17]], radius: 0.62, kind: "dark", flanges: [0.25, 0.5, 0.75], delay: 0.65, from: [0, 7, 0] },
  { points: [[9.4, 9, -6.5], [9.4, 1.1, -6.5], [20, 1.1, -6.5]], radius: 0.27, kind: "glass", water: { speed: 1.4 }, flanges: [0.55], delay: 0.8, from: [0, 6, 0], glow: true },
  { points: [[-20, -1.2, -15], [-6.5, -1.2, -15], [-6.5, 9, -15]], radius: 0.75, kind: "graphite", flanges: [0.35, 0.7], delay: 0.95, from: [-8, 0, 0] },
  { points: [[-10.5, -9, -1], [-10.5, -4.4, -1], [-10.5, -4.4, -12], [-10.5, 9, -12]], radius: 0.24, kind: "metal", valves: [0.12], delay: 1.05, from: [0, -6, 0] },
  { points: [[-20, 2.3, -22], [20, 2.3, -22]], radius: 0.55, kind: "glass", water: { speed: 0.8, colA: "#7fdcff", colB: "#123a9a" }, flanges: [0.3, 0.5, 0.7], delay: 1.2, from: [0, 0, -8] },
  { points: [[-1.5, -9, 0.6], [-1.5, -4.8, 0.6], [14, -4.8, 0.6]], radius: 0.3, kind: "dark", flanges: [0.6], delay: 1.3, from: [0, -5, 0] },
];

const BUILD = 1.7; // seconds per part
const FILL_DELAY = 0.9;
const FILL = 2.6;

function Rig({ flow }: { flow: React.MutableRefObject<FlowState> }) {
  const { camera, pointer } = useThree();
  const look = useRef(new THREE.Vector3(-1.5, 0.4, -6));
  const sm = useRef({ x: 0, y: 0 });
  const last = useRef(0);
  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;
    const vh = window.innerHeight || 800;
    const p = Math.min(1.4, window.scrollY / vh);
    const v = Math.abs(window.scrollY - last.current) / Math.max(dt, 0.001) / vh;
    last.current = window.scrollY;

    // flow speed reacts to scroll position and velocity
    const target = 1 + p * 2.6 + Math.min(v, 3) * 1.2;
    flow.current.speed += (target - flow.current.speed) * Math.min(1, dt * 3);
    flow.current.time += dt * flow.current.speed;

    sm.current.x += (pointer.x - sm.current.x) * Math.min(1, dt * 2);
    sm.current.y += (pointer.y - sm.current.y) * Math.min(1, dt * 2);

    const intro = 1 - Math.pow(1 - Math.min(1, t / 4.5), 3);
    const z = 21 - intro * 8 - p * 7.5 + Math.sin(t * 0.11) * 0.4;
    camera.position.set(-0.6 + sm.current.x * 1.1 + Math.sin(t * 0.07) * 0.8, 0.5 + sm.current.y * 0.7 - p * 1.2, z);
    look.current.set(-2.2 + sm.current.x * 0.4, 0.3 - p * 0.6, -6);
    camera.lookAt(look.current);
    (camera as THREE.PerspectiveCamera).rotation.z += Math.sin(t * 0.09) * 0.006;
  });
  return null;
}

export default function HeroScene() {
  const mats = useMaterials();
  const q = useQuality();
  const flow = useRef<FlowState>({ speed: 1, time: 0 });
  const t0 = useRef<number | null>(null);
  const clock = useRef(0);

  useFrame((s) => {
    if (t0.current === null) t0.current = s.clock.elapsedTime;
    clock.current = s.clock.elapsedTime - t0.current;
  });

  return (
    <>
      <color attach="background" args={["#040507"]} />
      <fogExp2 attach="fog" args={["#040507", 0.038]} />
      <StudioEnvironment intensity={0.9} />
      <ambientLight intensity={0.12} />
      <directionalLight position={[8, 12, 6]} intensity={1.6} color="#e9f2ff" />
      <pointLight position={[-4, 2.5, 3]} intensity={30} distance={22} color="#3ee6ff" />
      <pointLight position={[7, -3, 0]} intensity={26} distance={20} color="#2f7bff" />
      <pointLight position={[2, 6, -9]} intensity={20} distance={24} color="#ffffff" />
      <Rig flow={flow} />

      {NETWORK.map((d, i) => (
        <Pipe
          key={i}
          points={d.points}
          radius={d.radius}
          kind={d.kind}
          water={d.water ?? false}
          flanges={d.flanges}
          valves={d.valves}
          mats={mats}
          radial={q.mobile ? 16 : 30}
          from={d.from}
          flow={flow}
          glowFlanges={d.glow}
          getBuild={() => range(clock.current, d.delay, d.delay + BUILD)}
          getFill={() => range(clock.current, d.delay + FILL_DELAY, d.delay + FILL_DELAY + FILL)}
        />
      ))}

      <Particles count={q.mobile || q.low ? 220 : 700} />
      <GridFloor y={-7} opacity={0.14} />
    </>
  );
}
