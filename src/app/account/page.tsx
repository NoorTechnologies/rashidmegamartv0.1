"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import {
  ArrowLeft, Eye, EyeOff, LockKeyhole, Mail, UserRound, ShoppingBag,
  Package, LogOut, ChevronRight, ShieldCheck, Clock3, MapPin, Heart,
  Headset
} from "lucide-react";
import {
  signInWithPassword, signUpWithPassword, getValidCustomerSession,
  signOutCustomer, customerRequest, updateCustomerProfile, type CustomerSession, type CustomerOrder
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
  const [profileOpen, setProfileOpen] = useState(false);
  const [profileName, setProfileName] = useState("");
  const [profilePhone, setProfilePhone] = useState("");
  const [profileBusy, setProfileBusy] = useState(false);
  const [profileMessage, setProfileMessage] = useState("");
  const [profileError, setProfileError] = useState("");

  useEffect(() => {
    let active = true;
    getValidCustomerSession().then(async (session) => {
      if (!active) return;
      setCustomer(session);
      if (session?.user.email) setEmail(session.user.email);
      if (session?.user.user_metadata?.full_name) {
        const savedName = String(session.user.user_metadata.full_name);
        setName(savedName);
        setProfileName(savedName);
      }
      if (session?.user.user_metadata?.phone) setProfilePhone(String(session.user.user_metadata.phone));
      if (session?.user.id) {
        try {
          const result = await customerRequest<CustomerOrder[]>(
            `customer_orders?select=id,items,subtotal,status,created_at&user_id=eq.${encodeURIComponent(session.user.id)}&order=created_at.desc&limit=50`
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

  async function handleProfileSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setProfileBusy(true);
    setProfileError("");
    setProfileMessage("");
    try {
      const updated = await updateCustomerProfile({ fullName: profileName, phone: profilePhone });
      setCustomer(updated);
      setName(String(updated.user.user_metadata?.full_name || profileName.trim()));
      setProfileMessage("Your profile has been updated successfully.");
    } catch (reason) {
      setProfileError(reason instanceof Error ? reason.message : "We could not update your profile. Please try again.");
    } finally {
      setProfileBusy(false);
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
    const initials = displayName.trim().charAt(0).toUpperCase() || "N";
    const accountRows = [
      { title: "My Orders", description: "Track and manage orders", href: "/orders", Icon: Package },
      { title: "Edit Profile", description: "Update your name and mobile number", href: "#edit-profile", Icon: UserRound },
      { title: "Saved Addresses", description: "Manage delivery addresses", href: "/account?section=addresses", Icon: MapPin },
      { title: "My Wishlist", description: "Your saved products", href: "/account?section=wishlist", Icon: Heart },
    ];

    return (
      <main className="min-h-[75vh] bg-[#FAF7EF] px-3 py-5 pb-32 text-[#202124] sm:px-5 sm:py-8">
        <section className="mx-auto w-full max-w-3xl overflow-hidden rounded-[22px] border border-[#E8DFD1] bg-white shadow-sm">
          <div className="px-3 pt-3 sm:px-4">
            <h1 className="text-[15px] font-bold tracking-tight text-[#202124]">My Account</h1>
          </div>

          <div className="flex items-center gap-3 px-3 pb-3 pt-2 sm:px-4">
            <span className="flex size-[50px] shrink-0 items-center justify-center rounded-full bg-[#F3E7E8] text-[20px] font-semibold text-[#963846]">
              {initials}
            </span>
            <div className="min-w-0 flex-1">
              <h2 className="truncate text-[14px] font-bold leading-5 text-[#202124]">Welcome back, {displayName}!</h2>
              <p className="text-[11px] text-[#686868]">{customer.user.email || "Customer account"}</p>
            </div>
            <span className="shrink-0 rounded-full bg-[#06351F] px-2.5 py-1 text-[10px] font-semibold text-[#16C76A]">Active</span>
          </div>

          <div className="grid grid-cols-3 px-2 pb-3 pt-1">
            <Link href="/orders" className="rounded-lg py-2 text-center transition hover:bg-[#FAF7EF]">
              <strong className="block text-[18px] font-bold tabular-nums text-[#202124]">{String(orders.length).padStart(2, "0")}</strong>
              <span className="mt-2 block text-[11px] text-[#686868]">Orders</span>
            </Link>
            <Link href="/account?section=addresses" className="rounded-lg py-2 text-center transition hover:bg-[#FAF7EF]">
              <strong className="block text-[18px] font-bold tabular-nums text-[#202124]">00</strong>
              <span className="mt-2 block text-[11px] text-[#686868]">Addresses</span>
            </Link>
            <Link href="/account?section=wishlist" className="rounded-lg py-2 text-center transition hover:bg-[#FAF7EF]">
              <strong className="block text-[18px] font-bold tabular-nums text-[#202124]">00</strong>
              <span className="mt-2 block text-[11px] text-[#686868]">Wishlist</span>
            </Link>
          </div>

          <div className="px-3 pb-2 sm:px-4">
            <div className="space-y-0.5">
              {accountRows.map(({ title, description, href, Icon }) => {
                const content = (
                  <>
                    <span className="flex w-[17px] shrink-0 items-center justify-center text-[#A83D50]">
                      <Icon size={17} strokeWidth={1.8} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <strong className="block text-[13px] font-bold leading-[18px] text-[#29231F]">{title}</strong>
                      <small className="block text-[10px] leading-[15px] text-[#817A74]">{description}</small>
                    </span>
                    <ChevronRight size={17} className="shrink-0 text-[#817A74] transition group-hover:translate-x-0.5" />
                  </>
                );
                return title === "Edit Profile" ? (
                  <button key={title} type="button" aria-expanded={profileOpen} aria-controls="edit-profile" onClick={() => { setProfileOpen(value => !value); setProfileMessage(""); setProfileError(""); }} className="group flex min-h-[51px] w-full items-center gap-3 rounded-lg py-1.5 text-left transition hover:bg-[#FAF7EF]">
                    {content}
                  </button>
                ) : (
                  <Link key={title} href={href} className="group flex min-h-[51px] items-center gap-3 rounded-lg py-1.5 transition hover:bg-[#FAF7EF]">
                    {content}
                  </Link>
                );
              })}

              {profileOpen && (
                <form id="edit-profile" onSubmit={handleProfileSave} className="my-3 rounded-2xl border border-[#E8DFD1] bg-[#FFFEFB] p-4">
                  <div className="mb-3">
                    <h2 className="text-sm font-bold text-[#29231F]">Edit Profile</h2>
                    <p className="mt-1 text-[11px] text-[#817A74]">Keep your account and delivery contact details up to date.</p>
                  </div>
                  <label className="mb-3 block text-xs font-semibold text-[#30251F]">Full name
                    <input required minLength={2} maxLength={80} autoComplete="name" value={profileName} onChange={event => setProfileName(event.target.value)} className="mt-1.5 min-h-11 w-full rounded-xl border border-[#E8DFD1] bg-white px-3 text-sm outline-none focus:border-[#168447]" placeholder="Your full name" />
                  </label>
                  <label className="mb-3 block text-xs font-semibold text-[#30251F]">Email address
                    <input type="email" value={customer.user.email || ""} readOnly className="mt-1.5 min-h-11 w-full cursor-not-allowed rounded-xl border border-[#E8DFD1] bg-[#F5F2EA] px-3 text-sm text-[#817A74] outline-none" />
                    <span className="mt-1 block text-[10px] font-normal text-[#817A74]">Email address cannot be changed here.</span>
                  </label>
                  <label className="mb-3 block text-xs font-semibold text-[#30251F]">Mobile number
                    <input type="tel" inputMode="numeric" autoComplete="tel" maxLength={10} pattern="[6-9][0-9]{9}" value={profilePhone} onChange={event => setProfilePhone(event.target.value.replace(/\D/g, "").slice(0, 10))} className="mt-1.5 min-h-11 w-full rounded-xl border border-[#E8DFD1] bg-white px-3 text-sm outline-none focus:border-[#168447]" placeholder="Enter 10-digit mobile number" />
                    <span className="mt-1 block text-[10px] font-normal text-[#817A74]">Enter 10 digits starting with 6, 7, 8 or 9.</span>
                  </label>
                  {profileError && <p role="alert" className="mb-3 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">{profileError}</p>}
                  {profileMessage && <p role="status" className="mb-3 rounded-lg bg-[#EAF3E6] px-3 py-2 text-xs text-[#315F35]">{profileMessage}</p>}
                  <div className="flex gap-2">
                    <button type="button" onClick={() => setProfileOpen(false)} className="min-h-10 flex-1 rounded-xl border border-[#E8DFD1] px-3 text-xs font-bold text-[#5F574E]">Close</button>
                    <button type="submit" disabled={profileBusy} className="min-h-10 flex-1 rounded-xl bg-[#168447] px-3 text-xs font-bold text-white disabled:opacity-60">{profileBusy ? "Saving…" : "Save changes"}</button>
                  </div>
                </form>
              )}

              <a href="https://wa.me/918962531603" target="_blank" rel="noopener noreferrer" className="group flex min-h-[51px] items-center gap-3 rounded-lg py-1.5 transition hover:bg-[#FAF7EF]">
                <span className="flex w-[17px] shrink-0 items-center justify-center text-[#A83D50]"><Headset size={17} strokeWidth={1.8} /></span>
                <span className="min-w-0 flex-1">
                  <strong className="block text-[13px] font-bold leading-[18px] text-[#29231F]">Help &amp; Support</strong>
                  <small className="block text-[10px] leading-[15px] text-[#817A74]">We are here to help</small>
                </span>
                <ChevronRight size={17} className="shrink-0 text-[#817A74] transition group-hover:translate-x-0.5" />
              </a>

              <button type="button" disabled={busy} onClick={handleSignOut} className="group flex min-h-[51px] w-full items-center gap-3 rounded-lg py-1.5 text-left transition hover:bg-white/[0.045] disabled:opacity-60">
                <span className="flex w-[17px] shrink-0 items-center justify-center text-[#A83D50]"><LogOut size={17} strokeWidth={1.8} /></span>
                <span className="min-w-0 flex-1">
                  <strong className="block text-[13px] font-bold leading-[18px] text-[#29231F]">{busy ? "Signing out…" : "Logout"}</strong>
                  <small className="block text-[10px] leading-[15px] text-[#817A74]">Sign out of your account</small>
                </span>
                <ChevronRight size={17} className="shrink-0 text-[#817A74]" />
              </button>
            </div>
          </div>
        </section>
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
