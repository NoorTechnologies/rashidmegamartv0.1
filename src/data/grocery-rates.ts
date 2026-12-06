const UNIT_ALIASES: Record<string, string> = {
  kg: "kg", kilo: "kg", kilos: "kg", kilogram: "kg", kilograms: "kg", किलो: "kg",
  g: "g", gm: "g", gram: "g", grams: "g", ग्राम: "g",
  l: "l", litre: "l", litres: "l", liter: "l", liters: "l", लीटर: "l",
  ml: "ml", millilitre: "ml", millilitres: "ml", milliliter: "ml", milliliters: "ml", मिलीलीटर: "ml",
  pc: "pcs", pcs: "pcs", piece: "pcs", pieces: "pcs", नग: "pcs", पीस: "pcs", पत्ता: "pcs",
  pack: "pack", packs: "pack", packet: "pack", packets: "pack", पैकेट: "pack",
  pouch: "pouch", pouches: "pouch", पाउच: "pouch",
  sack: "sack", sacks: "sack", बोरी: "sack",
  set: "set", sets: "set", सेट: "set",
};

export function isValidGroceryQuantity(value: string): boolean {
  const match = value.trim().toLowerCase().match(
    /^(\d+(?:\.\d+)?)\s*([a-zA-Z]+|किलो|ग्राम|लीटर|मिलीलीटर|नग|पीस|बोरी|पैकेट|पाउच|सेट|पत्ता)?$/
  );
  if (!match || Number(match[1]) <= 0) return false;
  return UNIT_ALIASES[match[2] ?? "pcs"] !== undefined;
}


const PRICE_UNIT_FACTORS: Record<string, { group: string; factor: number }> = {
  kg: { group: "weight", factor: 1000 }, g: { group: "weight", factor: 1 },
  l: { group: "volume", factor: 1000 }, ml: { group: "volume", factor: 1 },
  pcs: { group: "count", factor: 1 }, piece: { group: "count", factor: 1 },
};

function parsePriceQuantity(value: string | null | undefined) {
  const match = value?.trim().toLowerCase().match(/^(\d+(?:\.\d+)?)\s*(kg|kilo|kilos|kilogram|kilograms|g|gm|gram|grams|l|litre|litres|liter|liters|ml|millilitre|millilitres|milliliter|milliliters|pc|pcs|piece|pieces)?$/);
  if (!match) return null;
  const raw = match[2] || "pcs";
  const unit = raw.startsWith("kilo") || raw === "kilogram" || raw === "kilograms" ? "kg"
    : ["gm", "gram", "grams"].includes(raw) ? "g"
    : ["litre", "litres", "liter", "liters"].includes(raw) ? "l"
    : ["millilitre", "millilitres", "milliliter", "milliliters"].includes(raw) ? "ml"
    : ["pc", "piece", "pieces"].includes(raw) ? "pcs" : raw;
  const normalized = PRICE_UNIT_FACTORS[unit];
  const amount = Number(match[1]);
  return normalized && Number.isFinite(amount) && amount > 0
    ? { group: normalized.group, amount: amount * normalized.factor }
    : null;
}

/** The admin rate applies to its entered quantity; only compatible units are scaled. */
export function getGroceryLinePrice(quantity: string, includedQuantity: string | null | undefined, unitPrice: number | null | undefined): number | null {
  if (unitPrice == null || !Number.isFinite(unitPrice) || unitPrice < 0) return null;
  if (!includedQuantity?.trim()) return quantity.trim() ? null : unitPrice;
  const requested = parsePriceQuantity(quantity);
  const included = parsePriceQuantity(includedQuantity);
  if (!requested || !included || requested.group !== included.group) {
    return quantity.trim().toLowerCase() === includedQuantity.trim().toLowerCase() ? unitPrice : null;
  }
  return Math.round((unitPrice * requested.amount / included.amount) * 100) / 100;
}
