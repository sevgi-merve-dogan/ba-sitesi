"use client";

import { useState, useEffect, useCallback } from "react";
import { AidRequest, Student, UserRole } from "@/types";

export function usePlatform(walletAddress: string | null) {
  const [role, setRole] = useState<UserRole>("guest");
  const [student, setStudent] = useState<Student | null>(null);
  const [requests, setRequests] = useState<AidRequest[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!walletAddress) {
      setRole("guest");
      setStudent(null);
      return;
    }
    fetchUserData(walletAddress);
  }, [walletAddress]);

  const fetchUserData = async (wallet: string) => {
    try {
      const res = await fetch(`/api/students/${wallet}`);
      if (res.ok) {
        const data = await res.json();
        setStudent(data);
        setRole(data.verified ? "student" : "guest");
      } else {
        setRole("donor");
      }
    } catch {
      setRole("donor");
    }
  };

  const fetchRequests = useCallback(async (category?: string) => {
    setLoading(true);
    try {
      const url = category ? `/api/requests?category=${category}` : "/api/requests";
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        setRequests(data);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  const createRequest = useCallback(
    async (params: {
      studentName: string;
      school: string;
      description: string;
      amount: string;
      category: "food" | "book";
    }) => {
      if (!walletAddress || role !== "student") throw new Error("Yetkiniz yok");
      const res = await fetch("/api/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...params, studentWallet: walletAddress }),
      });
      if (!res.ok) throw new Error("Talep oluşturulamadı");
      return res.json();
    },
    [walletAddress, role]
  );

  const markDonated = useCallback(
    async (requestId: string, donorWallet: string, txHash: string) => {
      const res = await fetch(`/api/requests/${requestId}/donate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ donorWallet, txHash }),
      });
      if (!res.ok) throw new Error("Güncelleme başarısız");
      return res.json();
    },
    []
  );

  return { role, student, requests, loading, fetchRequests, createRequest, markDonated };
}
