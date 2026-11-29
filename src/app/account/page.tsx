"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import {
  ArrowLeft, Eye, EyeOff, LockKeyhole, Mail, UserRound, ShoppingBag,
  Package, LogOut, ChevronRight, ShieldCheck, Clock3
} from "lucide-react";
import {
  signInWithPassword, signUpWithPassword, getValidCustomerSession,
  signOutCustomer, customerRequest, type CustomerSession, type CustomerOrder
} from "@/lib/customer-orders";

const formatPrice = (amount: number) => new Intl.NumberFormat("en-IN", {style:"currency",currency:"INR",maximumFractionDigits:0}).format(amount);
const statusLabel: Record<string,string> = {
  pending_confirmation:"Waiting for confirmation",
  confirmed:"Order confirmed",
  preparing:"Preparing your order",
  out_for_delivery:"Out for delivery",
  delivered:"Delivered",
  cancelled:"Cancelled",
};
const statusTone: Record<string,string> = {
  pending_confirmation:"bg-amber-50 text-amber-800",
  confirmed:"bg-blue-50 text-blue-800",
  preparing:"bg-violet-50 text-violet-800",
  out_for_delivery:"bg-sky-50 text-sky-800",
  delivered:"bg-green-50 text-green-800",
  cancelled:"bg-red-50 text-red-700",
};

