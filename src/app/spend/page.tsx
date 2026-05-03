"use client";

import { useState } from "react";
import { useWallet } from "@/context/WalletContext";
import { Merchant } from "@/types";

const MERCHANTS: Merchant[] = [
  { wallet: "GDEMO1MERCHANT1FOODAID1WALLET1ADDRESS1STELLAR1", name: "Üniversite Kantini", category: "food" },
  { wallet: "GDEMO2MERCHANT2FOODAID2WALLET2ADDRESS2STELLAR2", name: "Kampüs Kafeteryası", category: "food" },
  { wallet: "GDEMO3MERCHANT3BOOKAID3WALLET3ADDRESS3STELLAR3", name: "Kitap Market", category: "book" },
  { wallet: "GDEMO4MERCHANT4BOOKAID4WALLET4ADDRESS4STELLAR4", name: "Ders Kitabı Deposu", category: "book" },
];

export default function SpendPage() {
  const { address, role, savings, spendSavings, addActivity } = useWallet();
  const [selectedMerchant, setSelectedMerchant] = useState<Merchant | null>(null);
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (role !== "student") {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-5">
        <div className="text-5xl">🔒</div>
        <div className="font-semibold" style={{ color: "var(--text)" }}>
          Sadece doğrulanmış öğrenciler harcayabilir
        </div>
        <div className="text-sm" style={{ color: "var(--text-muted)" }}>
          Sol menüden öğrenci doğrulaması yapın
        </div>
      </div>
    );
  }

  const handlePay = async () => {
    if (!selectedMerchant || !amount || !address) return;
    setLoading(true);
    setError(null);
    setSuccess(false);

    await new Promise((r) => setTimeout(r, 800));

    const isFood = selectedMerchant.category === "food";
    const token = isFood ? "FOODAID" : "BOOKAID";
    const ok = spendSavings(parseFloat(amount), token, `${selectedMerchant.name} ödemesi`);

    if (ok) {
      addActivity(
        "spent",
        `${selectedMerchant.name}'a ödeme yapıldı`,
        `${amount} ${token}`
      );
      setSuccess(true);
      setAmount("");
    } else {
      setError(`Yetersiz ${token} bakiyesi`);
    }
    setLoading(false);
  };

  const foodBal = savings.foodaid;
  const bookBal = savings.bookaid;

  return (
    <div className="p-8 max-w-3xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold mb-1" style={{ color: "var(--text)" }}>
          💳 Token Harca
        </h1>
        <p className="text-sm" style={{ color: "var(--text-muted)" }}>
          Kumbarandaki tokenları onaylı mağazalarda kullan
        </p>
      </div>

      {/* Kumbara bakiyeleri */}
      <div className="grid grid-cols-2 gap-4 mb-8">
        <div
          className="p-5 rounded-2xl"
          style={{
            background: "linear-gradient(135deg, rgba(251,146,60,0.12) 0%, rgba(244,114,182,0.08) 100%)",
            border: "1px solid rgba(251,146,60,0.25)",
          }}
        >
          <div className="flex items-center gap-2 mb-2">
            <span>🐷</span>
            <div className="text-xs font-semibold" style={{ color: "var(--food)" }}>
              YEMEK KUMBARASI
            </div>
          </div>
          <div className="text-3xl font-bold" style={{ color: "var(--text)" }}>
            {foodBal.toFixed(2)}
          </div>
          <div className="text-xs mt-1" style={{ color: "var(--text-dim)" }}>FOODAID</div>
        </div>
        <div
          className="p-5 rounded-2xl"
          style={{
            background: "linear-gradient(135deg, rgba(129,140,248,0.12) 0%, rgba(167,139,250,0.08) 100%)",
            border: "1px solid rgba(129,140,248,0.25)",
          }}
        >
          <div className="flex items-center gap-2 mb-2">
            <span>🐷</span>
            <div className="text-xs font-semibold" style={{ color: "var(--book)" }}>
              KİTAP KUMBARASI
            </div>
          </div>
          <div className="text-3xl font-bold" style={{ color: "var(--text)" }}>
            {bookBal.toFixed(2)}
          </div>
          <div className="text-xs mt-1" style={{ color: "var(--text-dim)" }}>BOOKAID</div>
        </div>
      </div>

      {/* Merchant list */}
      <div className="mb-6">
        <div className="text-xs font-semibold mb-3" style={{ color: "var(--text-dim)" }}>
          ONAYLI MAĞAZALAR
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {MERCHANTS.map((m) => {
            const isSelected = selectedMerchant?.wallet === m.wallet;
            const isFood = m.category === "food";
            return (
              <button
                key={m.wallet}
                onClick={() => { setSelectedMerchant(m); setSuccess(false); setError(null); }}
                className="p-4 rounded-xl text-left transition-all hover:translate-y-[-1px]"
                style={{
                  background: isSelected
                    ? isFood ? "var(--food-dim)" : "var(--book-dim)"
                    : "var(--bg-card)",
                  border: `1px solid ${
                    isSelected
                      ? isFood ? "rgba(251,146,60,0.4)" : "rgba(129,140,248,0.4)"
                      : "var(--border)"
                  }`,
                }}
              >
                <div className="flex items-center gap-2 mb-1.5">
                  <span>{isFood ? "🍽️" : "📚"}</span>
                  <span className="font-semibold text-sm" style={{ color: "var(--text)" }}>
                    {m.name}
                  </span>
                </div>
                <div
                  className="text-xs px-2 py-0.5 rounded-md inline-block"
                  style={{
                    background: isFood ? "var(--food-dim)" : "var(--book-dim)",
                    color: isFood ? "var(--food)" : "var(--book)",
                  }}
                >
                  {isFood ? "FOODAID" : "BOOKAID"}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Payment panel */}
      {selectedMerchant && (
        <div
          className="p-5 rounded-2xl flex flex-col gap-4"
          style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}
        >
          <div className="font-semibold" style={{ color: "var(--text)" }}>
            {selectedMerchant.name}&apos;ya Ödeme
          </div>

          <div
            className="flex items-center justify-between px-3 py-2 rounded-xl text-xs"
            style={{ background: "var(--bg-elevated)" }}
          >
            <span style={{ color: "var(--text-muted)" }}>Mevcut bakiye</span>
            <span
              className="font-bold"
              style={{ color: selectedMerchant.category === "food" ? "var(--food)" : "var(--book)" }}
            >
              {selectedMerchant.category === "food"
                ? foodBal.toFixed(2)
                : bookBal.toFixed(2)}{" "}
              {selectedMerchant.category === "food" ? "FOODAID" : "BOOKAID"}
            </span>
          </div>

          <input
            type="number"
            placeholder={`${selectedMerchant.category === "food" ? "FOODAID" : "BOOKAID"} miktarı`}
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            min="1"
          />

          {error && (
            <div className="p-3 rounded-xl text-sm" style={{ background: "rgba(239,68,68,0.1)", color: "#f87171" }}>
              {error}
            </div>
          )}

          {success && (
            <div className="flex flex-col gap-1.5">
              <div className="text-sm font-medium" style={{ color: "var(--green)" }}>
                ✓ Ödeme başarılı! Kumbaradan düşüldü.
              </div>
            </div>
          )}

          <button
            onClick={handlePay}
            disabled={loading || !amount}
            className="w-full py-3 rounded-xl font-semibold text-white text-sm transition-all active:scale-95 disabled:opacity-50"
            style={
              selectedMerchant.category === "food"
                ? { background: "linear-gradient(135deg,#fb923c,#f472b6)" }
                : { background: "linear-gradient(135deg,#818cf8,#a78bfa)" }
            }
          >
            {loading ? "İşleniyor..." : "💳 Kumbaradan Öde"}
          </button>
        </div>
      )}
    </div>
  );
}
