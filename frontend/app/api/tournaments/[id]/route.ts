import { NextRequest, NextResponse } from "next/server";
import { fetchTournament, fetchTournamentTeams } from "@/lib/bff";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const { searchParams } = new URL(request.url);
  const teams = searchParams.get("teams");
  try {
    if (teams === "true") {
      const data = await fetchTournamentTeams(Number(id));
      return NextResponse.json(data);
    }
    const tournament = await fetchTournament(Number(id));
    return NextResponse.json(tournament);
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message },
      { status: error.status || 500 },
    );
  }
}