export default function AccountPage() {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [checking, setChecking] = useState(true);
  const [customer, setCustomer] = useState<CustomerSession | null>(null);
  const [orders, setOrders] = useState<CustomerOrder[]>([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getValidCustomerSession().then(async (session) => {
      if (!active) return;
      setCustomer(session);
      if (session?.user.email) setEmail(session.user.email);
      if (session?.user.user_metadata?.full_name) setName(String(session.user.user_metadata.full_name));
      if (session?.user.id) {
        try {
          const result = await customerRequest<CustomerOrder[]>(
            "customer_orders?select=id,items,subtotal,status,created_at&order=created_at.desc&limit=3"
          );
          if (active) setOrders(result);
        } catch {
          if (active) setOrders([]);
        }
      }
    }).catch(() => {
      if (active) setCustomer(null);
    }).finally(() => {
      if (active) setChecking(false);
    });
    return () => { active = false; };
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");
    try {
      if (mode === "signup") {
        const session = await signUpWithPassword({ email, password, fullName: name });
        if (!session) {
          setMessage("Account request received. Open the confirmation link in your email, then sign in here. No OTP is required.");
          setMode("signin");
          setPassword("");
          return;
        }
        setCustomer(session);
      } else {
        const session = await signInWithPassword(email, password);
        setCustomer(session);
      }
      const next = new URLSearchParams(window.location.search).get("next");
      const safeNext = next && next.startsWith("/") && !next.startsWith("//") && !next.includes("\\") ? next : "/orders";
      window.location.assign(safeNext);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "We could not complete your request. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function handleSignOut() {
    setBusy(true);
    await signOutCustomer();
    setCustomer(null);
    setOrders([]);
    setPassword("");
    setMode("signin");
    setMessage("You have been signed out.");
    setBusy(false);
  }

  if (checking) {
    return <main className="min-h-[70vh] bg-[#FAF7EF] px-4 py-10 pb-32"><div className="mx-auto max-w-md animate-pulse rounded-3xl bg-white p-7"><div className="h-5 w-36 rounded bg-[#E8DFD1]"/><div className="mt-4 h-3 w-full rounded bg-[#F1EBDD]"/><div className="mt-6 h-12 rounded-xl bg-[#F1EBDD]"/></div></main>;
  }

  if (customer) {
    const displayName = name || String(customer.user.user_metadata?.full_name || "Customer");
    return (
      <main className="min-h-[75vh] bg-[#FAF7EF] px-4 py-8 pb-32 sm:py-12">
        <div className="mx-auto max-w-2xl">
          <Link href="/" className="inline-flex items-center gap-2 text-xs font-bold text-[#315F35]"><ArrowLeft size={15}/> Back to shopping</Link>
          <section className="mt-6 overflow-hidden rounded-[26px] border border-[#E8DFD1] bg-white shadow-[0_18px_55px_rgba(48,37,31,.07)]">
            <div className="border-b border-[#E8EFE6] bg-[#F3F8F1] px-6 py-7 sm:px-8">
              <div className="flex items-center justify-between gap-3">
                <span className="flex size-12 items-center justify-center rounded-2xl bg-white text-[#315F35] shadow-sm"><UserRound size={23}/></span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE9DA] bg-white px-3 py-1.5 text-[9px] font-extrabold text-[#47734A]"><ShieldCheck size={13}/> ACCOUNT ACTIVE</span>
              </div>
              <p className="mt-5 text-[10px] font-extrabold uppercase tracking-[.2em] text-[#668064]">Rashid Mega Mart</p>
              <h1 className="mt-1 text-2xl font-black text-[#30251F]">Hello, {displayName}</h1>
              <p className="mt-2 text-xs text-[#81796F]">{customer.user.email || "Your customer account"}</p>
            </div>
            <div className="grid gap-3 p-5 sm:grid-cols-2 sm:p-7">
              <Link href="/orders" className="group flex min-h-[94px] items-center gap-3 rounded-2xl border border-[#E2EADF] bg-white p-4 transition hover:border-[#AFC9B1] hover:bg-[#FAFCF9]">
                <span className="flex size-11 items-center justify-center rounded-xl bg-[#EAF3E6] text-[#315F35]"><ShoppingBag size={20}/></span>
                <span className="min-w-0 flex-1"><strong className="block text-sm font-extrabold text-[#30251F]">My Orders</strong><small className="mt-1 block text-[10px] text-[#81796F]">Track orders and view receipts</small></span><ChevronRight size={17} className="text-[#839184] transition group-hover:translate-x-0.5"/>
              </Link>
              <Link href="/kits" className="group flex min-h-[94px] items-center gap-3 rounded-2xl border border-[#E8DFD1] bg-white p-4 transition hover:border-[#D9C69B] hover:bg-[#FFFEFA]">
                <span className="flex size-11 items-center justify-center rounded-xl bg-[#FAF2DE] text-[#8A6D31]"><Package size={20}/></span>
                <span className="min-w-0 flex-1"><strong className="block text-sm font-extrabold text-[#30251F]">Browse Kits</strong><small className="mt-1 block text-[10px] text-[#81796F]">Shop everyday grocery essentials</small></span><ChevronRight size={17} className="text-[#839184] transition group-hover:translate-x-0.5"/>
              </Link>
            </div>
            <div className="border-t border-[#F0ECE5] px-5 py-5 sm:px-7">
              <div className="mb-3 flex items-center justify-between"><div><h2 className="text-sm font-black text-[#30251F]">Recent orders</h2><p className="mt-1 text-[10px] text-[#81796F]">Your latest activity</p></div><Link href="/orders" className="text-[10px] font-extrabold text-[#315F35]">View all</Link></div>
              {orders.length ? <div className="space-y-2">{orders.map((order) => <Link key={order.id} href="/orders" className="flex items-center gap-3 rounded-xl border border-[#EEE9E1] p-3 transition hover:bg-[#FCFBF8]"><span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-[#F5F2EA] text-[#766B5A]"><ShoppingBag size={16}/></span><span className="min-w-0 flex-1"><strong className="block text-[11px] font-extrabold text-[#30251F]">Order #{order.id.slice(0,8).toUpperCase()}</strong><small className="mt-1 block text-[9px] text-[#81796F]">{order.items?.length || 0} items · {new Date(order.created_at).toLocaleDateString("en-IN")}</small></span><span className="text-right"><strong className="block text-[11px] font-black text-[#315F35]">{formatPrice(order.subtotal)}</strong><small className={"mt-1 inline-block rounded-full px-2 py-1 text-[8px] font-bold " + (statusTone[order.status] || "bg-gray-100 text-gray-700")}>{statusLabel[order.status] || order.status}</small></span></Link>)}</div> : <div className="rounded-xl bg-[#FAF8F3] px-4 py-5 text-center"><Clock3 size={20} className="mx-auto text-[#9A8D78]"/><p className="mt-2 text-xs font-bold text-[#5E574E]">No orders yet</p><p className="mt-1 text-[10px] text-[#81796F]">Your completed checkout enquiries will appear here.</p></div>}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#F0ECE5] bg-[#FCFBF8] px-5 py-4 sm:px-7">
              <span className="text-[9px] text-[#8B8378]">Signed in securely with email and password</span>
              <button type="button" disabled={busy} onClick={handleSignOut} className="inline-flex min-h-9 items-center gap-2 rounded-lg border border-[#E8DFD1] bg-white px-3 text-[10px] font-extrabold text-[#8C5555] disabled:opacity-60"><LogOut size={14}/> {busy ? "Signing out…" : "Sign out"}</button>
            </div>
          </section>
        </div>
      </main>
    );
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
