"use client";

import { useEffect, useState } from "react";
import { useWallet } from "@/context/WalletContext";
import { shortAddress } from "@/lib/stellar";
import { getRecentPayments } from "@/lib/transactions";
import { Activity } from "@/hooks/useActivity";

const EXPLORER = "https://stellar.expert/explorer/testnet/tx";

type Payment = {
  id: string;
  from: string;
  to: string;
  amount: string;
  asset_code?: string;
  created_at: string;
  transaction_hash: string;
};

type Tab = "received" | "donated" | "chain";

const ACT_ICONS: Record<string, string> = {
  wallet_connected: "🔑",
  demo_login: "🎭",
  email_sent: "📧",
  verified: "🎓",
  request_created: "✏️",
  donated: "💝",
  spent: "💳",
  trustline_created: "🔗",
};

const ACT_COLORS: Record<string, string> = {
  wallet_connected: "act-wallet",
  demo_login: "act-demo",
  email_sent: "act-verify",
  verified: "act-verify",
  request_created: "act-request",
  donated: "act-donate",
  spent: "act-spend",
  trustline_created: "act-trustline",
};

function timeAgo(ts: number) {
  const diff = Date.now() - ts;
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "az önce";
  if (mins < 60) return `${mins}dk önce`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}sa önce`;
  return `${Math.floor(hrs / 24)}g önce`;
}

function ActivityItem({ act }: { act: Activity }) {
  return (
    <div
      className="flex items-center gap-3 p-3 rounded-xl transition-all"
      style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}
    >
      <div
        className={`w-9 h-9 rounded-xl flex items-center justify-center text-sm flex-shrink-0 ${ACT_COLORS[act.type] || "act-wallet"}`}
      >
        {ACT_ICONS[act.type] || "📌"}
      </div>
      <div className="min-w-0 flex-1">
        <div className="text-sm font-medium truncate" style={{ color: "var(--text)" }}>
          {act.label}
        </div>
        {act.detail && (
          <div className="text-xs truncate" style={{ color: "var(--text-muted)" }}>
            {act.detail}
          </div>
        )}
      </div>
      <div className="flex flex-col items-end gap-1 flex-shrink-0">
        <span className="text-xs" style={{ color: "var(--text-dim)" }}>
          {timeAgo(act.timestamp)}
        </span>
        {act.txHash && !act.txHash.startsWith("DEMO") && (
          <a
            href={`${EXPLORER}/${act.txHash}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs"
            style={{ color: "var(--book)" }}
          >
            Tx →
          </a>
        )}
      </div>
    </div>
  );
}

function Empty({ icon, text }: { icon: string; text: string }) {
  return (
    <div className="flex flex-col items-center py-16 gap-3" style={{ color: "var(--text-dim)" }}>
      <div className="text-5xl opacity-40">{icon}</div>
      <div className="text-sm">{text}</div>
    </div>
  );
}

