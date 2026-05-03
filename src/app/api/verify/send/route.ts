import { NextRequest, NextResponse } from "next/server";
import { verificationStore } from "@/lib/store";

function generateCode(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

function isEduEmail(email: string): boolean {
  return email.endsWith(".edu") || email.endsWith(".edu.tr") || email.includes(".ac.");
}

export async function POST(req: NextRequest) {
  const { wallet, email } = await req.json();

  if (!wallet || !email) {
    return NextResponse.json({ error: "Wallet ve email gerekli" }, { status: 400 });
  }

  if (!isEduEmail(email)) {
    return NextResponse.json(
      { error: "Sadece .edu veya .edu.tr uzantılı e-posta kabul edilmektedir" },
      { status: 400 }
    );
  }

  const code = generateCode();
  verificationStore.set(wallet, email, code);

  // In production: send real email via nodemailer/sendgrid
  // For demo: return code in response (remove in production!)
  console.log(`[DEMO] Verification code for ${email}: ${code}`);

  return NextResponse.json({
    success: true,
    message: "Doğrulama kodu e-posta adresinize gönderildi",
    // DEMO ONLY - remove in production:
    demoCode: code,
  });
}
