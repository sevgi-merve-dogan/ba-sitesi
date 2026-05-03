"use client";

import { useState } from "react";
import { useFreighter } from "@/hooks/useFreighter";
import {
  getFoodAidAsset,
  getBookAidAsset,
  hasTrustline,
  FOOD_AID_CODE,
  BOOK_AID_CODE,
} from "@/lib/stellar";
import { buildChangeTrustTx, submitTransaction } from "@/lib/transactions";

export function TrustlineSetup() {
  const { address, sign } = useFreighter();
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<string | null>(null);

  const setupTrustlines = async () => {
    if (!address) return;
    setLoading(true);
    setStatus(null);

    try {
      const foodAsset = getFoodAidAsset();
      const bookAsset = getBookAidAsset();

      if (foodAsset) {
        const has = await hasTrustline(address, FOOD_AID_CODE);
        if (!has) {
          setStatus("FOODAID trustline oluşturuluyor...");
          const xdr = await buildChangeTrustTx(address, foodAsset);
          const signed = await sign(xdr);
          await submitTransaction(signed);
        }
      }

      if (bookAsset) {
        const has = await hasTrustline(address, BOOK_AID_CODE);
        if (!has) {
          setStatus("BOOKAID trustline oluşturuluyor...");
          const xdr = await buildChangeTrustTx(address, bookAsset);
          const signed = await sign(xdr);
          await submitTransaction(signed);
        }
      }

      setStatus("✓ Trustline'lar hazır!");
    } catch (err: unknown) {
      setStatus(`Hata: ${err instanceof Error ? err.message : "Bilinmeyen hata"}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card flex flex-col gap-3">
      <div className="font-semibold text-white text-sm">Token Trustline Kurulumu</div>
      <p className="text-xs text-slate-400">
        FOODAID ve BOOKAID token&apos;larını almak için trustline kurmanız gerekiyor.
      </p>
      <button
        onClick={setupTrustlines}
        disabled={loading || !address}
        className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-sm font-semibold rounded-xl transition-all"
      >
        {loading ? status || "Kuruluyor..." : "Trustline Kur"}
      </button>
      {status && !loading && (
        <div className="text-xs text-slate-400">{status}</div>
      )}
    </div>
  );
}
