import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ChevronDown } from "lucide-react";
import { Blobs, Wave } from "@/components/LiveArt";
import { MODES, SideKick, load, save } from "@/lib/native";

const BARS = 40;
const HEADER_WAVE = [0.1, 0.2, 0.35, 0.25, 0.5, 0.75, 0.45, 1, 0.6, 0.35, 0.8, 0.95, 0.55, 0.7, 0.4, 0.85, 0.6, 0.3, 0.45, 0.25, 0.15, 0.1];
const STEPS = [
  ["Connect your earbuds or earphones.", "from-[#B9B4F8] to-[#9C8CEC]"],
  ["Tap Start, then lock the phone and pocket it.", "from-[#9CCBF5] to-[#6FD0C4]"],
  ["Talk with a friend about 1 metre away.", "from-[#FFBE9C] to-[#F890A8]"],
  ["Unlock, tap Stop, then play it back.", "from-[#F5ADD8] to-[#C79AE8]"],
];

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

  const card = "rounded-3xl border border-white bg-white/75 shadow-[0_8px_24px_rgba(110,100,200,0.16)]";

  return (
    <div className="relative isolate min-h-screen overflow-hidden text-[#171C55]" style={{ fontFamily: "'Plus Jakarta Sans', Inter, system-ui, sans-serif" }}>
      <Blobs />
      <main className="mx-auto flex max-w-md flex-col gap-4 px-[18px] py-7">
        <Link to="/live" className="flex items-center gap-3 self-start font-bold">
          <span className="rounded-full bg-gradient-to-br from-[#A9B4FA] to-[#7C74E8] p-2 text-white shadow-md"><ArrowLeft className="h-4 w-4" /></span>
          Back
        </Link>
        <div className="relative pt-4">
          <Wave levels={HEADER_WAVE} className="absolute -top-4 right-0 h-9 w-28 opacity-80" />
          <h1 className="text-[2rem] font-extrabold leading-tight tracking-tight">Earphone mic test</h1>
        </div>

        <ol className={`${card} flex flex-col gap-4 p-4 text-sm text-[#2D3270]`}>
          {STEPS.map(([text, tone], i) => (
            <li key={i} className="flex items-center gap-3">
              <span aria-hidden="true" className={`grid h-8 w-8 shrink-0 place-items-center rounded-full bg-gradient-to-br font-bold text-white shadow ${tone}`}>{i + 1}.</span>
              {text}
            </li>
          ))}
        </ol>

        <label className="text-sm font-bold">Recording mode
          <span className="relative mt-2 block">
            <select value={source} disabled={status.running} onChange={(e) => { setSource(e.target.value); save("sk_source", e.target.value); }}
              className="w-full appearance-none rounded-2xl border-2 border-[#D5CFF7] bg-white/90 p-4 font-normal">
              {Object.entries(MODES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
            <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2" />
          </span>
        </label>

        <button onClick={status.running ? stop : start}
          className={`rounded-full py-5 text-2xl font-extrabold text-white shadow-[0_10px_24px_rgba(150,120,220,0.35)] [text-shadow:0_1px_3px_rgba(60,40,120,0.3)] active:scale-95 ${status.running ? "bg-gradient-to-r from-[#FF6B7A] to-[#FF4D7D]" : "bg-[linear-gradient(90deg,#9D8CFA,#F790CC_36%,#FFA98E_66%,#62D5CF)]"}`}>
          {status.running ? `Stop (${status.seconds}s)` : "Start"}
        </button>

        <div role="img" aria-label="Sound level" className="flex h-36 items-center justify-between rounded-3xl bg-gradient-to-br from-[#8E9BEC] via-[#8391E4] to-[#7FA6E0] px-7 shadow-[0_10px_24px_rgba(110,120,210,0.35)]">
          {levels.map((v, i) => (
            <span key={i} className="w-[3px] rounded-full bg-white" style={{ height: `${Math.max(3, Math.sqrt(v) * 80)}%` }} />
          ))}
        </div>
        <p className="-mt-2 text-sm text-[#5C5F92]">The bars should jump when someone speaks.</p>

        {takes.length > 0 && <ul className={`${card} p-4 text-sm`}>{takes.map((t, i) => <li key={i}>{t}</li>)}</ul>}
        {status.mic && <p>Microphone used: <strong>{status.mic}</strong></p>}
        {(problem || status.error) && <p role="alert" className="rounded-2xl bg-red-50 p-3 text-sm text-red-700">{problem || status.error}</p>}

        {!status.running && (
          <button onClick={play} className={`${card} !rounded-full py-4 text-lg font-bold`}>Load last recording</button>
        )}
        {audio && <audio controls src={audio} className="w-full" />}
        {status.diag && (
          <details open className={`${card} p-4`}>
            <summary className="font-bold">Diagnostic (screenshot this)</summary>
            <pre className="mt-2 select-text whitespace-pre-wrap text-xs">{status.diag}</pre>
          </details>
        )}
        <p className="rounded-3xl bg-gradient-to-r from-[#E2DAFB] via-[#F3DCF2] to-[#D3EFF2] p-4 text-sm text-[#3A3F7A]">Stops by itself after 2 minutes. The recording stays on this phone and nothing is sent anywhere. Tell your friend you are recording.</p>
      </main>
    </div>
  );
}
