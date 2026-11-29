"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Eye, EyeOff, LockKeyhole, ShieldCheck } from "lucide-react";

const ADMIN_EMAIL = "technoorpvt@gmail.com";

export default function AdminLogin() {
  const router = useRouter();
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
        body: JSON.stringify({ action: "password-login", email: ADMIN_EMAIL, password }),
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
      <section className="admin-login-card">
        <div className="admin-login-brand">
          <Image src="/images/logo.png" alt="Rashid Mega Mart" width={68} height={68} priority />
          <span>RASHID MEGA MART</span>
          <h1>Welcome back.</h1>
          <p>Sign in to manage orders, grocery kits and store categories.</p>
        </div>
        <form onSubmit={signIn} className="admin-login-form">
          <div className="admin-login-access"><ShieldCheck size={17}/><span>Authorized store owner access</span></div>
          <label className="admin-login-label">Admin email
            <span className="admin-login-email">{ADMIN_EMAIL}</span>
          </label>
          <label className="admin-login-label">Password
            <span className="admin-login-password">
              <LockKeyhole size={17}/>
              <input required minLength={8} type={showPassword ? "text" : "password"} autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Enter your password"/>
              <button type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? "Hide password" : "Show password"}>{showPassword ? <EyeOff size={17}/> : <Eye size={17}/>}</button>
            </span>
          </label>
          {error ? <p className="admin-login-error" role="alert">{error}</p> : null}
          <button type="submit" className="admin-login-submit" disabled={busy}>{busy ? "Signing in…" : "Sign in to dashboard"}</button>
          <p className="admin-login-footnote">Your password is verified securely by Supabase. It is never stored by this website.</p>
          <Link href="/" className="admin-login-back"><ArrowLeft size={14}/> Back to storefront</Link>
        </form>
      </section>
      <p className="admin-login-copyright">RASHID MEGA MART <span>·</span> PRIVATE ADMIN WORKSPACE</p>
    </main>
  );
}
