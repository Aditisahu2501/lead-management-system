"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Spinner } from "./icons";

export default function AuthForm({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const isLogin = mode === "login";

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setLoading(true);
    const supabase = createClient();

    if (isLogin) {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setError(error.message);
      else { router.push("/dashboard"); router.refresh(); }
    } else {
      const { data, error } = await supabase.auth.signUp({ email, password });
      if (error) setError(error.message);
      else if (data.session) { router.push("/dashboard"); router.refresh(); }
      else setNotice("Account created. Check your inbox to confirm your email, then sign in.");
    }
    setLoading(false);
  }

  return (
    <main className="grid min-h-screen lg:grid-cols-2">
      <section className="hidden flex-col justify-between bg-brand p-12 text-white lg:flex">
        <p className="text-xl font-bold">Leadbook</p>
        <div>
          <h2 className="text-4xl font-bold leading-tight">Every lead and every follow-up, in one place.</h2>
          <p className="mt-4 max-w-md text-brand-soft">Retire the spreadsheet. Track enquiries, schedule follow-ups and see your pipeline at a glance.</p>
        </div>
        <p className="text-sm text-brand-soft">Built with Next.js and Supabase</p>
      </section>

      <div className="grid place-items-center px-4 py-10">
        <form onSubmit={onSubmit} className="w-full max-w-sm space-y-4">
          <div>
            <h1 className="text-2xl font-bold">{isLogin ? "Sign in" : "Create your account"}</h1>
            <p className="mt-1 text-sm text-slate-600">{isLogin ? "Pick up your leads where you left off." : "Start tracking leads in one place."}</p>
          </div>
          <div>
            <label className="label" htmlFor="email">Email</label>
            <input id="email" type="email" required className="field" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div>
            <label className="label" htmlFor="password">Password</label>
            <input id="password" type="password" required minLength={6} className="field" value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
          {notice && <p role="status" className="text-sm text-brand-dark">{notice}</p>}
          <button className="btn w-full" disabled={loading}>
            {loading && <Spinner />}{isLogin ? "Sign in" : "Create account"}
          </button>
          <p className="text-center text-sm text-slate-600">
            {isLogin ? "New here? " : "Already registered? "}
            <Link className="font-medium text-brand underline" href={isLogin ? "/register" : "/login"}>
              {isLogin ? "Create an account" : "Sign in"}
            </Link>
          </p>
        </form>
      </div>
    </main>
  );
}