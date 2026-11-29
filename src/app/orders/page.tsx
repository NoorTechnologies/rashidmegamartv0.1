"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, Package, ShoppingBag, MessageCircle } from "lucide-react";
import { customerRequest, getValidCustomerSession, type CustomerOrder } from "@/lib/customer-account";

const formatPrice = (amount: number) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(amount);
const statusLabel: Record<string, string> = {
  pending_confirmation: "Waiting for store confirmation",
  confirmed: "Order confirmed",
  preparing: "Preparing your order",
  out_for_delivery: "Out for delivery",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export default function OrdersPage() {
  const [orders, setOrders] = useState<CustomerOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const session = await getValidCustomerSession();
        if (!session) {
          if (active) setMessage("Orders placed through WhatsApp are confirmed directly by our store. For an update, contact us on WhatsApp.");
          return;
        }
        const result = await customerRequest<CustomerOrder[]>(
          `customer_orders?select=id,customer_name,phone,items,subtotal,payment_preference,status,created_at&user_id=eq.${encodeURIComponent(session.user.id)}&order=created_at.desc&limit=30`
        );
        if (active) setOrders(result);
      } catch {
        if (active) setMessage("We couldn't load saved orders right now. Please contact the store for an update.");
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => { active = false; };
  }, []);

  return (
    <main className="min-h-screen bg-[#FAF7EF] px-4 pb-32 pt-8 sm:px-6 lg:pt-12">
      <div className="mx-auto max-w-3xl">
        <Link href="/" className="inline-flex items-center gap-2 text-xs font-bold text-[#315F35]"><ArrowLeft size={15}/> Continue shopping</Link>
        <div className="mt-6 flex items-center gap-3">
          <span className="flex size-12 items-center justify-center rounded-2xl bg-[#EAF3E6] text-[#315F35]"><ShoppingBag size={23}/></span>
          <div><p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-[#806000]">Rashid Mega Mart</p><h1 className="text-2xl font-black text-[#30251F]">My Orders</h1></div>
        </div>
        {loading ? (
          <div className="mt-8 rounded-2xl border border-[#E8DFD1] bg-white p-6 text-sm text-[#81796F]">Loading your orders…</div>
        ) : orders.length ? (
          <div className="mt-7 space-y-4">
            {orders.map((order) => (
              <article key={order.id} className="rounded-2xl border border-[#E8DFD1] bg-white p-4 shadow-sm sm:p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div><p className="text-xs font-extrabold text-[#30251F]">Order #{order.id.slice(0, 8).toUpperCase()}</p><p className="mt-1 text-[10px] text-[#81796F]">{new Date(order.created_at).toLocaleString("en-IN")}</p></div>
                  <span className="rounded-full bg-[#EAF3E6] px-3 py-1.5 text-[10px] font-extrabold text-[#315F35]">{statusLabel[order.status] ?? order.status}</span>
                </div>
                <div className="mt-4 space-y-2 border-t border-[#F0ECE5] pt-3">
                  {order.items.map((item, index) => <div key={index} className="flex justify-between gap-3 text-xs"><span className="text-[#625F56]">{item.name} × {item.quantity}</span><span className="shrink-0 font-bold text-[#30251F]">{formatPrice(item.line_total)}</span></div>)}
                </div>
                <div className="mt-4 flex justify-between border-t border-[#F0ECE5] pt-3 text-sm"><span className="font-bold text-[#625F56]">Subtotal</span><span className="font-black text-[#315F35]">{formatPrice(order.subtotal)}</span></div>
              </article>
            ))}
          </div>
        ) : (
          <div className="mt-8 rounded-3xl border border-[#E8DFD1] bg-white px-5 py-9 text-center shadow-sm">
            <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-[#F4F0E8] text-[#806000]"><Package size={26}/></span>
            <h2 className="mt-4 text-lg font-extrabold text-[#30251F]">No saved orders yet</h2>
            <p className="mx-auto mt-2 max-w-sm text-xs leading-5 text-[#81796F]">{message || "Your saved orders will appear here. WhatsApp orders are confirmed directly by our store."}</p>
            <a href="https://wa.me/918962531603" target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#168447] px-5 text-xs font-extrabold text-white"><MessageCircle size={16}/> Ask about an order</a>
          </div>
        )}
      </div>
    </main>
  );
}
