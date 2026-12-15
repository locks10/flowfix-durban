export function LogoMark({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden>
      <defs>
        <linearGradient id="lm-metal" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset=".5" stopColor="#aab4c0" />
          <stop offset="1" stopColor="#545d6a" />
        </linearGradient>
        <linearGradient id="lm-flow" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#3ee6ff" />
          <stop offset="1" stopColor="#2f7bff" />
        </linearGradient>
      </defs>
      <rect x=".5" y=".5" width="47" height="47" rx="2" stroke="url(#lm-metal)" strokeOpacity=".5" />
      {/* pipe elbow forming an R */}
      <path d="M14 38V14h12a8 8 0 0 1 0 16H14" stroke="url(#lm-metal)" strokeWidth="5" strokeLinecap="square" />
      <path d="M26 30l9 8" stroke="url(#lm-metal)" strokeWidth="5" strokeLinecap="square" />
      <path d="M14 36V14h12a8 8 0 0 1 0 16" stroke="url(#lm-flow)" strokeWidth="1.2" className="flow-dash" />
      <rect x="10.5" y="11" width="7" height="3" fill="#c6ced8" />
      <rect x="10.5" y="36" width="7" height="3" fill="#c6ced8" />
    </svg>
  );
}

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="flex items-center gap-3">
      <LogoMark />
      {!compact && (
        <span className="leading-none">
          <span className="block font-[family-name:var(--font-display)] text-[15px] font-semibold tracking-[-0.01em] text-silver">
            Richard
          </span>
          <span className="mt-1 block font-mono text-[9px] tracking-[0.32em] text-steel uppercase">Special Projects</span>
        </span>
      )}
    </span>
  );
}
