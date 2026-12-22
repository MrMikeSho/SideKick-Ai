import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

const QUESTIONS = [
  "Tell me about yourself.",
  "Why do you want this job?",
  "What are your strengths?",
  "Tell me about a weakness you are working on.",
  "Describe a problem you solved.",
  "Why should we choose you?",
  "Do you have any questions for us?",
];

const CHECKS = [
  "I answered the question that was asked",
  "I gave a real example",
  "I spoke clearly and not too fast",
  "I kept it under two minutes",
];

export default function Practice() {
  const [index, setIndex] = useState(0);
  const [recording, setRecording] = useState(false);
  const [audioUrl, setAudioUrl] = useState(null);
  const [ticked, setTicked] = useState([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const recorder = useRef(null);
  const mounted = useRef(true);

  // Free the previous recording when it is replaced or the screen closes.
  useEffect(() => () => { if (audioUrl) URL.revokeObjectURL(audioUrl); }, [audioUrl]);

  // Switch the microphone off if the user leaves mid-recording.
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      const r = recorder.current;
      if (r && r.state !== "inactive") r.stop();
    };
  }, []);

  async function start() {
    setError("");
    setBusy(true);
    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!mounted.current) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      const chunks = [];
      const r = new MediaRecorder(stream);
      r.ondataavailable = (e) => chunks.push(e.data);
      r.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        if (mounted.current) setAudioUrl(URL.createObjectURL(new Blob(chunks, { type: r.mimeType })));
      };
      r.start();
      recorder.current = r;
      setAudioUrl(null);
      setTicked([]);
      setRecording(true);
    } catch {
      stream?.getTracks().forEach((t) => t.stop());
      setError("SideKick could not use the microphone. Allow microphone access and try again.");
    } finally {
      setBusy(false);
    }
  }

  function stop() {
    recorder.current?.stop();
    setRecording(false);
  }

  function next() {
    setIndex((i) => (i + 1) % QUESTIONS.length);
    setAudioUrl(null);
    setTicked([]);
  }

  const toggle = (c) =>
    setTicked((t) => (t.includes(c) ? t.filter((x) => x !== c) : [...t, c]));

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col gap-6 px-6 py-10">
      <Link to="/" className="text-sm font-medium text-[#5A7A42]">← Back</Link>
      <h1 className="font-heading text-3xl font-bold">Interview practice</h1>

      <div className="rounded-3xl bg-white/60 p-6">
        <p className="text-sm text-[#6B6555]">Question {index + 1} of {QUESTIONS.length}</p>
        <p className="mt-2 font-heading text-2xl font-bold">{QUESTIONS[index]}</p>
      </div>

      <button
        onClick={recording ? stop : start}
        disabled={busy}
        className={`rounded-full px-6 py-4 font-semibold text-white disabled:opacity-50 ${recording ? "bg-red-600" : "bg-[#6B8A52]"}`}
      >
        {recording ? "Stop recording" : "Record my answer"}
      </button>
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}

      {audioUrl && (
        <div className="flex flex-col gap-3">
          <audio controls src={audioUrl} className="w-full" />
          <p className="font-medium">Listen back, then tick what you did well:</p>
          {CHECKS.map((c) => (
            <label key={c} className="flex items-center gap-3">
              <input type="checkbox" checked={ticked.includes(c)} onChange={() => toggle(c)} className="h-5 w-5" />
              {c}
            </label>
          ))}
        </div>
      )}

      <button onClick={next} disabled={recording || busy} className="rounded-full border border-[#2B2820]/20 px-6 py-3 font-semibold disabled:opacity-40">
        Next question
      </button>
      <p className="text-center text-xs text-[#6B6555]">Your recording is not saved or sent anywhere.</p>
    </main>
  );
}
