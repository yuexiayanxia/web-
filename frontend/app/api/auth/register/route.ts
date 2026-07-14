import { NextRequest, NextResponse } from "next/server";
import { register } from "@/lib/bff";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const result = await register(body.username, body.email, body.password);
    return NextResponse.json(result);
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message },
      { status: error.status || 400 },
    );
  }
}
