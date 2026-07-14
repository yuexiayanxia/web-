import { NextRequest, NextResponse } from "next/server";
import { fetchComments, createComment } from "@/lib/bff";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  try {
    const comments = await fetchComments(Number(id));
    return NextResponse.json(comments);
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
    const comment = await createComment(
      Number(id),
      body.content,
      token,
      body.parentId,
    );
    return NextResponse.json(comment);
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message, code: error.code },
      { status: error.status || 400 },
    );
  }
}
