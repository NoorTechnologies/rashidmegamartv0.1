import Link from "next/link";
import { ArrowLeft, MapPin, Truck, Clock3, MessageCircle, ShieldCheck } from "lucide-react";

const steps=[
  {title:"Place your order",text:"Add your grocery kits to the cart and submit your details after signing in."},
  {title:"Store confirmation",text:"Our team checks availability, any customisation, final amount and delivery details with you on WhatsApp."},
  {title:"Delivery coordination",text:"Once the order is confirmed, the store coordinates a suitable delivery time with you."},
];

export const metadata={title:"Shipping & Delivery",description:"Delivery coverage, charges and order coordination at Rashid Mega Mart, Rewa."};

export default function DeliveryPolicyPage(){
  return <main className="min-h-screen bg-[#FAF7EF] px-4 py-8 pb-32 sm:px-6 sm:py-12">
    <article className="mx-auto max-w-3xl">
      <Link href="/more" className="inline-flex items-center gap-2 text-xs font-bold text-[#315F35]"><ArrowLeft size={15}/> Back to Help</Link>
      <div className="mt-6 overflow-hidden rounded-[28px] border border-[#E8DFD1] bg-white shadow-[0_18px_55px_rgba(48,37,31,0.06)]">
        <div className="bg-[linear-gradient(135deg,#315F35,#168447)] p-6 text-white sm:p-9">
          <span className="flex size-12 items-center justify-center rounded-2xl bg-white/15"><Truck size={24}/></span>
          <p className="mt-5 text-[10px] font-extrabold uppercase tracking-[0.18em] text-white/70">Rashid Mega Mart · Rewa</p>
          <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">Shipping & Delivery</h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-white/80">Clear information about delivery coverage, charges and how your order reaches you.</p>
        </div>
        <div className="space-y-7 p-5 sm:p-9">
          <section className="rounded-2xl border border-[#DCE8D7] bg-[#F2F7EF] p-4 sm:p-5">
            <div className="flex items-start gap-3"><MapPin className="mt-0.5 shrink-0 text-[#315F35]" size={21}/><div><h2 className="text-base font-extrabold text-[#30251F]">Delivery area & charges</h2><p className="mt-2 text-sm leading-6 text-[#625F56]">Free delivery is available up to 5 km. Delivery across Rewa may be arranged depending on the address and availability. For locations beyond 5 km, any delivery charge will be confirmed by Rashid Mega Mart before the order is accepted.</p></div></div>
          </section>
          <section><h2 className="text-lg font-black text-[#30251F]">How delivery works</h2><div className="mt-4 space-y-3">{steps.map((step,index)=><div key={step.title} className="flex gap-3 rounded-2xl border border-[#EEE8DF] p-4"><span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#EAF3E6] text-xs font-black text-[#315F35]">0{index+1}</span><div><h3 className="text-sm font-extrabold text-[#30251F]">{step.title}</h3><p className="mt-1 text-xs leading-5 text-[#81796F]">{step.text}</p></div></div>)}</div></section>
          <section className="border-t border-[#EEE8DF] pt-6"><div className="flex items-start gap-3"><Clock3 size={20} className="mt-0.5 text-[#806000]"/><div><h2 className="text-sm font-extrabold text-[#30251F]">Delivery timing</h2><p className="mt-1 text-sm leading-6 text-[#81796F]">Delivery timing depends on item availability, your location and store operations. The team will share the expected timing during order confirmation. A checkout enquiry is not a confirmed order until the store approves it.</p></div></div></section>
          <section className="border-t border-[#EEE8DF] pt-6"><div className="flex items-start gap-3"><ShieldCheck size={20} className="mt-0.5 text-[#315F35]"/><div><h2 className="text-sm font-extrabold text-[#30251F]">Order handover</h2><p className="mt-1 text-sm leading-6 text-[#81796F]">Please ensure the delivery address and contact number are correct. Check your items at handover and contact the store promptly if anything is missing, damaged or incorrect.</p></div></div></section>
          <div className="rounded-2xl bg-[#FAF0C8]/70 p-5"><h2 className="text-sm font-extrabold text-[#30251F]">Need to confirm your delivery?</h2><p className="mt-1 text-xs leading-5 text-[#81796F]">Message our team with your address and order reference.</p><a href="https://wa.me/918962531603" target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#168447] px-4 text-xs font-extrabold text-white"><MessageCircle size={16}/> WhatsApp +91 89625 31603</a></div>
        </div>
      </div>
    </article>
  </main>;
}
