import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { SCENARIOS, MODEL, systemPrompt, getFeedback } from "@/lib/coach";
import { MODES, SideKick, load, save } from "@/lib/native";

const PHASES = { connecting: "Connecting your earbuds…", listening: "Listening…", thinking: "Thinking…", speaking: "Speaking in your ear…" };
const field = "mt-1 w-full rounded-xl border border-[#2B2820]/20 bg-white p-3";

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
  const [problem, setProblem] = useState("");
  const [feedback, setFeedback] = useState("");

  // The service keeps going when the screen is locked; this only mirrors it.
  useEffect(() => {
    const read = () => SideKick.status().then(setStatus).catch(() => {});
    read();
    const timer = setInterval(read, 400);
    return () => clearInterval(timer);
  }, []);

  const run = async (action) => {
    setProblem("");
    try {
      await action();
    } catch (e) {
      setProblem(e.message);
    }
  };

  const begin = (key) => run(async () => {
    setScenario(key);
    setFeedback("");
    setStatus(await SideKick.start({
      mode: "live", source, apiKey, model: MODEL,
      system: systemPrompt({ scenario: key, about, style }),
      search: search === "on", nudge: nudge === "on",
    }));
  });

  const turns = parse(status.turns);
  const last = turns[turns.length - 1];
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

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col gap-5 px-6 py-8">
      <div className="flex justify-between text-sm font-medium text-[#5A7A42]">
        <Link to="/">← Home</Link>
        <Link to="/practice">Practise instead</Link>
      </div>
      <h1 className="font-heading text-3xl font-bold">Live SideKick</h1>
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}

      {status.running ? (
        <>
          <p className="font-semibold">{SCENARIOS[scenario].label}. You can lock your phone now.</p>
          <div aria-live="polite" className="rounded-3xl bg-white/70 p-6">
            <p className="text-sm font-semibold text-[#5A7A42]">{PHASES[status.phase] || "Starting…"}</p>
            <div className="mt-2 h-2 rounded-full bg-[#2B2820]/10">
              <div className="h-2 rounded-full bg-[#6B8A52]" style={{ width: `${Math.min(100, Math.sqrt(status.level || 0) * 200)}%` }} />
            </div>
            {last?.heard && <p className="mt-3 text-sm text-[#6B6555]">Heard: {last.heard}</p>}
            <p className="mt-2 font-heading text-2xl font-bold">{last ? last.reply : 'Say "hi".'}</p>
            {last && <p className="mt-2 text-xs text-[#6B6555]">Answered in {(last.ms / 1000).toFixed(1)} s</p>}
          </div>
          <button onClick={() => run(() => SideKick.stuck())} className="rounded-full border border-[#2B2820]/20 px-6 py-3 font-semibold">I'm out of words</button>
          <button onClick={() => run(async () => setStatus(await SideKick.stop()))} className="rounded-full bg-red-600 px-6 py-4 font-bold text-white">Stop</button>
        </>
      ) : (
        <>
          <p className="text-[#6B6555]">Put an earbud in, tap the situation, wait for "Ready", then say "hi".</p>
          <div className="grid grid-cols-2 gap-3">
            {Object.entries(SCENARIOS).map(([k, s]) => (
              <button key={k} disabled={!apiKey} onClick={() => begin(k)}
                className="rounded-3xl bg-[#6B8A52] px-3 py-7 font-bold text-white disabled:opacity-40">
                {s.label}
              </button>
            ))}
          </div>
          <p className="text-xs text-[#6B6555]">At roadblocks, use it only when parked and answer truthfully.</p>

          {turns.length > 0 && (
            <section className="rounded-2xl bg-white/60 p-4">
              <h2 className="font-semibold">Last conversation</h2>
              {turns.map((t, i) => <p key={i} className="mt-2 text-sm">{t.heard && <span className="text-[#6B6555]">{t.heard} → </span>}<strong>{t.reply}</strong></p>)}
              <button onClick={review} disabled={!apiKey} className="mt-3 text-sm font-semibold text-[#5A7A42]">How did I do?</button>
              {feedback && <p className="mt-2 whitespace-pre-wrap text-sm">{feedback}</p>}
            </section>
          )}

          <details open={!apiKey} className="rounded-2xl bg-white/60 p-4">
            <summary className="font-semibold">Set up</summary>
            <label className="mt-3 block text-sm font-medium">AI key
              <input type="password" value={apiKey} autoComplete="off" onChange={(e) => setApiKey(e.target.value.trim())} className={field} />
            </label>
            <label className="mt-3 block text-sm font-medium">About me (optional, only true facts)
              <textarea rows={4} value={about} placeholder="My name, work, business, experience..." onChange={(e) => setAbout(e.target.value)} className={field} />
            </label>
            <label className="mt-3 block text-sm font-medium">What you hear
              <select value={style} onChange={(e) => setStyle(e.target.value)} className={field}>
                <option value="sentence">Full sentence</option>
                <option value="hint">Short hint</option>
              </select>
            </label>
            <label className="mt-3 block text-sm font-medium">Recording mode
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
            <button onClick={() => run(() => SideKick.openSettings())} className="mt-3 text-sm font-semibold text-[#5A7A42]">Phone settings (set Battery to Unrestricted)</button>
            <p className="mt-2 text-xs text-[#6B6555]">Your key and facts are saved on this phone. While SideKick runs, what the mic hears and these facts are sent to the AI service.</p>
          </details>
          <Link to="/mictest" className="rounded-full border border-[#6B8A52] px-6 py-3 text-center font-semibold text-[#5A7A42]">Test earphone mic</Link>
          {status.diag && (
            <details className="rounded-2xl bg-white/60 p-4">
              <summary className="font-semibold">Diagnostic</summary>
              <pre className="mt-2 select-text whitespace-pre-wrap text-xs">{status.diag}</pre>
            </details>
          )}
        </>
      )}
    </main>
  );
}
