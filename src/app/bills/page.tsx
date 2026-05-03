"use client";

import { useState } from "react";
import { useWallet } from "@/context/WalletContext";

const OPERATORS = [
  {
    id: "turkcell",
    name: "Turkcell",
    logo: "🔵",
    color: "#fbbf24",
    colorDim: "rgba(251,191,36,0.12)",
    packages: [
      { id: "tc1", name: "500 MB + 100 Dakika", price: 35, desc: "Aylık temel paket" },
      { id: "tc2", name: "3 GB + 250 Dakika", price: 65, desc: "Öğrenci paketi" },
      { id: "tc3", name: "10 GB + Sınırsız", price: 120, desc: "Tam İnternet paketi" },
      { id: "tc4", name: "Fatura Ödeme", price: 0, desc: "Mevcut faturanızı ödeyin", custom: true },
    ],
  },
  {
    id: "vodafone",
    name: "Vodafone",
    logo: "🔴",
    color: "#ef4444",
    colorDim: "rgba(239,68,68,0.12)",
    packages: [
      { id: "vf1", name: "1 GB + 100 Dakika", price: 40, desc: "Başlangıç paketi" },
      { id: "vf2", name: "5 GB + 250 Dakika", price: 75, desc: "Öğrenci Red paketi" },
      { id: "vf3", name: "15 GB + Sınırsız", price: 130, desc: "Red Extra paketi" },
      { id: "vf4", name: "Fatura Ödeme", price: 0, desc: "Mevcut faturanızı ödeyin", custom: true },
    ],
  },
  {
    id: "turktelekom",
    name: "Türk Telekom",
    logo: "🟢",
    color: "#22c55e",
    colorDim: "rgba(34,197,94,0.12)",
    packages: [
      { id: "tt1", name: "2 GB + 100 Dakika", price: 45, desc: "e-Fatura fırsatı" },
      { id: "tt2", name: "6 GB + Sınırsız Konuşma", price: 80, desc: "Öğrenci Avantajı" },
      { id: "tt3", name: "20 GB + Sınırsız", price: 140, desc: "e-Fatura Max" },
      { id: "tt4", name: "Fatura Ödeme", price: 0, desc: "Mevcut faturanızı ödeyin", custom: true },
    ],
  },
];

