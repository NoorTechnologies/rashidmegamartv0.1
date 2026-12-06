"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { House, Package, ShoppingCart, UserRound, Menu, Phone } from "lucide-react";
import { useCart } from "@/context/CartContext";
import FloatingLanguageSwitcher from "@/components/FloatingLanguageSwitcher";

export default function BottomNav() {
  const pathname = usePathname();
  const { totalItems } = useCart();
  if (pathname.startsWith("/admin")) return null;
  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <>
      <header className="pointer-events-none fixed inset-x-0 top-3 z-50 hidden px-4 lg:block">
        <nav aria-label="Main navigation" className="pointer-events-auto mx-auto flex h-[72px] max-w-6xl items-center justify-between gap-4 rounded-full border border-[#800020]/10 bg-[linear-gradient(115deg,#FFFEFA_0%,#F7F0DF_55%,#FFF9E9_100%)] px-5 text-[#800020] shadow-[0_14px_40px_rgba(67,29,25,.12),inset_0_1px_0_rgba(255,255,255,.95)] xl:px-7">
          <Link href="/" aria-label="Rashid Mega Mart home" className="flex shrink-0 items-center gap-3">
            <span className="flex size-11 items-center justify-center rounded-full border border-[#F7C928]/60 bg-white/80">
              <Image src="/images/logo.png" alt="" width={38} height={38} priority className="size-9 object-contain"/>
            </span>
            <span className="leading-tight">
              <span className="block text-[13px] font-black tracking-tight text-[#800020]">Rashid Mega Mart</span>
              <span className="mt-0.5 block text-[9px] font-semibold tracking-[.16em] text-[#168447]">FRESH · LOCAL · TRUSTED</span>
            </span>
          </Link>
          <div className="flex items-center gap-1 rounded-full border border-[#800020]/10 bg-white/65 p-1 shadow-[inset_0_1px_2px_rgba(64,24,32,.05)]">
            <Link href="/" aria-current={isActive("/") ? "page" : undefined} className={"inline-flex h-10 items-center gap-2 rounded-full px-3.5 text-[12px] font-bold transition-all " + (isActive("/") ? "bg-[#800020] text-white shadow-sm" : "text-[#800020]/80 hover:bg-[#800020]/[.06]")}>
              <House size={15} strokeWidth={2.2}/>Home
            </Link>
            <Link href="/kits" aria-current={isActive("/kits") ? "page" : undefined} className={"inline-flex h-10 items-center gap-2 rounded-full px-3.5 text-[12px] font-bold transition-all " + (isActive("/kits") ? "bg-[#800020] text-white shadow-sm" : "text-[#800020]/80 hover:bg-[#800020]/[.06]")}>
              <Package size={15} strokeWidth={2.2}/>Kits
            </Link>
            <Link href="/cart" aria-label={`Open cart, ${totalItems} items`} aria-current={isActive("/cart") ? "page" : undefined} className={"relative inline-flex h-10 items-center gap-2 rounded-full border px-3.5 text-[12px] font-extrabold transition-all " + (isActive("/cart") ? "border-[#F7C928] bg-[#F7C928] text-[#800020] shadow-sm" : "border-[#F7C928]/45 bg-[#FFF9E8] text-[#800020] hover:bg-[#F7C928]/25")}>
              <ShoppingCart size={16} strokeWidth={2.2}/>Cart
              {totalItems > 0 && <span className="flex min-w-5 items-center justify-center rounded-full bg-[#168447] px-1.5 py-0.5 text-[10px] font-black text-white">{totalItems > 99 ? "99+" : totalItems}</span>}
            </Link>
            <Link href="/account" aria-current={isActive("/account") ? "page" : undefined} className={"inline-flex h-10 items-center gap-2 rounded-full px-3.5 text-[12px] font-bold transition-all " + (isActive("/account") ? "bg-[#800020] text-white shadow-sm" : "text-[#800020]/80 hover:bg-[#800020]/[.06]")}><UserRound size={15} strokeWidth={2.2}/>Account</Link>
            <Link href="/contact" aria-current={isActive("/contact") ? "page" : undefined} className={"inline-flex h-10 items-center gap-2 rounded-full px-3.5 text-[12px] font-bold transition-all " + (isActive("/contact") ? "bg-[#800020] text-white shadow-sm" : "text-[#800020]/80 hover:bg-[#800020]/[.06]")}><Phone size={15} strokeWidth={2.2}/>Contact</Link>
            <Link href="/more" aria-current={isActive("/more") ? "page" : undefined} className={"inline-flex h-10 items-center gap-2 rounded-full px-3.5 text-[12px] font-bold transition-all " + (isActive("/more") ? "bg-[#800020] text-white shadow-sm" : "text-[#800020]/80 hover:bg-[#800020]/[.06]")}><Menu size={15} strokeWidth={2.2}/>More</Link>
            <FloatingLanguageSwitcher placement="inline" />
          </div>
        </nav>
      </header>

      <nav aria-label="Main navigation" className="fixed inset-x-0 bottom-0 z-50 mx-auto w-full max-w-[520px] px-3 pb-[calc(9px+env(safe-area-inset-bottom))] lg:hidden">
        <div className="grid h-[76px] grid-cols-7 items-center rounded-[25px] border border-[#800020]/10 bg-[linear-gradient(115deg,#FFFEFA_0%,#F7F0DF_55%,#FFF9E9_100%)] px-2 shadow-[0_12px_36px_rgba(67,29,25,.16),inset_0_1px_0_white]">
          <Link href="/" aria-current={isActive("/") ? "page" : undefined} className={"mx-auto flex h-14 w-full flex-col items-center justify-center gap-1 rounded-2xl transition active:scale-95 " + (isActive("/") ? "text-[#800020]" : "text-[#800020]/65")}>
            <span className={"flex size-8 items-center justify-center rounded-full " + (isActive("/") ? "bg-[#800020]/[.08]" : "")}><House size={19} strokeWidth={2.1}/></span>
            <span className={"text-[10px] leading-none " + (isActive("/") ? "font-extrabold" : "font-semibold")}>Home</span>
          </Link>
          <Link href="/kits" aria-current={isActive("/kits") ? "page" : undefined} className={"mx-auto flex h-14 w-full flex-col items-center justify-center gap-1 rounded-2xl transition active:scale-95 " + (isActive("/kits") ? "text-[#800020]" : "text-[#800020]/65")}>
            <span className={"flex size-8 items-center justify-center rounded-full " + (isActive("/kits") ? "bg-[#800020]/[.08]" : "")}><Package size={19} strokeWidth={2.1}/></span>
            <span className={"text-[10px] leading-none " + (isActive("/kits") ? "font-extrabold" : "font-semibold")}>Kits</span>
          </Link>
          <Link href="/cart" aria-label={`Open cart, ${totalItems} items`} aria-current={isActive("/cart") ? "page" : undefined} className="relative mx-auto -mt-3 flex h-[66px] w-full flex-col items-center justify-center gap-1 rounded-2xl text-[#800020] transition active:scale-95">
            <span className="relative flex size-12 items-center justify-center rounded-full border-2 border-[#FFFEFA] bg-[#F7C928] text-[#800020] shadow-[0_4px_12px_rgba(64,24,32,.18)]"><ShoppingCart size={21} strokeWidth={2.2}/>{totalItems > 0 && <span className="absolute -right-1 -top-1 flex h-[19px] min-w-[19px] items-center justify-center rounded-full border-2 border-[#FFFEFA] bg-[#168447] px-1 text-[9px] font-black text-white">{totalItems > 99 ? "99+" : totalItems}</span>}</span>
            <span className="text-[10px] font-extrabold leading-none">Cart</span>
          </Link>
          <Link href="/account" aria-current={isActive("/account") ? "page" : undefined} className={"mx-auto flex h-14 w-full flex-col items-center justify-center gap-1 rounded-2xl transition active:scale-95 " + (isActive("/account") ? "text-[#800020]" : "text-[#800020]/65")}><span className={"flex size-8 items-center justify-center rounded-full " + (isActive("/account") ? "bg-[#800020]/[.08]" : "")}><UserRound size={19} strokeWidth={2.1}/></span><span className={"text-[10px] leading-none " + (isActive("/account") ? "font-extrabold" : "font-semibold")}>Account</span></Link>
          <Link href="/contact" aria-current={isActive("/contact") ? "page" : undefined} className={"mx-auto flex h-14 w-full flex-col items-center justify-center gap-1 rounded-2xl transition active:scale-95 " + (isActive("/contact") ? "text-[#800020]" : "text-[#800020]/65")}><span className={"flex size-8 items-center justify-center rounded-full " + (isActive("/contact") ? "bg-[#800020]/[.08]" : "")}><Phone size={19} strokeWidth={2.1}/></span><span className={"text-[10px] leading-none " + (isActive("/contact") ? "font-extrabold" : "font-semibold")}>Contact</span></Link>
          <Link href="/more" aria-current={isActive("/more") ? "page" : undefined} className={"mx-auto flex h-14 w-full flex-col items-center justify-center gap-1 rounded-2xl transition active:scale-95 " + (isActive("/more") ? "text-[#800020]" : "text-[#800020]/65")}><span className={"flex size-8 items-center justify-center rounded-full " + (isActive("/more") ? "bg-[#800020]/[.08]" : "")}><Menu size={19} strokeWidth={2.1}/></span><span className={"text-[10px] leading-none " + (isActive("/more") ? "font-extrabold" : "font-semibold")}>More</span></Link>
          <div className="flex w-full items-center justify-center"><FloatingLanguageSwitcher placement="inline" /></div>
        </div>
      </nav>
    </>
  );
}
