"use client";

import { useRef, useState } from "react";

/**
 * Interactive leak-detection visual: move the scanner across the wall to reveal
 * the concealed pipework and the moisture spreading from a hidden leak.
 */
export function LeakScanner() {
  const box = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ x: 30, y: 40 });
  const [found, setFound] = useState(false);
  const LEAK = { x: 63, y: 62 };

  const move = (clientX: number, clientY: number) => {
    const r = box.current!.getBoundingClientRect();
    const x = ((clientX - r.left) / r.width) * 100;
    const y = ((clientY - r.top) / r.height) * 100;
    setPos({ x, y });
    if (Math.hypot((x - LEAK.x) * (r.width / 100), (y - LEAK.y) * (r.height / 100)) < 60) setFound(true);
  };
  const dist = Math.hypot(pos.x - LEAK.x, pos.y - LEAK.y);
  const reading = Math.max(4, Math.round(100 - dist * 1.6));

  return (
    <div className="brackets panel relative overflow-hidden">
      <div
        ref={box}
        className="relative aspect-[16/10] cursor-crosshair touch-none select-none"
        onPointerMove={(e) => move(e.clientX, e.clientY)}
        onPointerDown={(e) => move(e.clientX, e.clientY)}
        role="application"
        aria-label="Leak detection demonstration. Move the scanner over the wall."
      >
        {/* wall surface */}
        <div className="absolute inset-0 bg-[linear-gradient(180deg,#1c2028,#12151b)]" />
        <div className="absolute inset-0 opacity-40 [background-image:repeating-linear-gradient(0deg,transparent_0_38px,rgba(255,255,255,.03)_38px_40px),repeating-linear-gradient(90deg,transparent_0_78px,rgba(255,255,255,.03)_78px_80px)]" />
        {/* visible damp stain hint */}
        <div className="absolute rounded-full bg-[radial-gradient(closest-side,rgba(90,110,130,.25),transparent)]" style={{ left: `${LEAK.x - 14}%`, top: `${LEAK.y - 10}%`, width: "26%", height: "34%" }} />
        {/* hidden layer revealed through the scanner */}
        <div
          className="absolute inset-0"
          style={{
            WebkitMaskImage: `radial-gradient(circle 110px at ${pos.x}% ${pos.y}%, black 60%, transparent 100%)`,
            maskImage: `radial-gradient(circle 110px at ${pos.x}% ${pos.y}%, black 60%, transparent 100%)`,
          }}
        >
          <div className="absolute inset-0 bg-[#04070c]" />
          <div className="grid-fine absolute inset-0" />
          <svg className="absolute inset-0 h-full w-full" viewBox="0 0 160 100" preserveAspectRatio="none">
            <path d="M0 30 H63 V100" stroke="#c6ced8" strokeWidth="3" fill="none" strokeOpacity=".35" />
            <path d="M0 30 H63 V100" stroke="#3ee6ff" strokeWidth="1" fill="none" className="flow-dash" />
            <path d="M110 0 V45 H160" stroke="#c6ced8" strokeWidth="2.4" fill="none" strokeOpacity=".3" />
            <path d="M110 0 V45 H160" stroke="#2f7bff" strokeWidth=".8" fill="none" className="flow-dash" />
          </svg>
          <div className="absolute rounded-full bg-[radial-gradient(closest-side,rgba(62,230,255,.55),rgba(47,123,255,.25)_50%,transparent)]" style={{ left: `${LEAK.x - 12}%`, top: `${LEAK.y - 18}%`, width: "24%", height: "38%" }} />
          <div className="absolute h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-cyan shadow-[0_0_20px_#3ee6ff]" style={{ left: `${LEAK.x}%`, top: `${LEAK.y}%` }} />
        </div>
        {/* scanner reticle */}
        <div className="pointer-events-none absolute h-[220px] w-[220px] -translate-x-1/2 -translate-y-1/2" style={{ left: `${pos.x}%`, top: `${pos.y}%` }}>
          <div className="absolute inset-0 rounded-full border border-cyan/60" />
          <div className="absolute inset-[30%] rounded-full border border-dashed border-cyan/40" />
          <div className="absolute top-1/2 left-0 h-px w-full bg-cyan/30" />
          <div className="absolute top-0 left-1/2 h-full w-px bg-cyan/30" />
          <div className="absolute -right-2 -bottom-6 translate-x-full font-mono text-[10px] tracking-[0.16em] text-cyan uppercase">
            Moisture {reading}%
          </div>
        </div>
        <div className="pointer-events-none absolute top-4 left-4 font-mono text-[10px] tracking-[0.2em] text-steel uppercase">
          {found ? <span className="text-cyan">● Leak source located</span> : "Move the scanner across the wall"}
        </div>
      </div>
      <div className="grid gap-px border-t border-line bg-line sm:grid-cols-3">
        {[
          ["Visible sign", "A damp patch rarely sits right on top of the leak"],
          ["Hidden cause", "Water tracks along pipes and joints before it shows"],
          ["The fix", "Pinpointing the source means less breaking out"],
        ].map(([k, v]) => (
          <div key={k} className="bg-charcoal p-5">
            <p className="eyebrow">{k}</p>
            <p className="mt-2 text-sm text-titanium/75">{v}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
