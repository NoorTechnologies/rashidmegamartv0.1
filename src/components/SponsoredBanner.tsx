"use client";

import Image from "next/image";
import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger, useGSAP);

interface SponsoredBannerProps {
  fontClassName: string;
}

const CONTACT_URL =
  "https://wa.me/918349813831?text=Namaste%2C%20mujhe%20website%20banwani%20hai.";

export default function SponsoredBanner({
  fontClassName,
}: SponsoredBannerProps) {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;

      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          section,
          { opacity: 0, y: 24 },
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
            ease: "power3.out",
            scrollTrigger: {
              trigger: section,
              start: "top 80%",
              once: true,
            },
          },
        );
      });

      return () => media.revert();
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      aria-label="Sponsored"
      className="my-10 px-4"
    >
      <div
        className={`${fontClassName} mx-auto flex min-h-[520px] w-full max-w-[440px] flex-col items-center justify-center rounded-[20px] border border-[#E4E4E4] bg-white px-9 py-7 text-center`}
      >
        <p className="text-xs font-normal tracking-[0.12em] text-[#6B6B6B]">
          SPONSORED
        </p>

        <Image
          src="/noor.png"
          alt="Noor Technologies logo"
          width={150}
          height={150}
          className="mt-[18px] mb-5 size-[150px] object-contain"
        />

        <h2 className="text-2xl font-medium leading-[1.25] text-[#111111]">
          Apni dukaan ki website banwayein
        </h2>
        <p className="mt-[10px] text-[15px] leading-[1.5] text-[#444444]">
          Simple, tez aur aapke budget me.
        </p>

        <a
          href={CONTACT_URL}
          target="_blank"
          rel="noopener noreferrer sponsored"
          className="mt-6 inline-flex items-center justify-center rounded-full border-[1.5px] border-[#111111] bg-transparent px-[26px] py-[11px] text-[15px] font-medium leading-[1.2] text-[#111111] transition-colors duration-200 hover:bg-[#111111] hover:text-white focus-visible:bg-[#111111] focus-visible:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-[#111111]"
        >
          Contact karein
        </a>
      </div>
    </section>
  );
}
