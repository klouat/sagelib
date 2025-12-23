import { NextResponse } from "next/server";
import dataCache from "@/lib/data-cache";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    // Get data from cache (will load from file if not cached)
    const data = await dataCache.getData("back_item-effect.json");

    return NextResponse.json(data, {
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Cache-Control": "public, max-age=300", // Cache for 5 minutes
      },
    });
  } catch (err: any) {
    console.error("Error reading back_item-effect data:", err);
    return NextResponse.json(
      { error: err?.message ?? "Failed to fetch back_item-effect data" },
      { status: 500 }
    );
  }
}