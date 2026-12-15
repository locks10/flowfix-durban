"use client";

import dynamic from "next/dynamic";
import { useRef, useState } from "react";
import { Stage } from "./three/Stage";
import { CATEGORIES, type Cat } from "./three/PlumbingSystem";
import { ServiceVisual } from "./ServiceVisual";
import { track } from "@/lib/analytics";

const PlumbingSystem = dynamic(() => import("./three/PlumbingSystem"), { ssr: false });

export function PipeExplorer() {
  const [hover, setHover] = useState<Cat | null>(null);
  const [selected, setSelected] = useState<Cat | null>("supply");
  const anchors = useRef<Partial<Record<Cat, HTMLElement | null>>>({});
  const drag = useRef({ yaw: 0, pitch: 0 });
  const start = useRef<{ x: number; y: number; yaw: number; pitch: number } | null>(null);

  const active = hover ?? selected;
  const info = CATEGORIES.find((c) => c.id === active) ?? CATEGORIES[0];

  const pick = (c: Cat) => {
    setSelected(c);
    track("pipe_explorer_select", { component: c });
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div
        className="brackets panel relative aspect-[4/5] touch-pan-y overflow-hidden sm:aspect-[16/11] lg:col-span-8 lg:aspect-auto lg:min-h-[640px]"
        style={{ cursor: hover ? "pointer" : "grab" }}
        onPointerDown={(e) => {
          if (e.pointerType === "mouse") start.current = { x: e.clientX, y: e.clientY, ...drag.current };
        }}
        onPointerMove={(e) => {
          if (!start.current) return;
          drag.current.yaw = start.current.yaw - (e.clientX - start.current.x) * 0.006;
          drag.current.pitch = Math.max(-0.2, Math.min(0.5, start.current.pitch + (e.clientY - start.current.y) * 0.003));
        }}
        onPointerUp={() => (start.current = null)}
        onPointerLeave={() => {
          start.current = null;
          setHover(null);
        }}
      >
        <Stage
          className="absolute inset-0"
          camera={{ position: [0, 3, 15], fov: 36 }}
          fallback={<ServiceVisual kind="general" className="absolute inset-0 h-full w-full" />}
        >
          <PlumbingSystem mode="explore" active={active} onHover={setHover} onSelect={pick} anchorEls={anchors} drag={drag} />
        </Stage>

        {/* projected hotspots */}
        <div className="pointer-events-none absolute inset-0">
          {CATEGORIES.map((c) => (
            <button
              key={c.id}
              ref={(el) => {
                anchors.current[c.id] = el;
              }}
              type="button"
              onClick={() => pick(c.id)}
              onMouseEnter={() => setHover(c.id)}
              onMouseLeave={() => setHover(null)}
              aria-label={`Show ${c.title}`}
              aria-pressed={selected === c.id}
              className="pointer-events-auto absolute top-0 left-0 flex items-center gap-2 opacity-0 transition-opacity"
            >
              <span
                className={`grid h-7 w-7 place-items-center rounded-full border font-mono text-[9px] backdrop-blur-md transition-all duration-300 ${
                  active === c.id ? "scale-110 border-cyan bg-cyan text-obsidian" : "border-titanium/40 bg-obsidian/60 text-silver"
                }`}
              >
                {c.label}
              </span>
              <span className={`hidden font-mono text-[9px] tracking-[0.18em] whitespace-nowrap uppercase sm:block ${active === c.id ? "text-cyan" : "text-titanium/60"}`}>
                {c.title}
              </span>
            </button>
          ))}
        </div>

        <div className="pointer-events-none absolute top-4 left-4 font-mono text-[10px] tracking-[0.2em] text-steel uppercase">
          Interactive system · {CATEGORIES.length} components
        </div>
        <div className="pointer-events-none absolute right-4 bottom-4 hidden font-mono text-[10px] tracking-[0.2em] text-steel uppercase sm:block">
          Drag to rotate · Hover to inspect
        </div>
      </div>

      <div className="flex flex-col lg:col-span-4">
        <div className="panel relative overflow-hidden p-7" aria-live="polite">
          <div className="grid-fine absolute inset-0 opacity-50" />
          <div className="relative">
            <p className="eyebrow text-cyan">Component {info.label}</p>
            <h3 className="display mt-4 text-3xl leading-tight">{info.title}</h3>
            <p className="mt-4 text-[15px] leading-relaxed text-titanium/75">{info.text}</p>
          </div>
        </div>
        <ul className="mt-4 grid grid-cols-2 gap-2 lg:grid-cols-1">
          {CATEGORIES.map((c) => (
            <li key={c.id}>
              <button
                type="button"
                onClick={() => pick(c.id)}
                onMouseEnter={() => setHover(c.id)}
                onMouseLeave={() => setHover(null)}
                className={`group flex w-full items-center justify-between border px-4 py-3 text-left transition-colors duration-300 ${
                  active === c.id ? "border-cyan/60 bg-cyan/[.06] text-white" : "border-line text-titanium/70 hover:border-titanium/30"
                }`}
              >
                <span className="text-sm">{c.title}</span>
                <span className="font-mono text-[10px] text-steel">{c.label}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
