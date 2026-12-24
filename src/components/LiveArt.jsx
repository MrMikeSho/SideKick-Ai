// Decorations for the Live SideKick screens.
const COLORS = ["#A78BFA", "#8B7CF6", "#C4A0F5", "#F5A3C0", "#FB9E86", "#FDBA8C", "#86D9B5", "#8CC8F0"];

// A fixed, pleasant wave shape.
const SHAPE = Array.from({ length: 40 }, (_, i) =>
  0.15 + 0.85 * Math.abs(Math.sin(i * 0.9) * Math.sin((i + 3) * 0.23)));

export function Wave({ levels = SHAPE, white = false, className = "" }) {
  return (
    <div aria-hidden="true" className={`flex items-center justify-between ${className}`}>
      {levels.map((v, i) => (
        <span key={i} className="w-[3px] rounded-full transition-[height] duration-100"
          style={{ height: `${Math.max(6, Math.min(1, v) * 100)}%`, background: white ? "#fff" : COLORS[Math.floor((i / levels.length) * COLORS.length)] }} />
      ))}
    </div>
  );
}

// Soft background that runs the full height of the page.
export function Blobs() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden bg-[#F8F8FC]">
      <span className="absolute -left-28 -top-24 h-64 w-64 rounded-full bg-[#E4E0FB] opacity-60 blur-3xl" />
      <span className="absolute -right-24 top-44 h-64 w-64 rounded-full bg-[#E3D8FA] opacity-60 blur-3xl" />
      <span className="absolute -left-28 top-80 h-72 w-72 rounded-full bg-[#D5CBF7] opacity-60 blur-3xl" />
      <span className="absolute -right-24 top-[28rem] h-64 w-64 rounded-full bg-[#FBD9DF] opacity-50 blur-3xl" />
      <svg viewBox="0 0 390 700" preserveAspectRatio="xMidYMin slice" className="absolute inset-x-0 top-0 h-[700px] w-full" fill="none" stroke="#C9C2EE" strokeOpacity="0.45">
        {[0, 1, 2, 3, 4].map((i) => (
          <g key={i}>
            <path d={`M400 ${150 + i * 13} C330 ${160 + i * 13} 310 ${210 + i * 13} 270 ${280 + i * 13}`} />
            <path d={`M-10 ${420 + i * 11} C40 ${430 + i * 11} 30 ${490 + i * 11} 100 ${520 + i * 11}`} />
          </g>
        ))}
      </svg>
    </div>
  );
}

export function Earbuds({ className = "" }) {
  const bud = (
    <g>
      <rect x="12" y="24" width="12" height="42" rx="6" fill="#fff" stroke="#D9D3EE" />
      <circle cx="22" cy="22" r="19" fill="#fff" stroke="#D9D3EE" />
      <ellipse cx="29" cy="18" rx="5" ry="8" fill="#2A2650" transform="rotate(35 29 18)" />
      <rect x="15" y="58" width="6" height="6" rx="3" fill="#B7AEDD" />
    </g>
  );
  return (
    <svg viewBox="0 0 120 100" aria-hidden="true" className={className}>
      <path d="M14 22 Q2 42 14 62 M24 30 Q17 42 24 54" fill="none" stroke="#A78BFA" strokeWidth="4" strokeLinecap="round" />
      <path d="M106 36 Q118 56 106 76 M96 44 Q103 56 96 68" fill="none" stroke="#86D9B5" strokeWidth="4" strokeLinecap="round" />
      <g transform="translate(30 4) rotate(-16 22 40)">{bud}</g>
      <g transform="translate(62 30) rotate(14 22 40)">{bud}</g>
    </svg>
  );
}
