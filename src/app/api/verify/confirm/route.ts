import { NextRequest, NextResponse } from "next/server";
import { verificationStore, studentStore } from "@/lib/store";

function extractSchool(email: string): string {
  const domain = email.split("@")[1] || "";
  const parts = domain.split(".");
  const name = parts[0] || "";
  return name.charAt(0).toUpperCase() + name.slice(1) + " Üniversitesi";
}

export async function POST(req: NextRequest) {
  const { wallet, code, name, email: bodyEmail } = await req.json();

  if (!wallet || !code) {
    return NextResponse.json({ error: "Wallet ve kod gerekli" }, { status: 400 });
  }

  const isDemo = wallet.startsWith("GDEMO");

  let email = bodyEmail || "demo@universite.edu.tr";

  if (!isDemo) {
    const entry = verificationStore.get(wallet);

    if (!entry) {
      return NextResponse.json(
        { error: "Kod bulunamadı veya süresi doldu" },
        { status: 400 }
      );
    }

    if (entry.code !== code) {
      return NextResponse.json({ error: "Yanlış doğrulama kodu" }, { status: 400 });
    }

    email = entry.email;
    verificationStore.delete(wallet);
  } else {
    // Demo mode: accept any code, use email from body or store if available
    const entry = verificationStore.get(wallet);
    if (entry) {
      email = entry.email;
      verificationStore.delete(wallet);
    }
    // email already set from bodyEmail fallback above
  }

  const student = studentStore.create({
    wallet,
    email,
    verified: true,
    school: extractSchool(email),
    name: name || "Öğrenci",
  });

  return NextResponse.json({ success: true, student });
}
