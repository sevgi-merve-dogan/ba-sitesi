export type AidCategory = "food" | "book" | "telecom";

export interface AidRequest {
  id: string;
  studentWallet: string;
  studentName: string;
  school: string;
  description: string;
  amount: string;
  category: AidCategory;
  status: "open" | "funded" | "completed";
  createdAt: string;
  donorWallet?: string;
  txHash?: string;
}

export interface Student {
  wallet: string;
  email: string;
  verified: boolean;
  school: string;
  name: string;
}

export interface Merchant {
  wallet: string;
  name: string;
  category: AidCategory;
}

export type UserRole = "guest" | "student" | "donor";
