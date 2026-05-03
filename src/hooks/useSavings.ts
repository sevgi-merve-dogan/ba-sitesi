"use client";

import { useState, useEffect, useCallback } from "react";

export interface SavingsEntry {
  id: string;
  amount: number;
  token: "FOODAID" | "BOOKAID";
  note: string;
  savedAt: number;
}

export interface Savings {
  foodaid: number;
  bookaid: number;
  history: SavingsEntry[];
}

const KEY = (wallet: string) => `savings_${wallet}`;

function load(wallet: string): Savings {
  if (typeof window === "undefined") return { foodaid: 0, bookaid: 0, history: [] };
  try {
    const raw = localStorage.getItem(KEY(wallet));
    return raw ? JSON.parse(raw) : { foodaid: 0, bookaid: 0, history: [] };
  } catch {
    return { foodaid: 0, bookaid: 0, history: [] };
  }
}

function save(wallet: string, data: Savings) {
  if (typeof window !== "undefined")
    localStorage.setItem(KEY(wallet), JSON.stringify(data));
}

export function useSavings(wallet: string | null) {
  const [savings, setSavings] = useState<Savings>({ foodaid: 0, bookaid: 0, history: [] });

  useEffect(() => {
    if (wallet) setSavings(load(wallet));
  }, [wallet]);

  const addSavings = useCallback(
    (amount: number, token: "FOODAID" | "BOOKAID", note = "") => {
      if (!wallet) return;
      setSavings((prev) => {
        const entry: SavingsEntry = {
          id: Math.random().toString(36).slice(2),
          amount,
          token,
          note,
          savedAt: Date.now(),
        };
        const next: Savings = {
          foodaid: token === "FOODAID" ? prev.foodaid + amount : prev.foodaid,
          bookaid: token === "BOOKAID" ? prev.bookaid + amount : prev.bookaid,
          history: [entry, ...prev.history].slice(0, 50),
        };
        save(wallet, next);
        return next;
      });
    },
    [wallet]
  );

  const spendSavings = useCallback(
    (amount: number, token: "FOODAID" | "BOOKAID", note = ""): boolean => {
      if (!wallet) return false;
      const current = load(wallet);
      const available = token === "FOODAID" ? current.foodaid : current.bookaid;
      if (available < amount) return false;

      const entry: SavingsEntry = {
        id: Math.random().toString(36).slice(2),
        amount: -amount,
        token,
        note,
        savedAt: Date.now(),
      };
      const next: Savings = {
        foodaid: token === "FOODAID" ? current.foodaid - amount : current.foodaid,
        bookaid: token === "BOOKAID" ? current.bookaid - amount : current.bookaid,
        history: [entry, ...current.history].slice(0, 50),
      };
      save(wallet, next);
      setSavings(next);
      return true;
    },
    [wallet]
  );

  const clearSavings = useCallback(() => {
    if (!wallet) return;
    const empty = { foodaid: 0, bookaid: 0, history: [] };
    save(wallet, empty);
    setSavings(empty);
  }, [wallet]);

  return { savings, addSavings, spendSavings, clearSavings };
}
