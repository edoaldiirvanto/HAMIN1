import { describe, it, expect } from "vitest";
import { INITIAL_STATE } from "../lib/store";
import { formatRupiah } from "../lib/utils";

describe("LOOP — Unit, Integration & Data Integrity Tests", () => {
  describe("1. Utilitas & Format", () => {
    it("formatRupiah memformat angka ke format mata uang Rupiah yang benar", () => {
      expect(formatRupiah(0)).toContain("0");
      expect(formatRupiah(45000)).toContain("45.000");
      expect(formatRupiah(125000)).toContain("125.000");
    });
  });

  describe("2. Master Data & Deduplikasi Bank Sampah", () => {
    it("memiliki tepat 2 Bank Sampah mitra unik pada INITIAL_STATE", () => {
      const bankIds = INITIAL_STATE.wasteBanks.map((b) => b.id);
      const uniqueIds = new Set(bankIds);
      expect(uniqueIds.size).toBe(2);
      expect(uniqueIds.has("bank-1")).toBe(true);
      expect(uniqueIds.has("bank-2")).toBe(true);
    });

    it("setiap Bank Sampah memiliki koordinat GPS valid untuk navigasi", () => {
      for (const bank of INITIAL_STATE.wasteBanks) {
        expect(typeof bank.latitude).toBe("number");
        expect(typeof bank.longitude).toBe("number");
        expect(bank.mapsUrl).toContain("google.com/maps");
      }
    });
  });

  describe("3. Konsistensi Data & Validasi Jenis Sampah Budi Santoso", () => {
    it("seluruh item pada transaksi deposit Budi terdaftar di katalog harga bank tujuan", () => {
      for (const dep of INITIAL_STATE.deposits) {
        const bank = INITIAL_STATE.wasteBanks.find((b) => b.id === dep.wasteBankId);
        expect(bank).toBeDefined();
        const allowedItemIds = new Set(bank!.prices.map((p) => p.wasteItemId));
        for (const item of dep.items) {
          expect(allowedItemIds.has(item.wasteItemId)).toBe(true);
        }
      }
    });

    it("totalEstimated dan totalActual sesuai dengan penjumlahan subtotal item", () => {
      for (const dep of INITIAL_STATE.deposits) {
        const sumSubtotal = dep.items.reduce((acc, it) => acc + it.subtotal, 0);
        if (dep.status === "COMPLETED") {
          expect(dep.totalActual).toBe(sumSubtotal);
          expect(dep.isCredited).toBe(true);
        } else {
          expect(dep.totalEstimated).toBe(sumSubtotal);
        }
      }
    });

    it("saldo Budi di Berkah Resik (Rp45.000 tersedia, Rp15.000 tertahan) konsisten dengan ledger", () => {
      const balBerkah = INITIAL_STATE.citizenBalances.find(
        (b) => b.userId === "user-citizen-1" && b.wasteBankId === "bank-2"
      );
      expect(balBerkah).toBeDefined();
      expect(balBerkah!.available).toBe(45000);
      expect(balBerkah!.held).toBe(15000);

      const ledgersBerkah = INITIAL_STATE.ledgerEntries.filter(
        (l) => l.userId === "user-citizen-1" && l.wasteBankId === "bank-2"
      );
      const totalCredit = ledgersBerkah
        .filter((l) => l.type === "CREDIT_DEPOSIT")
        .reduce((acc, l) => acc + l.amount, 0);
      const totalDebit = ledgersBerkah
        .filter((l) => l.type === "DEBIT_PAYOUT")
        .reduce((acc, l) => acc + l.amount, 0);

      expect(totalCredit).toBe(60000);
      expect(totalDebit).toBe(15000);
      expect(totalCredit - totalDebit).toBe(balBerkah!.available);
    });
  });

  describe("4. Role & Akun Demo", () => {
    it("setiap kategori role memiliki akun demo terdaftar dengan email unik", () => {
      const emails = INITIAL_STATE.users.map((u) => u.email.toLowerCase());
      expect(new Set(emails).size).toBe(emails.length);

      expect(INITIAL_STATE.users.some((u) => u.role === "CITIZEN")).toBe(true);
      expect(INITIAL_STATE.users.some((u) => u.role === "WASTE_BANK_ADMIN" && u.wasteBankId === "bank-1")).toBe(true);
      expect(INITIAL_STATE.users.some((u) => u.role === "WASTE_BANK_ADMIN" && u.wasteBankId === "bank-2")).toBe(true);
      expect(INITIAL_STATE.users.some((u) => u.role === "GOVERNMENT")).toBe(true);
      expect(INITIAL_STATE.users.some((u) => u.role === "SUPER_ADMIN")).toBe(true);
    });
  });
});
