import { NextRequest, NextResponse } from "next/server";
import { requestStore, studentStore } from "@/lib/store";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category") || undefined;
  const requests = requestStore.getAll(category);
  return NextResponse.json(requests);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { studentWallet, studentName, school, description, amount, category } = body;

  if (!studentWallet || !description || !amount || !category) {
    return NextResponse.json({ error: "Tüm alanlar gerekli" }, { status: 400 });
  }

  const student = studentStore.get(studentWallet);
  if (!student || !student.verified) {
    return NextResponse.json(
      { error: "Sadece doğrulanmış öğrenciler talep oluşturabilir" },
      { status: 403 }
    );
  }

  const request = requestStore.create({
    studentWallet,
    studentName: studentName || student.name,
    school: school || student.school,
    description,
    amount,
    category,
  });

  return NextResponse.json(request, { status: 201 });
}
