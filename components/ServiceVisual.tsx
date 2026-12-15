import type { ServiceVisual as V } from "@/lib/site";

const S = "#c6ced8"; // steel line
const C = "#3ee6ff"; // flow
const D = "#2a3140"; // faint

function Dim({ x1, y1, x2, y2, label, off = 14 }: { x1: number; y1: number; x2: number; y2: number; label: string; off?: number }) {
  const horiz = y1 === y2;
  const lx = horiz ? (x1 + x2) / 2 : x1 + off + 4;
  const ly = horiz ? y1 - off - 4 : (y1 + y2) / 2;
  return (
    <g stroke={C} strokeOpacity=".55" strokeWidth=".8" fill="none">
      {horiz ? (
        <>
          <line x1={x1} y1={y1 - off} x2={x2} y2={y2 - off} />
          <line x1={x1} y1={y1 - off - 4} x2={x1} y2={y1 - off + 4} />
          <line x1={x2} y1={y2 - off - 4} x2={x2} y2={y2 - off + 4} />
        </>
      ) : (
        <>
          <line x1={x1 + off} y1={y1} x2={x2 + off} y2={y2} />
          <line x1={x1 + off - 4} y1={y1} x2={x1 + off + 4} y2={y1} />
          <line x1={x2 + off - 4} y1={y2} x2={x2 + off + 4} y2={y2} />
        </>
      )}
      <text x={lx} y={ly} fill={C} stroke="none" fontSize="8" fontFamily="var(--font-mono)" textAnchor={horiz ? "middle" : "start"} letterSpacing=".1em">
        {label}
      </text>
    </g>
  );
}

function Label({ x, y, children, anchor = "start" }: { x: number; y: number; children: string; anchor?: "start" | "middle" | "end" }) {
  return (
    <text x={x} y={y} fill="#7d8796" fontSize="8" fontFamily="var(--font-mono)" letterSpacing=".14em" textAnchor={anchor}>
      {children}
    </text>
  );
}

/** Two-line pipe (walls) drawn along a polyline-ish path. */
function PipeLine({ d, w = 10 }: { d: string; w?: number }) {
  return (
    <g fill="none">
      <path d={d} stroke={S} strokeWidth={w} strokeOpacity=".16" strokeLinejoin="round" />
      <path d={d} stroke={S} strokeWidth="1.1" strokeOpacity=".9" strokeLinejoin="round" transform="translate(0,0)" />
    </g>
  );
}

function Flow({ d, speed = 1.4, width = 2 }: { d: string; speed?: number; width?: number }) {
  return <path d={d} fill="none" stroke={C} strokeWidth={width} strokeLinecap="round" className="flow-dash" style={{ animationDuration: `${speed}s` }} />;
}

export function ServiceVisual({ kind, className = "" }: { kind: V; className?: string }) {
  return (
    <svg viewBox="0 0 400 300" className={`draw ${className}`} role="img" aria-label={`Technical illustration: ${kind}`}>
      <defs>
        <pattern id={`g-${kind}`} width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M20 0H0V20" fill="none" stroke={D} strokeWidth=".5" />
        </pattern>
        <radialGradient id={`glow-${kind}`}>
          <stop offset="0" stopColor={C} stopOpacity=".55" />
          <stop offset="1" stopColor={C} stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="400" height="300" fill={`url(#g-${kind})`} />
      {VISUALS[kind]}
    </svg>
  );
}

