"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, Package, ShoppingBag, MessageCircle, ShieldCheck, RefreshCw } from "lucide-react";
import {
  customerRequest,
  getValidCustomerSession,
  requestPhoneOtp,
  verifyPhoneOtp,
  type CustomerOrder,
} from "@/lib/customer-orders";

const formatPrice = (amount: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(amount);

const statusLabel: Record<string, string> = {
  pending_confirmation: "Waiting for store confirmation",
  confirmed: "Order confirmed",
  preparing: "Preparing your order",
  out_for_delivery: "Out for delivery",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export default function OrdersPage() {
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [orders, setOrders] = useState<CustomerOrder[]>([]);
  const [verified, setVerified] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const loadOrders = async (userId: string) => {
    const result = await customerRequest<CustomerOrder[]>(
      `customer_orders?select=id,customer_name,phone,items,subtotal,payment_preference,status,created_at&user_id=eq.${encodeURIComponent(userId)}&order=created_at.desc&limit=50`
    );
    setOrders(result);
    setVerified(true);
  };

  useEffect(() => {
    let active = true;
    const restoreVerifiedCustomer = async () => {
      try {
        const session = await getValidCustomerSession();
        if (!session?.user.id) return;
        const savedPhone = (session.user.phone ?? "").replace(/\\D/g, "").slice(-10);
        if (!savedPhone) return;
        const result = await customerRequest<CustomerOrder[]>(
          `customer_orders?select=id,customer_name,phone,items,subtotal,payment_preference,status,created_at&user_id=eq.${encodeURIComponent(session.user.id)}&order=created_at.desc&limit=50`
        );
        if (active) {
          setPhone(savedPhone);
          setOrders(result);
          setVerified(true);
        }
      } catch {
        // An expired session simply returns the customer to phone verification.
      }
    };
    void restoreVerifiedCustomer();
    return () => { active = false; };
  }, []);

  const handleSendOtp = async () => {
    setMessage("");
    const cleanPhone = phone.replace(/\\D/g, "");
    if (!/^[6-9]\\d{9}$/.test(cleanPhone)) {
      setMessage("Please enter a valid 10-digit Indian mobile number.");
      return;
    }
    setLoading(true);
    try {
      await requestPhoneOtp(cleanPhone);
      setOtpSent(true);
      setVerified(false);
      setOrders([]);
      setMessage("OTP sent. Please check your SMS.");
    } catch (reason) {
      setMessage(reason instanceof Error ? reason.message : "OTP could not be sent. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage("");
    setLoading(true);
    try {
      const session = await verifyPhoneOtp(phone, otp);
      await loadOrders(session.user.id);
      setOtpSent(false);
      setMessage("");
    } catch (reason) {
      setMessage(reason instanceof Error ? reason.message : "OTP verification failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const changeNumber = () => {
    setVerified(false);
    setOtpSent(false);
    setOtp("");
    setOrders([]);
    setMessage("");
  };

  return (
    <main className="min-h-screen bg-[#FAF7EF] px-4 pb-32 pt-8 sm:px-6 lg:pt-12">
      <div className="mx-auto max-w-3xl">
        <Link href="/" className="inline-flex items-center gap-2 text-xs font-bold text-[#315F35]">
          <ArrowLeft size={15} /> Continue shopping
        </Link>

        <div className="mt-6 flex items-center gap-3">
          <span className="flex size-12 items-center justify-center rounded-2xl bg-[#EAF3E6] text-[#315F35]">
            <ShoppingBag size={23} />
          </span>
          <div>
            <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-[#806000]">Rashid Mega Mart</p>
            <h1 className="text-2xl font-black text-[#30251F]">Your Orders</h1>
            <p className="mt-1 text-xs text-[#81796F]">No account or password needed.</p>
          </div>
        </div>

        {!verified ? (
          <section className="mt-7 rounded-3xl border border-[#E8DFD1] bg-white p-5 shadow-sm sm:p-7">
            <span className="flex size-12 items-center justify-center rounded-2xl bg-[#F4F0E8] text-[#806000]">
              <ShieldCheck size={24} />
            </span>
            <h2 className="mt-4 text-lg font-extrabold text-[#30251F]">Find your orders</h2>
            <p className="mt-2 text-sm leading-6 text-[#81796F]">
              Apna wahi mobile number enter karein jo checkout par diya tha. Hum OTP bhejenge, verify hote hi aapke orders dikh jayenge.
            </p>

            <form onSubmit={otpSent ? handleVerifyOtp : (event) => { event.preventDefault(); void handleSendOtp(); }} className="mt-5 space-y-3">
              <label className="block text-xs font-bold text-[#30251F]">
                Mobile number
                <input
                  required
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel"
                  pattern="[6-9][0-9]{9}"
                  maxLength={10}
                  value={phone}
                  onChange={(event) => setPhone(event.target.value.replace(/\\D/g, "").slice(0, 10))}
                  placeholder="10-digit mobile number"
                  className="mt-1.5 min-h-12 w-full rounded-xl border border-[#E8DFD1] bg-[#FAF7EF] px-3 text-sm outline-none focus:border-[#168447] focus:ring-2 focus:ring-[#168447]/10"
                  disabled={otpSent}
                />
              </label>

              {otpSent ? (
                <label className="block text-xs font-bold text-[#30251F]">
                  6-digit OTP
                  <input
                    required
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    pattern="[0-9]{6}"
                    maxLength={6}
                    value={otp}
                    onChange={(event) => setOtp(event.target.value.replace(/\\D/g, "").slice(0, 6))}
                    placeholder="Enter OTP"
                    className="mt-1.5 min-h-12 w-full rounded-xl border border-[#E8DFD1] bg-[#FAF7EF] px-3 text-sm tracking-[0.3em] outline-none focus:border-[#168447] focus:ring-2 focus:ring-[#168447]/10"
                  />
                  <button type="button" onClick={() => void handleSendOtp()} className="mt-2 text-[11px] font-bold text-[#168447] underline">
                    Resend OTP
                  </button>
                </label>
              ) : null}

              {message ? <p role="status" className="rounded-xl bg-[#F4F0E8] px-3 py-2.5 text-xs leading-5 text-[#625F56]">{message}</p> : null}

              <button
                type="submit"
                disabled={loading}
                className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#168447] px-4 py-3 text-sm font-extrabold text-white shadow-sm transition hover:bg-[#106B38] disabled:cursor-wait disabled:opacity-60"
              >
                {loading ? "Please wait…" : otpSent ? "Verify & View Orders" : "Send OTP"}
              </button>
            </form>
            <p className="mt-4 flex items-center justify-center gap-1.5 text-center text-[10px] text-[#81796F]">
              <ShieldCheck size={13} /> OTP is only for order verification — no account is created by you.
            </p>
          </section>
        ) : (
          <section className="mt-7">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#D8E8D7] bg-[#F1F7EF] p-3">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#668064]">Verified mobile</p>
                <p className="mt-0.5 text-sm font-extrabold text-[#315F35]">+91 {phone}</p>
              </div>
              <button type="button" onClick={changeNumber} className="min-h-10 rounded-lg px-3 text-xs font-bold text-[#315F35] hover:bg-white">
                Change number
              </button>
            </div>

            {orders.length ? (
              <div className="space-y-4">
                {orders.map((order) => (
                  <article key={order.id} className="rounded-2xl border border-[#E8DFD1] bg-white p-4 shadow-sm sm:p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="text-xs font-extrabold text-[#30251F]">Order #{order.id.slice(0, 8).toUpperCase()}</p>
                        <p className="mt-1 text-[10px] text-[#81796F]">{new Date(order.created_at).toLocaleString("en-IN")}</p>
                      </div>
                      <span className="rounded-full bg-[#EAF3E6] px-3 py-1.5 text-[10px] font-extrabold text-[#315F35]">
                        {statusLabel[order.status] ?? order.status}
                      </span>
                    </div>
                    <div className="mt-4 space-y-2 border-t border-[#F0ECE5] pt-3">
                      {order.items.map((item, index) => (
                        <div key={index} className="flex justify-between gap-3 text-xs">
                          <span className="text-[#625F56]">{item.name} × {item.quantity}</span>
                          <span className="shrink-0 font-bold text-[#30251F]">{formatPrice(item.line_total)}</span>
                        </div>
                      ))}
                    </div>
                    <div className="mt-4 flex justify-between border-t border-[#F0ECE5] pt-3 text-sm">
                      <span className="font-bold text-[#625F56]">Kit base subtotal</span>
                      <span className="font-black text-[#315F35]">{formatPrice(order.subtotal)}</span>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="rounded-3xl border border-[#E8DFD1] bg-white px-5 py-9 text-center shadow-sm">
                <Package size={28} className="mx-auto text-[#806000]" />
                <h2 className="mt-4 text-lg font-extrabold text-[#30251F]">No orders found</h2>
                <p className="mx-auto mt-2 max-w-sm text-xs leading-5 text-[#81796F]">
                  Is mobile number se abhi koi website order save nahi hai. WhatsApp par bheje gaye purane messages yahan automatically import nahi honge.
                </p>
                <Link href="/kits" className="mt-5 inline-flex min-h-11 items-center justify-center rounded-xl bg-[#168447] px-5 text-xs font-extrabold text-white">
                  Browse grocery kits
                </Link>
              </div>
            )}
          </section>
        )}

        <a href="https://wa.me/918962531603" target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-xl border border-[#D8E8D7] bg-white px-4 text-xs font-bold text-[#315F35]">
          <MessageCircle size={16} /> Need help? Contact the store
        </a>
      </div>
    </main>
  );
}
