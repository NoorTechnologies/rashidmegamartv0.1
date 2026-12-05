import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ShieldCheck, Truck, Package, Wallet, ClipboardList } from "lucide-react";
import Footer from "@/components/Footer";
import LaunchCountdown from "@/components/LaunchCountdown";
import SponsoredBanner from "@/components/SponsoredBanner";
import KitCard from "@/components/KitCard";
import { getStoreKits } from "@/lib/catalog";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const kits = await getStoreKits();
  const availableKits = kits.filter((kit) => kit.isAvailable);
  const featuredKits = availableKits.filter((kit) => kit.isFeatured).slice(0, 6);
  const displayKits = featuredKits.length ? featuredKits : availableKits.slice(0, 6);
  const startingPrice = availableKits.length
    ? Math.min(...availableKits.map((kit) => kit.price))
    : null;

  return (
    <main className="min-h-screen w-full overflow-x-clip bg-[#FAF7EF]">
      <LaunchCountdown />
      <section data-reveal-group className="relative overflow-hidden bg-gradient-to-b from-[#F1EBDD] via-white to-[#FAF7EF] px-3 pb-7 pt-4 text-[#202124] sm:px-5 sm:pb-12 sm:pt-10">
        <div className="pointer-events-none absolute -left-24 top-10 h-64 w-64 rounded-full bg-[#F7C928]/15 blur-[90px]" />
        <div className="pointer-events-none absolute -right-24 bottom-0 h-72 w-72 rounded-full bg-[#168447]/[0.07] blur-[90px]" />
        <div className="relative mx-auto flex w-full max-w-7xl flex-col items-center text-center">
          <span data-reveal-item className="inline-flex items-center gap-2 rounded-full border border-[#F7C928]/40 bg-white/90 px-4 py-2 text-[10px] font-bold tracking-wide text-[#168447] shadow-sm sm:text-xs">
            <Package size={15} /> GROCERY KITS FOR EVERYDAY NEEDS
          </span>
          <div className="mt-3 flex flex-col items-center sm:mt-5">
            <Image data-reveal-item src="/images/logo.png" alt="Rashid Mega Mart Logo" width={110} height={110} priority className="h-[72px] w-[112px] object-contain sm:h-[88px] sm:w-[140px]" />
            <h1 data-reveal-item className="mt-2 max-w-2xl text-[25px] font-black leading-[1.08] tracking-tight text-[#202124] sm:mt-3 sm:text-4xl md:text-5xl">
              Welcome to <span className="mt-1 block text-[#168447]">Rashid Mega Mart</span>
            </h1>
            <p data-reveal-item className="mt-2 max-w-md text-xs leading-5 text-[#686868] sm:mt-3 sm:text-sm sm:leading-6">
              Thoughtfully packed grocery kits for your home, at great value.
            </p>
          </div>
          <div data-reveal-item className="relative mt-1 w-full max-w-[560px] sm:mt-3">
            <div className="pointer-events-none absolute inset-x-8 bottom-2 h-10 rounded-full bg-[#F7C928]/20 blur-2xl" />
            <div className="relative mx-auto h-[148px] w-full overflow-hidden rounded-2xl min-[390px]:h-[164px] sm:h-[340px] sm:rounded-3xl">
              <Image src="/hero.png" alt="Rashid Mega Mart grocery kits" fill priority loading="eager" sizes="(max-width: 640px) 100vw, 560px" className="object-contain drop-shadow-[0_12px_22px_rgba(0,0,0,0.12)]" />
            </div>
          </div>
          <div data-reveal-item className="mt-3 flex w-full max-w-[520px] flex-col gap-2 min-[420px]:flex-row sm:mt-5">
            <Link href="/kits" className="rmm-button-primary inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm shadow-sm">
              Explore Grocery Kits <ArrowRight size={18} />
            </Link>
          </div>
          <div data-reveal-item className="mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-[10px] font-semibold text-[#686868] sm:mt-5 sm:gap-x-5 sm:text-xs">
            <span className="flex items-center gap-2"><ShieldCheck size={16} className="text-[#168447]" /> Value-packed combos</span>
            <span className="flex items-center gap-2"><Truck size={16} className="text-[#168447]" /> Delivery on confirmation</span>
          </div>
        </div>
      </section>


      {startingPrice !== null && (
        <section data-reveal className="mx-auto w-full max-w-7xl px-3 pt-3 min-[480px]:px-5 sm:pt-4 md:px-6 lg:px-8" aria-label="Grocery kit starting price">
          <Link
            href="/kits"
            className="group flex min-h-12 items-center justify-between gap-3 rounded-xl border border-[#D8CBB8] bg-white px-3.5 py-2.5 shadow-sm transition hover:border-[#800020] hover:shadow-md sm:px-4"
          >
            <span className="flex min-w-0 items-center gap-2.5">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#F1EBDD] text-[#168447]">
                <Package size={16} />
              </span>
              <span className="min-w-0">
                <span className="block truncate text-[10px] font-black uppercase tracking-wide text-[#106B38] sm:text-xs">GROCERY KITS STARTING AT</span>
                <span className="block text-lg font-black leading-tight text-[#800020] sm:text-2xl">₹{startingPrice.toLocaleString("en-IN")} <span className="text-[10px] font-bold text-[#686868] sm:text-xs">· {availableKits.length} kits to explore</span></span>
              </span>
            </span>
            <span className="inline-flex shrink-0 items-center gap-1 text-[10px] font-bold text-[#168447] sm:text-xs">
              View kits <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
            </span>
          </Link>
        </section>
      )}

      <section data-reveal className="mx-auto w-full max-w-7xl px-3 pb-10 pt-7 min-[480px]:px-5 sm:pb-14 sm:pt-10 md:px-6 lg:px-8">
        <div className="mb-5 flex items-end justify-between gap-3 sm:mb-6">
          <div>
            <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#806000] sm:text-xs">Smart shopping combos</p>
            <h2 className="mt-1 text-xl font-extrabold text-[#168447] sm:text-2xl">Our Grocery Kits</h2>
          </div>
          <Link href="/kits" className="inline-flex shrink-0 items-center gap-1 text-[11px] font-bold text-[#168447] transition hover:text-[#106B38] sm:text-xs">View All <ArrowRight size={15} /></Link>
        </div>
        {displayKits.length ? (
          <div data-reveal-group className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
            {displayKits.map((kit, index) => (
              <div key={kit.id} data-reveal-item><KitCard kit={kit} eagerImage={index < 2} /></div>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6 text-center sm:p-8">
            <Package className="mx-auto text-[#F7C928]" size={30} />
            <p className="mt-2 text-sm font-semibold text-[#686868]">Grocery kits will be available soon.</p>
          </div>
        )}
      </section>

      <SponsoredBanner fontClassName="font-sans" />

      <section data-reveal className="mx-auto w-full max-w-7xl px-3 py-8 min-[480px]:px-5 sm:py-12 md:px-6 lg:px-8">
        <div className="mx-auto mb-6 max-w-2xl text-center sm:mb-8">
          <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#806000] sm:text-xs">Grocery Shopping, Made Easier</p>
          <h2 className="mt-2 text-2xl font-black tracking-tight text-[#168447] sm:text-3xl">Why Choose Us?</h2>
          <p className="mx-auto mt-2 max-w-lg text-xs leading-5 text-[#686868] sm:text-sm">Skip market trips and fixed grocery combos. Tell us what you need and talk to our team from home.</p>
        </div>

        <div data-reveal-group className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
          {[
            { icon: Truck, problem: "No time to visit the market?", solution: "Send your grocery list on WhatsApp from the comfort of your home.", tint: "bg-[#FAF0C8]", ink: "text-[#806000]" },
            { icon: Package, problem: "Want to know more about our ready-made kits?", solution: "Ask us on WhatsApp about available grocery kits, products and details.", tint: "bg-[#F1EBDD]", ink: "text-[#168447]" },
            { icon: Wallet, problem: "Budget Ka Rakhna Hai Dhyan?", solution: "Apne budget ke hisaab se available ready-made kits dekhein.", tint: "bg-[#EAF3E9]", ink: "text-[#168447]" },
            { icon: ClipboardList, problem: "Finding it difficult to manage monthly groceries?", solution: "Explore kits for your monthly needs and confirm your order details.", tint: "bg-[#F1EBDD]", ink: "text-[#202124]" },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <article data-reveal-item key={item.problem} className="flex gap-3 rounded-2xl border border-[#E8DFD1] bg-white p-4 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md sm:gap-4 sm:p-5">
                <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${item.tint} sm:h-12 sm:w-12`}>
                  <Icon size={21} className={item.ink} />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-extrabold text-[#202124] sm:text-base">{item.problem}</h3>
                  <p className="mt-1.5 text-xs leading-5 text-[#686868] sm:text-sm">{item.solution}</p>
                </div>
              </article>
            );
          })}
        </div>

        <div className="mt-4 rounded-xl border border-[#E8DFD1] bg-white px-3 py-3 text-center sm:mt-7 sm:rounded-2xl sm:px-6 sm:py-6">
          <p className="text-base font-black text-[#202124] sm:text-lg">Build a Grocery Kit That Fits Your Needs</p>
          <p className="mx-auto mt-1.5 max-w-lg text-xs leading-5 text-[#686868] sm:text-sm">Customize a ready-made kit, adjust quantities and add the groceries you need.</p>
          <div className="mt-4 flex flex-col justify-center gap-2 min-[420px]:flex-row">
            <a href="https://wa.me/918962531603?text=Namaste%2C%20mujhe%20apni%20grocery%20kit%20customize%20karni%20hai." target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#168447] px-5 py-3 text-xs font-bold text-white shadow-sm transition hover:bg-[#106B38] sm:text-sm">
              <Image src="/Whatsapp-3d.svg" alt="" width={20} height={20} className="h-5 w-5 object-contain" /> Ask us on WhatsApp
            </a>
            <Link href="/kits" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[#D8CBB8] bg-white px-5 py-3 text-xs font-bold text-[#168447] transition hover:border-[#168447] sm:text-sm">
              Explore Ready-Made Kits <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      <section data-reveal className="relative isolate overflow-hidden bg-[#F8F9FA] px-3 py-10 sm:px-5 sm:py-16 md:px-6 lg:px-8">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 opacity-40" style={{ backgroundImage: "radial-gradient(#16844722 1px, transparent 1px)", backgroundSize: "18px 18px" }} />
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto mb-7 max-w-2xl text-center sm:mb-10">
            <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-[#806000] sm:text-xs">Need a little help?</p>
            <h2 className="mt-2 text-2xl font-black tracking-tight text-[#168447] sm:text-3xl">Frequently Asked Questions</h2>
            <p className="mt-2 text-xs leading-5 text-[#686868] sm:text-sm">Quick answers about ordering grocery kits from Rashid Mega Mart.</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 sm:gap-4">
            {[
              { title: "Orders", items: [
                ["How do I place an order?", "Choose a grocery kit and send your order details through WhatsApp. Our team will review and confirm the order with you."],
                ["Do I need to create an account?", "No account is required to place an order. You can contact us directly on WhatsApp."]
              ]},
              { title: "Delivery", items: [
                ["Do you deliver in Rewa?", "Delivery availability and the applicable area are confirmed by our team when you place your order."],
                ["When will my order arrive?", "Our team will confirm the delivery timing with you before the order is finalized."]
              ]},
              { title: "Payments", items: [
                ["Which payment methods are available?", "Cash on delivery and UPI on delivery are available. Please confirm the payment details with our team."],
                ["Is my order confirmed immediately?", "Your order is confirmed after our team reviews and approves the details on WhatsApp."]
              ]},
              { title: "Kits & Pricing", items: [
                ["Can I customize a grocery kit?", "Yes. Ask our team about adjusting quantities or adding items; availability and the final price will be confirmed before approval."],
                ["Are kit prices fixed?", "The displayed kit price is based on its listed items. Any requested changes may affect the total, which our team will confirm."]
              ]}
            ].map((group) => (
              <article key={group.title} className="rounded-2xl border border-[#E8DFD1] bg-white p-4 shadow-sm sm:p-5">
                <h3 className="mb-3 text-base font-extrabold text-[#168447] sm:text-lg">{group.title}</h3>
                <div className="divide-y divide-[#EEE8DE]">
                  {group.items.map(([question, answer]) => (
                    <details key={question} className="group py-3 first:pt-0 last:pb-0">
                      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-bold text-[#202124] marker:hidden [&::-webkit-details-marker]:hidden">
                        <span>{question}</span>
                        <span aria-hidden="true" className="shrink-0 text-lg font-medium text-[#168447] transition-transform group-open:rotate-45">+</span>
                      </summary>
                      <p className="mt-2 pr-5 text-xs leading-5 text-[#686868] sm:text-sm sm:leading-6">{answer}</p>
                    </details>
                  ))}
                </div>
              </article>
            ))}
          </div>
          <p className="mt-5 text-center text-xs text-[#686868]">Still have a question? <a href="https://wa.me/918962531603" target="_blank" rel="noopener noreferrer" className="font-bold text-[#168447] underline underline-offset-4">Chat with us on WhatsApp</a>.</p>
        </div>
      </section>

      <Footer />
    </main>
  );
}
