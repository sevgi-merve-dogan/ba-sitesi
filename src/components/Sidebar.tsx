"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useWallet } from "@/context/WalletContext";
import { useState } from "react";

function shortAddr(a: string) {
  return `${a.slice(0, 6)}...${a.slice(-4)}`;
}

function NavItem({
  href,
  icon,
  label,
  active,
  foodActive,
  bookActive,
}: {
  href: string;
  icon: string;
  label: string;
  active?: boolean;
  foodActive?: boolean;
  bookActive?: boolean;
}) {
  const cls = foodActive
    ? "nav-item active-food"
    : bookActive
    ? "nav-item active-book"
    : active
    ? "nav-item active"
    : "nav-item";
  return (
    <Link href={href}>
      <div className={cls}>
        <span style={{ fontSize: "1rem" }}>{icon}</span>
        <span>{label}</span>
      </div>
    </Link>
  );
}

export function Sidebar() {
  const pathname = usePathname();
  const {
    address,
    isDemoMode,
    isConnected,
    connecting,
    connectFreighter,
    connectDemo,
    disconnect,
    role,
    student,
    balances,
  } = useWallet();

  const [showConnect, setShowConnect] = useState(false);

  const foodBal = balances["FOODAID"] || "0.00";
  const bookBal = balances["BOOKAID"] || "0.00";
  const xlmBal = balances["XLM"] || "0.00";

  return (
    <aside
      className="flex-shrink-0 flex flex-col"
      style={{
        width: "260px",
        background: "var(--bg-sidebar)",
        borderRight: "1px solid var(--border)",
        minHeight: "100vh",
        overflowY: "auto",
      }}
    >
      {/* ── Logo ───────────────────────────────────────────────── */}
      <div className="px-5 pt-5 pb-4">
        <div className="flex items-center gap-2.5">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center text-lg gradient-pink-purple"
          >
            🎓
          </div>
          <div>
            <div className="font-bold text-sm" style={{ color: "var(--text)" }}>
              Öğrenci Yardım
            </div>
            <div className="text-xs" style={{ color: "var(--text-dim)" }}>
              Stellar Testnet
            </div>
          </div>
        </div>
      </div>

      {/* ── Demo Banner ───────────────────────────────────────── */}
      {isDemoMode && (
        <div
          className="mx-3 mb-2 px-3 py-2 rounded-xl flex items-center gap-2 text-xs"
          style={{
            background: "var(--pink-dim)",
            border: "1px solid rgba(244,114,182,0.3)",
            color: "var(--pink-soft)",
          }}
        >
          <span>🎭</span>
          <span className="font-medium">Demo modu aktif</span>
        </div>
      )}

      {/* ── Cüzdan Kartı ──────────────────────────────────────── */}
      <div
        className="mx-3 mb-3 p-3 rounded-xl flex flex-col gap-2"
        style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}
      >
        {isConnected && address ? (
          <>
            {/* Avatar + adres */}
            <div className="flex items-center gap-2.5">
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
                style={{
                  background:
                    role === "student"
                      ? "linear-gradient(135deg,#f472b6,#a78bfa)"
                      : "linear-gradient(135deg,#818cf8,#a78bfa)",
                }}
              >
                {(student?.name || (role === "student" ? "Ö" : "B"))[0]}
              </div>
              <div className="min-w-0">
                <div
                  className="text-xs font-semibold truncate"
                  style={{ color: "var(--text)" }}
                >
                  {student?.name || (role === "student" ? "Öğrenci" : "Bağışçı")}
                </div>
                <div
                  className="text-xs font-mono truncate"
                  style={{ color: "var(--text-muted)" }}
                >
                  {shortAddr(address)}
                </div>
              </div>
              {/* Role badge */}
              {role === "student" ? (
                <span
                  className="ml-auto text-xs px-1.5 py-0.5 rounded-md flex-shrink-0"
                  style={{ background: "var(--green-dim)", color: "var(--green)", fontSize: "0.65rem" }}
                >
                  ✓ Öğrenci
                </span>
              ) : (
                <span
                  className="ml-auto text-xs px-1.5 py-0.5 rounded-md flex-shrink-0"
                  style={{ background: "var(--book-dim)", color: "var(--book)", fontSize: "0.65rem" }}
                >
                  Bağışçı
                </span>
              )}
            </div>

            {/* Balances */}
            <div
              className="rounded-lg p-2 grid grid-cols-3 gap-1"
              style={{ background: "var(--bg-elevated)" }}
            >
              <div className="text-center">
                <div className="text-xs font-bold" style={{ color: "var(--food)" }}>
                  {parseFloat(foodBal).toFixed(1)}
                </div>
                <div style={{ color: "var(--text-dim)", fontSize: "0.6rem" }}>FOODAID</div>
              </div>
              <div
                className="text-center"
                style={{ borderLeft: "1px solid var(--border)", borderRight: "1px solid var(--border)" }}
              >
                <div className="text-xs font-bold" style={{ color: "var(--book)" }}>
                  {parseFloat(bookBal).toFixed(1)}
                </div>
                <div style={{ color: "var(--text-dim)", fontSize: "0.6rem" }}>BOOKAID</div>
              </div>
              <div className="text-center">
                <div className="text-xs font-bold" style={{ color: "var(--purple-soft)" }}>
                  {parseFloat(xlmBal).toFixed(1)}
                </div>
                <div style={{ color: "var(--text-dim)", fontSize: "0.6rem" }}>XLM</div>
              </div>
            </div>

            {/* Disconnect */}
            <button
              onClick={disconnect}
              className="text-xs w-full py-1.5 rounded-lg transition-all"
              style={{
                background: "rgba(255,255,255,0.04)",
                color: "var(--text-muted)",
                border: "1px solid var(--border)",
              }}
            >
              Bağlantıyı Kes
            </button>
          </>
        ) : (
          <>
            <div
              className="text-xs text-center"
              style={{ color: "var(--text-muted)" }}
            >
              Giriş yapın
            </div>
            {!showConnect ? (
              <button
                onClick={() => setShowConnect(true)}
                className="w-full py-2 rounded-xl text-xs font-semibold text-white transition-all active:scale-95"
                style={{ background: "linear-gradient(135deg,#f472b6,#a78bfa)" }}
              >
                Giriş Yap
              </button>
            ) : (
              <div className="flex flex-col gap-1.5">
                <button
                  onClick={connectFreighter}
                  disabled={connecting}
                  className="w-full py-2 rounded-xl text-xs font-semibold text-white transition-all active:scale-95 disabled:opacity-50"
                  style={{ background: "#818cf8" }}
                >
                  {connecting ? "Bağlanıyor..." : "🔑 Freighter ile"}
                </button>
                <button
                  onClick={connectDemo}
                  className="w-full py-2 rounded-xl text-xs font-semibold transition-all active:scale-95"
                  style={{
                    background: "var(--pink-dim)",
                    color: "var(--pink-soft)",
                    border: "1px solid rgba(244,114,182,0.3)",
                  }}
                >
                  🎭 Demo Girişi
                </button>
                <button
                  onClick={() => setShowConnect(false)}
                  className="text-xs text-center"
                  style={{ color: "var(--text-dim)" }}
                >
                  İptal
                </button>
              </div>
            )}
          </>
        )}
      </div>


      {/* ── Navigasyon ────────────────────────────────────────── */}
      <nav className="flex-1 px-3 flex flex-col gap-0.5">
        <div className="text-xs font-semibold px-2 py-1 mb-0.5" style={{ color: "var(--text-dim)" }}>
          YARDIM
        </div>
        <NavItem href="/food" icon="🍽️" label="Yemek Yardımı" foodActive={pathname === "/food"} active={pathname === "/food"} />
        <NavItem href="/book" icon="📚" label="Kitap Yardımı" bookActive={pathname === "/book"} active={pathname === "/book"} />
        <NavItem href="/iletisim" icon="📱" label="İletişim Yardımı" active={pathname === "/iletisim"} />

        {role === "student" && (
          <>
            <div className="text-xs font-semibold px-2 py-1 mt-2 mb-0.5" style={{ color: "var(--text-dim)" }}>
              ÖĞRENCİ
            </div>
            <NavItem href="/request" icon="✏️" label="Talep Oluştur" active={pathname === "/request"} />
            <NavItem href="/spend" icon="💳" label="Token Harca" active={pathname === "/spend"} />
            <NavItem href="/bills" icon="📲" label="Fatura Öde" active={pathname === "/bills"} />
          </>
        )}

        <div className="text-xs font-semibold px-2 py-1 mt-2 mb-0.5" style={{ color: "var(--text-dim)" }}>
          ALIŞVERİŞ
        </div>
        <NavItem href="/market" icon="🛒" label="Market" active={pathname === "/market"} />

        <div className="text-xs font-semibold px-2 py-1 mt-2 mb-0.5" style={{ color: "var(--text-dim)" }}>
          HESAP
        </div>
        <NavItem href="/verify" icon="🎓" label="Öğrenci Doğrula" active={pathname === "/verify"} />
        <NavItem href="/transactions" icon="📋" label="İşlem Geçmişi" active={pathname === "/transactions"} />
      </nav>

      {/* ── Freighter bilgisi ─────────────────────────────────── */}
      {isConnected && !isDemoMode && address && (
        <div
          className="mx-3 mb-2 px-3 py-2.5 rounded-xl flex flex-col gap-1"
          style={{
            background: "rgba(129,140,248,0.08)",
            border: "1px solid rgba(129,140,248,0.2)",
          }}
        >
          <div className="flex items-center gap-1.5">
            <span style={{ fontSize: "0.75rem" }}>🔑</span>
            <span className="text-xs font-semibold" style={{ color: "var(--book)" }}>
              Freighter Cüzdan
            </span>
          </div>
          <span className="text-xs font-mono" style={{ color: "var(--text-muted)" }}>
            {address.slice(0, 10)}...{address.slice(-6)}
          </span>
        </div>
      )}

      {/* ── Alt bilgi ─────────────────────────────────────────── */}
      <div
        className="mx-3 my-3 px-3 py-2 rounded-xl flex items-center gap-2"
        style={{ background: "var(--bg-elevated)" }}
      >
        <div
          className="w-1.5 h-1.5 rounded-full flex-shrink-0"
          style={{
            background: "var(--green)",
            boxShadow: "0 0 6px rgba(52,211,153,0.6)",
            animation: "pulse 2s infinite",
          }}
        />
        <span className="text-xs" style={{ color: "var(--text-muted)" }}>
          Stellar Testnet — Canlı
        </span>
      </div>
    </aside>
  );
}
