import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { MODES, SideKick, load, save } from "@/lib/native";

const BARS = 48;

export default function MicTest() {
  const [status, setStatus] = useState({ running: false, mic: "", seconds: 0, error: "" });
  const [audio, setAudio] = useState("");
  const [problem, setProblem] = useState("");
  const [source, setSource] = useState(() => load("sk_source") || "call");
  const [takes, setTakes] = useState([]);
  const [levels, setLevels] = useState(() => Array(BARS).fill(0));

  useEffect(() => {
    const read = () => SideKick.status().then((s) => {
      setStatus(s);
      if (s.running) setLevels((l) => [...l.slice(1), s.level || 0]);
    }).catch(() => {});
    read();
    const timer = setInterval(read, 100);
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

  const start = () => run(async () => {
    setAudio("");
    setLevels(Array(BARS).fill(0));
    setStatus(await SideKick.start({ mode: "test", source }));
  });
  const stop = () => run(async () => {
    const s = await SideKick.stop();
    setStatus(s);
    setTakes((t) => [`${MODES[source]}: loudest ${s.loudest} (${s.seconds}s)`, ...t].slice(0, 8));
  });
  const play = () => run(async () => {
    const { data } = await SideKick.recording();
    setAudio(`data:audio/wav;base64,${data}`);
  });

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col gap-5 px-6 py-8">
      <Link to="/live" className="text-sm font-medium text-[#5A7A42]">← Back</Link>
      <h1 className="font-heading text-3xl font-bold">Earphone mic test</h1>
      <ol className="list-decimal space-y-1 pl-5 text-[#6B6555]">
        <li>Connect your earbuds or earphones.</li>
        <li>Tap Start, then lock the phone and pocket it.</li>
        <li>Talk with a friend about 1 metre away.</li>
        <li>Unlock, tap Stop, then play it back.</li>
      </ol>

      <label className="text-sm font-medium">Recording mode
        <select value={source} disabled={status.running} onChange={(e) => { setSource(e.target.value); save("sk_source", e.target.value); }}
          className="mt-1 w-full rounded-xl border border-[#2B2820]/20 bg-white p-3">
          {Object.entries(MODES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
      </label>

      <button onClick={status.running ? stop : start}
        className={`rounded-3xl px-6 py-8 text-xl font-bold text-white ${status.running ? "bg-red-600" : "bg-[#6B8A52]"}`}>
        {status.running ? `Stop (${status.seconds}s)` : "Start"}
      </button>

      <div role="img" aria-label="Sound level" className="flex h-32 items-center justify-between rounded-2xl bg-[#2B2820] px-3">
        {levels.map((v, i) => (
          <span key={i} className="w-1 rounded-full bg-white" style={{ height: `${Math.max(4, Math.sqrt(v) * 100)}%` }} />
        ))}
      </div>
      <p className="-mt-3 text-xs text-[#6B6555]">The bars should jump when someone speaks.</p>

      {takes.length > 0 && <ul className="rounded-2xl bg-white/60 p-4 text-sm">{takes.map((t, i) => <li key={i}>{t}</li>)}</ul>}
      {status.mic && <p>Microphone used: <strong>{status.mic}</strong></p>}
      {(problem || status.error) && <p role="alert" className="text-sm text-red-700">{problem || status.error}</p>}

      {!status.running && (
        <button onClick={play} className="rounded-full border border-[#2B2820]/20 px-6 py-3 font-semibold">Load last recording</button>
      )}
      {audio && <audio controls src={audio} className="w-full" />}
      {status.diag && (
        <details open className="rounded-2xl bg-white/60 p-4">
          <summary className="font-semibold">Diagnostic (screenshot this)</summary>
          <pre className="mt-2 select-text whitespace-pre-wrap text-xs">{status.diag}</pre>
        </details>
      )}
      <p className="text-xs text-[#6B6555]">Stops by itself after 2 minutes. The recording stays on this phone and nothing is sent anywhere. Tell your friend you are recording.</p>
    </main>
  );
}
