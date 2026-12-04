"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { supabase } from "@/lib/supabase";
import AuthGuard from "@/components/AuthGuard";
type Test = { id: string; title: string; difficulty: string; duration: number };
type Att = { score: number; estimated_band: number; completed_at: string };
export default function Dashboard() {
  const [tests, setTests] = useState<Test[]>([]); const [atts, setAtts] = useState<Att[]>([]); const [loading, setLoading] = useState(true); const [err, setErr] = useState("");
  useEffect(() => { (async () => {
    const [t, a] = await Promise.all([supabase.from("listening_tests").select("id,title,difficulty,duration"), supabase.from("test_attempts").select("score,estimated_band,completed_at").not("completed_at", "is", null).order("completed_at")]);
    if (t.error || a.error) setErr((t.error || a.error)!.message); setTests(t.data ?? []); setAtts(a.data ?? []); setLoading(false);
  })(); }, []);
  const avg = atts.length ? (atts.reduce((s, a) => s + a.estimated_band, 0) / atts.length).toFixed(1) : "–";
  return (
    <AuthGuard><main className="mx-auto max-w-4xl space-y-6 p-6">
      <header className="flex justify-between"><h1 className="text-2xl font-bold">Dashboard</h1><button onClick={() => supabase.auth.signOut().then(() => location.assign("/login"))}>Logout</button></header>
      {err && <p className="text-red-600">{err}</p>}
      <div className="grid grid-cols-2 gap-3"><div className="rounded-2xl bg-white p-4 shadow">Tests completed<b className="block text-2xl">{atts.length}</b></div><div className="rounded-2xl bg-white p-4 shadow">Avg band<b className="block text-2xl">{avg}</b></div></div>
      <div className="h-56 rounded-2xl bg-white p-4 shadow">{atts.length ? <ResponsiveContainer><LineChart data={atts.map((a) => ({ d: a.completed_at.slice(5, 10), band: a.estimated_band }))}><XAxis dataKey="d" /><YAxis domain={[0, 9]} /><Tooltip /><Line dataKey="band" stroke="#2563EB" /></LineChart></ResponsiveContainer> : <p>No attempts yet. Take a test!</p>}</div>
      <h2 className="font-semibold">Practice</h2>
      {loading ? <p>Loading…</p> : tests.length === 0 ? <p>No tests yet. Run supabase/seed.sql.</p> : tests.map((t) => (
        <div key={t.id} className="flex items-center justify-between rounded-2xl bg-white p-4 shadow"><span>{t.title} · {t.difficulty}</span>
          <span className="space-x-2"><Link className="rounded bg-primary px-3 py-1 text-white" href={`/practice/${t.id}?mode=practice`}>Practice</Link><Link className="rounded border px-3 py-1" href={`/practice/${t.id}?mode=exam`}>Exam</Link></span></div>))}
    </main></AuthGuard>
  );
}
