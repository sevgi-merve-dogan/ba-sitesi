import { NextRequest, NextResponse } from "next/server";
import { studentStore } from "@/lib/store";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ wallet: string }> }
) {
  const { wallet } = await params;
  const student = studentStore.get(wallet);
  if (!student) {
    return NextResponse.json({ error: "Öğrenci bulunamadı" }, { status: 404 });
  }
  return NextResponse.json(student);
}
