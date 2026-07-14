import { NextRequest, NextResponse } from "next/server";
import { fetchMatch } from "@/lib/bff";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  try {
    const match = await fetchMatch(Number(id));
    return NextResponse.json(match);
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message },
      { status: error.status || 500 },
    );
  }
}
