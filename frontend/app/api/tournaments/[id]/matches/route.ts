import { NextRequest, NextResponse } from "next/server";
import { fetchMatches } from "@/lib/bff";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const { searchParams } = new URL(request.url);
  const stage = searchParams.get("stage") || undefined;
  const group = searchParams.get("group") || undefined;
  try {
    const matches = await fetchMatches(Number(id), stage, group);
    return NextResponse.json(matches);
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message },
      { status: error.status || 500 },
    );
  }
}
