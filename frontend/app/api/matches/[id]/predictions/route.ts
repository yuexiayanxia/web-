import { NextRequest, NextResponse } from "next/server";
import { createPrediction, fetchPrediction, deletePrediction } from "@/lib/bff";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const token = request.headers.get("authorization")?.replace("Bearer ", "");
  if (!token) return NextResponse.json({ error: "未认证" }, { status: 401 });
  try {
    const prediction = await fetchPrediction(Number(id), token);
    return NextResponse.json(prediction);
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message },
      { status: error.status || 500 },
    );
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const token = request.headers.get("authorization")?.replace("Bearer ", "");
  if (!token) return NextResponse.json({ error: "未认证" }, { status: 401 });
  try {
    const body = await request.json();
    const prediction = await createPrediction(
      Number(id),
      body.homeScore,
      body.awayScore,
      token,
    );
    return NextResponse.json(prediction);
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message, code: error.code },
      { status: error.status || 400 },
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const token = request.headers.get("authorization")?.replace("Bearer ", "");
  if (!token) return NextResponse.json({ error: "未认证" }, { status: 401 });
  try {
    await deletePrediction(Number(id), token);
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message, code: error.code },
      { status: error.status || 400 },
    );
  }
}
