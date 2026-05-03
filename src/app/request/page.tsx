"use client";

import { useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useWallet } from "@/context/WalletContext";

function RequestForm() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { address, role, student, addActivity } = useWallet();

  const defaultCategory = (searchParams.get("category") as "food" | "book" | "telecom") || "food";
  const [category, setCategory] = useState<"food" | "book" | "telecom">(defaultCategory);
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isFood = category === "food";
  const isTelecom = category === "telecom";

  if (!address) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-8 gap-4">
        <div className="text-5xl">🔗</div>
        <div className="font-semibold text-lg" style={{ color: "var(--text)" }}>
          Cüzdan bağlayın
        </div>
        <div className="text-sm" style={{ color: "var(--text-muted)" }}>
          Talep oluşturmak için önce giriş yapın
        </div>
      </div>
    );
  }

  if (role !== "student") {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-8 gap-4">
        <div className="text-5xl">🎓</div>
        <div className="font-semibold text-lg" style={{ color: "var(--text)" }}>
          Öğrenci doğrulaması gerekli
        </div>
        <div className="text-sm" style={{ color: "var(--text-muted)" }}>
          Talep oluşturmak için öğrenci doğrulaması yapın
        </div>
        <button
          onClick={() => router.push("/verify")}
          className="px-5 py-2.5 rounded-xl text-white font-semibold text-sm"
          style={{ background: "linear-gradient(135deg,#f472b6,#a78bfa)" }}
        >
          Doğrulama Yap →
        </button>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentWallet: address,
          studentName: student?.name || "Öğrenci",
          school: student?.school || "Üniversite",
          description,
          amount,
          category,
        }),
      });
      if (!res.ok) {
        const d = await res.json();
        throw new Error(d.error);
      }
      addActivity(
        "request_created",
        `${isFood ? "Yemek" : isTelecom ? "İletişim" : "Kitap"} yardımı talebi oluşturuldu`,
        `${amount} ${isFood || isTelecom ? "FOODAID" : "BOOKAID"} — ${description.slice(0, 30)}...`
      );
      router.push(`/${category}`);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Hata oluştu");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen p-8">
      <div
        className="w-full max-w-lg rounded-2xl p-8 flex flex-col gap-6"
        style={{
          background: "var(--bg-card)",
          border: "1px solid var(--border)",
          boxShadow: isFood
            ? "0 20px 60px rgba(251,146,60,0.08)"
            : "0 20px 60px rgba(129,140,248,0.08)",
        }}
      >
        <div>
          <h1 className="text-xl font-bold mb-1" style={{ color: "var(--text)" }}>
            ✏️ Yardım Talebi Oluştur
          </h1>
          <p className="text-sm" style={{ color: "var(--text-muted)" }}>
            İhtiyacınızı açıklayın, bağışçılar görsün
          </p>
        </div>

        {/* Student info */}
        <div
          className="flex items-center gap-3 p-3 rounded-xl"
          style={{ background: "var(--bg-elevated)" }}
        >
          <div
            className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0"
            style={{ background: "linear-gradient(135deg,#f472b6,#a78bfa)" }}
          >
            {(student?.name || "Ö")[0]}
          </div>
          <div>
            <div className="text-sm font-semibold" style={{ color: "var(--text)" }}>
              {student?.name}
            </div>
            <div className="text-xs" style={{ color: "var(--text-muted)" }}>
              {student?.school}
            </div>
          </div>
          <div
            className="ml-auto text-xs px-2 py-1 rounded-lg"
            style={{ background: "var(--green-dim)", color: "var(--green)" }}
          >
            ✓ Doğrulandı
          </div>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          {/* Category */}
          <div className="flex flex-col gap-2">
            <label className="text-xs font-semibold" style={{ color: "var(--text-muted)" }}>
              KATEGORİ
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(["food", "book", "telecom"] as const).map((c) => {
                const active = category === c;
                const grad =
                  c === "food"
                    ? "linear-gradient(135deg,#fb923c,#f472b6)"
                    : c === "telecom"
                    ? "linear-gradient(135deg,#a78bfa,#f472b6)"
                    : "linear-gradient(135deg,#818cf8,#a78bfa)";
                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCategory(c)}
                    className="py-3 rounded-xl text-sm font-semibold transition-all"
                    style={
                      active
                        ? { background: grad, color: "white" }
                        : { background: "var(--bg-elevated)", color: "var(--text-muted)", border: "1px solid var(--border)" }
                    }
                  >
                    {c === "food" ? "🍽️ Yemek" : c === "telecom" ? "📱 İletişim" : "📚 Kitap"}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Description */}
          <div className="flex flex-col gap-2">
            <label className="text-xs font-semibold" style={{ color: "var(--text-muted)" }}>
              AÇIKLAMA
            </label>
            <textarea
              placeholder="İhtiyacınızı kısaca açıklayın..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              required
            />
          </div>

          {/* Amount */}
          <div className="flex flex-col gap-2">
            <label className="text-xs font-semibold" style={{ color: "var(--text-muted)" }}>
              MİKTAR — {isFood || isTelecom ? "FOODAID" : "BOOKAID"}
            </label>
            <input
              type="number"
              placeholder={isFood ? "50" : "80"}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              min="1"
              max="500"
              required
            />
          </div>

          {error && (
            <div
              className="p-3 rounded-xl text-sm"
              style={{ background: "rgba(239,68,68,0.1)", color: "#f87171" }}
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl font-semibold text-white text-sm transition-all active:scale-95 disabled:opacity-50"
            style={
              isFood
                ? { background: "linear-gradient(135deg,#fb923c,#f472b6)" }
                : isTelecom
                ? { background: "linear-gradient(135deg,#a78bfa,#f472b6)" }
                : { background: "linear-gradient(135deg,#818cf8,#a78bfa)" }
            }
          >
            {loading ? "Gönderiliyor..." : "📢 Talebi Yayınla"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default function RequestPage() {
  return (
    <Suspense>
      <RequestForm />
    </Suspense>
  );
}
