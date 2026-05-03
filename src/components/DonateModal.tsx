"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AidRequest } from "@/types";
import { useWallet } from "@/context/WalletContext";
import {
  getFoodAidAsset,
  getBookAidAsset,
  hasTrustline,
  FOOD_AID_CODE,
  BOOK_AID_CODE,
} from "@/lib/stellar";
import { buildChangeTrustTx, buildPaymentTx, submitTransaction } from "@/lib/transactions";

const COMMISSION_RATE = 0.085; // %8.5

function calcAmounts(requestedAmount: string) {
  const base = parseFloat(requestedAmount);
  const commission = Math.ceil(base * COMMISSION_RATE * 100) / 100;
  const total = Math.round((base + commission) * 100) / 100;
  return { base, commission, total };
}

interface Props {
  request: AidRequest;
  onClose: () => void;
  onSuccess: () => void;
}

type Step = "confirm" | "trustline" | "signing" | "submitting" | "choice" | "saved" | "error";

export function DonateModal({ request, onClose, onSuccess }: Props) {
  const { address, isConnected, connectFreighter, sign, isDemoMode, addActivity, refreshBalances, addSavings } =
    useWallet();
  const router = useRouter();
  const [step, setStep] = useState<Step>("confirm");
  const [txHash, setTxHash] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const isFood = request.category === "food";
  const isTelecom = request.category === "telecom";
  const usesFoodToken = isFood || isTelecom;
  const asset = usesFoodToken ? getFoodAidAsset() : getBookAidAsset();
  const assetCode = usesFoodToken ? FOOD_AID_CODE : BOOK_AID_CODE;
  const accentColor = isFood ? "var(--food)" : isTelecom ? "var(--purple-soft)" : "var(--book)";
  const gradientStyle = isFood
    ? { background: "linear-gradient(135deg,#fb923c,#f472b6)" }
    : isTelecom
    ? { background: "linear-gradient(135deg,#a78bfa,#f472b6)" }
    : { background: "linear-gradient(135deg,#818cf8,#a78bfa)" };

  const { base, commission, total } = calcAmounts(request.amount);

  const handleDonate = async () => {
    try {
      let wallet = address;
      if (!wallet) {
        await connectFreighter();
        return;
      }

      if (isDemoMode || !asset) {
        setStep("signing");
        await new Promise((r) => setTimeout(r, 900));
        setStep("submitting");
        await new Promise((r) => setTimeout(r, 700));
        const fakeHash = "DEMO" + Math.random().toString(36).substring(2).toUpperCase();
        setTxHash(fakeHash);
        await markDonated(fakeHash, wallet);
        addActivity(
          "donated",
          `${request.studentName}'a bağış yapıldı`,
          `${base} ${assetCode} + ${commission} komisyon`,
          fakeHash
        );
        refreshBalances();
        onSuccess();
        setStep("choice");
        return;
      }

      const hasTrust = await hasTrustline(wallet, assetCode);
      if (!hasTrust) {
        setStep("trustline");
        const xdr = await buildChangeTrustTx(wallet, asset);
        setStep("signing");
        const signed = await sign(xdr);
        setStep("submitting");
        await submitTransaction(signed);
        addActivity("trustline_created", `${assetCode} trustline oluşturuldu`);
      }

      // Öğrenciye gönder (talep edilen miktar)
      setStep("signing");
      const payXdr = await buildPaymentTx(wallet, request.studentWallet, String(base), asset);
      const signedPay = await sign(payXdr);
      setStep("submitting");
      const result = await submitTransaction(signedPay);

      // Platform komisyonu (platform cüzdanı varsa)
      const platformWallet = process.env.NEXT_PUBLIC_PLATFORM_WALLET;
      if (platformWallet) {
        try {
          const commXdr = await buildPaymentTx(wallet, platformWallet, String(commission), asset);
          const signedComm = await sign(commXdr);
          await submitTransaction(signedComm);
        } catch {
          // komisyon başarısız olsa da ana bağış tamamlandı
        }
      }

      setTxHash(result.hash);
      await markDonated(result.hash, wallet);
      addActivity(
        "donated",
        `${request.studentName}'a bağış yapıldı`,
        `${base} ${assetCode} + ${commission} komisyon`,
        result.hash
      );
      refreshBalances();
      onSuccess();
      setStep("choice");
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "İşlem başarısız");
      setStep("error");
    }
  };

  const markDonated = async (hash: string, wallet: string) => {
    await fetch(`/api/requests/${request.id}/donate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ donorWallet: wallet, txHash: hash }),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(0,0,0,0.75)", backdropFilter: "blur(4px)" }}
    >
      <div
        className="w-full max-w-md rounded-2xl p-6 flex flex-col gap-5"
        style={{
          background: "var(--bg-card)",
          border: "1px solid var(--border)",
          boxShadow: isFood ? "0 20px 60px rgba(251,146,60,0.1)" : "0 20px 60px rgba(129,140,248,0.1)",
        }}
      >
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span>{isFood ? "🍽️" : isTelecom ? "📱" : "📚"}</span>
            <h2 className="font-bold" style={{ color: "var(--text)" }}>Bağış Yap</h2>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg transition-all text-sm"
            style={{ background: "var(--bg-elevated)", color: "var(--text-muted)" }}
          >
            ✕
          </button>
        </div>

        {/* Summary card */}
        <div
          className="rounded-xl p-4 flex flex-col gap-2.5"
          style={{ background: "var(--bg-elevated)" }}
        >
          <div className="flex justify-between text-sm">
            <span style={{ color: "var(--text-muted)" }}>Öğrenci</span>
            <span className="font-medium" style={{ color: "var(--text)" }}>{request.studentName}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span style={{ color: "var(--text-muted)" }}>Okul</span>
            <span style={{ color: "var(--text)" }}>{request.school}</span>
          </div>

          <div style={{ borderTop: "1px solid var(--border)", paddingTop: "8px" }} className="flex flex-col gap-1.5">
            <div className="flex justify-between text-sm">
              <span style={{ color: "var(--text-muted)" }}>Öğrenciye gidecek</span>
              <span style={{ color: accentColor, fontWeight: 600 }}>
                {base} {assetCode}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span style={{ color: "var(--text-muted)" }}>Platform komisyonu (%8.5)</span>
              <span style={{ color: "var(--text-dim)", fontWeight: 500 }}>
                {commission} {assetCode}
              </span>
            </div>
            <div
              className="flex justify-between items-center pt-1.5 mt-0.5"
              style={{ borderTop: "1px solid var(--border-soft)" }}
            >
              <span className="text-sm font-semibold" style={{ color: "var(--text)" }}>Toplam ödeme</span>
              <span className="text-lg font-bold" style={{ color: accentColor }}>
                {total} {assetCode}
              </span>
            </div>
          </div>
        </div>

        {step === "confirm" && (
          <div className="flex flex-col gap-3">
            <p className="text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>
              {request.description}
            </p>
            {(isDemoMode || !asset) && (
              <div
                className="px-3 py-2 rounded-xl text-xs flex items-center gap-2"
                style={{ background: "var(--pink-dim)", color: "var(--pink-soft)" }}
              >
                <span>🎭</span>
                Demo modunda — gerçek işlem yapılmayacak
              </div>
            )}
            <button
              onClick={handleDonate}
              className="w-full py-3 rounded-xl font-semibold text-white text-sm transition-all active:scale-95"
              style={gradientStyle}
            >
              {isConnected ? `💝 ${total} ${assetCode} Bağış Yap` : "Cüzdan Bağla & Bağış Yap"}
            </button>
          </div>
        )}

        {(step === "trustline" || step === "signing" || step === "submitting") && (
          <div className="text-center py-6 flex flex-col items-center gap-3">
            <div
              className="w-12 h-12 rounded-full flex items-center justify-center text-xl"
              style={{ background: isFood ? "var(--food-dim)" : "var(--book-dim)", animation: "spin 1.5s linear infinite" }}
            >
              {step === "trustline" ? "🔗" : step === "signing" ? "✍️" : "⚡"}
            </div>
            <div className="text-sm" style={{ color: "var(--text-muted)" }}>
              {step === "trustline" && `${assetCode} için bağlantı kuruluyor...`}
              {step === "signing" && "Freighter'da imzalayın..."}
              {step === "submitting" && "Stellar ağına gönderiliyor..."}
            </div>
          </div>
        )}

        {step === "choice" && (
          <div className="flex flex-col gap-4">
            <div className="text-center">
              <div className="text-4xl mb-2">🎉</div>
              <div className="font-bold text-base mb-1" style={{ color: "var(--text)" }}>
                Bağış başarıyla alındı!
              </div>
              <div className="text-sm" style={{ color: "var(--text-muted)" }}>
                {base} {assetCode} — ne yapmak istersiniz?
              </div>
            </div>

            <button
              onClick={() => {
                addSavings(base, usesFoodToken ? "FOODAID" : "BOOKAID", `${request.studentName} bağışı`);
                addActivity("spent", "Kumbara'ya eklendi", `${base} ${assetCode}`);
                setStep("saved");
              }}
              className="w-full py-3 rounded-xl font-semibold text-sm transition-all active:scale-95 flex items-center justify-center gap-2"
              style={{ background: "linear-gradient(135deg,#f472b6,#a78bfa)", color: "white" }}
            >
              <span>🐷</span>
              <span>Kumbaraya At</span>
            </button>

            <button
              onClick={() => { onClose(); router.push("/market"); }}
              className="w-full py-3 rounded-xl font-semibold text-sm transition-all active:scale-95 flex items-center justify-center gap-2"
              style={{ ...gradientStyle, color: "white" }}
            >
              <span>💳</span>
              <span>Şimdi Kullan → Market&apos;e Git</span>
            </button>

            {txHash && !txHash.startsWith("DEMO") && (
              <a
                href={`https://stellar.expert/explorer/testnet/tx/${txHash}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-center"
                style={{ color: "var(--book)" }}
              >
                Blockchain&apos;de Görüntüle →
              </a>
            )}
          </div>
        )}

        {step === "saved" && (
          <div className="text-center py-4 flex flex-col items-center gap-3">
            <div className="text-5xl">🐷</div>
            <div className="font-bold text-base" style={{ color: "var(--text)" }}>
              Kumbaraya eklendi!
            </div>
            <div className="text-sm" style={{ color: "var(--text-muted)" }}>
              {base} {assetCode} kumbaranda seni bekliyor
            </div>
            <button
              onClick={onClose}
              className="px-5 py-2 rounded-xl text-sm font-semibold transition-all active:scale-95"
              style={{ background: "var(--bg-elevated)", color: "var(--text-muted)" }}
            >
              Kapat
            </button>
          </div>
        )}

        {step === "error" && (
          <div className="flex flex-col gap-3">
            <div
              className="p-3 rounded-xl text-sm"
              style={{ background: "rgba(239,68,68,0.1)", color: "#f87171" }}
            >
              ⚠️ {errorMsg}
            </div>
            <button
              onClick={() => setStep("confirm")}
              className="w-full py-2.5 rounded-xl text-sm font-medium transition-all"
              style={{ background: "var(--bg-elevated)", color: "var(--text-muted)" }}
            >
              Tekrar Dene
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
