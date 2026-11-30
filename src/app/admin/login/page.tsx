"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Eye, EyeOff, LockKeyhole, ShieldCheck } from "lucide-react";

export default function AdminLogin() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "password-login", email, password }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || "Admin sign in failed.");
      router.replace("/admin");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Unable to sign in. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="admin-login-page">
      <div className="admin-login-orb admin-login-orb-one" aria-hidden="true"/>
      <div className="admin-login-orb admin-login-orb-two" aria-hidden="true"/>
      <section className="admin-login-shell">
        <div className="admin-login-showcase">
          <div className="admin-login-showcase-top">
            <div className="admin-login-logo-frame"><Image src="/images/logo.png" alt="Rashid Mega Mart original logo" width={260} height={132} priority/></div>
            <span className="admin-login-location">REWA · INDIA</span>
          </div>
          <div className="admin-login-showcase-copy">
            <span className="admin-login-eyebrow"><span/> PRIVATE STORE WORKSPACE</span>
            <h1>Everything in<br/><em>good hands.</em></h1>
            <p>One secure place to manage orders, grocery kits and the everyday details of Rashid Mega Mart.</p>
          </div>
          <div className="admin-login-showcase-foot"><ShieldCheck size={16}/><span>Verified access · Protected session</span></div>
        </div>
        <div className="admin-login-panel">
          <div className="admin-login-panel-head">
            <span className="admin-login-panel-icon"><ShieldCheck size={21}/></span>
            <p>ADMINISTRATOR ACCESS</p>
            <h2>Welcome back.</h2>
            <span>Sign in to open your store dashboard.</span>
          </div>
          <form onSubmit={signIn} className="admin-login-form">
            <div className="admin-login-access"><ShieldCheck size={16}/><span>Only pre-authorised store accounts can enter</span></div>
            <label className="admin-login-label">Admin email
              <span className="admin-login-input"><span className="admin-login-input-icon">✉</span><input required type="email" autoComplete="username" value={email} onChange={event=>setEmail(event.target.value)} placeholder="Enter authorised admin email"/></span>
            </label>
            <label className="admin-login-label">Password
              <span className="admin-login-password">
                <LockKeyhole size={17}/>
                <input required minLength={8} type={showPassword ? "text" : "password"} autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Enter your password"/>
                <button type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? "Hide password" : "Show password"}>{showPassword ? <EyeOff size={17}/> : <Eye size={17}/>}</button>
              </span>
            </label>
            {error ? <p className="admin-login-error" role="alert">{error}</p> : null}
            <button type="submit" className="admin-login-submit" disabled={busy}>{busy ? "Verifying secure access…" : "Unlock admin dashboard"} <span>→</span></button>
            <p className="admin-login-footnote">Your password is verified by Supabase. This website never stores or logs your password.</p>
            <Link href="/account" className="admin-login-back"><ArrowLeft size={14}/> Back to customer login</Link>
            <Link href="/" className="admin-login-store-link">Return to storefront</Link>
          </form>
        </div>
      </section>
      <p className="admin-login-copyright">RASHID MEGA MART <span>·</span> PRIVATE ADMIN WORKSPACE</p>
    </main>
  );
}
