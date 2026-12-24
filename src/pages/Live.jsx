import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertTriangle, ArrowLeft, BarChart3, Briefcase, ChevronRight, ClipboardCheck, Ear, FileText,
  MessageCircle, Mic, Repeat, Settings2, Sparkles, Square, Users,
} from "lucide-react";
import { Blobs, Earbuds, Wave } from "@/components/LiveArt";
import { SCENARIOS, MODEL, systemPrompt, getFeedback } from "@/lib/coach";
import { MODES, SideKick, load, save } from "@/lib/native";

const PHASES = { connecting: "Connecting", listening: "Listening", thinking: "Thinking", speaking: "Speaking" };

// Look and position of each situation around the orb.
const CARDS = [
  { key: "meeting", icon: Users, tag: "Social", bg: "bg-[#F1EBFD]", ink: "text-[#8B6CF0]", place: "left-0 top-2 rotate-[5deg]" },
  { key: "loan", icon: FileText, tag: "Financial", bg: "bg-[#FCDAD6]", ink: "text-[#6C7BEF]", place: "right-0 top-0 -rotate-[6deg]" },
  { key: "enquiry", icon: ClipboardCheck, tag: "Formal", bg: "bg-[#D5F0E7]", ink: "text-[#2F9E78]", place: "left-0 top-[124px]" },
  { key: "interview", icon: Briefcase, tag: "Career", bg: "bg-white", ink: "text-[#2F9E78]", place: "right-0 top-[124px]" },
  { key: "presentation", icon: BarChart3, tag: "Public speaking", bg: "bg-white", ink: "text-[#4C8FA8]", place: "left-0 top-[246px] -rotate-[5deg]" },
  { key: "police", icon: AlertTriangle, tag: "Safety", bg: "bg-[#CFE0FB]", ink: "text-[#2F9E78]", place: "right-0 top-[246px] rotate-[5deg]" },
];

const card = "rounded-3xl bg-white/80 shadow-[0_8px_30px_rgba(120,100,200,0.14)]";
const field = "mt-1 w-full rounded-xl border border-[#D9D3EE] bg-white p-3";
const grad = "bg-gradient-to-r from-[#FF8E92] via-[#D894E0] to-[#9B8CF0]";

// Saved on the phone, so it is still there next time.
function useSaved(key, fallback) {
  const [value, setValue] = useState(() => load(key) || fallback);
  return [value, (v) => { setValue(v); save(key, v); }];
}

function parse(json) {
  try { return JSON.parse(json || "[]"); } catch { return []; }
}

