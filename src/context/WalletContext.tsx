"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  ReactNode,
} from "react";
import { getBalances } from "@/lib/stellar";
import { useActivity, Activity } from "@/hooks/useActivity";
import { useSavings, Savings } from "@/hooks/useSavings";
import { AidRequest, Student, UserRole } from "@/types";

const DEMO_WALLET = "GDEMO_USER_CONNECTED_DEMO_MODE_STELLAR_2024";
const DEMO_STORAGE_KEY = "student_aid_demo_session";

interface WalletContextValue {
  address: string | null;
  isDemoMode: boolean;
  isConnected: boolean;
  connecting: boolean;
  connectFreighter: () => Promise<void>;
  connectDemo: () => void;
  disconnect: () => void;
  sign: (xdr: string) => Promise<string>;
  balances: Record<string, string>;
  refreshBalances: () => void;
  role: UserRole;
  student: Student | null;
  myRequests: AidRequest[];
  refreshUser: () => void;
  activities: Activity[];
  addActivity: (type: Activity["type"], label: string, detail?: string, txHash?: string) => void;
  clearActivities: () => void;
  savings: Savings;
  addSavings: (amount: number, token: "FOODAID" | "BOOKAID", note?: string) => void;
  spendSavings: (amount: number, token: "FOODAID" | "BOOKAID", note?: string) => boolean;
}

const WalletContext = createContext<WalletContextValue | null>(null);

export function WalletProvider({ children }: { children: ReactNode }) {
  const [address, setAddress] = useState<string | null>(null);
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const [balances, setBalances] = useState<Record<string, string>>({});
  const [role, setRole] = useState<UserRole>("guest");
  const [student, setStudent] = useState<Student | null>(null);
  const [myRequests, setMyRequests] = useState<AidRequest[]>([]);

  const { activities, addActivity, clearActivities } = useActivity(address);
  const { savings, addSavings, spendSavings } = useSavings(address);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const saved = localStorage.getItem(DEMO_STORAGE_KEY);
    if (saved) {
      const session = JSON.parse(saved);
      setAddress(session.address);
      setIsDemoMode(true);
    } else {
      tryFreighterReconnect();
    }
  }, []);

  const tryFreighterReconnect = async () => {
    try {
      const { isConnected, isAllowed, getAddress } = await import("@stellar/freighter-api");
      const c = await isConnected();
      if (!c.isConnected) return;
      const allowed = await isAllowed();
      if (allowed.isAllowed) {
        const result = await getAddress();
        if (result.address) setAddress(result.address);
      }
    } catch {}
  };

  useEffect(() => {
    if (!address) {
      setBalances({});
      setRole("guest");
      setStudent(null);
      setMyRequests([]);
      return;
    }
    loadBalances(address);
    loadUserData(address);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [address]);

  const loadBalances = async (addr: string) => {
    if (isDemoMode) {
      setBalances({ XLM: "100.00", FOODAID: "150.00", BOOKAID: "80.00" });
      return;
    }
    const b = await getBalances(addr);
    setBalances(b);
  };

  const loadUserData = async (wallet: string) => {
    try {
      const [studentRes, reqRes] = await Promise.all([
        fetch(`/api/students/${wallet}`),
        fetch(`/api/requests?wallet=${wallet}`),
      ]);
      if (studentRes.ok) {
        const s = await studentRes.json();
        setStudent(s);
        setRole(s.verified ? "student" : "guest");
      } else {
        setRole("donor");
      }
      if (reqRes.ok) {
        const reqs: AidRequest[] = await reqRes.json();
        setMyRequests(reqs.filter((r) => r.studentWallet === wallet));
      }
    } catch {
      setRole("donor");
    }
  };

  const connectFreighter = useCallback(async () => {
    setConnecting(true);
    try {
      const { isConnected, requestAccess, getAddress } = await import("@stellar/freighter-api");
      const c = await isConnected();
      if (!c.isConnected) throw new Error("Freighter yüklü değil. Chrome uzantısını kurun.");
      await requestAccess();
      const result = await getAddress();
      if (!result.address) throw new Error("Adres alınamadı");
      setAddress(result.address);
      setIsDemoMode(false);
      addActivity("wallet_connected", "Cüzdan bağlandı", result.address.slice(0, 8) + "...");
    } finally {
      setConnecting(false);
    }
  }, [addActivity]);

  const connectDemo = useCallback(() => {
    setAddress(DEMO_WALLET);
    setIsDemoMode(true);
    localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify({ address: DEMO_WALLET }));
    addActivity("demo_login", "Demo modunda giriş yapıldı", "Freighter olmadan test modu");
  }, [addActivity]);

  const disconnect = useCallback(() => {
    setAddress(null);
    setIsDemoMode(false);
    setRole("guest");
    setStudent(null);
    setBalances({});
    localStorage.removeItem(DEMO_STORAGE_KEY);
  }, []);

  const sign = useCallback(
    async (xdr: string): Promise<string> => {
      if (isDemoMode) return xdr + "_DEMO_SIGNED";
      const { signTransaction } = await import("@stellar/freighter-api");
      const { config } = await import("@/lib/stellar");
      const result = await signTransaction(xdr, { networkPassphrase: config.networkPassphrase });
      if (result.error) throw new Error(String(result.error));
      return result.signedTxXdr;
    },
    [isDemoMode]
  );

  const refreshBalances = useCallback(() => {
    if (address) loadBalances(address);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [address, isDemoMode]);

  const refreshUser = useCallback(() => {
    if (address) loadUserData(address);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [address]);

  return (
    <WalletContext.Provider
      value={{
        address, isDemoMode, isConnected: !!address, connecting,
        connectFreighter, connectDemo, disconnect, sign,
        balances, refreshBalances,
        role, student, myRequests, refreshUser,
        activities, addActivity, clearActivities,
        savings, addSavings, spendSavings,
      }}
    >
      {children}
    </WalletContext.Provider>
  );
}

export function useWallet() {
  const ctx = useContext(WalletContext);
  if (!ctx) throw new Error("useWallet must be used within WalletProvider");
  return ctx;
}
