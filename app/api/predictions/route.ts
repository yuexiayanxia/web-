import { NextRequest, NextResponse } from "next/server";
import { fetchUserPredictions } from "@/lib/bff";

export async function GET(request: NextRequest) {
  const token = request.headers.get("authorization")?.replace("Bearer ", "");
  if (!token) return NextResponse.json({ error: "未认证" }, { status: 401 });
  const { searchParams } = new URL(request.url);
  const tournamentId = searchParams.get("tournamentId") || undefined;
  try {
    const predictions = await fetchUserPredictions(
      token,
      tournamentId ? Number(tournamentId) : undefined,
    );
    return NextResponse.json(predictions);
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message },
      { status: error.status || 500 },
    );
  }
}
