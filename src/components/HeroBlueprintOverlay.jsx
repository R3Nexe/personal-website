// Home-only decorative "blueprint" accents that extend the HudChrome HUD
// language into the hero/About negative space. Purely visual — aria-hidden,
// pointer-events-none, and hidden below lg (mobile has no room to spare).
const HeroBlueprintOverlay = () => (
  <div
    className="fixed inset-0 z-5 pointer-events-none overflow-hidden hidden lg:block"
    aria-hidden="true"
  >
    <svg
      className="hidden lg:block absolute inset-0 h-full w-full pointer-events-none"
      viewBox="0 0 1440 900"
      preserveAspectRatio="xMidYMid slice"
      fill="none"
      aria-hidden="true"
    >
      <g stroke="rgba(154,112,245,0.08)" strokeWidth="1">
        <path d="M 160 40 A 620 620 0 0 0 160 860" />
        <path d="M 1280 40 A 620 620 0 0 1 1280 860" />
        <path d="M 120 120 A 760 760 0 0 0 120 780" strokeDasharray="2 10" />
        <path d="M 1320 120 A 760 760 0 0 1 1320 780" strokeDasharray="2 10" />
        <line x1="45" y1="450" x2="65" y2="450" />
        <line x1="1375" y1="450" x2="1395" y2="450" />
        <line x1="160" y1="32" x2="160" y2="48" />
        <line x1="1280" y1="852" x2="1280" y2="868" />
      </g>
    </svg>

    {/* Vertical guide line, left margin */}
    <div className="absolute left-[80px] top-0 bottom-0 w-[1px] bg-bright-purple/10">
      <span className="absolute top-[120px] -left-1 w-2 h-[1px] bg-bright-purple/40" />
      <span className="absolute bottom-[120px] -left-1 w-2 h-[1px] bg-bright-purple/40" />
      <span className="absolute top-[140px] left-3 font-mono text-[10px] uppercase tracking-widest text-bright-purple/30">
        X:0080
      </span>
    </div>

    {/* Horizontal guide line, upper margin */}
    <div className="absolute top-[160px] left-0 right-0 h-[1px] bg-bright-purple/5">
      <span className="absolute left-10 top-3 font-mono text-[10px] uppercase tracking-widest text-bright-purple/30">
        Y:0160 // LAT_REF
      </span>
    </div>

    {/* Measurement tick, lower-right margin */}
    <div className="absolute right-[120px] bottom-[100px] flex items-center gap-2">
      <span className="font-mono text-[10px] text-bright-purple/20">MEAS_0412.PX</span>
      <div className="w-12 h-[1px] bg-bright-purple/15" />
    </div>

    {/* Lower-viewport corner accent — fixed like the rest of HudChrome, so it
        frames the initial hero view rather than tracking scroll position */}
    <div className="absolute left-1/2 -translate-x-1/2 top-[95dvh] w-12 h-12 border-l border-t border-bright-purple/20 opacity-40" />

    {/* Side coordinate labels */}
    <div className="absolute right-8 top-1/2 -translate-y-1/2 flex flex-col gap-20">
      <div className="font-mono text-[10px] text-bright-purple/20 rotate-90 origin-right">
        SECT_REF_H0
      </div>
      <div className="font-mono text-[10px] text-bright-purple/20 rotate-90 origin-right">
        SECT_REF_A1
      </div>
    </div>
  </div>
);

export default HeroBlueprintOverlay;
