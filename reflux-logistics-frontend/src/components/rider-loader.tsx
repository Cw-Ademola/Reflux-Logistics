function Wheel({ x }: { x: number }) {
  return (
    <g className="wheel">
      <circle cx={x} cy="78" r="17" fill="none" stroke="var(--navy)" strokeWidth="6" />
      <path d={`M${x - 14} 78H${x + 14}M${x} 64V92`} stroke="var(--navy)" strokeWidth="2.5" />
      <circle cx={x} cy="78" r="4" fill="var(--orange)" />
    </g>
  );
}

export function RiderLoader() {
  return (
    <div role="status" className="flex min-h-dvh flex-col items-center justify-center gap-8 bg-white">
      <p className="font-display text-3xl font-extrabold text-navy">Reflux Logistics</p>

      <div className="relative h-28 w-full max-w-md overflow-hidden border-b-4 border-navy">
        <svg aria-hidden viewBox="-30 0 190 100" className="rider absolute bottom-0 w-44">
          {/* motion lines */}
          <path className="speed" d="M-28 35H0M-20 52H8M-28 69H-4"
            stroke="var(--orange)" strokeWidth="4" strokeLinecap="round" />

          <Wheel x={35} />
          <Wheel x={125} />

          {/* motorcycle */}
          <path d="M35 78L55 57H90L103 70H80L70 78Z" fill="var(--navy)" />
          <path d="M125 78L107 40M100 40H116" stroke="var(--navy)" strokeWidth="6" strokeLinecap="round" fill="none" />

          {/* delivery box */}
          <rect x="25" y="28" width="30" height="27" rx="4" fill="var(--orange)" />

          {/* rider */}
          <path d="M65 54L76 28L106 41M65 54H88L94 72" fill="none" stroke="var(--navy)"
            strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="83" cy="15" r="11" fill="var(--orange)" />
          <path d="M84 14H95" stroke="var(--navy)" strokeWidth="5" />
        </svg>
      </div>

      <span className="sr-only">Loading</span>
    </div>
  );
}