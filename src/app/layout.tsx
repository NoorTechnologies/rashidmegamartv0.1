import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";

import RootShell from "@/components/RootShell";
import { LanguageProvider } from "@/components/LanguageProvider";
import { CartProvider } from "@/context/CartContext";

import "lenis/dist/lenis.css";
import "./globals.css";

const SITE_URL = "https://rashidmegamartv0-1.vercel.app";
const SITE_NAME = "Rashid Mega Mart";
const BRAND_LOGO = "/images/logo2.png";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta-sans",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),

  title: {
    default: "Rashid Mega Mart | Grocery Kits",
    template: "%s | Rashid Mega Mart",
  },

  description:
    "Explore value-packed grocery kits at Rashid Mega Mart. Browse kits and place your enquiry conveniently through WhatsApp.",

  applicationName: SITE_NAME,
  category: "shopping",

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },

  openGraph: {
    type: "website",
    locale: "en_IN",
    url: SITE_URL,
    siteName: SITE_NAME,
    title: "Rashid Mega Mart | Online Grocery Shopping",
    description:
      "Your trusted destination for thoughtfully packed grocery kits.",
    images: [
      {
        url: BRAND_LOGO,
        alt: "Rashid Mega Mart",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "Rashid Mega Mart | Online Grocery Shopping",
    description:
      "Explore value-packed grocery kits at Rashid Mega Mart.",
    images: [
      {
        url: BRAND_LOGO,
        alt: "Rashid Mega Mart",
      },
    ],
  },

  formatDetection: {
    telephone: false,
    email: false,
    address: false,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#800020",
};

const structuredData = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: SITE_NAME,
  url: SITE_URL,
  logo: `${SITE_URL}${BRAND_LOGO}`,
  contactPoint: {
    "@type": "ContactPoint",
    telephone: "+918962531603",
    contactType: "customer service",
    areaServed: "IN",
    availableLanguage: ["English", "Hindi"],
  },
};

interface RootLayoutProps {
  children: React.ReactNode;
}

export default function RootLayout({
  children,
}: Readonly<RootLayoutProps>) {
  return (
    <html lang="en-IN" className={plusJakartaSans.variable}>
      <body className="flex min-h-dvh flex-col antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
          }}
        />

        <CartProvider>
          <LanguageProvider>
            <RootShell>{children}</RootShell>
          </LanguageProvider>
        </CartProvider>
      </body>
    </html>
  );
}
