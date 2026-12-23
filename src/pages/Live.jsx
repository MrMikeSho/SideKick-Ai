import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { TextToSpeech } from "@capacitor-community/text-to-speech";
import { toWavBase64 } from "@/lib/audio";
import { SCENARIOS, getReply } from "@/lib/coach";

const load = (k) => { try { return localStorage.getItem(k) || ""; } catch { return ""; } };
const save = (k, v) => { try { localStorage.setItem(k, v); } catch { /* storage unavailable */ } };

async function speak(text) {
  try {
    await TextToSpeech.stop();
    await TextToSpeech.speak({ text, lang: "en-US", rate: 1.0 });
  } catch {
    /* the reply is still on screen */
  }
}

export default function Live() {
  const [apiKey, setApiKey] = useState(() => load("sk_key"));
  const [about, setAbout] = useState(() => load("sk_about"));
  const [scenario, setScenario] = useState(null); // set while SideKick is running
  const [state, setState] = useState("idle"); // idle | listening | thinking | speaking
  const [last, setLast] = useState(null);
  const [error, setError] = useState("");
  const session = useRef(0); // changes whenever earlier work should be ignored
  const stream = useRef(null);
  const recorder = useRef(null);
  const request = useRef(null);
  const forced = useRef(null); // "send" or "stuck", set by the buttons
  const wake = useRef(null);

  function end() {
    session.current += 1;
    request.current?.abort();
    if (recorder.current?.state === "recording") recorder.current.stop();
    stream.current?.getTracks().forEach((t) => t.stop());
    stream.current = null;
    wake.current?.release().catch(() => {});
    wake.current = null;
    TextToSpeech.stop().catch(() => {});
  }

  function stop(message = "") {
    end();
    setScenario(null);
    setState("idle");
    setError(message);
  }

  // Never keep the microphone on after leaving the screen or the app.
  useEffect(() => {
    const hidden = () => { if (document.hidden && stream.current) stop("Stopped because the app was closed or the screen went off."); };
    document.addEventListener("visibilitychange", hidden);
    return () => { document.removeEventListener("visibilitychange", hidden); end(); };
  }, []);

  // Records until the speaker pauses. Resolves null if nobody spoke.
  function record(mic, ctx, analyser) {
    return new Promise((resolve, reject) => {
      const chunks = [];
      const rec = new MediaRecorder(mic);
      const samples = new Uint8Array(analyser.fftSize);
      const started = Date.now();
      let lastVoice = 0;
      const timer = setInterval(() => {
        analyser.getByteTimeDomainData(samples);
        const loud = Math.sqrt(samples.reduce((s, v) => s + (v - 128) ** 2, 0) / samples.length);
        const now = Date.now();
        if (loud > 6) lastVoice = now;
        const paused = lastVoice && now - lastVoice > 1200;
        if ((paused || now - started > 20000) && rec.state === "recording") rec.stop();
      }, 100);
      rec.ondataavailable = (e) => chunks.push(e.data);
      rec.onstop = () => {
        clearInterval(timer);
        resolve(lastVoice || forced.current === "send" ? new Blob(chunks, { type: rec.mimeType }) : null);
      };
      recorder.current = rec;
      try { rec.start(); } catch (e) { clearInterval(timer); reject(e); }
    });
  }

  async function run(key, id) {
    const history = [];
    let quiet = 0;
    let ctx;
    try {
      const mic = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
      if (id !== session.current) return mic.getTracks().forEach((t) => t.stop());
      stream.current = mic;
      navigator.wakeLock?.request("screen").then((lock) => { if (id === session.current) wake.current = lock; else lock.release(); }).catch(() => {});
      ctx = new AudioContext();
      await ctx.resume();
      const analyser = ctx.createAnalyser();
      ctx.createMediaStreamSource(mic).connect(analyser);

      while (id === session.current) {
        setState("listening");
        forced.current = null;
        const blob = await record(mic, ctx, analyser);
        if (id !== session.current) break;
        const stuck = forced.current === "stuck";
        if (!blob && !stuck) {
          if (++quiet >= 15) return stop("Stopped after a long silence. Tap a situation to start again.");
          continue;
        }
        quiet = 0;
        setState("thinking");
        const controller = new AbortController();
        request.current = controller;
        const timeout = setTimeout(() => controller.abort(), 15000);
        let turn;
        try {
          const audio = stuck ? null : await toWavBase64(blob);
          turn = await getReply({ apiKey, scenario: key, about, history: history.slice(-8), audio, signal: controller.signal });
        } catch (e) {
          if (e.name !== "AbortError") throw e;
          if (id === session.current) setError("Slow connection. Still listening.");
          continue;
        } finally {
          clearTimeout(timeout);
        }
        if (id !== session.current) break;
        if (!turn.reply) continue;
        history.push(turn);
        setError("");
        setLast(turn);
        setState("speaking"); // not listening now, so SideKick doesn't hear itself
        await speak(turn.reply);
      }
    } catch (e) {
      if (id === session.current) stop(e.name === "NotAllowedError" ? "Allow microphone access and try again." : e.message);
    } finally {
      ctx?.close();
    }
  }

  function begin(key) {
    end();
    setError("");
    setLast(null);
    setScenario(key);
    setState("listening");
    run(key, session.current);
  }

  const force = (what) => {
    if (recorder.current?.state !== "recording") return;
    forced.current = what;
    recorder.current.stop();
  };

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col gap-5 px-6 py-8">
      <div className="flex justify-between text-sm font-medium text-[#5A7A42]">
        <Link to="/">← Home</Link>
        <Link to="/practice">Practise instead</Link>
      </div>
      <h1 className="font-heading text-3xl font-bold">Live SideKick</h1>
      {!scenario && <Link to="/mictest" className="rounded-full border border-[#6B8A52] px-6 py-3 text-center font-semibold text-[#5A7A42]">Test earphone mic (phone locked)</Link>}
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}

      {!scenario ? (
        <>
          <p className="text-[#6B6555]">Put your earbuds in, tap the situation, then say "hi".</p>
          <div className="grid grid-cols-2 gap-3">
            {Object.entries(SCENARIOS).map(([k, s]) => (
              <button key={k} disabled={!apiKey} onClick={() => begin(k)}
                className="rounded-3xl bg-[#6B8A52] px-3 py-7 font-bold text-white disabled:opacity-40">
                {s.label}
              </button>
            ))}
          </div>
          {scenario === null && <p className="text-xs text-[#6B6555]">At roadblocks, use it only when parked and answer truthfully.</p>}
          <details open={!apiKey} className="rounded-2xl bg-white/60 p-4">
            <summary className="font-semibold">Set up</summary>
            <label className="mt-3 block text-sm font-medium">AI key
              <input type="password" value={apiKey} autoComplete="off"
                onChange={(e) => { const v = e.target.value.trim(); setApiKey(v); save("sk_key", v); }}
                className="mt-1 w-full rounded-xl border border-[#2B2820]/20 bg-white p-3" />
            </label>
            <label className="mt-3 block text-sm font-medium">About me (optional, only true facts)
              <textarea rows={4} value={about} placeholder="My name, work, business, experience..."
                onChange={(e) => { setAbout(e.target.value); save("sk_about", e.target.value); }}
                className="mt-1 w-full rounded-xl border border-[#2B2820]/20 bg-white p-3" />
            </label>
            <p className="mt-2 text-xs text-[#6B6555]">Both stay on this phone. While SideKick runs, what the mic hears and these facts are sent to the AI service.</p>
          </details>
        </>
      ) : (
        <>
          <p className="font-semibold">{SCENARIOS[scenario].label}</p>
          <div aria-live="polite" className="rounded-3xl bg-white/70 p-6">
            <p className="text-sm font-semibold text-[#5A7A42]">
              {state === "thinking" ? "Thinking…" : state === "speaking" ? "In your earbuds…" : "Listening…"}
            </p>
            <p className="mt-3 font-heading text-2xl font-bold">{last ? last.reply : 'Say "hi" to them.'}</p>
          </div>
          <button disabled={state !== "listening"} onClick={() => force("send")} className="rounded-full border border-[#2B2820]/20 px-6 py-3 font-semibold disabled:opacity-40">Reply now</button>
          <button disabled={state !== "listening"} onClick={() => force("stuck")} className="rounded-full border border-[#2B2820]/20 px-6 py-3 font-semibold disabled:opacity-40">I'm out of words</button>
          <button onClick={() => stop()} className="rounded-full bg-red-600 px-6 py-4 font-bold text-white">Stop</button>
        </>
      )}
    </main>
  );
}
