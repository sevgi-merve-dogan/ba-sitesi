"use client";

import { useState, useEffect, useCallback } from "react";

export type ActivityType =
  | "wallet_connected"
  | "demo_login"
  | "email_sent"
  | "verified"
  | "request_created"
  | "donated"
  | "spent"
  | "trustline_created";

export interface Activity {
  id: string;
  type: ActivityType;
  label: string;
  detail?: string;
  txHash?: string;
  timestamp: number;
  wallet?: string;
}

const STORAGE_KEY = "student_aid_activities";

function loadFromStorage(): Activity[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveToStorage(activities: Activity[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(activities.slice(0, 50)));
}

export function useActivity(wallet: string | null) {
  const [activities, setActivities] = useState<Activity[]>([]);

  useEffect(() => {
    setActivities(loadFromStorage());
  }, []);

  const addActivity = useCallback(
    (
      type: ActivityType,
      label: string,
      detail?: string,
      txHash?: string
    ) => {
      const entry: Activity = {
        id: Math.random().toString(36).slice(2) + Date.now().toString(36),
        type,
        label,
        detail,
        txHash,
        timestamp: Date.now(),
        wallet: wallet || undefined,
      };
      setActivities((prev) => {
        const next = [entry, ...prev].slice(0, 50);
        saveToStorage(next);
        return next;
      });
    },
    [wallet]
  );

  const clearActivities = useCallback(() => {
    setActivities([]);
    if (typeof window !== "undefined") localStorage.removeItem(STORAGE_KEY);
  }, []);

  // Activities for current wallet only
  const myActivities = wallet
    ? activities.filter((a) => !a.wallet || a.wallet === wallet)
    : activities;

  return { activities: myActivities, addActivity, clearActivities };
}
