"use client";

import { useEffect, useState } from "react";

const LAUNCH_AT = new Date("2027-01-01T00:00:00+05:30").getTime();
const UNITS = [
  { key: "days", label: "Days" },
  { key: "hours", label: "Hours" },
  { key: "minutes", label: "Minutes" },
  { key: "seconds", label: "Seconds" },
] as const;

type Countdown = Record<(typeof UNITS)[number]["key"], number>;

function getRemaining(now: number): Countdown {
  const totalSeconds = Math.max(0, Math.floor((LAUNCH_AT - now) / 1000));
  return {
    days: Math.floor(totalSeconds / 86_400),
    hours: Math.floor((totalSeconds % 86_400) / 3_600),
    minutes: Math.floor((totalSeconds % 3_600) / 60),
    seconds: totalSeconds % 60,
  };
}

export default function LaunchCountdown() {
  const [remaining, setRemaining] = useState<Countdown | null>(null);

  useEffect(() => {
    const update = () => setRemaining(getRemaining(Date.now()));
    update();
    const interval = window.setInterval(update, 1000);
    return () => window.clearInterval(interval);
  }, []);

  const launched = remaining !== null && Object.values(remaining).every((value) => value === 0);

  return (
    <section
      aria-labelledby="launch-countdown-title"
      className="relative isolate overflow-hidden border-b border-[#168447]/15 bg-[#EAF5ED] px-4 py-5 text-[#202124] sm:px-6 sm:py-7"
    >
      <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-24 -z-10 size-64 rounded-full bg-[#95D5B2]/30 blur-3xl" />
      <div className="mx-auto grid max-w-7xl items-center gap-5 md:grid-cols-[minmax(0,1fr)_auto] md:gap-10">
        <div>
          <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#168447] sm:text-xs">
            Rashid Mega Mart · Rewa
          </p>
          <h2 id="launch-countdown-title" className="mt-1 text-xl font-black tracking-tight sm:text-2xl">
            {launched ? "We’re live!" : "Ready to launch"}
          </h2>
          <p className="mt-1 text-xs leading-5 text-[#52645A] sm:text-sm">
            {launched ? "Our grocery kits are ready to explore." : "Our online grocery kits launch on 1 January 2027."}
          </p>
        </div>

        <div className="grid grid-cols-4 gap-2 sm:gap-3" aria-live="off" aria-label="Countdown to 1 January 2027">
          {UNITS.map(({ key, label }) => (
            <div key={key} className="min-w-0 rounded-xl border border-[#168447]/15 bg-white/90 px-2 py-3 text-center shadow-[0_4px_16px_rgba(7,92,43,0.05)] sm:min-w-[76px] sm:px-4 sm:py-4">
              <div className="font-mono text-2xl font-black tabular-nums leading-none tracking-tight text-[#075C2B] sm:text-4xl">
                {remaining === null ? "--" : String(remaining[key]).padStart(2, "0")}
              </div>
              <div className="mt-2 text-[9px] font-bold uppercase tracking-[0.12em] text-[#52645A] sm:text-[10px]">
                {label}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
