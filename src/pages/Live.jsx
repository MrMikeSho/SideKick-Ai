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
  const [scenario, setScenario] = useState("meeting");
  const [state, setState] = useState("idle"); // idle | listening | thinking
  const [turns, setTurns] = useState([]);
  const [error, setError] = useState("");
  const session = useRef(0); // changes whenever earlier work should be ignored
  const cleanup = useRef(null);
  const recorder = useRef(null);
  const request = useRef(null);

  function cancel() {
    session.current += 1;
    request.current?.abort();
    cleanup.current?.();
    TextToSpeech.stop().catch(() => {});
  }
  useEffect(() => cancel, []);

  async function ask(audioBlob, id) {
    setState("thinking");
    const controller = new AbortController();
    request.current = controller;
    const timer = setTimeout(() => controller.abort(), 20000);
    try {
      const audio = audioBlob ? await toWavBase64(audioBlob) : null;
      const turn = await getReply({ apiKey, scenario, about, history: turns.slice(-6), audio, signal: controller.signal });
      if (id !== session.current) return;
      if (!turn.reply) setError("I didn't catch that. Move the phone closer and try again.");
      else {
        setTurns((t) => [...t, turn]);
        speak(turn.reply);
      }
    } catch (e) {
      if (id === session.current) setError(e.name === "AbortError" ? "That took too long. Check your connection." : e.message);
    } finally {
      clearTimeout(timer);
      if (id === session.current) setState("idle");
    }
  }

  async function listen() {
    cancel();
    setError("");
    const id = session.current;
    setState("listening");
    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (id !== session.current) return stream.getTracks().forEach((t) => t.stop());

      const chunks = [];
      const rec = new MediaRecorder(stream);
      const ctx = new AudioContext();
      await ctx.resume();
      const analyser = ctx.createAnalyser();
      ctx.createMediaStreamSource(stream).connect(analyser);
      const samples = new Uint8Array(analyser.fftSize);

      // Send automatically after the other person pauses.
      const started = Date.now();
      let lastVoice = 0;
      const timer = setInterval(() => {
        analyser.getByteTimeDomainData(samples);
        const loud = Math.sqrt(samples.reduce((s, v) => s + (v - 128) ** 2, 0) / samples.length);
        const now = Date.now();
        if (loud > 6) lastVoice = now;
        if ((lastVoice && now - lastVoice > 1500) || now - started > 30000) rec.stop();
      }, 100);

      let released = false;
      const release = () => {
        if (released) return;
        released = true;
        clearInterval(timer);
        stream.getTracks().forEach((t) => t.stop());
        ctx.close();
      };
      cleanup.current = release;
      rec.ondataavailable = (e) => chunks.push(e.data);
      rec.onstop = () => {
        release();
        if (id === session.current) ask(new Blob(chunks, { type: rec.mimeType }), id);
      };
      recorder.current = rec;
      rec.start();
    } catch {
      stream?.getTracks().forEach((t) => t.stop());
      if (id === session.current) {
        setState("idle");
        setError("SideKick could not use the microphone. Allow microphone access and try again.");
      }
    }
  }

  const sendNow = () => { if (recorder.current?.state === "recording") recorder.current.stop(); };

  function stuck() {
    cancel();
    setError("");
    ask(null, session.current);
  }

  function changeScenario(value) {
    cancel();
    setScenario(value);
    setTurns([]);
    setState("idle");
    setError("");
  }

  const last = turns[turns.length - 1];

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col gap-5 px-6 py-8">
      <div className="flex justify-between text-sm font-medium text-[#5A7A42]">
        <Link to="/">← Home</Link>
        <Link to="/practice">Practise instead</Link>
      </div>
      <h1 className="font-heading text-3xl font-bold">Live SideKick</h1>

      <details open={!apiKey} className="rounded-2xl bg-white/60 p-4">
        <summary className="font-semibold">Set up</summary>
        <label className="mt-3 block text-sm font-medium">AI key
          <input type="password" value={apiKey} autoComplete="off"
            onChange={(e) => { const v = e.target.value.trim(); setApiKey(v); save("sk_key", v); }}
            className="mt-1 w-full rounded-xl border border-[#2B2820]/20 bg-white p-3" />
        </label>
        <label className="mt-3 block text-sm font-medium">About me (only true facts)
          <textarea rows={4} value={about} placeholder="My name, work, business, experience..."
            onChange={(e) => { setAbout(e.target.value); save("sk_about", e.target.value); }}
            className="mt-1 w-full rounded-xl border border-[#2B2820]/20 bg-white p-3" />
        </label>
        <p className="mt-2 text-xs text-[#6B6555]">Both stay on this phone. When you use SideKick, the audio and these facts are sent to the AI service.</p>
      </details>

      <select value={scenario} onChange={(e) => changeScenario(e.target.value)} aria-label="Situation"
        className="rounded-full border border-[#2B2820]/20 bg-white px-4 py-3 font-semibold">
        {Object.entries(SCENARIOS).map(([k, s]) => <option key={k} value={k}>{s.label}</option>)}
      </select>
      {scenario === "police" && <p className="text-sm text-[#6B6555]">Use only when parked, and answer truthfully. Hiding an earbud or recording an officer could make things worse.</p>}

      <button disabled={!apiKey || state === "thinking"} onClick={state === "listening" ? sendNow : listen}
        className={`rounded-3xl px-6 py-10 text-xl font-bold text-white disabled:opacity-40 ${state === "listening" ? "bg-red-600" : "bg-[#6B8A52]"}`}>
        {state === "listening" ? "Listening… tap to send" : state === "thinking" ? "Thinking…" : "Listen to them"}
      </button>
      <button disabled={!apiKey || state !== "idle"} onClick={stuck} className="rounded-full border border-[#2B2820]/20 px-6 py-3 font-semibold disabled:opacity-40">
        I'm out of words
      </button>
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}

      {last && (
        <div aria-live="polite" className="rounded-3xl bg-white/70 p-5">
          {last.heard && <p className="text-sm text-[#6B6555]">They said: {last.heard}</p>}
          <p className="mt-2 font-heading text-2xl font-bold">{last.reply}</p>
          <button onClick={() => speak(last.reply)} disabled={state === "listening"} className="mt-3 text-sm font-semibold text-[#5A7A42]">Say it again</button>
        </div>
      )}
    </main>
  );
}
