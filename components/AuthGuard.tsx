"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const r = useRouter(); const [ok, setOk] = useState(false);
  useEffect(() => { supabase.auth.getSession().then(({ data }) => (data.session ? setOk(true) : r.replace("/login"))); }, [r]);
  return ok ? <>{children}</> : <p className="p-8">Loading…</p>;
}
