"use client";

import { useWallet } from "@/context/WalletContext";

function shortAddr(a: string) {
  return `${a.slice(0, 4)}...${a.slice(-4)}`;
}

export function ConnectButton() {
  const { address, connecting, connectFreighter, disconnect } = useWallet();

  if (address) {
    return (
      <div className="flex items-center gap-2">
        <div
          className="flex items-center gap-2 px-3 py-2 rounded-xl"
          style={{ background: "var(--green-dim)", border: "1px solid rgba(52,211,153,0.2)" }}
        >
          <div
            className="w-2 h-2 rounded-full"
            style={{ background: "var(--green)" }}
          />
          <span className="text-xs font-mono" style={{ color: "var(--green)" }}>
            {shortAddr(address)}
          </span>
        </div>
        <button
          onClick={disconnect}
          className="px-3 py-2 text-xs rounded-xl transition-all"
          style={{
            background: "var(--bg-elevated)",
            color: "var(--text-muted)",
            border: "1px solid var(--border)",
          }}
        >
          Çıkış
        </button>
      </div>
    );
  }

  return (
    <button
      onClick={connectFreighter}
      disabled={connecting}
      className="px-4 py-2.5 text-sm font-semibold text-white rounded-xl transition-all active:scale-95 disabled:opacity-50"
      style={{ background: "linear-gradient(135deg,#818cf8,#a78bfa)" }}
    >
      {connecting ? "Bağlanıyor..." : "Cüzdan Bağla"}
    </button>
  );
}
