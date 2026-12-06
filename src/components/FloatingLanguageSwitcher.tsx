"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Check, ChevronUp, Languages } from "lucide-react";
import { useSiteLanguage, useSetSiteLanguage } from "@/components/LanguageProvider";

const options = [
  { value: "en", label: "English", native: "English", detail: "EN", description: "Complete website in English" },
  { value: "hi", label: "हिंदी", native: "हिन्दी", detail: "हि", description: "पूरी वेबसाइट हिंदी में" },
] as const;

export default function FloatingLanguageSwitcher({ placement = "floating" }: { placement?: "floating" | "inline" }) {
  const pathname = usePathname();
  const language = useSiteLanguage();
  const setLanguage = useSetSiteLanguage();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const current = options.find((option) => option.value === language) ?? options[0];

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  if (pathname.startsWith("/admin")) return null;

  return (
    <div
      ref={rootRef}
      data-no-translate
      className={placement === "inline" ? "relative z-[100] block" : "pointer-events-auto fixed bottom-[calc(94px+env(safe-area-inset-bottom))] right-3 z-[100] sm:right-5 lg:bottom-auto lg:right-6 lg:top-24"}
    >
      {open && (
        <div
          role="menu"
          aria-label={language === "hi" ? "वेबसाइट की भाषा चुनें" : "Choose website language"}
          className={"absolute right-0 z-[70] w-[min(286px,calc(100vw-24px))] overflow-hidden rounded-[22px] border border-[#F7C928]/35 bg-[#FFFEFA]/95 p-2.5 shadow-[0_22px_65px_rgba(45,20,26,.22),inset_0_1px_0_rgba(255,255,255,.95)] backdrop-blur-2xl " + (placement === "inline" ? "top-[calc(100%+10px)]" : "bottom-[calc(100%+10px)]")}
        >
          <div className="flex items-center gap-3 px-2.5 pb-3 pt-2">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#F7C928]/30 text-[#800020]">
              <Languages size={18} />
            </span>
            <span>
              <span className="block text-[12px] font-extrabold text-[#30251F]">{language === "hi" ? "भाषा चुनें" : "Choose language"}</span>
              <span className="mt-0.5 block text-[10px] text-[#81796F]">{language === "hi" ? "आपकी पसंद अपने आप सेव होगी" : "Your selection is saved automatically"}</span>
            </span>
          </div>
          <div className="h-px bg-[#800020]/10" />
          <div className="space-y-1.5 pt-2">
            {options.map((option) => {
              const selected = language === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  role="menuitemradio"
                  aria-checked={selected}
                  onClick={() => {
                    setLanguage(option.value);
                    setOpen(false);
                  }}
                  className={"group flex min-h-[56px] w-full items-center gap-3 rounded-[15px] border px-2.5 py-2 text-left transition " + (selected ? "border-[#F7C928]/55 bg-[#F7C928]/15" : "border-transparent hover:bg-[#F7F3EF]")}
                >
                  <span className={"flex size-10 shrink-0 items-center justify-center rounded-xl text-[11px] font-black " + (selected ? "bg-[#800020] text-white" : "bg-[#F0ECE7] text-[#675B55]")}>
                    {option.detail}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2">
                      <span className="text-[12px] font-extrabold text-[#30251F]">{option.label}</span>
                      {option.native !== option.label && <span className="text-[10px] text-[#91867D]">{option.native}</span>}
                    </span>
                    <span className="mt-0.5 block text-[10px] text-[#81796F]">{option.description}</span>
                  </span>
                  <span className={"flex size-5 items-center justify-center rounded-full border " + (selected ? "border-[#800020] bg-[#800020] text-white" : "border-[#D8D0C8] text-transparent")}>
                    <Check size={11} strokeWidth={3} />
                  </span>
                </button>
              );
            })}
          </div>
          <p className="px-2 pb-1 pt-2 text-center text-[8px] font-bold tracking-[.12em] text-[#A0968D]">RASHID MEGA MART</p>
        </div>
      )}

      <button
        type="button"
        aria-label={language === "hi" ? "वर्तमान भाषा: " + current.label + "। भाषा चुनें" : "Current language: " + current.label + ". Choose website language"}
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => setOpen((value) => !value)}
        className="group flex min-h-12 min-w-[58px] items-center justify-center gap-2 rounded-full border border-[#800020]/15 bg-[linear-gradient(135deg,#FFFEFA,#F7F0DF)] px-3 text-[#800020] shadow-[0_8px_28px_rgba(67,29,25,.14),inset_0_1px_0_white] backdrop-blur-2xl transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_32px_rgba(67,29,25,.18)] active:scale-95"
      >
        <Languages size={18} strokeWidth={2.2} />
        <span className="text-[10px] font-black tracking-wide">{current.detail}</span>
        <ChevronUp size={12} className={"transition-transform " + (open ? "rotate-180" : "")} />
      </button>
    </div>
  );
}
