import { NextResponse } from "next/server";
import { fetchTournaments } from "@/lib/bff";

export async function GET() {
  try {
    const tournaments = await fetchTournaments();
    return NextResponse.json(tournaments);
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message },
      { status: error.status || 500 },
    );
  }
}