export default function BillsPage() {
  const { isConnected, savings, spendSavings, addActivity } = useWallet();
  const [selectedOp, setSelectedOp] = useState(OPERATORS[0]);
  const [selectedPkg, setSelectedPkg] = useState<(typeof OPERATORS[0]["packages"])[0] | null>(null);
  const [phone, setPhone] = useState("");
  const [customAmount, setCustomAmount] = useState("");
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<{ msg: string; ok: boolean } | null>(null);

  const showToast = (msg: string, ok: boolean) => {
    setToast({ msg, ok });
    setTimeout(() => setToast(null), 3000);
  };

  const handlePay = async () => {
    if (!selectedPkg || !phone) return;
    const amount = selectedPkg.custom ? parseFloat(customAmount || "0") : selectedPkg.price;
    if (!amount || amount <= 0) {
      showToast("Geçerli bir miktar girin", false);
      return;
    }

    setLoading(true);
    await new Promise((r) => setTimeout(r, 800));

    const ok = spendSavings(amount, "FOODAID", `${selectedOp.name} — ${selectedPkg.name}`);
    if (ok) {
      addActivity(
        "spent",
        `${selectedOp.name} faturası ödendi`,
        `${amount} FOODAID — ${phone}`
      );
      showToast(`✓ ${selectedOp.name} faturanız ödendi!`, true);
      setPhone("");
      setCustomAmount("");
      setSelectedPkg(null);
    } else {
      showToast("Yetersiz FOODAID bakiyesi", false);
    }
    setLoading(false);
  };

  return (
    <div className="p-8 max-w-4xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold mb-1" style={{ color: "var(--text)" }}>
          📲 Fatura Öde
        </h1>
        <p className="text-sm" style={{ color: "var(--text-muted)" }}>
          Kumbarandaki FOODAID ile telefon faturanı öde
        </p>
      </div>

      {/* Kumbara bakiyesi */}
      <div
        className="flex items-center gap-3 mb-7 p-4 rounded-2xl"
        style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}
      >
        <span style={{ fontSize: "1.3rem" }}>🐷</span>
        <span className="text-xs font-semibold" style={{ color: "var(--text-muted)" }}>
          KUMBARA
        </span>
        <div
          className="flex items-center gap-2 px-3 py-1.5 rounded-xl"
          style={{ background: "var(--food-dim)", border: "1px solid rgba(251,146,60,0.2)" }}
        >
          <span className="text-xs font-bold" style={{ color: "var(--food)" }}>
            {savings.foodaid.toFixed(2)} FOODAID
          </span>
        </div>
        {!isConnected && (
          <span className="ml-auto text-xs" style={{ color: "var(--text-dim)" }}>
            Giriş yaparak ödeme yapın
          </span>
        )}
      </div>

      <div className="flex gap-5">
        {/* Operator list */}
        <div className="flex flex-col gap-2" style={{ width: "170px", flexShrink: 0 }}>
          <div className="text-xs font-semibold px-1 mb-1" style={{ color: "var(--text-dim)" }}>
            OPERATÖR
          </div>
          {OPERATORS.map((op) => {
            const isSelected = selectedOp.id === op.id;
            return (
              <button
                key={op.id}
                onClick={() => { setSelectedOp(op); setSelectedPkg(null); }}
                className="flex items-center gap-2.5 px-3 py-3 rounded-xl text-sm font-semibold text-left transition-all"
                style={
                  isSelected
                    ? { background: `${op.color}22`, border: `1px solid ${op.color}55`, color: "var(--text)" }
                    : { background: "var(--bg-card)", border: "1px solid var(--border)", color: "var(--text-muted)" }
                }
              >
                <span style={{ fontSize: "1.3rem" }}>{op.logo}</span>
                <span className="text-xs">{op.name}</span>
              </button>
            );
          })}
        </div>

        {/* Packages + payment */}
        <div className="flex-1 min-w-0">
          {/* Banner */}
          <div
            className="flex items-center gap-3 mb-5 p-4 rounded-2xl"
            style={{
              background: selectedOp.colorDim,
              border: `1px solid ${selectedOp.color}35`,
            }}
          >
            <span style={{ fontSize: "1.8rem" }}>{selectedOp.logo}</span>
            <div>
              <div className="font-bold" style={{ color: "var(--text)" }}>{selectedOp.name}</div>
              <div className="text-xs" style={{ color: "var(--text-muted)" }}>
                FOODAID ile öde
              </div>
            </div>
            <div className="ml-auto text-right">
              <div className="text-xs" style={{ color: "var(--text-dim)" }}>Bakiye</div>
              <div className="font-bold text-sm" style={{ color: "var(--food)" }}>
                {savings.foodaid.toFixed(2)} FOODAID
              </div>
            </div>
          </div>

          {/* Package grid */}
          <div className="grid grid-cols-2 gap-3 mb-5">
            {selectedOp.packages.map((pkg) => {
              const isSelected = selectedPkg?.id === pkg.id;
              return (
                <button
                  key={pkg.id}
                  onClick={() => setSelectedPkg(pkg)}
                  className="p-4 rounded-xl text-left transition-all hover:translate-y-[-1px]"
                  style={
                    isSelected
                      ? { background: selectedOp.colorDim, border: `1px solid ${selectedOp.color}55` }
                      : { background: "var(--bg-card)", border: "1px solid var(--border)" }
                  }
                >
                  <div className="font-semibold text-sm mb-1" style={{ color: "var(--text)" }}>
                    {pkg.name}
                  </div>
                  <div className="text-xs mb-2" style={{ color: "var(--text-muted)" }}>
                    {pkg.desc}
                  </div>
                  {!pkg.custom && (
                    <div className="font-bold text-sm" style={{ color: selectedOp.color }}>
                      {pkg.price} FOODAID
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {/* Payment form */}
          {selectedPkg && (
            <div
              className="p-5 rounded-2xl flex flex-col gap-4"
              style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}
            >
              <div className="font-semibold text-sm" style={{ color: "var(--text)" }}>
                {selectedOp.name} — {selectedPkg.name}
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold" style={{ color: "var(--text-muted)" }}>
                  TELEFON NUMARASI
                </label>
                <input
                  type="tel"
                  placeholder="05XX XXX XX XX"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  maxLength={11}
                />
              </div>

              {selectedPkg.custom && (
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold" style={{ color: "var(--text-muted)" }}>
                    TUTAR (FOODAID)
                  </label>
                  <input
                    type="number"
                    placeholder="Fatura tutarı"
                    value={customAmount}
                    onChange={(e) => setCustomAmount(e.target.value)}
                    min="1"
                  />
                </div>
              )}

              {!selectedPkg.custom && (
                <div
                  className="flex items-center justify-between px-3 py-2.5 rounded-xl"
                  style={{ background: "var(--bg-elevated)" }}
                >
                  <span className="text-sm" style={{ color: "var(--text-muted)" }}>Ödenecek tutar</span>
                  <span className="font-bold text-sm" style={{ color: "var(--food)" }}>
                    {selectedPkg.price} FOODAID
                  </span>
                </div>
              )}

              <button
                onClick={isConnected ? handlePay : undefined}
                disabled={loading || !phone || (selectedPkg.custom && !customAmount) || !isConnected}
                className="w-full py-3 rounded-xl font-semibold text-white text-sm transition-all active:scale-95 disabled:opacity-50"
                style={{ background: "linear-gradient(135deg,#fb923c,#f472b6)" }}
              >
                {!isConnected
                  ? "Giriş Yapın"
                  : loading
                  ? "İşleniyor..."
                  : "📲 Faturayı Öde"}
              </button>
            </div>
          )}
        </div>
      </div>

      {toast && (
        <div
          className="fixed bottom-6 right-6 px-5 py-3 rounded-2xl text-sm font-semibold shadow-xl"
          style={{
            background: toast.ok ? "rgba(52,211,153,0.15)" : "rgba(239,68,68,0.15)",
            border: `1px solid ${toast.ok ? "rgba(52,211,153,0.4)" : "rgba(239,68,68,0.4)"}`,
            color: toast.ok ? "var(--green)" : "#f87171",
            zIndex: 100,
          }}
        >
          {toast.msg}
        </div>
      )}
    </div>
  );
}
