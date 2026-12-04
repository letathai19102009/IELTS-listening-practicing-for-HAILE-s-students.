"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
export default function Login() {
  const r = useRouter(); const [email, setEmail] = useState(""); const [password, setPw] = useState(""); const [err, setErr] = useState(""); const [signup, setSignup] = useState(false);
  const submit = async () => {
    const { error } = signup ? await supabase.auth.signUp({ email, password }) : await supabase.auth.signInWithPassword({ email, password });
    error ? setErr(error.message) : r.push("/dashboard");
  };
  const reset = async () => { const { error } = await supabase.auth.resetPasswordForEmail(email); setErr(error ? error.message : "Check your email."); };
  return (
    <main className="mx-auto mt-24 max-w-sm space-y-3 rounded-2xl bg-white p-6 shadow">
      <h1 className="text-xl font-bold">IELTS Listening Master</h1>
      <input className="w-full rounded border p-2" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
      <input className="w-full rounded border p-2" type="password" placeholder="Password" value={password} onChange={(e) => setPw(e.target.value)} />
      {err && <p className="text-sm text-red-600">{err}</p>}
      <button onClick={submit} className="w-full rounded bg-primary p-2 text-white">{signup ? "Sign up" : "Log in"}</button>
      <button onClick={() => supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo: location.origin + "/dashboard" } })} className="w-full rounded border p-2">Continue with Google</button>
      <div className="flex justify-between text-sm"><button onClick={() => setSignup(!signup)}>{signup ? "Have an account?" : "Create account"}</button><button onClick={reset}>Forgot password</button></div>
    </main>
  );
}
