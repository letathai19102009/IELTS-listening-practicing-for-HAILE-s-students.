"use client";
import { useRef, useState } from "react";
import { Play, Pause } from "lucide-react";
// src có audio thật (Supabase Storage). Nếu không có, dùng Web Speech API đọc transcript (chỉ để demo).
export default function AudioPlayer({ src, fallbackText, exam }: { src?: string | null; fallbackText?: string; exam: boolean }) {
  const ref = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [played, setPlayed] = useState(false);
  const [pct, setPct] = useState(0);
  const toggle = () => {
    if (exam && played && !playing) return; // Exam: chỉ nghe một lần
    if (!src) {
      if (playing) { speechSynthesis.cancel(); setPlaying(false); return; }
      const u = new SpeechSynthesisUtterance(fallbackText); u.lang = "en-GB";
      u.onend = () => { setPlaying(false); setPlayed(true); }; speechSynthesis.speak(u); setPlaying(true); return;
    }
    const a = ref.current!; if (a.paused) { a.play(); setPlaying(true); } else if (!exam) { a.pause(); setPlaying(false); }
  };
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-white p-4 shadow">
      <button onClick={toggle} className="rounded-full bg-primary p-3 text-white">{playing ? <Pause size={18} /> : <Play size={18} />}</button>
      {src && <audio ref={ref} src={src} onTimeUpdate={(e) => setPct((e.currentTarget.currentTime / (e.currentTarget.duration || 1)) * 100)} onEnded={() => { setPlaying(false); setPlayed(true); }} />}
      <input type="range" disabled={exam || !src} value={pct} onChange={(e) => { const a = ref.current!; a.currentTime = (+e.target.value / 100) * a.duration; }} className="flex-1" />
      {!exam && src && <select onChange={(e) => (ref.current!.playbackRate = +e.target.value)} defaultValue="1">{[0.75, 1, 1.25, 1.5].map((r) => <option key={r} value={r}>{r}x</option>)}</select>}
      {!exam && src && <input type="range" min={0} max={1} step={0.1} defaultValue={1} onChange={(e) => (ref.current!.volume = +e.target.value)} className="w-20" />}
    </div>
  );
}
