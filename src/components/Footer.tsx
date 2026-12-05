import Image from "next/image";
import Link from "next/link";
import {
  ArrowUpRight,
  MapPin,
  Phone,
  ShoppingBag,
} from "lucide-react";

const WHATSAPP_NUMBER = "918962531603";
const WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMBER}`;
const STORE_MAP_URL = "https://maps.app.goo.gl/peGoceS36ZfBqKsdA";

const quickLinks = [
  { label: "Home", href: "/" },
  { label: "Grocery Kits", href: "/kits" },
  { label: "My Cart", href: "/cart" },
];

const policyLinks = [
  { label: "Privacy Policy", href: "/privacy-policy" },
  { label: "Terms & Conditions", href: "/terms-and-conditions" },
  { label: "Returns & Refunds", href: "/returns-refunds" },
  { label: "Shipping & Delivery", href: "/delivery-policy" },
];

const linkClass =
  "inline-flex min-h-9 items-center rounded-md text-sm text-[#52645A] transition-colors hover:text-[#075C2B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#168447] focus-visible:ring-offset-2";

export default function Footer() {
  return (
    <footer className="border-t border-[#168447]/15 bg-[#F8F9FA] text-[#202124]">
      <div className="h-1 bg-gradient-to-r from-[#075C2B] via-[#95D5B2] to-[#168447]" />

      <div className="mx-auto max-w-7xl px-5 pb-6 pt-10 sm:px-8 sm:pb-8 sm:pt-14">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.35fr_0.8fr_1fr] lg:gap-16">
          <div className="max-w-md">
            <Link
              href="/"
              aria-label="Rashid Mega Mart home"
              className="inline-flex rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#168447] focus-visible:ring-offset-4"
            >
              <Image
                src="/images/logo.png"
                alt="Rashid Mega Mart"
                width={240}
                height={90}
                className="h-auto w-[148px] object-contain sm:w-[166px]"
              />
            </Link>
            <p className="mt-5 max-w-sm text-sm leading-6 text-[#52645A]">
              Everyday groceries, thoughtfully packed into easy-to-order kits.
              Serving homes across Rewa.
            </p>
            <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-[#168447]/15 bg-white px-3 py-2 text-xs font-semibold text-[#075C2B]">
              <ShoppingBag size={15} aria-hidden="true" />
              Grocery kits, made simple
            </div>
          </div>

          <nav aria-label="Footer navigation">
            <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-[#075C2B]">
              Explore
            </h2>
            <ul className="mt-3 space-y-1">
              {quickLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className={linkClass}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>

            <h2 className="mt-7 text-xs font-bold uppercase tracking-[0.16em] text-[#075C2B]">
              Help & policies
            </h2>
            <ul className="mt-3 space-y-1">
              {policyLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className={linkClass}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-[#075C2B]">
              Visit Rashid Mega Mart
            </h2>
            <a
              href={STORE_MAP_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Open Rashid Mega Mart location in Google Maps"
              className="group mt-4 flex items-center gap-3 rounded-xl border border-[#168447]/15 bg-white p-4 transition-colors hover:border-[#168447]/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#168447] focus-visible:ring-offset-2"
            >
              <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-[#EAF5ED] text-[#168447]">
                <MapPin size={20} aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold text-[#202124]">
                  Store location
                </span>
                <span className="mt-1 block text-xs leading-5 text-[#52645A]">
                  Open directions in Google Maps
                </span>
              </span>
              <ArrowUpRight
                size={17}
                aria-hidden="true"
                className="shrink-0 text-[#168447] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </a>
            <a
              href={`tel:+${WHATSAPP_NUMBER}`}
              className="mt-4 inline-flex min-h-10 items-center gap-2 rounded-md text-sm text-[#52645A] transition-colors hover:text-[#075C2B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#168447] focus-visible:ring-offset-2"
            >
              <Phone size={16} aria-hidden="true" />
              +91 89625 31603
            </a>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-4 rounded-2xl bg-[#075C2B] px-5 py-6 text-white sm:flex-row sm:items-center sm:justify-between sm:px-7">
          <div>
            <h2 className="text-base font-bold sm:text-lg">
              Need help with your order?
            </h2>
            <p className="mt-1 text-sm leading-6 text-white/80">
              Message our team on WhatsApp.
            </p>
          </div>
          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-[#075C2B] transition-colors hover:bg-[#EAF5ED] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#075C2B] active:scale-[0.99] sm:w-auto"
          >
            <Image
              src="/Whatsapp-3d.svg"
              alt=""
              width={20}
              height={20}
              unoptimized
              className="size-5 object-contain"
            />
            WhatsApp us
            <ArrowUpRight size={16} aria-hidden="true" />
          </a>
        </div>

        <div className="mt-7 flex flex-col gap-3 border-t border-[#168447]/15 pt-5 text-xs text-[#52645A] sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 Rashid Mega Mart. All rights reserved.</p>
          <p className="font-medium text-[#075C2B]">
            Created with heart by Noor Technologies
          </p>
        </div>
      </div>
    </footer>
  );
}
