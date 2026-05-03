"use client";

import { useState, useEffect, useCallback } from "react";
import { config } from "@/lib/stellar";

export function useFreighter() {
  const [connected, setConnected] = useState(false);
  const [address, setAddress] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    checkConnection();
  }, []);

  const checkConnection = async () => {
    try {
      const { isConnected, isAllowed, getAddress } = await import(
        "@stellar/freighter-api"
      );
      const c = await isConnected();
      if (!c.isConnected) return;
      const allowed = await isAllowed();
      if (allowed.isAllowed) {
        const result = await getAddress();
        if (result.address) {
          setConnected(true);
          setAddress(result.address);
        }
      }
    } catch {
      // Freighter not installed
    }
  };

  const connect = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { isConnected, requestAccess, getAddress } = await import(
        "@stellar/freighter-api"
      );
      const c = await isConnected();
      if (!c.isConnected) {
        throw new Error(
          "Freighter yüklü değil. Lütfen Freighter uzantısını kurun."
        );
      }
      await requestAccess();
      const result = await getAddress();
      if (!result.address) throw new Error("Adres alınamadı");
      setConnected(true);
      setAddress(result.address);
      return result.address;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Bağlantı başarısız";
      setError(msg);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const disconnect = useCallback(() => {
    setConnected(false);
    setAddress(null);
  }, []);

  const sign = useCallback(
    async (xdr: string) => {
      if (!connected) throw new Error("Cüzdan bağlı değil");
      const { signTransaction } = await import("@stellar/freighter-api");
      const result = await signTransaction(xdr, {
        networkPassphrase: config.networkPassphrase,
      });
      if (result.error) throw new Error(String(result.error));
      return result.signedTxXdr;
    },
    [connected]
  );

  return { connected, address, loading, error, connect, disconnect, sign };
}