export default function Live() {
  const [apiKey, setApiKey] = useSaved("sk_key", "");
  const [about, setAbout] = useSaved("sk_about", "");
  const [scenario, setScenario] = useSaved("sk_scenario", "meeting");
  const [style, setStyle] = useSaved("sk_style", "sentence");
  const [source, setSource] = useSaved("sk_source", "call");
  const [search, setSearch] = useSaved("sk_search", "off");
  const [nudge, setNudge] = useSaved("sk_nudge", "on");
  const [status, setStatus] = useState({ running: false });
  const [levels, setLevels] = useState(() => Array(40).fill(0));
  const [setup, setSetup] = useState(() => !load("sk_key"));
  const [problem, setProblem] = useState("");
  const [feedback, setFeedback] = useState("");
  const setupRef = useRef(null);
  const endRef = useRef(null);

  // The service keeps going when the screen is locked; this only mirrors it.
  useEffect(() => {
    const read = () => SideKick.status().then((s) => {
      setStatus(s);
      if (s.running) setLevels((l) => [...l.slice(1), Math.sqrt(s.level || 0) * 1.6]);
    }).catch(() => {});
    read();
    const timer = setInterval(read, 150);
    return () => clearInterval(timer);
  }, []);

  const turns = parse(status.turns);
  useEffect(() => {
    if (status.running && turns.length) endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [status.running, turns.length]);

  const run = async (action) => {
    setProblem("");
    try {
      await action();
    } catch (e) {
      setProblem(e.message);
    }
  };

  const openSetup = () => {
    setSetup(true);
    setTimeout(() => setupRef.current?.scrollIntoView({ behavior: "smooth" }), 50);
  };

  const begin = (key) => {
    setScenario(key);
    if (!apiKey) {
      setProblem("Add your AI key under Set up first.");
      openSetup();
      return;
    }
    run(async () => {
      setFeedback("");
      setSetup(false);
      setLevels(Array(40).fill(0));
      setStatus(await SideKick.start({
        mode: "live", source, apiKey, model: MODEL,
        system: systemPrompt({ scenario: key, about, style }),
        search: search === "on", nudge: nudge === "on",
      }));
      window.scrollTo(0, 0);
    });
  };

  const review = () => run(async () => {
    setFeedback("Thinking…");
    try {
      setFeedback(await getFeedback({ apiKey, scenario, turns }));
    } catch (e) {
      setFeedback("");
      throw e;
    }
  });
  const error = problem || status.error;
  const alert = error && <p role="alert" className="rounded-2xl bg-red-50 p-3 text-sm text-red-700">{error}</p>;

  if (status.running) {
    return (
      <main className="mx-auto flex min-h-screen max-w-md flex-col gap-4 px-4 pb-28 pt-6 text-[#1B1F52]">
        <Blobs />
        <header className="flex items-center justify-between">
          <Link to="/" aria-label="Home" className={`${card} p-3 text-[#6C5CE7]`}><ArrowLeft className="h-5 w-5" /></Link>
          <h1 className="text-xl font-extrabold"><span className="text-[#7C5CF0]">Live</span> SideKick</h1>
          <span className="w-11" />
        </header>
        {alert}

        <section className={`${card} p-5`}>
          <div className="flex items-start justify-between">
            <div>
              <span className="rounded-full bg-[#FF6B7A] px-3 py-1 text-xs font-bold text-white">● LIVE</span>
              <p aria-live="polite" className="mt-3 text-3xl font-extrabold">{PHASES[status.phase] || "Starting"}…</p>
              <p className="mt-1 text-sm text-[#6B6A94]">You can lock your phone now.</p>
            </div>
            <Earbuds className="h-24 w-28 shrink-0" />
          </div>
          <Wave levels={levels} className="mt-3 h-24" />
          <div className="mt-4 flex flex-wrap justify-between gap-2 text-xs font-semibold">
            <span className="rounded-full bg-[#F1EBFD] px-3 py-2">{SCENARIOS[scenario].label}</span>
            {status.mic && <span className="rounded-full bg-[#E3F6EE] px-3 py-2">Mic: {status.mic}</span>}
          </div>
        </section>

        <p className="text-xs font-bold tracking-widest text-[#8B7CC8]">CONVERSATION</p>
        {!turns.length && <p className={`${card} self-end p-4 text-lg font-semibold`}>Say "hi".</p>}
        {turns.map((t, i) => (
          <div key={i} className="flex flex-col gap-2">
            {t.heard && (
              <div className="flex max-w-[85%] items-start gap-2">
                <span className="rounded-full bg-[#D5F0E7] p-2 text-[#2F9E78]"><Ear aria-label="Heard" className="h-5 w-5" /></span>
                <p className={`${card} px-4 py-3`}>{t.heard}</p>
              </div>
            )}
            <div className="ml-auto max-w-[90%] rounded-3xl bg-gradient-to-r from-[#F6DCF4] to-[#D6DEFC] px-4 py-3 shadow-sm">
              <p className="text-xs font-bold text-[#7C5CF0]">SAY THIS · {(t.ms / 1000).toFixed(1)} s</p>
              <p className={i === turns.length - 1 ? "text-xl font-bold" : ""}>{t.reply}</p>
            </div>
          </div>
        ))}
        <button onClick={() => run(() => SideKick.stuck())} className={`${card} flex items-center gap-3 p-4 text-left font-bold`}>
          <MessageCircle className="h-6 w-6 text-[#F27A9B]" /> I'm out of words
          <ChevronRight className="ml-auto h-5 w-5 text-[#8B7CC8]" />
        </button>
        <div ref={endRef} className="scroll-mb-28" />

        <div className="fixed inset-x-0 bottom-0 bg-gradient-to-t from-[#F8F6FD] px-10 pb-5 pt-6">
          <button onClick={() => run(async () => setStatus(await SideKick.stop()))}
            className="mx-auto flex w-full max-w-xs items-center justify-center gap-3 rounded-full bg-gradient-to-r from-[#FF6B7A] to-[#FF4D7D] py-4 text-xl font-bold text-white shadow-lg">
            <Square className="h-5 w-5 fill-white" /> Stop
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col gap-4 px-4 py-6 text-[#1B1F52]">
      <Blobs />
      <header className="flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3 font-bold">
          <span className="rounded-full bg-gradient-to-br from-[#B7A5FA] to-[#8473E8] p-2 text-white"><ArrowLeft className="h-5 w-5" /></span>
          Home
        </Link>
        <Link to="/practice" className="flex items-center gap-2 rounded-full border border-[#C9BEF5] bg-white/70 px-4 py-2 text-sm font-bold">
          <Repeat className="h-4 w-4" /> Practise instead
        </Link>
      </header>

      <div>
        <div className="flex items-end justify-between gap-3">
          <h1 className="text-5xl font-extrabold leading-[1.02] tracking-tight">Live<br />SideKick</h1>
          <Wave className="mb-2 h-14 w-28" />
        </div>
        <p className="mt-3 inline-block rounded-full border border-[#D9D3EE] bg-white/70 px-3 py-1 text-xs font-bold tracking-wide text-[#4B3FA0]">
          <span className="text-[#3ECF8E]">●</span> LIVE COACHING • AI AUDIO
        </p>
        <p className="mt-2 text-[#6B6A94]">Put your earbuds in, tap a situation, wait for "Ready", then say "hi".</p>
      </div>
      {alert}

      <div className="relative h-[336px]">
        <div aria-hidden="true" className="absolute left-1/2 top-[168px] h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#D9D3EE]" />
        <div aria-hidden="true" className="absolute left-1/2 top-[168px] flex h-56 w-56 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-gradient-to-br from-[#B79CF8] via-[#A9B8F5] to-[#A8E6D2] shadow-[0_0_60px_rgba(167,139,250,0.55)]">
          <Wave white className="h-20 w-48 opacity-80" />
        </div>
        {CARDS.map(({ key, icon: Icon, tag, bg, ink, place }) => (
          <button key={key} onClick={() => begin(key)}
            className={`absolute flex min-h-[76px] w-[44%] items-center gap-2 rounded-3xl p-2 text-left shadow-[0_8px_24px_rgba(90,80,170,0.18)] active:scale-95 ${bg} ${place}`}>
            <span className={`rounded-full bg-white p-2 shadow ${ink}`}><Icon className="h-5 w-5" /></span>
            <span className="min-w-0">
              <span className="block text-sm font-bold leading-tight">{SCENARIOS[key].label}</span>
              <span className="block text-[10px] uppercase text-[#4F5378]">
                {tag}{scenario === key && <span aria-hidden="true" className="text-[#3ECF8E]"> ●</span>}
              </span>
            </span>
          </button>
        ))}
      </div>

      <p className="text-center text-sm font-semibold"><span className="text-[#3ECF8E]">●</span> Ready when you are</p>

      <Link to="/mictest" className="flex items-center gap-3 rounded-3xl bg-gradient-to-r from-[#A99AF2] via-[#E7A3D3] to-[#9CCBF5] p-4 text-white shadow-lg">
        <span className="rounded-full bg-white p-3 text-[#8473E8]"><Mic className="h-6 w-6" /></span>
        <span>
          <span className="block text-lg font-bold">Test earphone mic</span>
          <span className="block text-xs">works with your phone locked</span>
        </span>
        <ChevronRight className="ml-auto h-6 w-6" />
      </Link>

      <p className="flex items-center gap-3 rounded-2xl border border-[#F8D9A8] bg-[#FFF3E0] p-3 text-sm">
        <AlertTriangle className="h-5 w-5 shrink-0 text-[#F59E0B]" /> At roadblocks, use it only when parked and answer truthfully.
      </p>

      {turns.length > 0 && (
        <section className={`${card} p-4`}>
          <h2 className="font-bold">Last conversation</h2>
          {turns.map((t, i) => <p key={i} className="mt-2 text-sm">{t.heard && <span className="text-[#6B6A94]">{t.heard} → </span>}<strong>{t.reply}</strong></p>)}
          <button onClick={review} disabled={!apiKey} className="mt-3 flex items-center gap-2 text-sm font-bold text-[#7C5CF0]">
            <Sparkles className="h-4 w-4" /> How did I do?
          </button>
          {feedback && <p className="mt-2 whitespace-pre-wrap text-sm">{feedback}</p>}
        </section>
      )}

      <button ref={setupRef} aria-expanded={setup} onClick={() => (setup ? setSetup(false) : openSetup())}
        className={`flex items-center justify-center gap-3 rounded-full py-4 text-xl font-bold text-white shadow-lg ${grad}`}>
        <Settings2 className="h-6 w-6" /> Set up
      </button>
      {setup && (
        <section className={`${card} p-4`}>
          <label className="block text-sm font-semibold">AI key
            <input type="password" value={apiKey} autoComplete="off" onChange={(e) => setApiKey(e.target.value.trim())} className={field} />
          </label>
          <label className="mt-3 block text-sm font-semibold">About me (optional, only true facts)
            <textarea rows={4} value={about} placeholder="My name, work, business, experience..." onChange={(e) => setAbout(e.target.value)} className={field} />
          </label>
          <label className="mt-3 block text-sm font-semibold">What you hear
            <select value={style} onChange={(e) => setStyle(e.target.value)} className={field}>
              <option value="sentence">Full sentence</option>
              <option value="hint">Short hint</option>
            </select>
          </label>
          <label className="mt-3 block text-sm font-semibold">Recording mode
            <select value={source} onChange={(e) => setSource(e.target.value)} className={field}>
              {Object.entries(MODES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </label>
          <label className="mt-3 flex items-center gap-3 text-sm">
            <input type="checkbox" className="h-5 w-5" checked={nudge === "on"} onChange={(e) => setNudge(e.target.checked ? "on" : "off")} />
            Give me a line after a long silence
          </label>
          <label className="mt-3 flex items-center gap-3 text-sm">
            <input type="checkbox" className="h-5 w-5" checked={search === "on"} onChange={(e) => setSearch(e.target.checked ? "on" : "off")} />
            Google search (slower, may need a paid key)
          </label>
          <button onClick={() => run(() => SideKick.openSettings())} className="mt-3 text-sm font-bold text-[#7C5CF0]">Phone settings (set Battery to Unrestricted)</button>
          <p className="mt-2 text-xs text-[#6B6A94]">Your key and facts are saved on this phone. While SideKick runs, what the mic hears and these facts are sent to the AI service.</p>
        </section>
      )}
      {status.diag && (
        <details className={`${card} p-4`}>
          <summary className="font-bold">Diagnostic</summary>
          <pre className="mt-2 select-text whitespace-pre-wrap text-xs">{status.diag}</pre>
        </details>
      )}
    </main>
  );
}
