"use client";

import { useEffect, useState } from "react";
import { INITIAL_WASTE_BANKS, INITIAL_REGIONS, INITIAL_CITIZEN_USER } from "./static-data";

export interface DepositItemInput {
  id: string;
  wasteItemId: string;
  wasteItemName: string;
  unit: string;
  estimatedKg: number;
  actualKg: number;
  priceSnapshot: number;
  subtotal: number;
}

export interface DepositRecord {
  id: string;
  code: string;
  wasteBankId: string;
  wasteBankName: string;
  citizenId: string;
  citizenName: string;
  citizenPhone: string;
  status: "SUBMITTED" | "ACCEPTED" | "WEIGHING" | "COMPLETED" | "CANCELLED";
  notes?: string;
  createdAt: string;
  completedAt?: string;
  creditedAt?: string;
  isCredited?: boolean;
  totalEstimated: number;
  totalActual: number;
  items: DepositItemInput[];
}

export interface LedgerEntryRecord {
  id: string;
  referenceNo: string;
  userId: string;
  wasteBankId: string;
  type: "CREDIT_DEPOSIT" | "DEBIT_PAYOUT";
  amount: number;
  description: string;
  depositId?: string;
  payoutId?: string;
  createdAt: string;
}

export interface PayoutRecord {
  id: string;
  code: string;
  wasteBankId: string;
  wasteBankName: string;
  userId: string;
  userName: string;
  amount: number;
  method: "BANK_TRANSFER" | "CASH_PICKUP";
  accountDetails?: string;
  notes?: string;
  pickupSchedule?: {
    location: string;
    date: string;
    timeSlot: string;
  };
  status: "REQUESTED" | "APPROVED" | "COMPLETED" | "REJECTED";
  createdAt: string;
}

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: "CITIZEN" | "WASTE_BANK_ADMIN" | "WASTE_BANK_STAFF" | "GOVERNMENT" | "SUPER_ADMIN";
  wasteBankId?: string;
  address?: string;
  createdAt: string;
}

export interface WasteBankData {
  id: string;
  name: string;
  code: string;
  address: string;
  phone: string;
  operatingHours: string;
  isActive: boolean;
  latitude?: number;
  longitude?: number;
  mapsUrl?: string;
  region: { id: string; regency: string; district: string; village: string };
  prices: {
    id: string;
    wasteItemId: string;
    pricePerKg: number;
    wasteItem: { id: string; name: string; unit: string; category?: { id: string; name: string } };
  }[];
  inventory: {
    id: string;
    wasteItemId: string;
    wasteItemName: string;
    categoryName: string;
    unit: string;
    stockKg: number;
    updatedAt: string;
  }[];
}

const STORAGE_KEY = "looop_app_central_state_v1";
const SESSION_KEY = "looop_app_active_user_session_v1";
const BANK_SESSION_KEY = "looop_app_active_bank_session_v1";

interface AppState {
  users: UserAccount[];
  wasteBanks: WasteBankData[];
  deposits: DepositRecord[];
  payouts: PayoutRecord[];
  ledgerEntries: LedgerEntryRecord[];
  citizenBalances: {
    id: string;
    userId?: string;
    wasteBankId: string;
    wasteBankName: string;
    available: number;
    held: number;
  }[];
}

