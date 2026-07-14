import { NextRequest, NextResponse } from "next/server";
import { fetchStandings } from "@/lib/bff";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const { searchParams } = new URL(request.url);
  const group = searchParams.get("group") || undefined;
  try {
    const standings = await fetchStandings(Number(id), group);
    return NextResponse.json(standings);
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message },
      { status: error.status || 500 },
    );
  }
}
