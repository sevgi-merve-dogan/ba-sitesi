"use client";

import { useState } from "react";
import { useWallet } from "@/context/WalletContext";

export function SavingsWidget() {
  const { isConnected, savings } = useWallet();
  const [expanded, setExpanded] = useState(false);

  if (!isConnected) return null;

  return (
    <div style={{ position: "fixed", top: "16px", right: "16px", zIndex: 50 }}>
      {expanded ? (
        <div
          className="rounded-2xl p-4 flex flex-col gap-3"
          style={{
            background: "var(--bg-card)",
            border: "1px solid var(--border)",
            boxShadow: "0 16px 48px rgba(0,0,0,0.5)",
            minWidth: "200px",
          }}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span style={{ fontSize: "1.2rem" }}>🐷</span>
              <span className="font-bold text-sm" style={{ color: "var(--text)" }}>
                Kumbara
              </span>
            </div>
            <button
              onClick={() => setExpanded(false)}
              className="text-xs px-2 py-1 rounded-lg"
              style={{ color: "var(--text-dim)", background: "var(--bg-elevated)" }}
            >
              ✕
            </button>
          </div>

          <div
            className="flex items-center justify-between px-3 py-2.5 rounded-xl"
            style={{
              background: "linear-gradient(135deg,rgba(251,146,60,0.12),rgba(244,114,182,0.06))",
              border: "1px solid rgba(251,146,60,0.2)",
            }}
          >
            <span className="text-sm font-semibold" style={{ color: "var(--food)" }}>
              🍽️ Yemek
            </span>
            <span className="font-bold text-sm" style={{ color: "var(--text)" }}>
              {savings.foodaid.toFixed(2)}
            </span>
          </div>

          <div
            className="flex items-center justify-between px-3 py-2.5 rounded-xl"
            style={{
              background: "linear-gradient(135deg,rgba(129,140,248,0.12),rgba(167,139,250,0.06))",
              border: "1px solid rgba(129,140,248,0.2)",
            }}
          >
            <span className="text-sm font-semibold" style={{ color: "var(--book)" }}>
              📚 Kitap
            </span>
            <span className="font-bold text-sm" style={{ color: "var(--text)" }}>
              {savings.bookaid.toFixed(2)}
            </span>
          </div>
        </div>
      ) : (
        <button
          onClick={() => setExpanded(true)}
          className="flex items-center gap-2 px-3 py-2 rounded-2xl transition-all hover:scale-105 active:scale-95"
          style={{
            background: "var(--bg-card)",
            border: "1px solid var(--border)",
            boxShadow: "0 8px 24px rgba(0,0,0,0.4)",
          }}
        >
          <span style={{ fontSize: "1.2rem" }}>🐷</span>
          <div className="flex flex-col items-start gap-0.5">
            <div className="flex items-center gap-1.5 text-xs font-bold leading-none">
              <span style={{ color: "var(--food)" }}>🍽️ {savings.foodaid.toFixed(0)}</span>
            </div>
            <div className="flex items-center gap-1.5 text-xs font-bold leading-none">
              <span style={{ color: "var(--book)" }}>📚 {savings.bookaid.toFixed(0)}</span>
            </div>
          </div>
        </button>
      )}
    </div>
  );
}