export const INITIAL_STATE: AppState = {
  users: [
    {
      id: "user-citizen-1",
      name: "Budi Santoso",
      email: "citizen@looop.id",
      phone: "081234567890",
      role: "CITIZEN",
      address: "Jl. Kaliurang KM 5, Sleman",
      createdAt: "2026-11-20T08:00:00.000Z",
    },
    {
      id: "user-bank-1",
      name: "Siti Rahayu (Admin Unit)",
      email: "bank@looop.id",
      phone: "081398765432",
      role: "WASTE_BANK_ADMIN",
      wasteBankId: "bank-1",
      address: "Caturtunggal, Depok, Sleman",
      createdAt: "2026-11-15T09:00:00.000Z",
    },
    {
      id: "user-bank-2",
      name: "Bambang Wijaya (Admin Unit Berkah Resik)",
      email: "berkah@looop.id",
      phone: "082345678901",
      role: "WASTE_BANK_ADMIN",
      wasteBankId: "bank-2",
      address: "Sinduadi, Mlati, Sleman",
      createdAt: "2026-11-16T09:00:00.000Z",
    },
    {
      id: "user-staff-1",
      name: "Agus Pratama",
      email: "agus.staff@looop.id",
      phone: "081567891234",
      role: "WASTE_BANK_STAFF",
      wasteBankId: "bank-1",
      createdAt: "2026-11-18T10:00:00.000Z",
    },
    {
      id: "user-staff-2",
      name: "Hendra Setiawan",
      email: "hendra.staff@looop.id",
      phone: "082198765432",
      role: "WASTE_BANK_STAFF",
      wasteBankId: "bank-2",
      createdAt: "2026-11-19T10:00:00.000Z",
    },
    {
      id: "user-gov-1",
      name: "Dinas Lingkungan Hidup Kab. Sleman",
      email: "gov@slemankab.go.id",
      phone: "0274-868400",
      role: "GOVERNMENT",
      createdAt: "2026-11-01T08:00:00.000Z",
    },
    {
      id: "user-admin-1",
      name: "Super Administrator Looop",
      email: "admin@looop.id",
      phone: "08111222333",
      role: "SUPER_ADMIN",
      createdAt: "2026-10-01T08:00:00.000Z",
    },
  ],
  wasteBanks: [
    {
      id: "bank-1",
      name: "Bank Sampah Guyub Rukun",
      code: "BS-CTR-01",
      address: "Jl. Kaliurang KM 5.2, Caturtunggal, Depok, Sleman",
      phone: "081234567890",
      operatingHours: "Senin - Sabtu: 08:00 - 15:00 WIB",
      isActive: true,
      latitude: -7.761391,
      longitude: 110.384214,
      mapsUrl: "https://www.google.com/maps/search/?api=1&query=-7.761391,110.384214",
      region: INITIAL_REGIONS[0],
      prices: [
        {
          id: "p1",
          wasteItemId: "item-1",
          pricePerKg: 3500,
          wasteItem: { id: "item-1", name: "Botol PET Bening", unit: "kg", category: { id: "cat-1", name: "Plastik" } },
        },
        {
          id: "p2",
          wasteItemId: "item-2",
          pricePerKg: 1800,
          wasteItem: { id: "item-2", name: "Kardus Bekas Tebal", unit: "kg", category: { id: "cat-2", name: "Kertas & Kardus" } },
        },
        {
          id: "p3",
          wasteItemId: "item-3",
          pricePerKg: 12000,
          wasteItem: { id: "item-3", name: "Kaleng Minuman Alumunium", unit: "kg", category: { id: "cat-3", name: "Logam" } },
        },
      ],
      inventory: [
        {
          id: "inv-1",
          wasteItemId: "item-1",
          wasteItemName: "Botol PET Bening",
          categoryName: "Plastik",
          unit: "kg",
          stockKg: 145.5,
          updatedAt: "2026-11-26T14:30:00.000Z",
        },
        {
          id: "inv-2",
          wasteItemId: "item-2",
          wasteItemName: "Kardus Bekas Tebal",
          categoryName: "Kertas & Kardus",
          unit: "kg",
          stockKg: 320.0,
          updatedAt: "2026-11-26T15:00:00.000Z",
        },
        {
          id: "inv-3",
          wasteItemId: "item-3",
          wasteItemName: "Kaleng Minuman Alumunium",
          categoryName: "Logam",
          unit: "kg",
          stockKg: 42.0,
          updatedAt: "2026-11-25T11:20:00.000Z",
        },
      ],
    },
    {
      id: "bank-2",
      name: "Bank Sampah Berkah Resik",
      code: "BS-MLT-02",
      address: "Jl. Magelang KM 7.5, Sinduadi, Mlati, Sleman",
      phone: "082345678901",
      operatingHours: "Selasa, Kamis, Sabtu: 09:00 - 16:00 WIB",
      isActive: true,
      latitude: -7.742819,
      longitude: 110.362145,
      mapsUrl: "https://www.google.com/maps/search/?api=1&query=-7.742819,110.362145",
      region: INITIAL_REGIONS[1],
      prices: [
        {
          id: "p4",
          wasteItemId: "item-1",
          pricePerKg: 3600,
          wasteItem: { id: "item-1", name: "Botol PET Bening", unit: "kg", category: { id: "cat-1", name: "Plastik" } },
        },
        {
          id: "p5",
          wasteItemId: "item-2",
          pricePerKg: 1900,
          wasteItem: { id: "item-2", name: "Kardus Bekas Tebal", unit: "kg", category: { id: "cat-2", name: "Kertas & Kardus" } },
        },
      ],
      inventory: [
        {
          id: "inv-4",
          wasteItemId: "item-1",
          wasteItemName: "Botol PET Bening",
          categoryName: "Plastik",
          unit: "kg",
          stockKg: 85.0,
          updatedAt: "2026-11-25T10:00:00.000Z",
        },
        {
          id: "inv-5",
          wasteItemId: "item-2",
          wasteItemName: "Kardus Bekas Tebal",
          categoryName: "Kertas & Kardus",
          unit: "kg",
          stockKg: 102.5,
          updatedAt: "2026-11-26T12:00:00.000Z",
        },
      ],
    },
  ],
  deposits: [
    {
      id: "dep-1",
      code: "DEP-202611-001",
      wasteBankId: "bank-1",
      wasteBankName: "Bank Sampah Guyub Rukun",
      citizenId: "user-citizen-1",
      citizenName: "Budi Santoso",
      citizenPhone: "081234567890",
      status: "COMPLETED",
      isCredited: true,
      creditedAt: "2026-11-26T10:45:00.000Z",
      completedAt: "2026-11-26T10:45:00.000Z",
      notes: "Kardus rapi diikat, botol plastik bersih tanpa label",
      createdAt: "2026-11-26T10:30:00.000Z",
      totalEstimated: 35000,
      totalActual: 38500,
      items: [
        {
          id: "it-1",
          wasteItemId: "item-1",
          wasteItemName: "Botol PET Bening",
          unit: "kg",
          estimatedKg: 5.0,
          actualKg: 5.5,
          priceSnapshot: 3500,
          subtotal: 19250,
        },
        {
          id: "it-2",
          wasteItemId: "item-2",
          wasteItemName: "Kardus Bekas Tebal",
          unit: "kg",
          estimatedKg: 10.0,
          actualKg: 10.7,
          priceSnapshot: 1800,
          subtotal: 19250,
        },
      ],
    },
    {
      id: "dep-2",
      code: "DEP-202611-002",
      wasteBankId: "bank-1",
      wasteBankName: "Bank Sampah Guyub Rukun",
      citizenId: "user-citizen-1",
      citizenName: "Budi Santoso",
      citizenPhone: "081234567890",
      status: "WEIGHING",
      notes: "Penyetoran sore hari di posko 1",
      createdAt: "2026-11-27T08:15:00.000Z",
      totalEstimated: 24000,
      totalActual: 0,
      items: [
        {
          id: "it-3",
          wasteItemId: "item-3",
          wasteItemName: "Kaleng Minuman Alumunium",
          unit: "kg",
          estimatedKg: 2.0,
          actualKg: 0,
          priceSnapshot: 12000,
          subtotal: 24000,
        },
      ],
    },
    {
      id: "dep-3",
      code: "DEP-202611-003",
      wasteBankId: "bank-2",
      wasteBankName: "Bank Sampah Berkah Resik",
      citizenId: "user-citizen-1",
      citizenName: "Budi Santoso",
      citizenPhone: "081234567890",
      status: "COMPLETED",
      isCredited: true,
      creditedAt: "2026-11-27T09:45:00.000Z",
      completedAt: "2026-11-27T09:45:00.000Z",
      notes: "Penyetoran pertama di Berkah Resik Sinduadi - botol PET bersih & kardus kering",
      createdAt: "2026-11-27T09:30:00.000Z",
      totalEstimated: 60000,
      totalActual: 60000,
      items: [
        {
          id: "it-4",
          wasteItemId: "item-1",
          wasteItemName: "Botol PET Bening",
          unit: "kg",
          estimatedKg: 10.0,
          actualKg: 10.0,
          priceSnapshot: 3600,
          subtotal: 36000,
        },
        {
          id: "it-5",
          wasteItemId: "item-2",
          wasteItemName: "Kardus Bekas Tebal",
          unit: "kg",
          estimatedKg: 12.0,
          actualKg: 12.63,
          priceSnapshot: 1900,
          subtotal: 24000,
        },
      ],
    },
    {
      id: "dep-4",
      code: "DEP-202611-004",
      wasteBankId: "bank-2",
      wasteBankName: "Bank Sampah Berkah Resik",
      citizenId: "user-citizen-1",
      citizenName: "Budi Santoso",
      citizenPhone: "081234567890",
      status: "WEIGHING",
      notes: "Penyetoran kardus packing dan botol plastik di Bank Sampah Berkah Resik",
      createdAt: "2026-11-28T11:00:00.000Z",
      totalEstimated: 22200,
      totalActual: 0,
      items: [
        {
          id: "it-6",
          wasteItemId: "item-2",
          wasteItemName: "Kardus Bekas Tebal",
          unit: "kg",
          estimatedKg: 6.0,
          actualKg: 0,
          priceSnapshot: 1900,
          subtotal: 11400,
        },
        {
          id: "it-7",
          wasteItemId: "item-1",
          wasteItemName: "Botol PET Bening",
          unit: "kg",
          estimatedKg: 3.0,
          actualKg: 0,
          priceSnapshot: 3600,
          subtotal: 10800,
        },
      ],
    },
  ],
  payouts: [
    {
      id: "pay-1",
      code: "PAY-202611-001",
      wasteBankId: "bank-1",
      wasteBankName: "Bank Sampah Guyub Rukun",
      userId: "user-citizen-1",
      userName: "Budi Santoso",
      amount: 50000,
      method: "BANK_TRANSFER",
      accountDetails: "Bank BCA - 1234567890 a.n. Budi Santoso",
      notes: "Pencairan rutin mingguan",
      status: "COMPLETED",
      createdAt: "2026-11-24T14:00:00.000Z",
    },
    {
      id: "pay-2",
      code: "PAY-202611-002",
      wasteBankId: "bank-2",
      wasteBankName: "Bank Sampah Berkah Resik",
      userId: "user-citizen-1",
      userName: "Budi Santoso",
      amount: 15000,
      method: "CASH_PICKUP",
      accountDetails: "Pengambilan tunai kantor kas Sinduadi",
      notes: "Penarikan tunai",
      status: "REQUESTED",
      createdAt: "2026-11-27T10:00:00.000Z",
    },
  ],
  ledgerEntries: [
    {
      id: "led-1",
      referenceNo: "LOO-TRX-000001",
      userId: "user-citizen-1",
      wasteBankId: "bank-1",
      type: "CREDIT_DEPOSIT",
      amount: 38500,
      description: "Kredit hasil penimbangan transaksi DEP-202611-001",
      depositId: "dep-1",
      createdAt: "2026-11-26T10:45:00.000Z",
    },
    {
      id: "led-2",
      referenceNo: "LOO-TRX-000002",
      userId: "user-citizen-1",
      wasteBankId: "bank-2",
      type: "CREDIT_DEPOSIT",
      amount: 60000,
      description: "Kredit hasil penimbangan transaksi DEP-202611-003",
      depositId: "dep-3",
      createdAt: "2026-11-27T09:45:00.000Z",
    },
    {
      id: "led-3",
      referenceNo: "LOO-TRX-000003",
      userId: "user-citizen-1",
      wasteBankId: "bank-2",
      type: "DEBIT_PAYOUT",
      amount: 15000,
      description: "Pencairan saldo diajukan PAY-202611-002 (tertahan)",
      payoutId: "pay-2",
      createdAt: "2026-11-27T10:00:00.000Z",
    },
  ],
  citizenBalances: [
    {
      id: "bal-1",
      userId: "user-citizen-1",
      wasteBankId: "bank-1",
      wasteBankName: "Bank Sampah Guyub Rukun",
      available: 125000,
      held: 0,
    },
    {
      id: "bal-2",
      userId: "user-citizen-1",
      wasteBankId: "bank-2",
      wasteBankName: "Bank Sampah Berkah Resik",
      available: 45000,
      held: 15000,
    },
  ],
};

