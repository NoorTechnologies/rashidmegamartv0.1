import Image from "next/image";
import Link from "next/link";
import FloatingLanguageSwitcher from "@/components/FloatingLanguageSwitcher";
import {
  ArrowUpRight,
  BookOpen,
  ChevronRight,
  CircleHelp,
  FileText,
  Heart,
  MapPin,
  Package,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  Truck,
  UserRound,
} from "lucide-react";

const quickActions = [
  {
    title: "My Orders",
    description: "Track and manage orders",
    href: "/orders",
    icon: Package,
    tone: "maroon",
  },
  {
    title: "My Account",
    description: "Your profile and details",
    href: "/account",
    icon: UserRound,
    tone: "blue",
  },
  {
    title: "Browse Kits",
    description: "Everyday grocery essentials",
    href: "/kits",
    icon: ShoppingBag,
    tone: "green",
  },
  {
    title: "Your Cart",
    description: "Review items before checkout",
    href: "/cart",
    icon: ShoppingCart,
    tone: "yellow",
  },
] as const;

const helpLinks = [
  {
    title: "Shipping & Delivery",
    description: "Coverage, delivery charges and timing",
    href: "/delivery-policy",
    icon: Truck,
  },
  {
    title: "Returns & Refunds",
    description: "Help with damaged or missing items",
    href: "/returns-refunds",
    icon: RotateCcw,
  },
  {
    title: "Privacy Policy",
    description: "How we handle your information",
    href: "/privacy-policy",
    icon: ShieldCheck,
  },
  {
    title: "Terms & Conditions",
    description: "Store policies and customer terms",
    href: "/terms-and-conditions",
    icon: FileText,
  },
];

const toneClasses = {
  maroon: "bg-[#800020]/[0.08] text-[#800020] ring-[#800020]/10",
  green: "bg-[#168447]/[0.09] text-[#168447] ring-[#168447]/10",
  yellow: "bg-[#F7C928]/[0.19] text-[#806000] ring-[#D9A900]/15",
  blue: "bg-[#2875C7]/[0.09] text-[#2867B2] ring-[#2875C7]/10",
};

