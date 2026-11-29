import { NextResponse } from "next/server";
import { getStoreKits } from "@/lib/catalog";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const kits = await getStoreKits();
    return NextResponse.json({ kits }, {
      headers: { "Cache-Control": "no-store, max-age=0" },
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Grocery kits could not be loaded." },
      { status: 502 },
    );
  }
}