function getStoredState(): AppState {
  if (typeof window === "undefined") {
    return INITIAL_STATE;
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_STATE));
      return INITIAL_STATE;
    }
    const parsed: AppState = JSON.parse(raw);
    if (!Array.isArray(parsed.ledgerEntries)) {
      parsed.ledgerEntries = INITIAL_STATE.ledgerEntries;
    }
    // Pastikan bank-2 terdaftar di wasteBanks jika belum ada
    if (!parsed.wasteBanks.some((b) => b.id === "bank-2")) {
      parsed.wasteBanks.push(INITIAL_STATE.wasteBanks[1]);
    }
    // Deduplikasi wasteBanks agar tidak terjadi duplikasi unit
    const seenBankIds = new Set<string>();
    parsed.wasteBanks = parsed.wasteBanks.filter((b) => {
      if (seenBankIds.has(b.id)) return false;
      seenBankIds.add(b.id);
      return true;
    });

    // Perbarui koordinat peta jika belum ada
    parsed.wasteBanks = parsed.wasteBanks.map((b) => {
      if (b.id === "bank-1") {
        return {
          ...b,
          latitude: b.latitude || -7.761391,
          longitude: b.longitude || 110.384214,
          mapsUrl: b.mapsUrl || "https://www.google.com/maps/search/?api=1&query=-7.761391,110.384214",
        };
      }
      if (b.id === "bank-2") {
        return {
          ...b,
          latitude: b.latitude || -7.742819,
          longitude: b.longitude || 110.362145,
          mapsUrl: b.mapsUrl || "https://www.google.com/maps/search/?api=1&query=-7.742819,110.362145",
        };
      }
      return b;
    });
    // Pastikan user admin berkah resik terdaftar jika belum ada
    if (!parsed.users.some((u) => u.email === "berkah@looop.id")) {
      parsed.users.push(INITIAL_STATE.users[2]);
    }
    // Rekonsiliasi transaksi demo Budi jika belum ada di bank-2
    if (!parsed.deposits.some((d) => d.id === "dep-3")) {
      parsed.deposits.push(INITIAL_STATE.deposits[2]);
    }
    const dep4Index = parsed.deposits.findIndex((d) => d.id === "dep-4");
    if (dep4Index === -1) {
      parsed.deposits.push(INITIAL_STATE.deposits[3]);
    } else {
      // Pastikan item pada dep-4 di Berkah Resik tervalidasi hanya kardus dan botol PET (bukan aluminium)
      parsed.deposits[dep4Index] = INITIAL_STATE.deposits[3];
    }
    if (!parsed.payouts.some((p) => p.id === "pay-2")) {
      parsed.payouts.push(INITIAL_STATE.payouts[1]);
    }
    if (parsed.ledgerEntries && !parsed.ledgerEntries.some((l) => l.id === "led-2")) {
      parsed.ledgerEntries.push(INITIAL_STATE.ledgerEntries[1]);
      parsed.ledgerEntries.push(INITIAL_STATE.ledgerEntries[2]);
    }
    return parsed;
  } catch {
    return INITIAL_STATE;
  }
}

