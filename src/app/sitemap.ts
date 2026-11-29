import type { MetadataRoute } from "next";
import { getStoreKits } from "@/lib/catalog";

export const dynamic = "force-dynamic";

const SITE_URL = "https://rashidmegamartv0-1.vercel.app";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const kits = await getStoreKits();
  const publicPages: MetadataRoute.Sitemap = [
    {
      url: SITE_URL,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${SITE_URL}/kits`,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/shop`,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/returns-refunds`,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${SITE_URL}/privacy-policy`,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${SITE_URL}/terms-and-conditions`,
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];

  const kitPages: MetadataRoute.Sitemap = kits
    .filter((kit) => kit.isAvailable)
    .map((kit) => ({
      url: `${SITE_URL}/kits/${encodeURIComponent(kit.id)}`,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    }));

  return [...publicPages, ...kitPages];
}
