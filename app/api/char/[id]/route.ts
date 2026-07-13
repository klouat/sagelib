import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const BASE_URL = "http://136.110.62.195:5000/api/char";

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;

  if (!id) {
    return NextResponse.json(
      { error: "Character id is required" },
      { status: 400 }
    );
  }

  try {
    const response = await fetch(`${BASE_URL}/${encodeURIComponent(id)}`, {
      cache: "no-store",
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: "Failed to fetch character data" },
        { status: response.status }
      );
    }

    const data = await response.json();

    return NextResponse.json(data, {
      headers: {
        "Access-Control-Allow-Origin": "*",
      },
    });
  } catch (err: any) {
    console.error("Error fetching character data:", err);
    return NextResponse.json(
      { error: err?.message ?? "Failed to fetch character data" },
      { status: 500 }
    );
  }
}

