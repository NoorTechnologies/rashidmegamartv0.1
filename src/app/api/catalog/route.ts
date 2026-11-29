import { NextResponse } from "next/server";
import { getStoreCatalog } from "@/lib/catalog";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const catalog = await getStoreCatalog();
    return NextResponse.json(catalog, {
      headers: { "Cache-Control": "no-store, max-age=0" },
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Store catalogue could not be loaded." },
      { status: 502 },
    );
  }
}
