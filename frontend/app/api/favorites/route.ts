import { NextRequest, NextResponse } from "next/server";
import { fetchFavorites } from "@/lib/bff";

export async function GET(request: NextRequest) {
  const token = request.headers.get("authorization")?.replace("Bearer ", "");
  if (!token) return NextResponse.json({ error: "未认证" }, { status: 401 });
  try {
    const favorites = await fetchFavorites(token);
    return NextResponse.json(favorites);
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message },
      { status: error.status || 500 },
    );
  }
}
