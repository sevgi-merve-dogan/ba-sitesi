"use client";

import { useState } from "react";
import { AidRequest } from "@/types";
import { DonateModal } from "./DonateModal";

interface Props {
  request: AidRequest;
  onDonated?: () => void;
}

function timeAgo(date: string) {
  const diff = Date.now() - new Date(date).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}dk önce`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}sa önce`;
  return `${Math.floor(hrs / 24)}g önce`;
}

const EXPLORER = "https://stellar.expert/explorer/testnet/tx";

export function AidRequestCard({ request, onDonated }: Props) {
  const [showDonate, setShowDonate] = useState(false);
  const isFunded = request.status === "funded";
  const isFood = request.category === "food";
  const isTelecom = request.category === "telecom";

  const catColor = isFood ? "var(--food)" : isTelecom ? "var(--purple-soft)" : "var(--book)";
  const catDim = isFood ? "var(--food-dim)" : isTelecom ? "var(--purple-dim)" : "var(--book-dim)";
  const catLabel = isFood ? "🍽️ Yemek" : isTelecom ? "📱 İletişim" : "📚 Kitap";
  const tokenLabel = isTelecom ? "FOODAID" : isFood ? "FOODAID" : "BOOKAID";

  return (
    <>
      <div
        className="flex flex-col gap-3 p-5 rounded-2xl transition-all hover:translate-y-[-2px]"
        style={{
          background: "var(--bg-card)",
          border: `1px solid ${isFunded ? "rgba(52,211,153,0.2)" : "var(--border)"}`,
          boxShadow: isFunded ? "0 4px 20px rgba(52,211,153,0.05)" : "none",
          borderLeft: `3px solid ${catColor}`,
        }}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="font-semibold text-sm truncate" style={{ color: "var(--text)" }}>
              {request.studentName}
            </div>
            <div
              className="text-xs mt-0.5 flex items-center gap-1 truncate"
              style={{ color: "var(--text-muted)" }}
            >
              <span>🏫</span>
              <span className="truncate">{request.school}</span>
            </div>
          </div>
          <div className="flex flex-col items-end gap-1 flex-shrink-0">
            <span
              className="text-xs px-2 py-0.5 rounded-lg"
              style={{
                background: isFunded ? "var(--green-dim)" : "var(--bg-elevated)",
                color: isFunded ? "var(--green)" : "var(--text-muted)",
              }}
            >
              {isFunded ? "✓ Karşılandı" : "Açık"}
            </span>
            <span
              className="text-xs px-2 py-0.5 rounded-lg"
              style={{ background: catDim, color: catColor }}
            >
              {catLabel}
            </span>
          </div>
        </div>

        {/* Description */}
        <p
          className="text-sm leading-relaxed line-clamp-2"
          style={{ color: "var(--text-muted)" }}
        >
          {request.description}
        </p>

        {/* Footer */}
        <div
          className="flex items-center justify-between pt-3"
          style={{ borderTop: "1px solid var(--border-soft)" }}
        >
          <div>
            <div className="flex items-baseline gap-1">
              <span className="text-xl font-bold" style={{ color: "var(--text)" }}>
                {request.amount}
              </span>
              <span
                className="text-xs font-semibold"
                style={{ color: catColor }}
              >
                {tokenLabel}
              </span>
            </div>
            <div className="text-xs" style={{ color: "var(--text-dim)" }}>
              {timeAgo(request.createdAt)}
            </div>
          </div>

          {!isFunded ? (
            <button
              onClick={() => setShowDonate(true)}
              className="px-4 py-2 text-sm font-semibold text-white rounded-xl transition-all active:scale-95"
              style={
                isFood
                  ? { background: "linear-gradient(135deg,#fb923c,#f472b6)" }
                  : isTelecom
                  ? { background: "linear-gradient(135deg,#a78bfa,#f472b6)" }
                  : { background: "linear-gradient(135deg,#818cf8,#a78bfa)" }
              }
            >
              💝 Bağış Yap
            </button>
          ) : (
            request.txHash && !request.txHash.startsWith("DEMO") && (
              <a
                href={`${EXPLORER}/${request.txHash}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs px-3 py-1.5 rounded-xl transition-all"
                style={{ background: "var(--green-dim)", color: "var(--green)" }}
              >
                Tx →
              </a>
            )
          )}
        </div>
      </div>

      {showDonate && (
        <DonateModal
          request={request}
          onClose={() => setShowDonate(false)}
          onSuccess={() => {
            setShowDonate(false);
            onDonated?.();
          }}
        />
      )}
    </>
  );
}
