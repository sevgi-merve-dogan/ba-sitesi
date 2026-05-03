"use client";

import { useState } from "react";
import { useWallet } from "@/context/WalletContext";
import { useRouter } from "next/navigation";

type Step = "wallet" | "email" | "code" | "name" | "done";

export default function VerifyPage() {
  const { address, isConnected, connectFreighter, connectDemo, isDemoMode, addActivity, refreshUser } =
    useWallet();
  const router = useRouter();

  const [step, setStep] = useState<Step>(
    isConnected && isDemoMode ? "name" : isConnected ? "email" : "wallet"
  );
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [demoCode, setDemoCode] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const steps: Step[] = ["wallet", "email", "code", "name", "done"];
  const stepIdx = steps.indexOf(step);

  const handleConnectFreighter = async () => {
    setError(null);
    try {
      await connectFreighter();
      addActivity("wallet_connected", "Freighter cüzdanı bağlandı");
      setStep("email");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Bağlantı başarısız");
    }
  };

  const handleDemoConnect = () => {
    connectDemo();
    setStep("name"); // demo modunda e-posta ve kod adımlarını atla
  };

  const handleSendCode = async () => {
    if (!address || !email) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/verify/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ wallet: address, email }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error); return; }
      if (data.demoCode) {
        setDemoCode(data.demoCode);
      }
      addActivity("email_sent", "Doğrulama kodu gönderildi", email);
      setStep("code");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyCode = async () => {
    if (!address || !code) return;
    // If demo mode, skip confirm step and go to name
    setStep("name");
  };

  const handleFinish = async () => {
    if (!address || !name.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const demoEmail = "demo@universite.edu.tr";
      const res = await fetch("/api/verify/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          wallet: address,
          code: code || "000000",
          name,
          email: email || demoEmail,
        }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error); return; }
      addActivity("verified", "Öğrenci doğrulaması tamamlandı", `${name}`);
      refreshUser();
      setStep("done");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen p-8">
      <div
        className="w-full max-w-md rounded-2xl p-8 flex flex-col gap-6"
        style={{
          background: "var(--bg-card)",
          border: "1px solid var(--border)",
          boxShadow: "0 20px 60px rgba(167,139,250,0.1)",
        }}
      >
        {/* Progress bar */}
        <div className="flex gap-1.5">
          {steps.map((s, i) => (
            <div
              key={s}
              className="h-1 flex-1 rounded-full transition-all duration-300"
              style={{
                background: stepIdx >= i
                  ? "linear-gradient(90deg,#f472b6,#a78bfa)"
                  : "var(--border)",
              }}
            />
          ))}
        </div>

        {/* Demo login banner */}
        {isDemoMode && step !== "done" && (
          <div
            className="px-4 py-3 rounded-xl text-sm flex items-center gap-2"
            style={{ background: "var(--pink-dim)", border: "1px solid rgba(244,114,182,0.3)" }}
          >
            <span>🎭</span>
            <div>
              <div className="font-medium" style={{ color: "var(--pink-soft)" }}>
                Demo modundasınız
              </div>
              <div className="text-xs" style={{ color: "var(--text-muted)" }}>
                Herhangi bir edu mail ve kod ile devam edebilirsiniz
              </div>
            </div>
          </div>
        )}

        {/* ── WALLET ─────────────────────────────────────────── */}
        {step === "wallet" && (
          <div className="flex flex-col gap-5">
            <div>
              <h1 className="text-xl font-bold mb-1" style={{ color: "var(--text)" }}>
                🎓 Öğrenci Doğrulaması
              </h1>
              <p className="text-sm" style={{ color: "var(--text-muted)" }}>
                Edu mailinizle kimliğinizi kanıtlayın
              </p>
            </div>

            <div
              className="p-4 rounded-xl flex flex-col gap-2.5"
              style={{ background: "var(--bg-elevated)" }}
            >
              {[
                { n: "1", t: "Cüzdanı bağla", c: "var(--purple-soft)" },
                { n: "2", t: ".edu mail gir", c: "var(--pink-soft)" },
                { n: "3", t: "Kodu onayla", c: "var(--food)" },
                { n: "4", t: "Sisteme öğrenci olarak katıl", c: "var(--green)" },
              ].map(({ n, t, c }) => (
                <div key={n} className="flex items-center gap-3 text-sm">
                  <div
                    className="w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
                    style={{ background: c + "22", color: c }}
                  >
                    {n}
                  </div>
                  <span style={{ color: "var(--text-muted)" }}>{t}</span>
                </div>
              ))}
            </div>

            {error && (
              <div
                className="p-3 rounded-xl text-sm"
                style={{ background: "rgba(239,68,68,0.1)", color: "#f87171" }}
              >
                {error}
              </div>
            )}

            <div className="flex flex-col gap-2">
              <button
                onClick={handleConnectFreighter}
                className="w-full py-3 rounded-xl font-semibold text-white text-sm transition-all active:scale-95"
                style={{ background: "linear-gradient(135deg,#818cf8,#a78bfa)" }}
              >
                🔑 Freighter ile Bağlan
              </button>
              <button
                onClick={handleDemoConnect}
                className="w-full py-3 rounded-xl font-semibold text-sm transition-all active:scale-95"
                style={{
                  background: "var(--pink-dim)",
                  color: "var(--pink-soft)",
                  border: "1px solid rgba(244,114,182,0.3)",
                }}
              >
                🎭 Demo ile Devam Et
              </button>
            </div>
          </div>
        )}

        {/* ── EMAIL ─────────────────────────────────────────── */}
        {step === "email" && (
          <div className="flex flex-col gap-5">
            <div>
              <h1 className="text-xl font-bold mb-1" style={{ color: "var(--text)" }}>
                📧 Edu Mail
              </h1>
              <p className="text-sm" style={{ color: "var(--text-muted)" }}>
                Üniversite e-posta adresinizi girin (.edu veya .edu.tr)
              </p>
            </div>
            <input
              type="email"
              placeholder="ornek@universite.edu.tr"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSendCode()}
            />
            {error && (
              <div
                className="p-3 rounded-xl text-sm"
                style={{ background: "rgba(239,68,68,0.1)", color: "#f87171" }}
              >
                {error}
              </div>
            )}
            <button
              onClick={handleSendCode}
              disabled={loading || !email}
              className="w-full py-3 rounded-xl font-semibold text-white text-sm transition-all active:scale-95 disabled:opacity-50"
              style={{ background: "linear-gradient(135deg,#f472b6,#a78bfa)" }}
            >
              {loading ? "Gönderiliyor..." : "Kodu Gönder →"}
            </button>
          </div>
        )}

        {/* ── CODE ─────────────────────────────────────────── */}
        {step === "code" && (
          <div className="flex flex-col gap-5">
            <div>
              <h1 className="text-xl font-bold mb-1" style={{ color: "var(--text)" }}>
                🔢 Doğrulama Kodu
              </h1>
              <p className="text-sm" style={{ color: "var(--text-muted)" }}>
                {email} adresine gönderilen 6 haneli kod
              </p>
            </div>

            {/* Demo code display */}
            {demoCode && (
              <div
                className="p-4 rounded-xl text-center"
                style={{
                  background: "var(--pink-dim)",
                  border: "1px solid rgba(244,114,182,0.3)",
                }}
              >
                <div className="text-xs mb-2" style={{ color: "var(--pink-soft)" }}>
                  🎭 Demo kodu (gerçekte mail ile gelir):
                </div>
                <div
                  className="text-3xl font-bold font-mono tracking-[0.3em]"
                  style={{ color: "var(--pink)" }}
                >
                  {demoCode}
                </div>
              </div>
            )}

            <input
              type="text"
              placeholder="_ _ _ _ _ _"
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
              className="text-center text-2xl font-mono tracking-widest"
              maxLength={6}
            />

            <button
              onClick={handleVerifyCode}
              disabled={code.length !== 6}
              className="w-full py-3 rounded-xl font-semibold text-white text-sm transition-all active:scale-95 disabled:opacity-50"
              style={{ background: "linear-gradient(135deg,#f472b6,#a78bfa)" }}
            >
              Kodu Onayla →
            </button>
          </div>
        )}

        {/* ── NAME ─────────────────────────────────────────── */}
        {step === "name" && (
          <div className="flex flex-col gap-5">
            <div>
              <h1 className="text-xl font-bold mb-1" style={{ color: "var(--text)" }}>
                👤 Adınız
              </h1>
              <p className="text-sm" style={{ color: "var(--text-muted)" }}>
                Platformda görünecek isminizi girin
              </p>
            </div>
            <input
              type="text"
              placeholder="Ad Soyad"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleFinish()}
            />
            {error && (
              <div
                className="p-3 rounded-xl text-sm"
                style={{ background: "rgba(239,68,68,0.1)", color: "#f87171" }}
              >
                {error}
              </div>
            )}
            <button
              onClick={handleFinish}
              disabled={loading || !name.trim()}
              className="w-full py-3 rounded-xl font-semibold text-white text-sm transition-all active:scale-95 disabled:opacity-50"
              style={{ background: "linear-gradient(135deg,#f472b6,#a78bfa)" }}
            >
              {loading ? "Kaydediliyor..." : "Tamamla ✓"}
            </button>
          </div>
        )}

        {/* ── DONE ─────────────────────────────────────────── */}
        {step === "done" && (
          <div className="flex flex-col items-center gap-5 py-4 text-center">
            <div className="text-6xl">🎉</div>
            <div>
              <div className="text-xl font-bold mb-1" style={{ color: "var(--text)" }}>
                Hoş geldiniz, {name}!
              </div>
              <div className="text-sm" style={{ color: "var(--text-muted)" }}>
                Öğrenci doğrulamanız tamamlandı
              </div>
            </div>
            <div
              className="px-4 py-2 rounded-xl text-sm flex items-center gap-2"
              style={{ background: "var(--green-dim)", color: "var(--green)" }}
            >
              ✓ Doğrulanmış Öğrenci
            </div>
            <div className="flex gap-3 w-full">
              <button
                onClick={() => router.push("/request")}
                className="flex-1 py-3 rounded-xl font-semibold text-white text-sm transition-all active:scale-95"
                style={{ background: "linear-gradient(135deg,#f472b6,#a78bfa)" }}
              >
                Talep Oluştur →
              </button>
              <button
                onClick={() => router.push("/food")}
                className="flex-1 py-3 rounded-xl font-semibold text-sm transition-all active:scale-95"
                style={{ background: "var(--food-dim)", color: "var(--food)" }}
              >
                Bağışları Gör
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