export default function MorePage() {
  return (
    <main className="relative isolate min-h-[70vh] overflow-hidden bg-[linear-gradient(155deg,#FBFAF7_0%,#F5F7F3_52%,#F8F5F0_100%)] px-3 pb-28 pt-5 sm:px-5 sm:pt-8 lg:pb-16">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute -left-24 top-10 size-64 rounded-full bg-[#800020]/[0.055] blur-[85px]" />
        <div className="absolute -right-24 top-64 size-72 rounded-full bg-[#168447]/[0.075] blur-[90px]" />
        <div className="absolute bottom-20 left-1/3 size-64 rounded-full bg-[#F7C928]/[0.09] blur-[90px]" />
        <div className="absolute right-[22%] top-0 size-48 rounded-full bg-[#2875C7]/[0.045] blur-[80px]" />
      </div>

      <div className="mx-auto w-full max-w-5xl">
        <header className="mb-5 flex items-end justify-between gap-3 sm:mb-7">
          <div>
            <p className="text-[9px] font-extrabold uppercase tracking-[0.22em] text-[#800020]/70 sm:text-[10px]">
              RASHID MEGA MART
            </p>
            <h1 className="mt-1 text-[27px] font-extrabold leading-tight tracking-[-0.055em] text-[#242321] sm:text-3xl">
              More, made simple.
            </h1>
            <p className="mt-1 text-[11px] text-[#77756F] sm:text-sm">
              Everything you need, all in one place.
            </p>
          </div>
          <span className="mb-1 inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/80 bg-white/65 px-2.5 py-1.5 text-[9px] font-bold text-[#547258] shadow-sm backdrop-blur-xl sm:px-3 sm:text-[10px]">
            <MapPin size={12} />
            Rewa, MP
          </span>
        </header>

        <section className="relative mb-5 overflow-hidden rounded-[25px] border border-white/90 bg-white/60 p-4 shadow-[0_16px_45px_rgba(45,43,35,0.07),inset_0_1px_0_rgba(255,255,255,0.95)] backdrop-blur-2xl sm:mb-7 sm:rounded-[30px] sm:p-6">
          <div aria-hidden="true" className="pointer-events-none absolute -right-12 -top-16 size-52 rounded-full border border-[#800020]/[0.07] shadow-[0_0_0_22px_rgba(128,0,32,0.025),0_0_0_48px_rgba(128,0,32,0.018)]" />
          <div className="relative flex items-center gap-3.5 sm:gap-5">
            <div className="flex size-[66px] shrink-0 items-center justify-center rounded-[19px] border border-white bg-white/85 p-2 shadow-[0_8px_24px_rgba(50,40,35,0.09)] sm:size-[82px] sm:rounded-[23px] sm:p-2.5">
              <Image
                src="/images/logo.png"
                alt="Rashid Mega Mart"
                width={160}
                height={100}
                priority
                className="h-full w-full object-contain"
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[8px] font-extrabold uppercase tracking-[0.18em] text-[#168447] sm:text-[9px]">
                FRESH · LOCAL · TRUSTED
              </p>
              <h2 className="mt-1 text-[18px] font-extrabold leading-tight tracking-[-0.045em] text-[#292522] sm:text-[22px]">
                Your neighbourhood store.
              </h2>
              <p className="mt-1 text-[10px] leading-4 text-[#77736D] sm:text-xs">
                Everyday groceries, closer to home.
              </p>
            </div>
            <span className="hidden size-10 shrink-0 items-center justify-center rounded-2xl bg-[#F7C928]/20 text-[#806000] sm:flex">
              <ShoppingBag size={19} />
            </span>
          </div>
          <div className="relative mt-4 flex flex-wrap items-center gap-2 border-t border-[#EAE8E1]/80 pt-3 sm:mt-5 sm:pt-4">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#168447]/10 bg-[#168447]/[0.055] px-2.5 py-1.5 text-[9px] font-bold text-[#28633D]">
              <Truck size={12} /> Free delivery up to 5 KM
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#2875C7]/10 bg-[#2875C7]/[0.055] px-2.5 py-1.5 text-[9px] font-bold text-[#2867B2]">
              <ShieldCheck size={12} /> COD · UPI on delivery
            </span>
          </div>
        </section>

        <section aria-label="Language preferences" className="mb-5 flex items-center justify-between gap-4 rounded-[22px] border border-white/90 bg-white/65 px-4 py-3.5 shadow-[0_8px_26px_rgba(42,40,34,0.05)] backdrop-blur-xl sm:mb-7 sm:px-5">
          <div className="min-w-0">
            <p className="text-[9px] font-extrabold uppercase tracking-[0.17em] text-[#9A8060]">PREFERENCES</p>
            <h2 className="mt-1 text-[13px] font-extrabold text-[#302B27] sm:text-sm">Language</h2>
            <p className="mt-0.5 text-[10px] text-[#89847C] sm:text-[11px]">Choose English or हिंदी.</p>
          </div>
          <FloatingLanguageSwitcher placement="inline" />
        </section>

        <section aria-labelledby="quick-actions-title" className="mb-6 sm:mb-8">
          <div className="mb-3 flex items-end justify-between gap-3">
            <div>
              <p className="text-[9px] font-extrabold uppercase tracking-[0.17em] text-[#9A8060]">
                YOUR SHORTCUTS
              </p>
              <h2 id="quick-actions-title" className="mt-1 text-[16px] font-extrabold tracking-[-0.035em] text-[#292522] sm:text-lg">
                Quick access
              </h2>
            </div>
            <span className="text-[9px] font-semibold text-[#99948B]">4 essentials</span>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3">
            {quickActions.map(({ title, description, href, icon: Icon, tone }) => (
              <Link
                key={href}
                href={href}
                className="group relative flex min-h-[112px] min-w-0 flex-col justify-between overflow-hidden rounded-[19px] border border-white/90 bg-white/65 p-3.5 shadow-[0_7px_24px_rgba(42,40,34,0.045),inset_0_1px_0_rgba(255,255,255,0.95)] backdrop-blur-xl transition duration-300 hover:-translate-y-1 hover:border-white hover:bg-white/85 hover:shadow-[0_14px_30px_rgba(42,40,34,0.09)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#168447] sm:min-h-[132px] sm:rounded-[22px] sm:p-4"
              >
                <span className={`flex size-9 items-center justify-center rounded-[13px] ring-1 ring-inset ${toneClasses[tone]} sm:size-10 sm:rounded-[14px]`}>
                  <Icon size={18} strokeWidth={2.1} />
                </span>
                <span className="mt-3 flex items-end justify-between gap-1">
                  <span className="min-w-0">
                    <span className="block text-[12px] font-extrabold text-[#302B27] sm:text-sm">{title}</span>
                    <span className="mt-0.5 block text-[9px] leading-4 text-[#858078] sm:text-[10px]">{description}</span>
                  </span>
                  <ArrowUpRight size={15} className="mb-0.5 shrink-0 text-[#A39D92] transition duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#800020]" />
                </span>
              </Link>
            ))}
          </div>
        </section>

        <section className="mb-5 overflow-hidden rounded-[23px] border border-white/90 bg-white/60 shadow-[0_12px_35px_rgba(42,40,34,0.055),inset_0_1px_0_rgba(255,255,255,0.95)] backdrop-blur-2xl sm:mb-7 sm:rounded-[26px]">
          <div className="flex items-center gap-3 border-b border-[#ECEAE4]/90 px-4 py-3.5 sm:px-5 sm:py-4">
            <span className="flex size-9 items-center justify-center rounded-[13px] bg-[#168447]/[0.09] text-[#168447]">
              <CircleHelp size={18} />
            </span>
            <div className="min-w-0">
              <h2 className="text-[13px] font-extrabold text-[#302B27] sm:text-sm">Help & information</h2>
              <p className="mt-0.5 text-[9px] text-[#89847C] sm:text-[10px]">Useful details for a smoother shopping experience.</p>
            </div>
          </div>
          <div className="px-3 py-1 sm:px-4">
            {helpLinks.map(({ title, description, href, icon: Icon }, index) => (
              <Link
                key={href}
                href={href}
                className="group flex min-h-[62px] items-center gap-3 rounded-xl px-2.5 transition hover:bg-white/75 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#168447] sm:min-h-[68px] sm:px-3"
              >
                <span className={`flex size-9 shrink-0 items-center justify-center rounded-[12px] ${index === 0 ? "bg-[#168447]/[0.09] text-[#168447]" : index === 1 ? "bg-[#800020]/[0.07] text-[#800020]" : index === 2 ? "bg-[#2875C7]/[0.08] text-[#2867B2]" : "bg-[#F7C928]/[0.18] text-[#806000]"}`}>
                  <Icon size={17} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[11px] font-extrabold text-[#37312C] sm:text-xs">{title}</span>
                  <span className="mt-0.5 block text-[9px] text-[#89847C] sm:text-[10px]">{description}</span>
                </span>
                <ChevronRight size={16} className="shrink-0 text-[#B1AAA0] transition group-hover:translate-x-0.5 group-hover:text-[#168447]" />
              </Link>
            ))}
          </div>
        </section>

        <section className="relative overflow-hidden rounded-[23px] border border-[#168447]/15 bg-white/48 p-4 text-[#254A34] shadow-[0_12px_32px_rgba(30,75,48,0.07),inset_0_1px_0_rgba(255,255,255,0.9)] backdrop-blur-2xl sm:flex sm:items-center sm:justify-between sm:gap-5 sm:rounded-[26px] sm:px-5 sm:py-4">
          <div aria-hidden="true" className="pointer-events-none absolute -right-9 -top-16 size-44 rounded-full border border-[#168447]/10 shadow-[0_0_0_22px_rgba(22,132,71,0.025),0_0_0_48px_rgba(22,132,71,0.018)]" />
          <div className="relative flex min-w-0 items-center gap-3">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-[15px] border border-[#168447]/10 bg-[#168447]/[0.07] backdrop-blur-xl">
              <Image src="/Whatsapp-3d.svg" alt="" width={27} height={27} unoptimized className="size-7 object-contain" />
            </span>
            <div className="min-w-0">
              <p className="text-[8px] font-extrabold uppercase tracking-[0.17em] text-[#168447]/75">WE ARE HERE TO HELP</p>
              <h2 className="mt-0.5 text-[14px] font-extrabold tracking-[-0.02em] text-[#26372C] sm:text-base">Need a hand?</h2>
              <p className="mt-0.5 text-[10px] text-[#6F7C70] sm:text-[11px]">Talk to our store team on WhatsApp.</p>
            </div>
          </div>
          <a
            href="https://wa.me/918962531603"
            target="_blank"
            rel="noopener noreferrer"
            className="relative mt-3 inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-xl border border-[#168447]/20 bg-[#168447]/[0.08] px-4 text-[11px] font-extrabold text-[#17633A] shadow-sm transition hover:-translate-y-0.5 hover:bg-[#168447]/[0.13] active:translate-y-0 sm:mt-0 sm:w-auto sm:shrink-0"
          >
            <span>Chat with us</span> <ArrowUpRight size={15} />
          </a>
        </section>

        <footer className="mt-6 flex flex-col items-center gap-1.5 pb-2 text-center sm:mt-7">
          <div className="flex items-center gap-2 text-[9px] font-semibold text-[#8D887F]">
            <BookOpen size={12} className="text-[#800020]/70" />
            <Link href="/delivery-policy" className="transition hover:text-[#168447]">Delivery info</Link>
            <span className="text-[#C7C1B7]">·</span>
            <Link href="/returns-refunds" className="transition hover:text-[#168447]">Returns</Link>
            <span className="text-[#C7C1B7]">·</span>
            <Link href="/terms-and-conditions" className="transition hover:text-[#168447]">Terms</Link>
          </div>
          <p className="text-[9px] text-[#A09A90]">© {new Date().getFullYear()} Rashid Mega Mart · Rewa</p>
          <p className="inline-flex items-center gap-1 text-[9px] font-semibold text-[#8D887F]">Made with <Heart size={11} fill="currentColor" className="text-[#800020]" aria-label="love" /> by <span className="text-[#800020]">Noor Technologies</span></p>
        </footer>
      </div>
    </main>
  );
}
