import { NextRequest, NextResponse } from "next/server";
import { deleteComment } from "@/lib/bff";

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const token = request.headers.get("authorization")?.replace("Bearer ", "");
  if (!token) return NextResponse.json({ error: "未认证" }, { status: 401 });
  try {
    await deleteComment(Number(id), token);
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message },
      { status: error.status || 400 },
    );
  }
}
