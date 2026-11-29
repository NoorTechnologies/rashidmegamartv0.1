"use client";
import Image from "next/image";
import Link from "next/link";
import {useState,type FormEvent} from "react";
import {useRouter} from "next/navigation";
import {ArrowLeft,LockKeyhole,ShieldCheck,Eye,EyeOff} from "lucide-react";

const ADMIN_EMAIL="technoorpvt@gmail.com";

export default function AdminLogin(){
 const router=useRouter();
 const[password,setPassword]=useState("");
 const[showPassword,setShowPassword]=useState(false);
 const[busy,setBusy]=useState(false);
 const[error,setError]=useState("");

 async function signIn(event:FormEvent<HTMLFormElement>){
  event.preventDefault();
  setBusy(true);setError("");
  try{
   const response=await fetch("/api/admin",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"password-login",email:ADMIN_EMAIL,password})});
   const payload=await response.json();
   if(!response.ok)throw new Error(payload.error||"Admin sign in failed.");
   router.replace("/admin");
  }catch(reason){setError(reason instanceof Error?reason.message:"Unable to sign in. Please try again.");}
  finally{setBusy(false);}
 }

 return <main className="relative grid min-h-dvh place-items-center overflow-hidden bg-[#F8F3EA] px-4 py-10">
  <div className="pointer-events-none absolute -left-24 -top-24 size-80 rounded-full bg-[#87354A]/15 blur-3xl"/>
  <div className="pointer-events-none absolute -bottom-24 -right-16 size-96 rounded-full bg-[#28784C]/15 blur-3xl"/>
  <section className="relative w-full max-w-[440px] overflow-hidden rounded-[30px] border border-white/80 bg-white/75 shadow-[0_28px_90px_rgba(73,43,37,.13)] backdrop-blur-2xl">
   <div className="bg-[linear-gradient(125deg,#67283B,#87354A_48%,#28784C)] px-7 pb-8 pt-7 text-white">
    <Image src="/images/logo.png" alt="Rashid Mega Mart" width={82} height={82} priority className="size-[76px] rounded-2xl bg-white object-contain p-2"/>
    <p className="mt-6 text-[10px] font-black uppercase tracking-[.24em] text-white/70">Rashid Mega Mart</p>
    <h1 className="mt-2 text-3xl font-black">Admin sign in</h1>
    <p className="mt-2 text-sm text-white/80">Sign in securely to manage your store.</p>
   </div>
   <form onSubmit={signIn} className="space-y-4 p-7">
    <label className="block text-xs font-bold text-[#4D4038]">Admin email
     <span className="mt-2 flex min-h-12 items-center rounded-xl border border-[#E6DCCF] bg-[#F8F5EF] px-4 text-sm font-semibold text-[#5C5148]">{ADMIN_EMAIL}</span>
    </label>
    <label className="block text-xs font-bold text-[#4D4038]">Password
     <span className="relative mt-2 block">
      <LockKeyhole className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8A7D72]" size={17}/>
      <input required minLength={8} type={showPassword?"text":"password"} autoComplete="current-password" value={password} onChange={event=>setPassword(event.target.value)} className="min-h-12 w-full rounded-xl border border-[#E6DCCF] bg-white pl-11 pr-12 text-sm outline-none focus:border-[#28784C]" placeholder="Enter admin password"/>
      <button type="button" onClick={()=>setShowPassword(value=>!value)} aria-label={showPassword?"Hide password":"Show password"} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-2 text-[#8A7D72]">{showPassword?<EyeOff size={17}/>:<Eye size={17}/>}</button>
     </span>
    </label>
    {error&&<p role="alert" className="rounded-xl bg-red-50 p-3 text-xs leading-5 text-red-700">{error}</p>}
    <button disabled={busy} className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[linear-gradient(110deg,#762D40,#28784C)] text-sm font-extrabold text-white disabled:opacity-60"><ShieldCheck size={17}/>{busy?"Signing in…":"Sign in to Admin"}</button>
    <p className="text-center text-[10px] leading-5 text-[#82766C]">Only the authorized admin account can access this workspace.</p>
    <Link href="/" className="block text-center text-xs font-bold text-[#762D40]"><ArrowLeft className="mr-1 inline" size={13}/> Return to storefront</Link>
   </form>
  </section>
 </main>;
}
