import Link from "next/link";
import { ArrowUpRight, Mail, Phone } from "lucide-react";

export default function ContactPage() {
  return (
    <main className="min-h-[70vh] bg-[#F8F9FA] px-4 pb-28 pt-8 sm:px-6 sm:pt-12 lg:pb-16">
      <div className="mx-auto max-w-7xl">
        <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#168447]">RASHID MEGA MART</p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#252923] sm:text-4xl">Contact</h1>
        <p className="mt-2 max-w-xl text-sm leading-6 text-[#73786F]">Questions about grocery kits or an order? Reach out to the store owner.</p>

        {/* Owner profile */}
        <section
          data-reveal
          aria-label="Store owner"
          className="mx-auto w-full max-w-7xl px-3 pb-6 pt-4 min-[480px]:px-5 sm:pb-8 md:px-6 lg:px-8"
        >
          <article className="mx-auto w-full max-w-[340px] overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white shadow-sm">
            <div className="relative h-24 overflow-hidden bg-gradient-to-br from-[#F1EBDD] via-white to-[#E8E1D4]">
              <div
                aria-hidden="true"
                className="absolute inset-0 opacity-40"
                style={{
                  backgroundImage: "radial-gradient(#16844722 1px, transparent 1px)",
                  backgroundSize: "16px 16px",
                }}
              />
              <p className="absolute bottom-3 left-4 text-xs font-semibold text-[#5D5A52]">
                Rashid Mega Mart
              </p>
            </div>

            <div className="px-5 pb-5 text-center">
              <div className="-mt-8 flex justify-center">
                <div
                  aria-label="Owner photo placeholder"
                  className="relative flex size-[68px] items-center justify-center overflow-hidden rounded-full border-4 border-white bg-[#F1EBDD] text-lg font-extrabold text-[#168447] shadow-sm"
                >
                  MR
                </div>
              </div>

              <h2 className="mt-4 text-lg font-bold text-[#202124]">
                Mohd Rashid
              </h2>

              <p className="mt-1 text-sm text-[#686868]">
                Owner, Rashid Mega Mart
              </p>

              <p className="mt-1 text-xs text-[#686868]">
                Ghoghar, Rewa
              </p>

              <div className="mt-5 grid grid-cols-2 gap-2">
                <a
                  href="mailto:"
                  aria-label="Email Rashid Mega Mart"
                  className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-[#E5E7EB] px-3 text-sm font-semibold text-[#202124] transition hover:bg-[#F8F9FA]"
                >
                  <Mail size={16} />
                  Email
                </a>

                <a
                  href="tel:+918962531603"
                  className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-[#E5E7EB] px-3 text-sm font-semibold text-[#202124] transition hover:bg-[#F8F9FA]"
                >
                  <Phone size={16} />
                  Call
                </a>
              </div>
            </div>
          </article>
        </section>

        <div className="mx-auto max-w-[340px] text-center">
          <a href="https://wa.me/918962531603" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#168447] px-5 text-sm font-bold text-white transition hover:bg-[#075C2B]">
            Message on WhatsApp <ArrowUpRight size={16} />
          </a>
          <p className="mt-3 text-xs text-[#686868]">Orders are confirmed by the store before processing.</p>
        </div>

        <Link href="/more" className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-[#168447] hover:text-[#075C2B]">More store information <ArrowUpRight size={14}/></Link>
      </div>
    </main>
  );
}
