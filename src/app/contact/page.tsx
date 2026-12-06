import Link from "next/link";
import { ArrowUpRight, MapPin, Phone, ShieldCheck } from "lucide-react";

const whatsappUrl = "https://wa.me/918962531603";

export default function ContactPage() {
  return (
    <main className="min-h-[70vh] bg-[#F8F9FA] px-4 pb-28 pt-8 sm:px-6 sm:pt-12 lg:pb-16">
      <div className="mx-auto max-w-3xl">
        <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#168447]">RASHID MEGA MART</p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#252923] sm:text-4xl">Contact our store</h1>
        <p className="mt-2 max-w-xl text-sm leading-6 text-[#73786F]">Questions about grocery kits or an order? Reach the store team directly.</p>

        <section aria-labelledby="owner-card-title" className="mt-7 overflow-hidden rounded-[28px] border border-[#E8ECE7] bg-white shadow-[0_18px_50px_rgba(28,55,35,0.08)]">
          <div className="h-2 bg-gradient-to-r from-[#075C2B] via-[#168447] to-[#B7E4C7]" />
          <div className="p-5 sm:p-7">
            <div className="flex items-center gap-4">
              <div aria-hidden="true" className="flex size-[76px] shrink-0 items-center justify-center rounded-[24px] border border-[#168447]/15 bg-[#EAF5ED] text-2xl font-black tracking-tight text-[#075C2B] shadow-inner">RM</div>
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#168447]">Store owner</p>
                <h2 id="owner-card-title" className="mt-1 text-xl font-extrabold tracking-tight text-[#252923]">Rashid</h2>
                <p className="mt-1 text-xs font-medium text-[#7B8178]">Rashid Mega Mart · Rewa, Madhya Pradesh</p>
              </div>
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <div className="flex items-center gap-3 rounded-2xl bg-[#F8FAF8] p-3.5">
                <span className="flex size-10 items-center justify-center rounded-xl bg-white text-[#168447] shadow-sm"><Phone size={18}/></span>
                <div><p className="text-[10px] font-semibold text-[#858B82]">Call / WhatsApp</p><p className="mt-0.5 text-sm font-bold text-[#30372F]">+91 89625 31603</p></div>
              </div>
              <div className="flex items-center gap-3 rounded-2xl bg-[#F8FAF8] p-3.5">
                <span className="flex size-10 items-center justify-center rounded-xl bg-white text-[#168447] shadow-sm"><MapPin size={18}/></span>
                <div><p className="text-[10px] font-semibold text-[#858B82]">Store location</p><p className="mt-0.5 text-sm font-bold text-[#30372F]">Ghoghar, Rewa, MP</p></div>
              </div>
            </div>

            <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[#168447] px-5 text-sm font-extrabold text-white shadow-[0_8px_22px_rgba(22,132,71,0.18)] transition hover:-translate-y-0.5 hover:bg-[#075C2B] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#168447] sm:w-auto">
              Message on WhatsApp <ArrowUpRight size={17}/>
            </a>
            <p className="mt-4 flex items-start gap-2 text-[11px] leading-5 text-[#858B82]"><ShieldCheck size={14} className="mt-0.5 shrink-0 text-[#168447]"/>Orders are confirmed by the store before processing.</p>
          </div>
        </section>

        <Link href="/more" className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-[#168447] hover:text-[#075C2B]">More store information <ArrowUpRight size={14}/></Link>
      </div>
    </main>
  );
}