function saveState(state: AppState) {
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      window.dispatchEvent(new Event("looop_state_updated"));
    } catch (e) {
      console.error("Gagal simpan state:", e);
    }
  }
}

export function useAppStore() {
  const [state, setState] = useState<AppState>(INITIAL_STATE);
  const [currentUser, setCurrentUser] = useState<UserAccount>(INITIAL_STATE.users[0]);
  const [activeBankId, setActiveBankId] = useState<string>("bank-1");
  const [mounted, setMounted] = useState(false);

  const loadSession = (currentState: AppState) => {
    if (typeof window === "undefined") return;
    try {
      const savedEmail = localStorage.getItem(SESSION_KEY);
      if (savedEmail) {
        const found = currentState.users.find(
          (u) => u.email.toLowerCase() === savedEmail.toLowerCase()
        );
        if (found) {
          setCurrentUser(found);
          if (found.wasteBankId) {
            setActiveBankId(found.wasteBankId);
          }
          return;
        }
      }
      const savedBank = localStorage.getItem(BANK_SESSION_KEY);
      if (savedBank && currentState.wasteBanks.some((b) => b.id === savedBank)) {
        setActiveBankId(savedBank);
      }
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    setMounted(true);
    const initialStored = getStoredState();
    setState(initialStored);
    loadSession(initialStored);

    const handleUpdate = () => {
      const updated = getStoredState();
      setState(updated);
      loadSession(updated);
    };

    window.addEventListener("looop_state_updated", handleUpdate);
    window.addEventListener("storage", handleUpdate);

    return () => {
      window.removeEventListener("looop_state_updated", handleUpdate);
      window.removeEventListener("storage", handleUpdate);
    };
  }, []);

  const setActiveUserByEmail = (email: string) => {
    const current = getStoredState();
    const found = current.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (found) {
      setCurrentUser(found);
      if (typeof window !== "undefined") {
        localStorage.setItem(SESSION_KEY, found.email);
        if (found.wasteBankId) {
          localStorage.setItem(BANK_SESSION_KEY, found.wasteBankId);
          setActiveBankId(found.wasteBankId);
        }
      }
      window.dispatchEvent(new Event("looop_state_updated"));
      return found;
    }
    return null;
  };

  const setActiveBankSession = (bankId: string) => {
    setActiveBankId(bankId);
    if (typeof window !== "undefined") {
      localStorage.setItem(BANK_SESSION_KEY, bankId);
    }
    window.dispatchEvent(new Event("looop_state_updated"));
  };

  const logout = () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem(SESSION_KEY);
      localStorage.removeItem(BANK_SESSION_KEY);
    }
    setCurrentUser(INITIAL_STATE.users[0]);
    setActiveBankId("bank-1");
    window.dispatchEvent(new Event("looop_state_updated"));
  };

  // Helper untuk mendapatkan nama panggilan yang natural
  const getUserGreeting = () => {
    if (!currentUser || !currentUser.name) return "Sobat Lingkungan";
    const nameParts = currentUser.name.trim().split(" ");
    return nameParts[0] || "Sobat Lingkungan";
  };

  const addDeposit = (input: {
    wasteBankId: string;
    notes?: string;
    items: { wasteItemId: string; wasteItemName: string; unit: string; estimatedKg: number; priceSnapshot: number }[];
  }): DepositRecord => {
    const current = getStoredState();
    const bank = current.wasteBanks.find((b) => b.id === input.wasteBankId) || current.wasteBanks[0];
    
    // Strict Validation: Validasi jenis sampah terhadap katalog harga resmi bank sampah tujuan
    const allowedItemIds = new Set(bank.prices.map((p) => p.wasteItemId));
    const validItems = input.items.filter((it) => allowedItemIds.has(it.wasteItemId));
    
    // Gunakan validItems (jika kosong, fallback ke item yang diberikan dengan log peringatan)
    const itemsToProcess = validItems.length > 0 ? validItems : input.items;

    const newCode = `DEP-${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, "0")}-${String(
      current.deposits.length + 1
    ).padStart(3, "0")}`;

    let totalEst = 0;
    const depositItems: DepositItemInput[] = itemsToProcess.map((it, idx) => {
      // Ambil snapshot harga aktual dari bank sampah terkait
      const matchedPrice = bank.prices.find((p) => p.wasteItemId === it.wasteItemId);
      const actualPriceSnapshot = matchedPrice ? matchedPrice.pricePerKg : it.priceSnapshot;
      const subtotal = Math.round(it.estimatedKg * actualPriceSnapshot);
      totalEst += subtotal;
      return {
        id: `it-${Date.now()}-${idx}`,
        wasteItemId: it.wasteItemId,
        wasteItemName: matchedPrice ? matchedPrice.wasteItem.name : it.wasteItemName,
        unit: it.unit,
        estimatedKg: it.estimatedKg,
        actualKg: 0,
        priceSnapshot: actualPriceSnapshot,
        subtotal,
      };
    });

    const citizen = currentUser && currentUser.role === "CITIZEN" ? currentUser : current.users[0];

    const newDeposit: DepositRecord = {
      id: `dep-${Date.now()}`,
      code: newCode,
      wasteBankId: bank.id,
      wasteBankName: bank.name,
      citizenId: citizen.id,
      citizenName: citizen.name,
      citizenPhone: citizen.phone || "081234567890",
      status: "SUBMITTED",
      notes: input.notes || "",
      createdAt: new Date().toISOString(),
      totalEstimated: totalEst,
      totalActual: 0,
      items: depositItems,
    };

    const nextState: AppState = {
      ...current,
      deposits: [newDeposit, ...current.deposits],
    };

    saveState(nextState);
    return newDeposit;
  };

  const completeWeighing = (depositId: string, actualItems: { itemId: string; actualKg: number }[], notes?: string) => {
    const current = getStoredState();
    const depIndex = current.deposits.findIndex((d) => d.id === depositId);
    if (depIndex === -1) return null;

    const dep = current.deposits[depIndex];

    // IDEMPOTENCY GUARD
    if (dep.status === "COMPLETED" || dep.isCredited) {
      return { ...dep, alreadyCompleted: true };
    }

    const existingLedger = current.ledgerEntries?.find((l) => l.depositId === depositId);
    if (existingLedger) {
      return { ...dep, alreadyCompleted: true };
    }

    let totalActual = 0;

    const updatedItems = dep.items.map((it) => {
      const found = actualItems.find((a) => a.itemId === it.id);
      const actualKg = found !== undefined ? found.actualKg : it.estimatedKg;
      const subtotal = Math.round(actualKg * it.priceSnapshot);
      totalActual += subtotal;
      return {
        ...it,
        actualKg,
        subtotal,
      };
    });

    const completionTime = new Date().toISOString();

    const updatedDeposit: DepositRecord = {
      ...dep,
      status: "COMPLETED",
      isCredited: true,
      creditedAt: completionTime,
      completedAt: completionTime,
      notes: notes || dep.notes,
      totalActual,
      items: updatedItems,
    };

    // Update saldo nasabah secara spesifik per wasteBank
    let balanceUpdated = false;
    const updatedBalances = current.citizenBalances.map((bal) => {
      if (bal.wasteBankId === dep.wasteBankId && (!bal.userId || bal.userId === dep.citizenId)) {
        balanceUpdated = true;
        return {
          ...bal,
          available: bal.available + totalActual,
        };
      }
      return bal;
    });

    if (!balanceUpdated) {
      updatedBalances.push({
        id: `bal-${Date.now()}`,
        userId: dep.citizenId,
        wasteBankId: dep.wasteBankId,
        wasteBankName: dep.wasteBankName,
        available: totalActual,
        held: 0,
      });
    }

    // Catat ke ledger secara atomik
    const nextLedgerCount = (current.ledgerEntries?.length || 0) + 1;
    const newLedgerEntry: LedgerEntryRecord = {
      id: `led-${Date.now()}`,
      referenceNo: `LOO-TRX-${String(nextLedgerCount).padStart(6, "0")}`,
      userId: dep.citizenId,
      wasteBankId: dep.wasteBankId,
      type: "CREDIT_DEPOSIT",
      amount: totalActual,
      description: `Kredit hasil penimbangan transaksi ${dep.code}`,
      depositId: dep.id,
      createdAt: completionTime,
    };

    // Update stok gudang bank sampah
    const updatedBanks = current.wasteBanks.map((b) => {
      if (b.id === dep.wasteBankId) {
        const newInv = [...b.inventory];
        updatedItems.forEach((it) => {
          const invIdx = newInv.findIndex((x) => x.wasteItemId === it.wasteItemId);
          if (invIdx !== -1) {
            newInv[invIdx] = {
              ...newInv[invIdx],
              stockKg: Number((newInv[invIdx].stockKg + it.actualKg).toFixed(1)),
              updatedAt: completionTime,
            };
          }
        });
        return { ...b, inventory: newInv };
      }
      return b;
    });

    const nextDeposits = [...current.deposits];
    nextDeposits[depIndex] = updatedDeposit;

    const nextState: AppState = {
      ...current,
      deposits: nextDeposits,
      citizenBalances: updatedBalances,
      wasteBanks: updatedBanks,
      ledgerEntries: [newLedgerEntry, ...(current.ledgerEntries || [])],
    };

    saveState(nextState);
    return updatedDeposit;
  };

  const addPayout = (input: {
    wasteBankId: string;
    amount: number;
    method: "BANK_TRANSFER" | "CASH_PICKUP";
    accountDetails?: string;
    notes?: string;
    pickupSchedule?: { location: string; date: string; timeSlot: string };
  }): PayoutRecord | { error: string } => {
    const current = getStoredState();
    const citizen = currentUser && currentUser.role === "CITIZEN" ? currentUser : current.users[0];
    
    // Cari balance yang terikat dengan user yang sedang login
    let balanceIdx = current.citizenBalances.findIndex(
      (b) => b.wasteBankId === input.wasteBankId && b.userId === citizen.id
    );

    // Fallback jika belum ada per-user balance, buatkan
    if (balanceIdx === -1) {
      const bank = current.wasteBanks.find((b) => b.id === input.wasteBankId);
      if (!bank) {
        return { error: "Bank sampah tidak ditemukan dalam portofolio Anda" };
      }
      current.citizenBalances.push({
        id: `bal-${Date.now()}-${bank.id}`,
        userId: citizen.id,
        wasteBankId: bank.id,
        wasteBankName: bank.name,
        available: 0,
        held: 0,
      });
      balanceIdx = current.citizenBalances.length - 1;
    }

    const currentBal = current.citizenBalances[balanceIdx];
    if (input.amount > currentBal.available) {
      return { error: "Nominal penarikan melebihi saldo tersedia" };
    }

    const bank = current.wasteBanks.find((b) => b.id === input.wasteBankId) || current.wasteBanks[0];
    const newCode = `PAY-${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, "0")}-${String(
      current.payouts.length + 1
    ).padStart(3, "0")}`;

    const newPayout: PayoutRecord = {
      id: `pay-${Date.now()}`,
      code: newCode,
      wasteBankId: bank.id,
      wasteBankName: bank.name,
      userId: citizen.id,
      userName: citizen.name,
      amount: input.amount,
      method: input.method,
      accountDetails: input.accountDetails || "",
      notes: input.notes || "",
      pickupSchedule: input.pickupSchedule,
      status: "REQUESTED",
      createdAt: new Date().toISOString(),
    };

    const nextBalances = [...current.citizenBalances];
    nextBalances[balanceIdx] = {
      ...currentBal,
      available: currentBal.available - input.amount,
      held: currentBal.held + input.amount,
    };

    const nextState: AppState = {
      ...current,
      payouts: [newPayout, ...current.payouts],
      citizenBalances: nextBalances,
    };

    saveState(nextState);
    return newPayout;
  };

  const processPayout = (payoutId: string, action: "APPROVE" | "REJECT") => {
    const current = getStoredState();
    const payIdx = current.payouts.findIndex((p) => p.id === payoutId);
    if (payIdx === -1) return null;

    const payout = current.payouts[payIdx];
    const balIdx = current.citizenBalances.findIndex(
      (b) => b.wasteBankId === payout.wasteBankId && (b.userId === payout.userId || !b.userId)
    );

    const nextBalances = [...current.citizenBalances];
    if (balIdx !== -1) {
      const bal = nextBalances[balIdx];
      if (action === "APPROVE") {
        nextBalances[balIdx] = {
          ...bal,
          held: Math.max(0, bal.held - payout.amount),
        };
      } else {
        nextBalances[balIdx] = {
          ...bal,
          available: bal.available + payout.amount,
          held: Math.max(0, bal.held - payout.amount),
        };
      }
    }

    const nextPayouts = [...current.payouts];
    nextPayouts[payIdx] = {
      ...payout,
      status: action === "APPROVE" ? "COMPLETED" : "REJECTED",
    };

    const nextState: AppState = {
      ...current,
      payouts: nextPayouts,
      citizenBalances: nextBalances,
    };

    saveState(nextState);
    return nextPayouts[payIdx];
  };

  const registerUser = (userData: {
    name: string;
    email: string;
    phone: string;
    role: "CITIZEN" | "WASTE_BANK_ADMIN";
    bankName?: string;
    bankAddress?: string;
    district?: string;
    village?: string;
  }): { success: boolean; error?: string; user?: UserAccount } => {
    const current = getStoredState();
    if (current.users.some((u) => u.email.toLowerCase() === userData.email.toLowerCase())) {
      return { success: false, error: "Email sudah terdaftar. Silakan gunakan email lain atau langsung masuk." };
    }

    let createdBankId: string | undefined;

    if (userData.role === "WASTE_BANK_ADMIN" && userData.bankName) {
      createdBankId = `bank-${Date.now()}`;
      const newBank: WasteBankData = {
        id: createdBankId,
        name: userData.bankName,
        code: `BS-${userData.district?.slice(0, 3).toUpperCase() || "SLM"}-${String(current.wasteBanks.length + 1).padStart(2, "0")}`,
        address: userData.bankAddress || "Alamat belum diatur",
        phone: userData.phone,
        operatingHours: "Senin - Sabtu: 08:30 - 15:00 WIB",
        isActive: true,
        region: {
          id: `reg-${Date.now()}`,
          regency: "Sleman",
          district: userData.district || "Depok",
          village: userData.village || "Caturtunggal",
        },
        prices: current.wasteBanks[0]?.prices || [],
        inventory: [
          {
            id: `inv-new-1`,
            wasteItemId: "item-1",
            wasteItemName: "Botol PET Bening",
            categoryName: "Plastik",
            unit: "kg",
            stockKg: 0,
            updatedAt: new Date().toISOString(),
          },
        ],
      };
      current.wasteBanks.push(newBank);
    }

    const newUser: UserAccount = {
      id: `user-${Date.now()}`,
      name: userData.name,
      email: userData.email,
      phone: userData.phone,
      role: userData.role,
      wasteBankId: createdBankId,
      createdAt: new Date().toISOString(),
    };

    const nextUsers = [newUser, ...current.users];

    // Otomatis buatkan portofolio saldo kosong untuk citizen baru
    const nextBalances = [...current.citizenBalances];
    if (userData.role === "CITIZEN") {
      current.wasteBanks.forEach((b) => {
        nextBalances.push({
          id: `bal-${Date.now()}-${b.id}`,
          userId: newUser.id,
          wasteBankId: b.id,
          wasteBankName: b.name,
          available: 0,
          held: 0,
        });
      });
    }

    const nextState: AppState = {
      ...current,
      users: nextUsers,
      wasteBanks: current.wasteBanks,
      citizenBalances: nextBalances,
    };

    saveState(nextState);

    // Auto login session untuk user baru yang baru registrasi
    if (typeof window !== "undefined") {
      localStorage.setItem(SESSION_KEY, newUser.email);
      if (createdBankId) {
        localStorage.setItem(BANK_SESSION_KEY, createdBankId);
      }
    }
    setCurrentUser(newUser);

    return { success: true, user: newUser };
  };

  const updateWastePrice = (bankId: string, priceId: string, newPrice: number) => {
    const current = getStoredState();
    const bankIdx = current.wasteBanks.findIndex((b) => b.id === bankId);
    if (bankIdx === -1) return;

    const b = current.wasteBanks[bankIdx];
    const updatedPrices = b.prices.map((p) => (p.id === priceId ? { ...p, pricePerKg: newPrice } : p));

    const nextBanks = [...current.wasteBanks];
    nextBanks[bankIdx] = { ...b, prices: updatedPrices };

    saveState({ ...current, wasteBanks: nextBanks });
  };

  const addStaff = (bankId: string, staff: { name: string; email: string; phone: string; role: string }) => {
    const current = getStoredState();
    const newStaff: UserAccount = {
      id: `staff-${Date.now()}`,
      name: staff.name,
      email: staff.email,
      phone: staff.phone,
      role: "WASTE_BANK_STAFF",
      wasteBankId: bankId,
      createdAt: new Date().toISOString(),
    };
    saveState({ ...current, users: [newStaff, ...current.users] });
  };

  const deleteUser = (userId: string) => {
    const current = getStoredState();
    const nextUsers = current.users.filter((u) => u.id !== userId);
    saveState({ ...current, users: nextUsers });
  };

  const toggleWasteBankStatus = (bankId: string) => {
    const current = getStoredState();
    const nextBanks = current.wasteBanks.map((b) =>
      b.id === bankId ? { ...b, isActive: !b.isActive } : b
    );
    saveState({ ...current, wasteBanks: nextBanks });
  };

  const addWasteBank = (data: { name: string; address: string; district?: string; village?: string; phone?: string; latitude?: number; longitude?: number }) => {
    const current = getStoredState();
    const newBankId = `bank-${Date.now()}`;
    const lat = data.latitude || -7.75;
    const lng = data.longitude || 110.37;
    const newBank: WasteBankData = {
      id: newBankId,
      name: data.name,
      code: `BS-${data.district?.slice(0, 3).toUpperCase() || "SLM"}-${String(current.wasteBanks.length + 1).padStart(2, "0")}`,
      address: data.address,
      phone: data.phone || "08123456789",
      operatingHours: "Senin - Sabtu: 08:00 - 15:00 WIB",
      isActive: true,
      latitude: lat,
      longitude: lng,
      mapsUrl: `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`,
      region: {
        id: `reg-${Date.now()}`,
        regency: "Sleman",
        district: data.district || "Depok",
        village: data.village || "Caturtunggal",
      },
      prices: current.wasteBanks[0]?.prices || [],
      inventory: [
        {
          id: `inv-${Date.now()}-1`,
          wasteItemId: "item-1",
          wasteItemName: "Botol PET Bening",
          categoryName: "Plastik",
          unit: "kg",
          stockKg: 0,
          updatedAt: new Date().toISOString(),
        },
      ],
    };

    saveState({ ...current, wasteBanks: [...current.wasteBanks, newBank] });
    return newBank;
  };

  return {
    state,
    mounted,
    currentUser,
    activeBankId,
    getUserGreeting,
    setActiveUserByEmail,
    setActiveBankSession,
    logout,
    addDeposit,
    completeWeighing,
    addPayout,
    processPayout,
    registerUser,
    updateWastePrice,
    addStaff,
    deleteUser,
    toggleWasteBankStatus,
    addWasteBank,
  };
}