const VISUALS: Record<V, React.ReactNode> = {
  burst: (
    <g>
      <PipeLine d="M20 150 H175" w={22} />
      <PipeLine d="M225 150 H380" w={22} />
      <Flow d="M24 150 H170" />
      <path d="M175 139 l8 -10 l6 12 l8 -14 l6 12 l6 -6 l-2 18 l8 6 l-10 4 l4 12 l-12 -6 l-6 12 l-6 -12 l-8 8 l2 -14 l-10 -4 z" fill="none" stroke={S} strokeWidth="1.1" />
      <circle cx="200" cy="150" r="58" fill={`url(#glow-burst)`} opacity=".7" />
      {[...Array(9)].map((_, i) => {
        const a = (-Math.PI / 2) + (i - 4) * 0.28;
        return <line key={i} x1={200 + Math.cos(a) * 26} y1={140 + Math.sin(a) * 26} x2={200 + Math.cos(a) * (60 + (i % 3) * 12)} y2={140 + Math.sin(a) * (60 + (i % 3) * 12)} stroke={C} strokeWidth="1.2" strokeDasharray="2 5" className="flow-dash" />;
      })}
      <g stroke={S} strokeWidth="1.1" fill="none">
        <rect x="80" y="128" width="20" height="44" />
        <line x1="90" y1="128" x2="90" y2="100" />
        <rect x="74" y="92" width="32" height="8" />
      </g>
      <Label x={70} y={200}>ISOLATION VALVE · CLOSE</Label>
      <Label x={200} y={240} anchor="middle">FAILURE POINT</Label>
      <Dim x1={20} y1={185} x2={175} y2={185} label="LOCATE" off={-22} />
    </g>
  ),
  geyser: (
    <g>
      <rect x="70" y="80" width="230" height="110" rx="55" fill="none" stroke={S} strokeWidth="1.2" />
      <rect x="82" y="92" width="206" height="86" rx="43" fill="none" stroke={S} strokeOpacity=".3" />
      <path d="M110 150 q20 -18 40 0 t40 0 t40 0 t40 0" fill="none" stroke="#ffb36b" strokeWidth="1.4" className="flow-dash" />
      <PipeLine d="M120 190 V250 H20" />
      <PipeLine d="M250 80 V40 H380" />
      <Flow d="M120 194 V246 H24" />
      <path d="M250 76 V44 H376" fill="none" stroke="#ffb36b" strokeWidth="2" className="flow-dash" />
      <g stroke={S} strokeWidth="1.1" fill="none">
        <rect x="290" y="28" width="14" height="24" />
        <path d="M304 40 H330 V70" />
        <circle cx="160" cy="80" r="7" />
        <line x1="160" y1="73" x2="160" y2="55" />
      </g>
      <Label x={316} y={86}>T&P VALVE</Label>
      <Label x={24} y={268}>COLD IN</Label>
      <Label x={300} y={22}>HOT OUT</Label>
      <Label x={130} y={50}>THERMOSTAT</Label>
      <Dim x1={70} y1={205} x2={300} y2={205} label="CYLINDER" off={-28} />
    </g>
  ),
  drain: (
    <g>
      <path d="M20 90 L380 160" stroke={S} strokeWidth="26" strokeOpacity=".14" />
      <path d="M20 77 L380 147 M20 103 L380 173" stroke={S} strokeWidth="1.1" fill="none" />
      <Flow d="M30 92 L170 119" speed={2.2} />
      <ellipse cx="205" cy="126" rx="18" ry="12" fill="none" stroke="#ff5a4f" strokeOpacity=".8" strokeWidth="1.2" />
      <path d="M190 124 q8 -10 16 0 q8 10 16 0" fill="none" stroke="#ff5a4f" strokeOpacity=".7" />
      <path d="M150 50 V100" stroke={S} strokeWidth="1.1" />
      <path d="M140 40 H160 V50 H140 Z" fill="none" stroke={S} />
      <line x1="150" y1="100" x2="196" y2="120" stroke={C} strokeDasharray="3 4" className="flow-dash" />
      <Label x={120} y={32}>ACCESS POINT</Label>
      <Label x={230} y={100}>BLOCKAGE</Label>
      <Label x={300} y={200}>FALL 1:40 (TYP.)</Label>
      <Dim x1={20} y1={230} x2={380} y2={230} label="RUN LENGTH" off={0} />
    </g>
  ),
  bathroom: (
    <g>
      <rect x="40" y="40" width="320" height="220" fill="none" stroke={S} strokeOpacity=".5" />
      <rect x="60" y="60" width="110" height="60" rx="8" fill="none" stroke={S} strokeWidth="1.2" />
      <ellipse cx="115" cy="90" rx="36" ry="18" fill="none" stroke={S} />
      <rect x="240" y="60" width="100" height="100" fill="none" stroke={S} strokeWidth="1.2" />
      <circle cx="290" cy="110" r="5" fill="none" stroke={C} />
      <path d="M290 110 m-18 0 a18 18 0 1 0 36 0 a18 18 0 1 0 -36 0" fill="none" stroke={C} strokeOpacity=".4" className="flow-dash" />
      <rect x="70" y="190" width="44" height="54" rx="18" fill="none" stroke={S} strokeWidth="1.2" />
      <rect x="66" y="236" width="52" height="16" fill="none" stroke={S} />
      <Flow d="M360 230 H200 V140 H170" />
      <Flow d="M200 140 V110 H240" speed={1.8} />
      <path d="M92 190 V170 H200" fill="none" stroke={S} strokeDasharray="4 4" />
      <Label x={60} y={136}>BASIN</Label>
      <Label x={244} y={176}>SHOWER</Label>
      <Label x={124} y={222}>WC</Label>
      <Dim x1={240} y1={40} x2={340} y2={40} label="1000" off={-12} />
    </g>
  ),
  gas: (
    <g>
      <rect x="40" y="90" width="60" height="130" rx="22" fill="none" stroke={S} strokeWidth="1.2" />
      <rect x="55" y="70" width="30" height="20" rx="4" fill="none" stroke={S} />
      <PipeLine d="M70 70 V45 H250 V150 H330" w={8} />
      <path d="M70 66 V45 H250 V150 H326" fill="none" stroke="#ffcc4d" strokeWidth="1.6" strokeDasharray="2 8" className="flow-dash" />
      <circle cx="160" cy="45" r="10" fill="none" stroke={S} strokeWidth="1.2" />
      <line x1="152" y1="37" x2="168" y2="53" stroke={S} />
      <rect x="300" y="160" width="70" height="60" fill="none" stroke={S} strokeWidth="1.2" />
      {[318, 352].map((x) => (
        <g key={x}>
          <circle cx={x} cy="180" r="9" fill="none" stroke={S} />
          <path d={`M${x - 4} 180 q4 -8 8 0`} fill="none" stroke={C} />
        </g>
      ))}
      <Label x={38} y={240}>CYLINDER</Label>
      <Label x={140} y={30}>REGULATOR</Label>
      <Label x={300} y={236}>APPLIANCE</Label>
      <Label x={180} y={280}>COMPLIANCE CHECK REQUIRED</Label>
    </g>
  ),
  industrial: (
    <g>
      {[70, 130, 190, 250].map((y, i) => (
        <g key={y}>
          <PipeLine d={`M20 ${y} H380`} w={i === 1 ? 26 : 16} />
          {i % 2 === 0 ? <Flow d={`M24 ${y} H376`} speed={1 + i * 0.3} /> : <Flow d={`M376 ${y} H24`} speed={1.6} />}
          {[110, 290].map((x) => (
            <rect key={x} x={x - 4} y={y - (i === 1 ? 20 : 15)} width="8" height={i === 1 ? 40 : 30} fill="none" stroke={S} />
          ))}
        </g>
      ))}
      <PipeLine d="M200 40 V280" w={30} />
      <circle cx="200" cy="130" r="22" fill="none" stroke={S} strokeWidth="1.2" />
      <circle cx="200" cy="130" r="14" fill="none" stroke={C} className="flow-dash" />
      <Label x={230} y={30}>MANIFOLD · DN100</Label>
      <Label x={24} y={290}>PROCESS LINES 01–04</Label>
    </g>
  ),
  leak: (
    <g>
      <rect x="40" y="40" width="320" height="220" fill="none" stroke={S} strokeOpacity=".5" />
      <PipeLine d="M40 120 H230 V260" />
      <Flow d="M44 120 H226 V256" />
      <circle cx="230" cy="200" r="46" fill={`url(#glow-leak)`} />
      <circle cx="230" cy="200" r="30" fill="none" stroke={C} strokeDasharray="2 4" className="flow-dash" />
      <circle cx="230" cy="200" r="54" fill="none" stroke={C} strokeOpacity=".4" strokeDasharray="2 6" />
      <line x1="230" y1="200" x2="320" y2="80" stroke={C} strokeOpacity=".7" />
      <Label x={290} y={72}>MOISTURE</Label>
      <Label x={48} y={112}>CONCEALED LINE</Label>
    </g>
  ),
  commercial: (
    <g>
      {[60, 130, 200].map((y) => (
        <g key={y}>
          <rect x="60" y={y} width="280" height="50" fill="none" stroke={S} strokeOpacity=".5" />
          {[90, 150, 210, 270].map((x) => (
            <rect key={x} x={x} y={y + 14} width="30" height="22" fill="none" stroke={S} strokeOpacity=".7" />
          ))}
        </g>
      ))}
      <PipeLine d="M30 270 V40" />
      <Flow d="M30 266 V44" />
      {[85, 155, 225].map((y) => (
        <Flow key={y} d={`M34 ${y} H340`} speed={1.8} width={1.2} />
      ))}
      <Label x={64} y={52}>LEVEL 03</Label>
      <Label x={64} y={122}>LEVEL 02</Label>
      <Label x={64} y={192}>LEVEL 01</Label>
      <Label x={40} y={286}>RISER</Label>
    </g>
  ),
  general: (
    <g>
      <PipeLine d="M30 220 H160 V110 H300" />
      <Flow d="M34 220 H160 V110 H296" />
      <g stroke={S} strokeWidth="1.2" fill="none">
        <path d="M300 92 H330 V104 H352 V128" />
        <path d="M346 128 H358" />
      </g>
      <path d="M352 132 v8" stroke={C} strokeWidth="2" strokeDasharray="2 5" className="flow-dash" />
      <circle cx="160" cy="165" r="10" fill="none" stroke={S} />
      <path d="M160 155 V140" stroke={S} />
      <rect x="146" y="132" width="28" height="8" fill="none" stroke={S} />
      <Label x={300} y={80}>MIXER</Label>
      <Label x={182} y={168}>STOPCOCK</Label>
      <Dim x1={30} y1={250} x2={160} y2={250} label="SUPPLY" off={-14} />
    </g>
  ),
};
