// The Live start screen. Sizes are in units of the 1168 px wide design, so it keeps its proportions on any phone.
import { Link } from "react-router-dom";
import {
  AlertTriangle, ArrowLeft, BarChart3, Briefcase, ChevronRight, ClipboardCheck, FileText, Mic, Play, Repeat, Users,
} from "lucide-react";
import { SCENARIOS } from "@/lib/coach";

const u = (n) => `calc(var(--u) * ${n})`;
const box = (x, y, w, h) => ({ position: "absolute", left: u(x), top: u(y), width: u(w), height: u(h) });

const CARDS = [
  { key: "meeting", icon: Users, tag: "Social", at: [72, 68, 316, 150], turn: 8, bg: "#EFEAFB", dot: "#fff", ink: "#8B6CF0" },
  { key: "loan", icon: FileText, tag: "Financial", at: [782, 62, 320, 148], turn: -8, bg: "#FBD5D4", dot: "linear-gradient(135deg,#8FC0F5,#8E7BF0)", ink: "#fff" },
  { key: "enquiry", icon: ClipboardCheck, tag: "Formal", at: [24, 320, 302, 148], turn: 2, bg: "#D3EEE7", dot: "#7CCFB4", ink: "#fff" },
  { key: "interview", icon: Briefcase, tag: "Career", at: [852, 322, 296, 146], turn: -2, bg: "#fff", dot: "#fff", ink: "#3BAF87" },
  { key: "presentation", icon: BarChart3, tag: "Public speaking", at: [66, 572, 354, 146], turn: -6, bg: "#fff", dot: "#fff", ink: "#4C9DB0" },
  { key: "police", icon: AlertTriangle, tag: "Compliance & Safety", at: [760, 576, 354, 152], turn: 6, bg: "#C6DBF8", dot: "#86CDB8", ink: "#fff" },
];

// A thin, fading sound wave. color(i, t) picks each bar's colour.
function Fine({ n, color, style }) {
  return (
    <div aria-hidden="true" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", pointerEvents: "none", ...style }}>
      {Array.from({ length: n }, (_, i) => {
        const t = i / (n - 1);
        const h = 0.04 + Math.pow(Math.sin(Math.PI * t), 1.5) * (0.25 + 0.75 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.53)));
        return <span key={i} style={{ width: u(5), height: `${Math.min(1, h) * 100}%`, borderRadius: u(5), background: color(i, t), opacity: 0.35 + 0.65 * Math.sin(Math.PI * t) }} />;
      })}
    </div>
  );
}

const rainbow = (i, t) => (t < 0.62 ? "#8C86E6" : t < 0.82 ? "#F4A58C" : "#8FCBB4");

