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
