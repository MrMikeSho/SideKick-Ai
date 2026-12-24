import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ChevronRight, Ear, MessageCircle, Sparkles, Square } from "lucide-react";
import { Blobs, Earbuds, Wave } from "@/components/LiveArt";
import LiveStart from "@/components/LiveStart";
import { SCENARIOS, MODEL, systemPrompt, getFeedback } from "@/lib/coach";
import { MODES, SideKick, load, save } from "@/lib/native";

const PHASES = { connecting: "Connecting", listening: "Listening", thinking: "Thinking", speaking: "Speaking" };

const card = "rounded-3xl bg-white/80 shadow-[0_8px_30px_rgba(120,100,200,0.14)]";
const field = "mt-1 w-full rounded-xl border border-[#D9D3EE] bg-white p-3";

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
      <div className="relative isolate min-h-screen">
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
      </div>
    );
  }

  return (
    <div className="relative isolate min-h-screen overflow-hidden">
      <Blobs />
      <main className="mx-auto max-w-md text-[#1B1F52]">
        <LiveStart active={scenario} onPick={begin} error={error} setupOpen={setup}
          onSetup={() => (setup ? setSetup(false) : openSetup())} />
        <div className="flex flex-col gap-4 px-4 pb-6">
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

      <div ref={setupRef} />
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
        </div>
      </main>
    </div>
  );
}
