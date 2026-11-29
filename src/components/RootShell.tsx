"use client";
import {usePathname} from "next/navigation";
import type {ReactNode} from "react";
import BottomNav from "@/components/BottomNav";
import FloatingLanguageSwitcher from "@/components/FloatingLanguageSwitcher";
import SiteMotion from "@/components/SiteMotion";
export default function RootShell({children}:{children:ReactNode}){
 const admin=usePathname().startsWith("/admin");
 return <><div className={admin?"min-w-0 w-full flex-1":"min-w-0 w-full flex-1 pb-[calc(5.5rem+env(safe-area-inset-bottom))] lg:pb-0 lg:pt-[76px]"}>{children}</div>{!admin&&<><SiteMotion/><BottomNav/><FloatingLanguageSwitcher/></>}</>;
}