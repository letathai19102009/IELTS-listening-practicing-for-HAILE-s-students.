"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams, useSearchParams, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { Q, isCorrect, bandFromScore } from "@/lib/scoring";
import AudioPlayer from "@/components/AudioPlayer";
import AuthGuard from "@/components/AuthGuard";

type Part = {
  id: string;
  part_number: number;
  title: string;
  audio_url: string | null;
  transcript: string | null;
  instructions: string | null;
  questions: Q[];
};

function PracticeContent() {
  const params = useParams<{ id?: string }>();
  const id = params?.id;
  const exam = useSearchParams().get("mode") === "exam";
  const router = useRouter();
  const [parts, setParts] = useState<Part[]>([]);
  const [ans, setAns] = useState<Record<string, string>>({});
  const [flag, setFlag] = useState<Set<string>>(new Set());
  const [cur, setCur] = useState(0);
  const [done, setDone] = useState(false);
  const [err, setErr] = useState("");
  const [left, setLeft] = useState(0);
  const key = id ? `ans:${id}` : "";

  useEffect(() => {
    if (!id || id === "undefined") {
      router.replace("/dashboard");
      return;
    }

    (async () => {
      const t = await supabase.from("listening_tests").select("duration").eq("id", id).single();
      const { data, error } = await supabase
        .from("listening_parts")
        .select("*, questions(*)")
        .eq("test_id", id)
        .order("part_number");
      if (error) return setErr(error.message);
      setParts(
        (data as Part[]).map((p) => ({
          ...p,
          questions: p.questions.sort((a, b) => a.question_number - b.question_number),
        }))
      );
      setLeft((t.data?.duration ?? 30) * 60);
      try {
        setAns(JSON.parse(localStorage.getItem(key) || "{}"));
      } catch {}
    })();
  }, [id, key, router]);

  useEffect(() => {
    if (!key) return;
    localStorage.setItem(key, JSON.stringify(ans));
  }, [ans, key]); // tự động lưu, giữ khi refresh

  if (!id || id === "undefined") {
    return <p className="p-6">Redirecting to dashboard…</p>;
  }

  const all = parts.flatMap((p) => p.questions);
  const q = all[cur];

  const submit = async () => {
    const { data: u } = await supabase.auth.getUser();
    const score = all.filter((x) => isCorrect(ans[x.id], x.correct_answer)).length;
    const { data: at, error } = await supabase
      .from("test_attempts")
      .insert({
        user_id: u.user!.id,
        test_id: id,
        score,
        estimated_band: bandFromScore(score, all.length),
        mode: exam ? "exam" : "practice",
        completed_at: new Date().toISOString(),
      })
      .select()
      .single();
    if (error) return setErr(error.message);
    await supabase.from("user_answers").insert(
      all.map((x) => ({
        attempt_id: at.id,
        question_id: x.id,
        user_answer: ans[x.id] ?? "",
        is_correct: isCorrect(ans[x.id], x.correct_answer),
      }))
    );
    localStorage.removeItem(key);
    setDone(true);
  };

  useEffect(() => {
    if (done || !all.length) return;
    if (left <= 0) {
      submit();
      return;
    }
    const t = setTimeout(() => setLeft((l) => l - 1), 1000);
    return () => clearTimeout(t);
  }, [left, done, all.length]); // eslint-disable-line

  if (err) return <p className="p-6 text-red-600">{err}</p>;
  if (!q) return <p className="p-6">Loading…</p>;

  const part = parts.find((p) => p.questions.includes(q))!;

  if (done) {
    const score = all.filter((x) => isCorrect(ans[x.id], x.correct_answer)).length;
    return (
      <AuthGuard>
        <main className="mx-auto max-w-3xl space-y-3 p-6">
          <h1 className="text-2xl font-bold">
            {score}/{all.length} · Band {bandFromScore(score, all.length)}
          </h1>
          {all.map((x) => {
            const ok = isCorrect(ans[x.id], x.correct_answer);
            return (
              <div
                key={x.id}
                className={`rounded-2xl bg-white p-4 shadow border-l-4 ${
                  ok ? "border-green-600" : "border-red-600"
                }`}
              >
                <b>
                  Q{x.question_number}. {x.question_text}
                </b>
                <p>
                  Your answer: {ans[x.id] || "(blank)"} · Correct: {x.correct_answer.split("|")[0]}
                </p>
                <p className="text-sm text-slate-600">{x.explanation}</p>
              </div>
            );
          })}
          <details className="rounded-2xl bg-white p-4 shadow">
            <summary>Transcript</summary>
            {parts.map((p) => (
              <p key={p.id}>{p.transcript}</p>
            ))}
          </details>
          <button
            className="rounded bg-primary px-4 py-2 text-white"
            onClick={() => router.push("/dashboard")}
          >
            Back
          </button>
        </main>
      </AuthGuard>
    );
  }

  const set = (v: string) => setAns({ ...ans, [q.id]: v });

  return (
    <AuthGuard>
      <main className="mx-auto max-w-3xl space-y-4 p-6">
        <div className="flex justify-between">
          <b>
            {part.title} · {exam ? "Exam" : "Practice"}
          </b>
          <span>
            {Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}
          </span>
          <button onClick={() => confirm("Exit test?") && router.push("/dashboard")}>Exit</button>
        </div>
        <AudioPlayer
          key={part.id}
          src={part.audio_url}
          fallbackText={part.transcript ?? ""}
          exam={exam}
        />
        <p className="text-sm text-slate-500">{part.instructions}</p>
        <div className="rounded-2xl bg-white p-4 shadow">
          <b>
            Q{q.question_number}. {q.question_text}
          </b>
          {q.question_type === "mcq" && q.options ? (
            q.options.map((o) => (
              <label key={o} className="block">
                <input type="radio" checked={ans[q.id] === o} onChange={() => set(o)} /> {o}
              </label>
            ))
          ) : (
            <input
              className="mt-2 w-full rounded border p-2"
              value={ans[q.id] ?? ""}
              onChange={(e) => set(e.target.value)}
            />
          )}
          <button
            className="mt-2 text-sm"
            onClick={() => {
              const f = new Set(flag);
              f.has(q.id) ? f.delete(q.id) : f.add(q.id);
              setFlag(f);
            }}
          >
            {flag.has(q.id) ? "★ Flagged" : "☆ Flag for review"}
          </button>
        </div>
        <div className="flex gap-1 overflow-x-auto">
          {all.map((x, i) => (
            <button
              key={x.id}
              onClick={() => setCur(i)}
              className={`h-8 w-8 shrink-0 rounded text-sm ${
                i === cur
                  ? "bg-primary text-white"
                  : ans[x.id]
                  ? "bg-green-100"
                  : "bg-white border"
              } ${flag.has(x.id) ? "ring-2 ring-amber-500" : ""}`}
            >
              {x.question_number}
            </button>
          ))}
        </div>
        <div className="flex justify-between">
          <button disabled={!cur} onClick={() => setCur(cur - 1)}>
            Prev
          </button>
          {cur < all.length - 1 ? (
            <button onClick={() => setCur(cur + 1)}>Next</button>
          ) : (
            <button
              className="rounded bg-primary px-4 py-2 text-white"
              onClick={submit}
            >
              Submit Test
            </button>
          )}
        </div>
      </main>
    </AuthGuard>
  );
}

export default function Practice() {
  return (
    <Suspense fallback={<p className="p-6">Loading…</p>}>
      <PracticeContent />
    </Suspense>
  );
}
