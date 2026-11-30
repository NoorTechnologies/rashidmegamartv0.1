"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { House, Package, ShoppingCart, UserRound, Menu } from "lucide-react";
import { useCart } from "@/context/CartContext";

const navItems = [
  { label: "Home", href: "/", icon: House },
  { label: "Kits", href: "/kits", icon: Package },
  { label: "Account", href: "/account", icon: UserRound },
  { label: "More", href: "/more", icon: Menu },
];

export default function BottomNav() {
  const pathname = usePathname();
  const { totalItems } = useCart();
  if (pathname.startsWith("/admin")) return null;
  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <>
      <header className="pointer-events-none fixed inset-x-0 top-3 z-50 hidden px-4 lg:block">
        <nav aria-label="Main navigation" className="pointer-events-auto relative mx-auto flex h-[68px] max-w-6xl items-center justify-between gap-3 rounded-full border border-white/80 bg-[linear-gradient(135deg,rgba(255,255,255,.88),rgba(255,254,250,.62))] px-5 shadow-[0_18px_55px_rgba(64,24,32,.13),inset_0_1px_0_rgba(255,255,255,.98)] backdrop-blur-[28px] backdrop-saturate-[180%] xl:px-7">
          <Link href="/" aria-label="Rashid Mega Mart home" className="flex shrink-0 items-center gap-2.5">
            <Image src="/images/logo.png" alt="" width={42} height={42} priority className="size-9 object-contain"/>
            
          </Link>
          <div className="absolute left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-full border border-white/55 bg-white/35 p-1 shadow-[inset_0_1px_0_rgba(255,255,255,.8)]">
            <Link href="/" aria-current={isActive("/") ? "page" : undefined} className={"inline-flex h-10 items-center gap-2 rounded-full px-3.5 text-[12px] font-bold transition-all " + (isActive("/") ? "bg-white/90 text-[#800020] shadow-sm" : "text-[#800020]/75 hover:bg-white/65")}>
              <House size={15} strokeWidth={2.2}/>Home
            </Link>
            <Link href="/kits" aria-current={isActive("/kits") ? "page" : undefined} className={"inline-flex h-10 items-center gap-2 rounded-full px-3.5 text-[12px] font-bold transition-all " + (isActive("/kits") ? "bg-white/90 text-[#800020] shadow-sm" : "text-[#800020]/75 hover:bg-white/65")}>
              <Package size={15} strokeWidth={2.2}/>Kits
            </Link>
            <Link href="/cart" aria-label={`Open cart, ${totalItems} items`} aria-current={isActive("/cart") ? "page" : undefined} className={"relative inline-flex h-10 items-center gap-2 rounded-full border px-3.5 text-[12px] font-extrabold transition-all " + (isActive("/cart") ? "border-[#800020]/15 bg-[#800020]/[0.08] text-[#800020] shadow-sm" : "border-transparent bg-white/25 text-[#800020]/80 hover:border-white/70 hover:bg-white/65")}>
              <ShoppingCart size={16} strokeWidth={2.2} className="text-current"/>Cart
              {totalItems > 0 && <span className="flex min-w-5 items-center justify-center rounded-full bg-[#F2D27B] px-1.5 py-0.5 text-[10px] font-black text-[#443719]">{totalItems > 99 ? "99+" : totalItems}</span>}
            </Link>
            <Link href="/account" aria-current={isActive("/account") ? "page" : undefined} className={"inline-flex h-10 items-center gap-2 rounded-full px-3.5 text-[12px] font-bold transition-all " + (isActive("/account") ? "bg-white/90 text-[#800020] shadow-sm" : "text-[#800020]/75 hover:bg-white/65")}>
              <UserRound size={15} strokeWidth={2.2}/>Account
            </Link>
            <Link href="/more" aria-current={isActive("/more") ? "page" : undefined} className={"inline-flex h-10 items-center gap-2 rounded-full px-3.5 text-[12px] font-bold transition-all " + (isActive("/more") ? "bg-white/90 text-[#800020] shadow-sm" : "text-[#800020]/75 hover:bg-white/65")}>
              <Menu size={15} strokeWidth={2.2}/>More
            </Link>
          </div>
          <span className="min-w-[112px] text-right text-[10px] font-semibold tracking-wide text-[#81796F]">Fresh · Local · Trusted</span>
        </nav>
      </header>

      <nav aria-label="Main navigation" className="fixed inset-x-0 bottom-0 z-50 mx-auto w-full max-w-[520px] px-3 pb-[calc(9px+env(safe-area-inset-bottom))] lg:hidden">
        <div className="relative grid h-[76px] grid-cols-5 items-center rounded-[27px] border border-white/85 bg-[linear-gradient(145deg,rgba(255,255,255,.92),rgba(255,254,250,.72))] px-2 shadow-[0_16px_48px_rgba(48,37,31,.16),inset_0_1px_0_rgba(255,255,255,.98)] backdrop-blur-[30px] backdrop-saturate-[185%]">
          <Link href="/" aria-current={isActive("/") ? "page" : undefined} className={"mx-auto flex h-14 w-full flex-col items-center justify-center gap-1 rounded-2xl transition-all active:scale-90 " + (isActive("/") ? "text-[#800020]" : "text-[#800020]/65")}>
            <span className={"flex size-8 items-center justify-center rounded-full " + (isActive("/") ? "bg-[#800020]/[0.08] shadow-inner" : "")}><House size={19} strokeWidth={2.05}/></span>
            <span className={"text-[10px] leading-none " + (isActive("/") ? "font-extrabold" : "font-semibold")}>Home</span>
          </Link>
          <Link href="/kits" aria-current={isActive("/kits") ? "page" : undefined} className={"mx-auto flex h-14 w-full flex-col items-center justify-center gap-1 rounded-2xl transition-all active:scale-90 " + (isActive("/kits") ? "text-[#800020]" : "text-[#800020]/65")}>
            <span className={"flex size-8 items-center justify-center rounded-full " + (isActive("/kits") ? "bg-[#800020]/[0.08] shadow-inner" : "")}><Package size={19} strokeWidth={2.05}/></span>
            <span className={"text-[10px] leading-none " + (isActive("/kits") ? "font-extrabold" : "font-semibold")}>Kits</span>
          </Link>
          <Link href="/cart" aria-label={`Open cart, ${totalItems} items`} aria-current={isActive("/cart") ? "page" : undefined} className={"relative mx-auto flex h-14 w-full flex-col items-center justify-center gap-1 rounded-2xl transition-all active:scale-90 " + (isActive("/cart") ? "text-[#800020]" : "text-[#800020]/65")}>
            <span className={"flex size-8 items-center justify-center rounded-full transition-colors " + (isActive("/cart") ? "bg-[#800020]/[0.09] shadow-inner" : "")}><ShoppingCart size={19} strokeWidth={2.05}/></span><span className={"text-[10px] leading-none " + (isActive("/cart") ? "font-extrabold" : "font-semibold")}>Cart</span>
            {totalItems > 0 && <span className="absolute -right-2 -top-2 flex h-[19px] min-w-[19px] items-center justify-center rounded-full border-2 border-[#FFFEFA] bg-[#E4BD59] px-1 text-[9px] font-black text-[#493B1C] shadow-sm">{totalItems > 99 ? "99+" : totalItems}</span>}
          </Link>
          <Link href="/account" aria-current={isActive("/account") ? "page" : undefined} className={"mx-auto flex h-14 w-full flex-col items-center justify-center gap-1 rounded-2xl transition-all active:scale-90 " + (isActive("/account") ? "text-[#800020]" : "text-[#800020]/65")}>
            <span className={"flex size-8 items-center justify-center rounded-full " + (isActive("/account") ? "bg-[#800020]/[0.08] shadow-inner" : "")}><UserRound size={19} strokeWidth={2.05}/></span>
            <span className={"text-[10px] leading-none " + (isActive("/account") ? "font-extrabold" : "font-semibold")}>Account</span>
          </Link>
          <Link href="/more" aria-current={isActive("/more") ? "page" : undefined} className={"mx-auto flex h-14 w-full flex-col items-center justify-center gap-1 rounded-2xl transition-all active:scale-90 " + (isActive("/more") ? "text-[#800020]" : "text-[#800020]/65")}>
            <span className={"flex size-8 items-center justify-center rounded-full " + (isActive("/more") ? "bg-[#800020]/[0.08] shadow-inner" : "")}><Menu size={19} strokeWidth={2.05}/></span>
            <span className={"text-[10px] leading-none " + (isActive("/more") ? "font-extrabold" : "font-semibold")}>More</span>
          </Link>
        </div>
      </nav>
    </>
  );
}
