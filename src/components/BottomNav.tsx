"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { House, Package, ShoppingCart, UserRound, Menu } from "lucide-react";
import { useCart } from "@/context/CartContext";
import FloatingLanguageSwitcher from "@/components/FloatingLanguageSwitcher";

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
        <nav aria-label="Main navigation" className="pointer-events-auto mx-auto flex h-[72px] max-w-6xl items-center justify-between gap-4 rounded-full border border-[#F7C928]/30 bg-[#800020] px-5 text-white shadow-[0_16px_44px_rgba(65,0,20,.22)] xl:px-7">
          <Link href="/" aria-label="Rashid Mega Mart home" className="flex shrink-0 items-center gap-3">
            <span className="flex size-11 items-center justify-center rounded-full bg-[#FFF9E7] ring-1 ring-[#F7C928]/70">
              <Image src="/images/logo.png" alt="" width={38} height={38} priority className="size-9 object-contain"/>
            </span>
            <span className="leading-tight">
              <span className="block text-[13px] font-black tracking-tight text-white">Rashid Mega Mart</span>
              <span className="mt-0.5 block text-[9px] font-semibold tracking-[.16em] text-[#F7C928]">FRESH · LOCAL · TRUSTED</span>
            </span>
          </Link>

          <div className="flex items-center gap-1 rounded-full border border-white/15 bg-black/10 p-1">
            <Link href="/" aria-current={isActive("/") ? "page" : undefined} className={"inline-flex h-10 items-center gap-2 rounded-full px-3.5 text-[12px] font-bold transition-colors " + (isActive("/") ? "bg-[#F7C928] text-[#4B0013]" : "text-white/85 hover:bg-white/10 hover:text-white")}>
              <House size={15} strokeWidth={2.2}/>Home
            </Link>
            <Link href="/kits" aria-current={isActive("/kits") ? "page" : undefined} className={"inline-flex h-10 items-center gap-2 rounded-full px-3.5 text-[12px] font-bold transition-colors " + (isActive("/kits") ? "bg-[#F7C928] text-[#4B0013]" : "text-white/85 hover:bg-white/10 hover:text-white")}>
              <Package size={15} strokeWidth={2.2}/>Kits
            </Link>
            <Link href="/cart" aria-label={`Open cart, ${totalItems} items`} aria-current={isActive("/cart") ? "page" : undefined} className={"relative inline-flex h-10 items-center gap-2 rounded-full px-3.5 text-[12px] font-extrabold transition-colors " + (isActive("/cart") ? "bg-[#F7C928] text-[#4B0013]" : "bg-white/10 text-white hover:bg-white/15")}>
              <ShoppingCart size={16} strokeWidth={2.2}/>Cart
              {totalItems > 0 && <span className="flex min-w-5 items-center justify-center rounded-full bg-white px-1.5 py-0.5 text-[10px] font-black text-[#800020]">{totalItems > 99 ? "99+" : totalItems}</span>}
            </Link>
            <Link href="/account" aria-current={isActive("/account") ? "page" : undefined} className={"inline-flex h-10 items-center gap-2 rounded-full px-3.5 text-[12px] font-bold transition-colors " + (isActive("/account") ? "bg-[#F7C928] text-[#4B0013]" : "text-white/85 hover:bg-white/10 hover:text-white")}>
              <UserRound size={15} strokeWidth={2.2}/>Account
            </Link>
            <Link href="/more" aria-current={isActive("/more") ? "page" : undefined} className={"inline-flex h-10 items-center gap-2 rounded-full px-3.5 text-[12px] font-bold transition-colors " + (isActive("/more") ? "bg-[#F7C928] text-[#4B0013]" : "text-white/85 hover:bg-white/10 hover:text-white")}>
              <Menu size={15} strokeWidth={2.2}/>More
            </Link>
          </div>
          <FloatingLanguageSwitcher placement="inline" />
        </nav>
      </header>

      <nav aria-label="Main navigation" className="fixed inset-x-0 bottom-0 z-50 mx-auto w-full max-w-[520px] px-3 pb-[calc(9px+env(safe-area-inset-bottom))] lg:hidden">
        <div className="grid h-[76px] grid-cols-5 items-center rounded-[25px] border border-[#F7C928]/40 bg-[#800020] px-2 shadow-[0_12px_36px_rgba(65,0,20,.28)]">
          <Link href="/" aria-current={isActive("/") ? "page" : undefined} className={"mx-auto flex h-14 w-full flex-col items-center justify-center gap-1 rounded-2xl transition active:scale-95 " + (isActive("/") ? "text-[#F7C928]" : "text-white/75")}>
            <span className={"flex size-8 items-center justify-center rounded-full " + (isActive("/") ? "bg-[#F7C928]/15" : "")}><House size={19} strokeWidth={2.1}/></span>
            <span className={"text-[10px] leading-none " + (isActive("/") ? "font-extrabold" : "font-semibold")}>Home</span>
          </Link>
          <Link href="/kits" aria-current={isActive("/kits") ? "page" : undefined} className={"mx-auto flex h-14 w-full flex-col items-center justify-center gap-1 rounded-2xl transition active:scale-95 " + (isActive("/kits") ? "text-[#F7C928]" : "text-white/75")}>
            <span className={"flex size-8 items-center justify-center rounded-full " + (isActive("/kits") ? "bg-[#F7C928]/15" : "")}><Package size={19} strokeWidth={2.1}/></span>
            <span className={"text-[10px] leading-none " + (isActive("/kits") ? "font-extrabold" : "font-semibold")}>Kits</span>
          </Link>
          <Link href="/cart" aria-label={`Open cart, ${totalItems} items`} aria-current={isActive("/cart") ? "page" : undefined} className={"relative mx-auto -mt-3 flex h-[66px] w-full flex-col items-center justify-center gap-1 rounded-2xl transition active:scale-95 " + (isActive("/cart") ? "text-[#F7C928]" : "text-white")}>
            <span className={"relative flex size-12 items-center justify-center rounded-full border-2 border-[#800020] bg-[#F7C928] text-[#4B0013] shadow-[0_4px_12px_rgba(0,0,0,.2)] " + (isActive("/cart") ? "ring-2 ring-[#F7C928]/50" : "")}><ShoppingCart size={21} strokeWidth={2.2}/>{totalItems > 0 && <span className="absolute -right-1 -top-1 flex h-[19px] min-w-[19px] items-center justify-center rounded-full border-2 border-[#800020] bg-white px-1 text-[9px] font-black text-[#800020]">{totalItems > 99 ? "99+" : totalItems}</span>}</span>
            <span className="text-[10px] font-extrabold leading-none">Cart</span>
          </Link>
          <Link href="/account" aria-current={isActive("/account") ? "page" : undefined} className={"mx-auto flex h-14 w-full flex-col items-center justify-center gap-1 rounded-2xl transition active:scale-95 " + (isActive("/account") ? "text-[#F7C928]" : "text-white/75")}>
            <span className={"flex size-8 items-center justify-center rounded-full " + (isActive("/account") ? "bg-[#F7C928]/15" : "")}><UserRound size={19} strokeWidth={2.1}/></span>
            <span className={"text-[10px] leading-none " + (isActive("/account") ? "font-extrabold" : "font-semibold")}>Account</span>
          </Link>
          <Link href="/more" aria-current={isActive("/more") ? "page" : undefined} className={"mx-auto flex h-14 w-full flex-col items-center justify-center gap-1 rounded-2xl transition active:scale-95 " + (isActive("/more") ? "text-[#F7C928]" : "text-white/75")}>
            <span className={"flex size-8 items-center justify-center rounded-full " + (isActive("/more") ? "bg-[#F7C928]/15" : "")}><Menu size={19} strokeWidth={2.1}/></span>
            <span className={"text-[10px] leading-none " + (isActive("/more") ? "font-extrabold" : "font-semibold")}>More</span>
          </Link>
        </div>
      </nav>
    </>
  );
}
