"use client";

import { useSiteLanguage, toEnglishCatalogue } from "@/components/LanguageProvider";

export default function LocalizedKitCopy({ value }: { value: string }) {
  const language = useSiteLanguage();
  const localized = language === "en" ? toEnglishCatalogue(value) : value;

  return <>{localized}</>;
}
