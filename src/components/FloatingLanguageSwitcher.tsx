"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Check, ChevronDown, Globe2 } from "lucide-react";
import { useSiteLanguage, useSetSiteLanguage } from "@/components/LanguageProvider";

const options = [
  { value: "en", label: "English", native: "English", detail: "EN", description: "Simple and familiar" },
  { value: "hinglish", label: "Hinglish", native: "हिंग्लिश", detail: "HI·EN", description: "Hindi in English letters" },
  { value: "hi", label: "Hindi", native: "हिन्दी", detail: "अ", description: "पूरी वेबसाइट हिन्दी में" },
] as const;

export default function FloatingLanguageSwitcher() {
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
    <div ref={rootRef} data-no-translate className="fixed left-2 top-[43%] z-[60] sm:left-3">
      <button
        type="button"
        aria-label="Choose website language"
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => setOpen((value) => !value)}
        className="group flex min-h-[76px] w-10 flex-col items-center justify-center gap-1.5 rounded-full border border-white/90 bg-[linear-gradient(155deg,rgba(255,255,255,.96),rgba(247,250,244,.88))] text-[#315F35] shadow-[0_8px_28px_rgba(35,65,38,.16),inset_0_1px_0_white] backdrop-blur-2xl transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_32px_rgba(35,65,38,.2)] active:scale-95"
      >
        <Globe2 size={17} strokeWidth={2.2} />
        <span className="text-[9px] font-black tracking-wide">{current.detail}</span>
        <ChevronDown size={11} className={"transition-transform " + (open ? "rotate-90" : "rotate-0")} />
      </button>

      {open && (
        <div role="menu" aria-label="Choose language" className="absolute left-[calc(100%+10px)] top-1/2 z-[70] w-[min(270px,calc(100vw-66px))] -translate-y-1/2 overflow-hidden rounded-[22px] border border-[#800020]/10 bg-[#FFFEFA]/95 p-2.5 shadow-[0_22px_65px_rgba(45,20,26,.22),inset_0_1px_0_rgba(255,255,255,.95)] backdrop-blur-2xl">
          <div className="flex items-center gap-3 px-2.5 pb-3 pt-2">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#315F35]/[.08] text-[#315F35]"><Globe2 size={18}/></span>
            <span><span className="block text-[12px] font-extrabold text-[#30251F]">Choose language</span><span className="mt-0.5 block text-[10px] text-[#81796F]">Your choice is saved automatically</span></span>
          </div>
          <div className="h-px bg-[#800020]/10"/>
          <div className="space-y-1.5 pt-2">
            {options.map((option) => {
              const selected = language === option.value;
              return (
                <button key={option.value} type="button" role="menuitemradio" aria-checked={selected}
                  onClick={() => { setLanguage(option.value); setOpen(false); }}
                  className={"group flex min-h-[54px] w-full items-center gap-3 rounded-[15px] border px-2.5 py-2 text-left transition " + (selected ? "border-[#315F35]/15 bg-[#315F35]/[.06]" : "border-transparent hover:bg-[#F7F3EF]")}
                >
                  <span className={"flex size-9 shrink-0 items-center justify-center rounded-xl text-[10px] font-black " + (selected ? "bg-[#315F35] text-white" : "bg-[#F0ECE7] text-[#675B55]")}>{option.detail}</span>
                  <span className="min-w-0 flex-1"><span className="flex items-center gap-2"><span className="text-[11px] font-extrabold text-[#30251F]">{option.label}</span><span className="text-[10px] text-[#91867D]">{option.native}</span></span><span className="mt-0.5 block text-[10px] text-[#81796F]">{option.description}</span></span>
                  <span className={"flex size-5 items-center justify-center rounded-full border " + (selected ? "border-[#315F35] bg-[#315F35] text-white" : "border-[#D8D0C8] text-transparent")}><Check size={11} strokeWidth={3}/></span>
                </button>
              );
            })}
          </div>
          <p className="px-2 pb-1 pt-2 text-center text-[8px] font-bold tracking-[.12em] text-[#A0968D]">RASHID MEGA MART</p>
        </div>
      )}
    </div>
  );
}
