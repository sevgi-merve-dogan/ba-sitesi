import { NextRequest, NextResponse } from "next/server";
import { requestStore } from "@/lib/store";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const { donorWallet, txHash } = await req.json();

  const request = requestStore.get(id);
  if (!request) {
    return NextResponse.json({ error: "Talep bulunamadı" }, { status: 404 });
  }

  if (request.status !== "open") {
    return NextResponse.json({ error: "Bu talep zaten karşılandı" }, { status: 400 });
  }

  const updated = requestStore.update(id, {
    status: "funded",
    donorWallet,
    txHash,
  });

  return NextResponse.json(updated);
}