export default function TransactionsPage() {
  const { address, role, activities, myRequests, clearActivities } = useWallet();
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loadingChain, setLoadingChain] = useState(false);
  const [tab, setTab] = useState<Tab>("donated");

  useEffect(() => {
    if (!address || address.startsWith("GDEMO")) return;
    setLoadingChain(true);
    getRecentPayments(address, 20)
      .then(setPayments)
      .finally(() => setLoadingChain(false));
  }, [address]);

  const donatedActivities = activities.filter((a) => a.type === "donated");
  const fundedRequests = myRequests.filter((r) => r.status === "funded");
  const isStudent = role === "student";

  const tabs: { id: Tab; label: string; emoji: string; disabled?: boolean }[] = [
    {
      id: "received",
      label: "Aldığım Yardımlar",
      emoji: "🎁",
      disabled: !isStudent,
    },
    { id: "donated", label: "Bağışlarım", emoji: "💝" },
    { id: "chain", label: "Blockchain", emoji: "⛓" },
  ];

  return (
    <div className="p-8 max-w-3xl">
      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold mb-1" style={{ color: "var(--text)" }}>
            📋 İşlem Geçmişi
          </h1>
          <p className="text-sm" style={{ color: "var(--text-muted)" }}>
            Aldığım yardımlar, bağışlarım ve blockchain kayıtları
          </p>
        </div>
        {activities.length > 0 && (
          <button
            onClick={clearActivities}
            className="text-xs px-3 py-1.5 rounded-lg transition-all"
            style={{
              background: "var(--bg-elevated)",
              color: "var(--text-dim)",
              border: "1px solid var(--border)",
            }}
          >
            Temizle
          </button>
        )}
      </div>

      {/* Tabs */}
      <div
        className="flex gap-1 p-1 rounded-xl mb-6"
        style={{ background: "var(--bg-elevated)", display: "inline-flex" }}
      >
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => !t.disabled && setTab(t.id)}
            disabled={t.disabled}
            className="px-4 py-2 rounded-lg text-sm font-medium transition-all disabled:opacity-40 disabled:cursor-not-allowed"
            style={
              tab === t.id && !t.disabled
                ? { background: "linear-gradient(135deg,#a78bfa,#f472b6)", color: "white" }
                : { color: "var(--text-muted)" }
            }
          >
            {t.emoji} {t.label}
          </button>
        ))}
      </div>

      {/* Aldığım Yardımlar */}
      {tab === "received" && (
        <>
          {fundedRequests.length === 0 ? (
            <Empty icon="🎁" text="Henüz tamamlanan yardım yok" />
          ) : (
            <div className="flex flex-col gap-3">
              {fundedRequests.map((r) => (
                <div
                  key={r.id}
                  className="flex items-center gap-4 p-4 rounded-xl"
                  style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}
                >
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center text-xl flex-shrink-0"
                    style={{
                      background: r.category === "food" ? "var(--food-dim)" : "var(--book-dim)",
                    }}
                  >
                    {r.category === "food" ? "🍽️" : "📚"}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold truncate" style={{ color: "var(--text)" }}>
                      {r.description}
                    </div>
                    <div className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>
                      {r.donorWallet
                        ? `${shortAddress(r.donorWallet)} tarafından`
                        : "Bağışçı"}
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <div
                      className="font-bold text-sm"
                      style={{ color: r.category === "food" ? "var(--food)" : "var(--book)" }}
                    >
                      +{r.amount}
                    </div>
                    <div className="text-xs" style={{ color: "var(--text-dim)" }}>
                      {r.category === "food" ? "FOODAID" : "BOOKAID"}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* Bağışlarım */}
      {tab === "donated" && (
        <>
          {donatedActivities.length === 0 ? (
            <Empty icon="💝" text="Henüz bağış yapmadınız" />
          ) : (
            <div className="flex flex-col gap-2">
              {donatedActivities.map((a) => (
                <ActivityItem key={a.id} act={a} />
              ))}
            </div>
          )}
        </>
      )}

      {/* Blockchain */}
      {tab === "chain" && (
        <>
          {!address ? (
            <Empty icon="🔗" text="Cüzdan bağlayın" />
          ) : address.startsWith("GDEMO") ? (
            <div
              className="flex flex-col items-center py-16 gap-3 text-center"
              style={{ color: "var(--text-muted)" }}
            >
              <div className="text-4xl">🎭</div>
              <div className="font-medium">Demo modunda blockchain verisi yok</div>
              <div className="text-sm" style={{ color: "var(--text-dim)" }}>
                Gerçek Freighter cüzdanı ile bağlanın
              </div>
            </div>
          ) : loadingChain ? (
            <div className="text-center py-8" style={{ color: "var(--text-muted)" }}>
              Yükleniyor...
            </div>
          ) : payments.length === 0 ? (
            <Empty icon="📊" text="Henüz işlem yok" />
          ) : (
            <div className="flex flex-col gap-2">
              {payments.map((p) => {
                const isIn = p.to === address;
                return (
                  <div
                    key={p.id}
                    className="flex items-center gap-3 p-4 rounded-xl"
                    style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}
                  >
                    <div
                      className="w-9 h-9 rounded-xl flex items-center justify-center text-sm font-bold flex-shrink-0"
                      style={{
                        background: isIn ? "var(--green-dim)" : "rgba(239,68,68,0.12)",
                        color: isIn ? "var(--green)" : "#f87171",
                      }}
                    >
                      {isIn ? "↓" : "↑"}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium" style={{ color: "var(--text)" }}>
                        {isIn ? "Alındı" : "Gönderildi"}
                      </div>
                      <div className="text-xs" style={{ color: "var(--text-muted)" }}>
                        {isIn
                          ? `${shortAddress(p.from)} adresinden`
                          : `${shortAddress(p.to)} adresine`}
                      </div>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <div
                        className="text-sm font-bold"
                        style={{ color: isIn ? "var(--green)" : "#f87171" }}
                      >
                        {isIn ? "+" : "-"}{p.amount} {p.asset_code || "XLM"}
                      </div>
                      <a
                        href={`${EXPLORER}/${p.transaction_hash}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs"
                        style={{ color: "var(--book)" }}
                      >
                        Görüntüle →
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}
