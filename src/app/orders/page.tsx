"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, Package, ShoppingBag, MessageCircle, ShieldCheck, LogOut } from "lucide-react";
import { customerRequest, getValidCustomerSession, signOutCustomer, type CustomerOrder } from "@/lib/customer-orders";

const formatPrice = (amount: number) => new Intl.NumberFormat("en-IN", {style:"currency",currency:"INR",maximumFractionDigits:0}).format(amount);
const statusLabel: Record<string,string> = {
  pending_confirmation:"Waiting for store confirmation",
  confirmed:"Order confirmed",
  preparing:"Preparing your order",
  out_for_delivery:"Out for delivery",
  delivered:"Delivered",
  cancelled:"Cancelled",
};
const statusTone: Record<string,string> = {
  pending_confirmation:"bg-amber-50 text-amber-800 border-amber-100",
  confirmed:"bg-blue-50 text-blue-800 border-blue-100",
  preparing:"bg-violet-50 text-violet-800 border-violet-100",
  out_for_delivery:"bg-sky-50 text-sky-800 border-sky-100",
  delivered:"bg-green-50 text-green-800 border-green-100",
  cancelled:"bg-red-50 text-red-700 border-red-100",
};

export default function OrdersPage() {
  const [email,setEmail] = useState("");
  const [orders,setOrders] = useState<CustomerOrder[]>([]);
  const [loading,setLoading] = useState(true);
  const [error,setError] = useState("");

  useEffect(()=>{
    let active=true;
    (async()=>{
      try {
        const session=await getValidCustomerSession();
        if(!session?.user.id) return;
        const result=await customerRequest<CustomerOrder[]>(
          `customer_orders?select=id,customer_name,phone,delivery_address,items,subtotal,payment_preference,status,created_at&user_id=eq.${encodeURIComponent(session.user.id)}&order=created_at.desc&limit=50`
        );
        if(active){setEmail(session.user.email??"");setOrders(result);}
      } catch(reason) {
        if(active)setError(reason instanceof Error?reason.message:"Orders could not be loaded.");
      } finally { if(active)setLoading(false); }
    })();
    return ()=>{active=false;};
  },[]);

  async function handleSignOut(){
    await signOutCustomer();
    window.location.assign("/account");
  }

  return (
    <main className="min-h-screen bg-[#FAF7EF] px-4 pb-32 pt-8 sm:px-6 lg:pt-12">
      <div className="mx-auto max-w-3xl">
        <Link href="/" className="inline-flex items-center gap-2 text-xs font-bold text-[#315F35]"><ArrowLeft size={15}/> Continue shopping</Link>
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex size-12 items-center justify-center rounded-2xl bg-[#EAF3E6] text-[#315F35]"><ShoppingBag size={23}/></span>
            <div><p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-[#806000]">Rashid Mega Mart</p><h1 className="text-2xl font-black text-[#30251F]">Your Orders</h1><p className="mt-1 text-xs text-[#81796F]">Order history and delivery updates</p></div>
          </div>
          {email && <div className="flex items-center gap-2"><Link href="/account" className="inline-flex min-h-10 items-center rounded-xl border border-[#D8E8D7] bg-white px-3 text-xs font-bold text-[#315F35]">My account</Link><button onClick={handleSignOut} className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-[#E8DFD1] bg-white px-3 text-xs font-bold text-[#625F56]"><LogOut size={15}/> Sign out</button></div>}
        </div>

        {loading ? <div className="mt-7 animate-pulse rounded-3xl bg-white p-8"><div className="h-4 w-40 rounded bg-[#E8DFD1]"/><div className="mt-4 h-20 rounded-xl bg-[#F5F2EA]"/></div> :
        !email ? <section className="mt-7 rounded-3xl border border-[#E8DFD1] bg-white p-6 text-center shadow-sm sm:p-9">
          <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-[#EAF3E6] text-[#315F35]"><ShieldCheck size={26}/></span>
          <h2 className="mt-4 text-xl font-black text-[#30251F]">Sign in to view your orders</h2>
          <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-[#81796F]">Create an account with your email and password to securely place orders and track their status. No OTP.</p>
          <Link href="/account?next=/orders" className="mt-5 inline-flex min-h-12 items-center justify-center rounded-xl bg-[#168447] px-6 text-sm font-extrabold text-white">Sign in / Create account</Link>
        </section> :
        <section className="mt-7">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#D8E8D7] bg-[#F1F7EF] p-3">
            <div><p className="text-[10px] font-bold uppercase tracking-wider text-[#668064]">Signed in as</p><p className="mt-0.5 text-sm font-extrabold text-[#315F35]">{email}</p></div>
            <span className="rounded-full bg-white px-3 py-1.5 text-[10px] font-bold text-[#315F35]">Secure account</span>
          </div>
          {error && <p role="alert" className="mb-4 rounded-xl bg-red-50 p-3 text-xs text-red-700">{error}</p>}
          {orders.length ? <div className="space-y-4">{orders.map(order=><article key={order.id} className="rounded-2xl border border-[#E8DFD1] bg-white p-4 shadow-sm sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs font-extrabold text-[#30251F]">Order #{order.id.slice(0,8).toUpperCase()}</p><p className="mt-1 text-[10px] text-[#81796F]">{new Date(order.created_at).toLocaleString("en-IN")}</p></div><span className={"rounded-full border px-3 py-1.5 text-[10px] font-extrabold "+(statusTone[order.status] || "border-gray-100 bg-gray-50 text-gray-700")}>{statusLabel[order.status]??order.status}</span></div>
            <div className="mt-4 space-y-2 border-t border-[#F0ECE5] pt-3">{order.items.map((item,index)=><div key={index} className="flex justify-between gap-3 text-xs"><span className="text-[#625F56]">{item.name} × {item.quantity}</span><span className="shrink-0 font-bold text-[#30251F]">{formatPrice(item.line_total)}</span></div>)}</div>
            <div className="mt-4 space-y-1 border-t border-[#F0ECE5] pt-3 text-xs text-[#625F56]"><p><b>Mobile:</b> {order.phone}</p><p><b>Delivery address:</b> {Object.values(order.delivery_address||{}).filter(Boolean).join(", ")||"To be confirmed on WhatsApp"}</p><p><b>Payment:</b> {order.payment_preference.toUpperCase()}</p></div><div className="mt-3 flex justify-between border-t border-[#F0ECE5] pt-3 text-sm"><span className="font-bold text-[#625F56]">Kit base subtotal</span><span className="font-black text-[#315F35]">{formatPrice(order.subtotal)}</span></div>
          </article>)}</div> : <div className="rounded-3xl border border-[#E8DFD1] bg-white px-5 py-9 text-center shadow-sm"><Package size={28} className="mx-auto text-[#806000]"/><h2 className="mt-4 text-lg font-extrabold text-[#30251F]">No orders yet</h2><p className="mx-auto mt-2 max-w-sm text-xs leading-5 text-[#81796F]">Your orders will appear here after you complete checkout.</p><Link href="/kits" className="mt-5 inline-flex min-h-11 items-center justify-center rounded-xl bg-[#168447] px-5 text-xs font-extrabold text-white">Browse grocery kits</Link></div>}
        </section>}
        <a href="https://wa.me/918962531603" target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-xl border border-[#D8E8D7] bg-white px-4 text-xs font-bold text-[#315F35]"><MessageCircle size={16}/> Need help? Contact the store</a>
      </div>
    </main>
  );
}
