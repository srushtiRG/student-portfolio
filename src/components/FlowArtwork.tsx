export function FlowArtwork() {
  return (
    <div
      className="w-full h-full bg-[#0E0E14] relative overflow-hidden flex items-center justify-center p-5 select-none"
      aria-hidden="true"
    >
      {/* Subtle coordinate backdrop grid */}
      <svg className="absolute inset-0 w-full h-full opacity-25" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id="flow-grid" width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#4A4455" strokeWidth="0.6" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#flow-grid)" />
      </svg>

      {/* Ambient radial glow */}
      <div className="absolute -top-10 -left-10 w-44 h-44 rounded-full bg-violet-accent/20 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-12 -right-8 w-44 h-44 rounded-full bg-orange-accent/20 blur-3xl pointer-events-none" />

      {/* Crisp isometric task workspace SVG composition */}
      <div className="relative z-10 w-full max-w-[310px] grid grid-cols-12 gap-2.5">
        {/* Main sprint panel */}
        <div className="col-span-8 rounded-lg border border-[#4A4455]/80 bg-[#1B1B22] p-3 flex flex-col gap-2.5 shadow-lg">
          <div className="flex items-center justify-between">
            <span className="h-2 w-16 rounded-sm bg-[#E4E1EB]/80" />
            <span className="font-mono text-[10px] text-[#FFB690] tabular-nums">75%</span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-[#2A2931] overflow-hidden">
            <div className="h-full w-3/4 rounded-full bg-violet-accent" />
          </div>

          <div className="flex flex-col gap-1.5 pt-1">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-[3px] bg-violet-accent flex items-center justify-center shrink-0">
                <svg className="w-2 h-2 text-white" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M2.5 6.5L5 9L9.5 3.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
              <span className="h-1.5 w-24 rounded-sm bg-[#CCC3D8]/60" />
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-[3px] bg-orange-accent flex items-center justify-center shrink-0">
                <svg className="w-2 h-2 text-[#0E0E14]" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M2.5 6.5L5 9L9.5 3.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
              <span className="h-1.5 w-20 rounded-sm bg-[#CCC3D8]/45" />
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-[3px] border border-[#958DA1] shrink-0" />
              <span className="h-1.5 w-28 rounded-sm bg-[#CCC3D8]/30" />
            </div>
          </div>
        </div>

        {/* Right mini timeline blocks */}
        <div className="col-span-4 flex flex-col gap-2">
          <div className="flex-1 rounded-lg border border-violet-accent/60 bg-[#1F1F26] p-2.5 flex flex-col justify-between">
            <span className="h-1.5 w-10 rounded-sm bg-[#D2BBFF]/70" />
            <div className="h-1.5 w-full rounded-full bg-[#2A2931] overflow-hidden">
              <div className="h-full w-2/3 rounded-full bg-orange-accent" />
            </div>
          </div>
          <div className="flex-1 rounded-lg border border-orange-accent/50 bg-[#1F1F26] p-2.5 flex flex-col justify-between">
            <span className="h-1.5 w-8 rounded-sm bg-[#FFB690]/75" />
            <div className="flex items-end gap-1 h-5">
              <span className="flex-1 h-2.5 rounded-t-[2px] bg-violet-accent/50" />
              <span className="flex-1 h-4 rounded-t-[2px] bg-violet-accent/80" />
              <span className="flex-1 h-3 rounded-t-[2px] bg-orange-accent/70" />
              <span className="flex-1 h-5 rounded-t-[2px] bg-orange-accent" />
            </div>
          </div>
        </div>

        {/* Bottom horizontal focus bar */}
        <div className="col-span-12 rounded-md border border-[#4A4455]/70 bg-[#1B1B22] px-3 py-2 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 flex-1">
            <span className="h-1.5 flex-1 rounded-full bg-[#2A2931] overflow-hidden">
              <span className="block h-full w-1/2 rounded-full bg-orange-accent" />
            </span>
            <span className="h-1.5 flex-1 rounded-full bg-[#2A2931] overflow-hidden">
              <span className="block h-full w-4/5 rounded-full bg-violet-accent" />
            </span>
          </div>
          <span className="font-mono text-[10px] text-[#CCC3D8] tabular-nums">45m</span>
        </div>
      </div>
    </div>
  );
}
