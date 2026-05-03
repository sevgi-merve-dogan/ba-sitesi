// In-memory store for demo purposes
// In production: use PostgreSQL, MongoDB, or similar

import { AidRequest, Student, Merchant } from "@/types";

function generateId(): string {
  return Math.random().toString(36).substring(2) + Date.now().toString(36);
}

// Verification codes: wallet -> { code, email, expiresAt }
const verificationCodes = new Map<
  string,
  { code: string; email: string; expiresAt: number }
>();

const students = new Map<string, Student>();
const aidRequests = new Map<string, AidRequest>();

const merchants: Merchant[] = [
  { wallet: "GDEMO1MERCHANT1FOODAID1WALLET1ADDRESS1STELLAR1", name: "Üniversite Kantini", category: "food" },
  { wallet: "GDEMO2MERCHANT2BOOKAID2WALLET2ADDRESS2STELLAR2", name: "Kitap Market", category: "book" },
];

const demoRequests: AidRequest[] = [
  {
    id: generateId(),
    studentWallet: "GDEMO_STUDENT_1",
    studentName: "Ali Yılmaz",
    school: "İstanbul Teknik Üniversitesi",
    description: "Bu ay yemek masraflarımı karşılamakta güçlük çekiyorum. Aile desteksizim.",
    amount: "50",
    category: "food",
    status: "open",
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: generateId(),
    studentWallet: "GDEMO_STUDENT_2",
    studentName: "Ayşe Kaya",
    school: "Boğaziçi Üniversitesi",
    description: "Veri yapıları ve algoritmalar için kaynak kitaplara ihtiyacım var.",
    amount: "75",
    category: "book",
    status: "open",
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: generateId(),
    studentWallet: "GDEMO_STUDENT_3",
    studentName: "Mehmet Demir",
    school: "Orta Doğu Teknik Üniversitesi",
    description: "Haftalık yemek masrafım için destek arıyorum, burs başvurum onaylanmadı.",
    amount: "40",
    category: "food",
    status: "open",
    createdAt: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: generateId(),
    studentWallet: "GDEMO_STUDENT_4",
    studentName: "Zeynep Arslan",
    school: "Hacettepe Üniversitesi",
    description: "Tıp fakültesi 3. sınıf ders kitapları çok pahalı, destek lütfen.",
    amount: "120",
    category: "book",
    status: "open",
    createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: generateId(),
    studentWallet: "GDEMO_STUDENT_5",
    studentName: "Can Öztürk",
    school: "Ankara Üniversitesi",
    description: "Yurtta kalıyorum, aylık yemek kartı için yardım istiyorum.",
    amount: "60",
    category: "food",
    status: "open",
    createdAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
  },
  {
    id: generateId(),
    studentWallet: "GDEMO_STUDENT_6",
    studentName: "Selin Çelik",
    school: "Marmara Üniversitesi",
    description: "Turkcell hattımın faturası birikti, dersleri takip etmek için internete ihtiyacım var.",
    amount: "80",
    category: "telecom",
    status: "open",
    createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: generateId(),
    studentWallet: "GDEMO_STUDENT_7",
    studentName: "Emre Şahin",
    school: "Yıldız Teknik Üniversitesi",
    description: "Staj döneminde telefon faturamı ödeyemedim, Vodafone hattım kesilmek üzere.",
    amount: "60",
    category: "telecom",
    status: "open",
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
  },
];

for (const req of demoRequests) {
  aidRequests.set(req.id, req);
}

export const verificationStore = {
  set(wallet: string, email: string, code: string) {
    verificationCodes.set(wallet, { code, email, expiresAt: Date.now() + 10 * 60 * 1000 });
  },
  get(wallet: string) {
    const entry = verificationCodes.get(wallet);
    if (!entry) return null;
    if (Date.now() > entry.expiresAt) {
      verificationCodes.delete(wallet);
      return null;
    }
    return entry;
  },
  delete(wallet: string) {
    verificationCodes.delete(wallet);
  },
};

export const studentStore = {
  get(wallet: string): Student | null {
    return students.get(wallet) ?? null;
  },
  create(student: Student): Student {
    students.set(student.wallet, student);
    return student;
  },
  update(wallet: string, updates: Partial<Student>): Student | null {
    const existing = students.get(wallet);
    if (!existing) return null;
    const updated = { ...existing, ...updates };
    students.set(wallet, updated);
    return updated;
  },
};

export const requestStore = {
  getAll(category?: string): AidRequest[] {
    const all = Array.from(aidRequests.values());
    const filtered = category ? all.filter((r) => r.category === category) : all;
    return filtered.sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  },
  get(id: string): AidRequest | null {
    return aidRequests.get(id) ?? null;
  },
  create(params: Omit<AidRequest, "id" | "createdAt" | "status">): AidRequest {
    const request: AidRequest = { ...params, id: generateId(), status: "open", createdAt: new Date().toISOString() };
    aidRequests.set(request.id, request);
    return request;
  },
  update(id: string, updates: Partial<AidRequest>): AidRequest | null {
    const existing = aidRequests.get(id);
    if (!existing) return null;
    const updated = { ...existing, ...updates };
    aidRequests.set(id, updated);
    return updated;
  },
};

export const merchantStore = {
  getAll(category?: string): Merchant[] {
    return category ? merchants.filter((m) => m.category === category) : merchants;
  },
  isApproved(wallet: string, category: string): boolean {
    return merchants.some((m) => m.wallet === wallet && m.category === category);
  },
};
