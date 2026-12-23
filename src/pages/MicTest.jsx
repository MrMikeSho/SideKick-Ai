import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { registerPlugin } from "@capacitor/core";

const SideKick = registerPlugin("SideKick");

export default function MicTest() {
  const [status, setStatus] = useState({ running: false, mic: "", seconds: 0, error: "" });
  const [audio, setAudio] = useState("");
  const [problem, setProblem] = useState("");

  useEffect(() => {
    const read = () => SideKick.status().then(setStatus).catch(() => {});
    read();
    const timer = setInterval(read, 1000);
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
    setStatus(await SideKick.start());
  });
  const stop = () => run(async () => setStatus(await SideKick.stop()));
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

      <button onClick={status.running ? stop : start}
        className={`rounded-3xl px-6 py-8 text-xl font-bold text-white ${status.running ? "bg-red-600" : "bg-[#6B8A52]"}`}>
        {status.running ? `Stop (${status.seconds}s)` : "Start"}
      </button>

      {status.mic && <p>Microphone used: <strong>{status.mic}</strong></p>}
      {(problem || status.error) && <p role="alert" className="text-sm text-red-700">{problem || status.error}</p>}

      {!status.running && (
        <button onClick={play} className="rounded-full border border-[#2B2820]/20 px-6 py-3 font-semibold">Load last recording</button>
      )}
      {audio && <audio controls src={audio} className="w-full" />}
      <p className="text-xs text-[#6B6555]">Stops by itself after 2 minutes. The recording stays on this phone and nothing is sent anywhere. Tell your friend you are recording.</p>
    </main>
  );
}
