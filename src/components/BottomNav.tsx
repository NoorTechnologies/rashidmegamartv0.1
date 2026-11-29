"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { House, Package, ShoppingCart, ShoppingBag, CircleHelp } from "lucide-react";
import { useCart } from "@/context/CartContext";

const navItems = [
  { label: "Home", href: "/", icon: House },
  { label: "Kits", href: "/kits", icon: Package },
  { label: "Orders", href: "/orders", icon: ShoppingBag },
  { label: "More Help", href: "/more", icon: CircleHelp },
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
            <Image src="/images/logo2.png" alt="" width={42} height={42} priority className="size-9 object-contain"/>
            <span className="text-base font-black tracking-tight text-[#30251F]">Rashid Mega Mart</span>
          </Link>
          <div className="absolute left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-full border border-white/55 bg-white/35 p-1 shadow-[inset_0_1px_0_rgba(255,255,255,.8)]">
            {navItems.slice(0,2).map(({label,href,icon:Icon}) => (
              <Link key={href} href={href} aria-current={isActive(href) ? "page" : undefined} className={"inline-flex h-10 items-center gap-2 rounded-full px-4 text-[12px] font-bold transition-all " + (isActive(href) ? "bg-white/90 text-[#315F35] shadow-[0_3px_12px_rgba(49,95,53,.12)]" : "text-[#625F56] hover:bg-white/65 hover:text-[#315F35]")}>
                <Icon size={15} strokeWidth={2.2}/>{label}
              </Link>
            ))}
            <Link href="/cart" aria-label={`Open cart, ${totalItems} items`} aria-current={isActive("/cart") ? "page" : undefined} className={"relative inline-flex h-10 items-center gap-2 rounded-full px-4 text-[12px] font-extrabold transition-all " + (isActive("/cart") ? "bg-[#315F35] text-white shadow-lg shadow-[#315F35]/25" : "bg-white/75 text-[#315F35] hover:bg-white")}>
              <ShoppingCart size={16} strokeWidth={2.3}/>Cart
              {totalItems > 0 && <span className="flex min-w-5 items-center justify-center rounded-full bg-[#F2D27B] px-1.5 py-0.5 text-[10px] font-black text-[#443719]">{totalItems > 99 ? "99+" : totalItems}</span>}
            </Link>
            {navItems.slice(2).map(({label,href,icon:Icon}) => (
              <Link key={href} href={href} aria-current={isActive(href) ? "page" : undefined} className={"inline-flex h-10 items-center gap-2 rounded-full px-4 text-[12px] font-bold transition-all " + (isActive(href) ? "bg-white/90 text-[#315F35] shadow-[0_3px_12px_rgba(49,95,53,.12)]" : "text-[#625F56] hover:bg-white/65 hover:text-[#315F35]")}>
                <Icon size={15} strokeWidth={2.2}/>{label}
              </Link>
            ))}
          </div>
          <span className="min-w-[112px] text-right text-[10px] font-semibold tracking-wide text-[#81796F]">Fresh · Local · Trusted</span>
        </nav>
      </header>

      <nav aria-label="Main navigation" className="fixed inset-x-0 bottom-0 z-50 mx-auto w-full max-w-[520px] px-3 pb-[calc(9px+env(safe-area-inset-bottom))] lg:hidden">
        <div className="relative grid h-[76px] grid-cols-5 items-center rounded-[27px] border border-white/85 bg-[linear-gradient(145deg,rgba(255,255,255,.9),rgba(255,254,250,.66))] px-2 shadow-[0_16px_48px_rgba(48,37,31,.16),inset_0_1px_0_rgba(255,255,255,.98)] backdrop-blur-[30px] backdrop-saturate-[185%]">
          {navItems.slice(0,2).map(({label,href,icon:Icon}) => (
            <Link key={href} href={href} aria-current={isActive(href) ? "page" : undefined} className={"mx-auto flex h-14 w-full flex-col items-center justify-center gap-1 rounded-2xl transition-all active:scale-90 " + (isActive(href) ? "text-[#315F35]" : "text-[#81796F]")}>
              <span className={"flex size-8 items-center justify-center rounded-full " + (isActive(href) ? "bg-[#E5F0E1] shadow-inner" : "")}><Icon size={19} strokeWidth={2.05}/></span>
              <span className={"text-[10px] leading-none " + (isActive(href) ? "font-extrabold" : "font-semibold")}>{label}</span>
            </Link>
          ))}
          <Link href="/cart" aria-label={`Open cart, ${totalItems} items`} aria-current={isActive("/cart") ? "page" : undefined} className="relative mx-auto -mt-5 flex size-[58px] flex-col items-center justify-center rounded-[21px] border border-white/90 bg-[linear-gradient(145deg,#3E7946,#24542D)] text-white shadow-[0_10px_24px_rgba(36,84,45,.34),inset_0_1px_0_rgba(255,255,255,.38)] ring-[5px] ring-[#FFFEFA]/75 transition-all active:scale-90">
            <ShoppingCart size={23} strokeWidth={2.15}/><span className="mt-0.5 text-[9px] font-extrabold leading-none">Cart</span>
            {totalItems > 0 && <span className="absolute -right-2 -top-2 flex h-[19px] min-w-[19px] items-center justify-center rounded-full border-2 border-[#FFFEFA] bg-[#E4BD59] px-1 text-[9px] font-black text-[#493B1C] shadow-sm">{totalItems > 99 ? "99+" : totalItems}</span>}
          </Link>
          {navItems.slice(2).map(({label,href,icon:Icon}) => (
            <Link key={href} href={href} aria-current={isActive(href) ? "page" : undefined} className={"mx-auto flex h-14 w-full flex-col items-center justify-center gap-1 rounded-2xl transition-all active:scale-90 " + (isActive(href) ? "text-[#315F35]" : "text-[#81796F]")}>
              <span className={"flex size-8 items-center justify-center rounded-full " + (isActive(href) ? "bg-[#E5F0E1] shadow-inner" : "")}><Icon size={19} strokeWidth={2.05}/></span>
              <span className={"text-[10px] leading-none " + (isActive(href) ? "font-extrabold" : "font-semibold")}>{label}</span>
            </Link>
          ))}
        </div>
      </nav>
    </>
  );
}
