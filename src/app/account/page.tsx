"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { ArrowLeft, Eye, EyeOff, LockKeyhole, Mail, UserRound } from "lucide-react";
import { signInWithPassword, signUpWithPassword } from "@/lib/customer-orders";

export default function AccountPage() {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");
    try {
      if (mode === "signup") {
        const session = await signUpWithPassword({ email, password, fullName: name });
        if (!session) {
          setMessage("Account request received. If email confirmation is enabled, open the confirmation link sent to your inbox, then sign in here. No OTP is required.");
          setMode("signin");
          setPassword("");
          return;
        }
      } else {
        await signInWithPassword(email, password);
      }
      const next = new URLSearchParams(window.location.search).get("next");
      const safeNext = next && next.startsWith("/") && !next.startsWith("//") && !next.includes("\\\\") ? next : "/orders";
      window.location.assign(safeNext);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "We could not complete your request. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="min-h-[75vh] bg-[#FAF7EF] px-4 py-8 pb-32 sm:py-14">
      <div className="mx-auto max-w-md">
        <Link href="/" className="inline-flex items-center gap-2 text-xs font-bold text-[#315F35]"><ArrowLeft size={15}/> Back to shopping</Link>
        <section className="mt-6 overflow-hidden rounded-[28px] border border-[#E8DFD1] bg-white shadow-[0_18px_60px_rgba(48,37,31,0.08)]">
          <div className="bg-[linear-gradient(135deg,#315F35,#168447)] px-6 py-7 text-white sm:px-8">
            <span className="flex size-12 items-center justify-center rounded-2xl bg-white/15"><LockKeyhole size={23}/></span>
            <p className="mt-5 text-[10px] font-extrabold uppercase tracking-[0.2em] text-white/70">Rashid Mega Mart</p>
            <h1 className="mt-1 text-2xl font-black">{mode === "signin" ? "Welcome back" : "Create your account"}</h1>
            <p className="mt-2 text-xs leading-5 text-white/80">Sign in to place orders and track every update securely.</p>
          </div>
          <div className="p-5 sm:p-8">
            <div className="grid grid-cols-2 rounded-xl bg-[#F5F2EA] p-1">
              <button type="button" onClick={() => {setMode("signin");setError("");setMessage("");}} className={"min-h-10 rounded-lg text-xs font-extrabold transition "+(mode==="signin"?"bg-white text-[#315F35] shadow-sm":"text-[#81796F]")}>Sign in</button>
              <button type="button" onClick={() => {setMode("signup");setError("");setMessage("");}} className={"min-h-10 rounded-lg text-xs font-extrabold transition "+(mode==="signup"?"bg-white text-[#315F35] shadow-sm":"text-[#81796F]")}>Create account</button>
            </div>
            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              {mode === "signup" && <label className="block text-xs font-bold text-[#30251F]">Full name
                <span className="relative mt-1.5 block"><UserRound className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9B9488]" size={17}/><input required minLength={2} maxLength={80} autoComplete="name" value={name} onChange={e=>setName(e.target.value)} placeholder="Your name" className="min-h-12 w-full rounded-xl border border-[#E8DFD1] bg-[#FFFEFB] pl-10 pr-3 text-sm outline-none focus:border-[#168447]"/></span>
              </label>}
              <label className="block text-xs font-bold text-[#30251F]">Email address
                <span className="relative mt-1.5 block"><Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9B9488]" size={17}/><input required type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com" className="min-h-12 w-full rounded-xl border border-[#E8DFD1] bg-[#FFFEFB] pl-10 pr-3 text-sm outline-none focus:border-[#168447]"/></span>
              </label>
              <label className="block text-xs font-bold text-[#30251F]">Password
                <span className="relative mt-1.5 block"><LockKeyhole className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9B9488]" size={17}/><input required minLength={8} type={showPassword?"text":"password"} autoComplete={mode==="signup"?"new-password":"current-password"} value={password} onChange={e=>setPassword(e.target.value)} placeholder="At least 8 characters" className="min-h-12 w-full rounded-xl border border-[#E8DFD1] bg-[#FFFEFB] pl-10 pr-11 text-sm outline-none focus:border-[#168447]"/><button type="button" aria-label={showPassword?"Hide password":"Show password"} onClick={()=>setShowPassword(v=>!v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#81796F]">{showPassword?<EyeOff size={17}/>:<Eye size={17}/>}</button></span>
              </label>
              {error && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2.5 text-xs leading-5 text-red-700">{error}</p>}
              {message && <p role="status" className="rounded-xl bg-[#EAF3E6] px-3 py-2.5 text-xs leading-5 text-[#315F35]">{message}</p>}
              <button disabled={busy} className="min-h-12 w-full rounded-xl bg-[#168447] px-4 text-sm font-extrabold text-white shadow-sm transition hover:bg-[#106B38] disabled:opacity-60">{busy?"Please wait…":mode==="signin"?"Sign in securely":"Create account"}</button>
            </form>
            <p className="mt-4 text-center text-[10px] leading-5 text-[#81796F]">Email + password only. No SMS or OTP verification is used for sign-in.</p>
          </div>
        </section>
      </div>
    </main>
  );
}
