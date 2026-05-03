"use client";

import { useEffect, useState } from "react";
import { AidRequest } from "@/types";
import { AidRequestCard } from "@/components/AidRequestCard";
import { useWallet } from "@/context/WalletContext";
import Link from "next/link";

export default function FoodPage() {
  const { role, balances } = useWallet();
  const [requests, setRequests] = useState<AidRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "open" | "funded">("all");

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/requests?category=food");
      if (res.ok) setRequests(await res.json());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchRequests(); }, []);

  const filtered = requests.filter((r) =>
    filter === "all" ? true : r.status === filter
  );
  const openCount = requests.filter((r) => r.status === "open").length;
  const fundedCount = requests.filter((r) => r.status === "funded").length;
  const foodBal = parseFloat(balances["FOODAID"] || "0");

  return (
    <div className="p-8 max-w-5xl">
      {/* Hero header */}
      <div
        className="rounded-2xl p-6 mb-8 relative overflow-hidden"
        style={{
          background: "linear-gradient(135deg, rgba(251,146,60,0.15) 0%, rgba(244,114,182,0.1) 100%)",
          border: "1px solid rgba(251,146,60,0.25)",
        }}
      >
        <div className="relative z-10">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <span className="text-4xl">🍽️</span>
                <div>
                  <h1 className="text-2xl font-bold" style={{ color: "var(--text)" }}>
                    Yemek Yardımı
                  </h1>
                  <p className="text-sm" style={{ color: "var(--text-muted)" }}>
                    Doğrulanmış öğrencilere yemek desteği sağla
                  </p>
                </div>
              </div>
              <div className="flex gap-3 mt-3">
                <div
                  className="px-4 py-2 rounded-xl text-sm"
                  style={{ background: "rgba(251,146,60,0.15)", border: "1px solid rgba(251,146,60,0.2)" }}
                >
                  <span className="font-bold" style={{ color: "var(--food)" }}>{openCount}</span>
                  <span className="ml-1.5" style={{ color: "var(--text-muted)" }}>açık talep</span>
                </div>
                <div
                  className="px-4 py-2 rounded-xl text-sm"
                  style={{ background: "var(--green-dim)", border: "1px solid rgba(52,211,153,0.2)" }}
                >
                  <span className="font-bold" style={{ color: "var(--green)" }}>{fundedCount}</span>
                  <span className="ml-1.5" style={{ color: "var(--text-muted)" }}>karşılandı</span>
                </div>
                {foodBal > 0 && (
                  <div
                    className="px-4 py-2 rounded-xl text-sm"
                    style={{ background: "var(--food-dim)" }}
                  >
                    <span className="font-bold" style={{ color: "var(--food)" }}>{foodBal.toFixed(1)}</span>
                    <span className="ml-1" style={{ color: "var(--text-muted)" }}>FOODAID bakiyem</span>
                  </div>
                )}
              </div>
            </div>
            {role === "student" && (
              <Link href="/request?category=food">
                <button
                  className="px-5 py-2.5 text-sm font-semibold text-white rounded-xl transition-all active:scale-95"
                  style={{ background: "linear-gradient(135deg,#fb923c,#f472b6)" }}
                >
                  + Talep Oluştur
                </button>
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Filter */}
      <div className="flex gap-2 mb-6">
        {(["all", "open", "funded"] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className="px-4 py-2 rounded-xl text-sm font-medium transition-all"
            style={
              filter === f
                ? { background: "var(--food)", color: "white" }
                : { background: "var(--bg-elevated)", color: "var(--text-muted)", border: "1px solid var(--border)" }
            }
          >
            {f === "all" ? "Tümü" : f === "open" ? "Açık" : "Karşılandı"}
          </button>
        ))}
      </div>

      {/* Cards */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div
            className="w-8 h-8 rounded-full border-2 border-t-transparent"
            style={{ borderColor: "var(--food)", animation: "spin 1s linear infinite" }}
          />
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center py-20 gap-3" style={{ color: "var(--text-dim)" }}>
          <div className="text-5xl opacity-30">🍽️</div>
          <div className="font-medium" style={{ color: "var(--text-muted)" }}>
            Henüz yemek yardımı talebi yok
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((r) => (
            <AidRequestCard key={r.id} request={r} onDonated={fetchRequests} />
          ))}
        </div>
      )}
    </div>
  );
}
