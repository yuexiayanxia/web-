import { NextRequest, NextResponse } from "next/server";
import { fetchTeam } from "@/lib/bff";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  try {
    const team = await fetchTeam(Number(id));
    return NextResponse.json(team);
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message },
      { status: error.status || 500 },
    );
  }
}