export default function LiveStart({ active, onPick, onSetup, setupOpen, error }) {
  return (
    <div style={{ "--u": "calc(min(100vw, 448px) / 1168)", position: "relative", height: u(2095), color: "#1B2150", fontFamily: "'Plus Jakarta Sans', Inter, system-ui, sans-serif" }}>
      <Link to="/" style={{ ...box(68, 94, 260, 56), display: "flex", alignItems: "center", gap: u(30), fontSize: u(40), fontWeight: 700 }}>
        <span style={{ width: u(56), height: u(56), borderRadius: "50%", background: "linear-gradient(135deg,#B7A5FA,#7E6EE6)", color: "#fff", display: "grid", placeItems: "center", boxShadow: "0 4px 12px rgba(126,110,230,.4)" }}>
          <ArrowLeft style={{ width: u(32), height: u(32) }} />
        </span>
        Home
      </Link>
      <Link to="/practice" style={{ ...box(722, 80, 383, 84), display: "flex", alignItems: "center", justifyContent: "center", gap: u(20), fontSize: u(36), fontWeight: 700, borderRadius: u(50), border: "1px solid #B9ADEB", background: "rgba(255,255,255,.7)" }}>
        <Repeat style={{ width: u(40), height: u(40) }} /> Practise instead
      </Link>

      <h1 style={{ position: "absolute", left: u(66), top: u(202), fontSize: u(141), lineHeight: u(133), fontWeight: 800, letterSpacing: "-0.02em", whiteSpace: "nowrap" }}>
        Live<br />Side<span style={{ background: "linear-gradient(150deg,#1B2150 35%,#9FB3D9 50%,#1B2150 66%)", WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>K</span>ick
      </h1>
      <Fine n={38} color={rainbow} style={box(728, 318, 372, 148)} />

      <p style={{ ...box(70, 488, 436, 50), display: "flex", alignItems: "center", justifyContent: "center", gap: u(14), border: "1px solid #D9D3EE", borderRadius: u(30), background: "rgba(255,255,255,.7)", fontSize: u(27), fontWeight: 700, letterSpacing: "0.04em", color: "#45409A", whiteSpace: "nowrap" }}>
        <span style={{ width: u(16), height: u(16), borderRadius: "50%", background: "#5FD6A6" }} /> LIVE COACHING • AI AUDIO
      </p>
      <p style={{ position: "absolute", left: u(70), top: u(558), fontSize: u(34), lineHeight: u(45), color: "#77809A" }}>
        Put your earbuds in, tap a situation,<br />then say "hi".
      </p>
      {error && <p role="alert" style={{ position: "absolute", left: u(70), right: u(70), top: u(652), zIndex: 5, padding: u(20), borderRadius: u(30), background: "#FEECEC", color: "#B91C1C", fontSize: u(32) }}>{error}</p>}

      {/* Orbit rings, orb and dots */}
      <div aria-hidden="true">
        <span style={{ ...box(205, 623, 760, 760), borderRadius: "50%", border: "1px solid #D5D0EE" }} />
        <span style={{ ...box(285, 703, 600, 600), borderRadius: "50%", border: `${u(8)} solid rgba(255,255,255,.8)`, boxShadow: "0 0 30px rgba(167,139,250,.35)" }} />
        <span style={{ ...box(335, 748, 500, 505), borderRadius: "50%", background: "radial-gradient(circle at 34% 24%,rgba(255,255,255,.85),transparent 24%),radial-gradient(circle at 88% 52%,#FBBBA6,transparent 45%),radial-gradient(circle at 72% 22%,#E7A6E6,transparent 48%),radial-gradient(circle at 52% 92%,#A8E6D2,transparent 45%),radial-gradient(circle at 30% 42%,#A590F6,#A9BDF6 72%,#D7E4FB)", boxShadow: `inset 0 0 ${u(50)} rgba(255,255,255,.9), 0 0 ${u(110)} rgba(150,130,245,.55)` }} />
        <span style={{ ...box(440, 1340, 300, 40), borderRadius: "50%", background: "#A9B4F0", opacity: 0.35, filter: "blur(8px)" }} />
        <span style={{ ...box(368, 686, 20, 20), borderRadius: "50%", background: "#6FDDB0" }} />
        <span style={{ ...box(780, 682, 20, 20), borderRadius: "50%", border: "2px solid #F3B5B5", background: "#fff" }} />
        <span style={{ ...box(212, 878, 12, 12), borderRadius: "50%", background: "#A78BFA" }} />
        <span style={{ position: "absolute", left: u(755), top: u(560), fontSize: u(40), color: "#C4B2F5" }}>✦</span>
        <span style={{ position: "absolute", left: u(15), top: u(1155), fontSize: u(54), color: "#C4B2F5" }}>✦</span>
      </div>
      <Fine n={54} color={() => "#fff"} style={box(345, 908, 480, 190)} />

      {CARDS.map(({ key, icon: Icon, tag, at: [x, y, w, h], turn, bg, dot, ink }) => (
        <button key={key} onClick={() => onPick(key)} className="active:opacity-70"
          style={{ ...box(x, y + 640, w, h), transform: `rotate(${turn}deg)`, background: bg, borderRadius: u(52), border: "1px solid rgba(255,255,255,.9)", boxShadow: "0 10px 24px rgba(90,80,170,.18)", display: "flex", alignItems: "center", gap: u(14), padding: `0 ${u(6)} 0 ${u(14)}`, textAlign: "left" }}>
          <span style={{ width: u(72), height: u(72), flexShrink: 0, borderRadius: "50%", background: dot, color: ink, display: "grid", placeItems: "center", boxShadow: "0 4px 12px rgba(90,80,170,.22)", border: `${u(5)} solid rgba(255,255,255,.85)` }}>
            <Icon style={{ width: u(40), height: u(40) }} />
          </span>
          <span style={{ minWidth: 0, flex: 1 }}>
            <span style={{ display: "block", width: "min-content", fontSize: u(key === "enquiry" ? 25 : 28), lineHeight: u(33), fontWeight: 700 }}>{SCENARIOS[key].label}</span>
            <span style={{ display: "block", marginTop: u(8), fontSize: u(key === "police" ? 15.8 : 17.5), color: "#474D73", whiteSpace: "nowrap" }}>
              <span style={{ textTransform: "uppercase" }}>{tag}</span> • {active === key ? <>Active coach <span style={{ color: "#3ECF8E" }}>●</span></> : "Ready"}
            </span>
          </span>
          <Fine n={5} color={() => "#A99BE8"} style={{ position: "absolute", right: u(20), top: u(34), width: u(28), height: u(30) }} />
        </button>
      ))}

      <p style={{ position: "absolute", left: 0, right: 0, top: u(1404), textAlign: "center", fontSize: u(32), color: "#2E3670" }}>
        <span style={{ display: "inline-block", width: u(20), height: u(20), borderRadius: "50%", background: "#5FD6A6", marginRight: u(18), boxShadow: "0 0 10px #5FD6A6" }} />
        <strong>Ready</strong> • when you are
      </p>
      <Fine n={30} color={rainbow} style={box(462, 1448, 250, 36)} />

      <Link to="/mictest" style={{ ...box(67, 1515, 1038, 166), display: "flex", alignItems: "center", gap: u(36), padding: `0 ${u(30)} 0 ${u(36)}`, borderRadius: u(48), color: "#fff", background: "linear-gradient(90deg,#AC9CEC,#E9A9CE 45%,#9FCBF2)", border: "1px solid rgba(255,255,255,.8)", boxShadow: "0 10px 26px rgba(150,130,220,.35)" }}>
        <span style={{ width: u(108), height: u(108), flexShrink: 0, borderRadius: "50%", background: "#fff", color: "#8E7BE6", display: "grid", placeItems: "center", boxShadow: `0 0 0 ${u(8)} rgba(255,255,255,.35)` }}>
          <Mic style={{ width: u(56), height: u(56) }} />
        </span>
        <span style={{ whiteSpace: "nowrap" }}>
          <span style={{ display: "block", fontSize: u(42), fontWeight: 700 }}>Test earphone mic</span>
          <span style={{ display: "block", fontSize: u(29), opacity: 0.9 }}>phone locked • ready to listen</span>
        </span>
        <Fine n={30} color={() => "#fff"} style={{ flex: 1, height: u(96) }} />
        <ChevronRight style={{ width: u(50), height: u(50), flexShrink: 0 }} />
      </Link>

      <p style={{ ...box(67, 1728, 1038, 86), display: "flex", alignItems: "center", gap: u(20), padding: `0 ${u(30)}`, borderRadius: u(26), border: "1px solid #F6D3A6", background: "#FDF1E2", fontSize: u(31), color: "#2E3458", whiteSpace: "nowrap" }}>
        <AlertTriangle style={{ width: u(44), height: u(44), flexShrink: 0, color: "#fff", fill: "#F59E42" }} />
        At roadblocks, use it only when parked and answer truthfully.
      </p>

      <button onClick={onSetup} aria-expanded={setupOpen}
        style={{ ...box(157, 1850, 860, 134), display: "flex", alignItems: "center", justifyContent: "center", gap: u(30), borderRadius: u(70), color: "#fff", fontSize: u(50), fontWeight: 700, background: "linear-gradient(90deg,#FF8F8F,#DF93D2 52%,#A292EE)", border: "1px solid rgba(255,255,255,.8)", boxShadow: "0 12px 30px rgba(190,130,210,.4)" }}>
        <span style={{ width: u(78), height: u(78), borderRadius: "50%", background: "rgba(255,255,255,.28)", display: "grid", placeItems: "center" }}>
          <Play style={{ width: u(34), height: u(34), fill: "#fff" }} />
        </span>
        Set up
      </button>

      <p style={{ position: "absolute", left: 0, right: 0, top: u(2020), display: "flex", justifyContent: "center", alignItems: "center", gap: u(14), fontSize: u(30), color: "#8D89C0", whiteSpace: "nowrap" }}>
        <Fine n={6} color={() => "#B6A6E8"} style={{ width: u(36), height: u(30) }} />
        Audio Sidekick • Interactive Coaching Protocol
        <Fine n={6} color={() => "#E8A9C8"} style={{ width: u(36), height: u(30) }} />
      </p>
    </div>
  );
}
