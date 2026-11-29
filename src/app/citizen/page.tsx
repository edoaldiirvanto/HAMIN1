"use client";

import Link from "next/link";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge, getStatusBadgeVariant } from "@/components/ui/badge";
import { Wallet } from "lucide-react";
import { formatRupiah, formatDate } from "@/lib/utils";
import { useAppStore } from "@/lib/store";

export default function CitizenDashboard() {
  const { state, mounted, currentUser, getUserGreeting } = useAppStore();

  if (!mounted) {
    return (
      <div className="py-12 text-center text-xs text-looop-muted">
        Memuat data dashboard warga...
      </div>
    );
  }

  // Saldo spesifik pengguna yang login:
  // Jika pengguna adalah user demo/default ("user-citizen-1") dan balance belum memiliki userId, tetap asosiasikan ke user-citizen-1
  const isDemoCitizen = currentUser.id === "user-citizen-1";
  
  // Ambil balances yang secara eksplisit milik user ini (atau fallback legacy demo balance khusus user-citizen-1)
  const userBalances = state.citizenBalances.filter(
    (b) => b.userId === currentUser.id || (isDemoCitizen && !b.userId)
  );

  // Deduplikasi portfolio berdasarkan wasteBankId untuk mencegah double rendering
  // Jika ada bank sampah mitra di state.wasteBanks yang belum ada di balance user, sediakan dengan saldo 0
  const portfolioBalances = state.wasteBanks.map((bank) => {
    const existing = userBalances.find((b) => b.wasteBankId === bank.id);
    if (existing) return existing;
    return {
      id: `bal-virtual-${currentUser.id}-${bank.id}`,
      userId: currentUser.id,
      wasteBankId: bank.id,
      wasteBankName: bank.name,
      available: 0,
      held: 0,
    };
  });

  const totalAvailable = portfolioBalances.reduce((acc, b) => acc + b.available, 0);
  const totalHeld = portfolioBalances.reduce((acc, b) => acc + b.held, 0);

  // Transaksi STRICT terisolasi: Hanya milik citizenId === currentUser.id
  // User baru TIDAK PERNAH melihat transaksi user lain atau demo data
  const userDeposits = state.deposits.filter((d) => d.citizenId === currentUser.id);
  const recentDeposits = userDeposits.slice(0, 3);

  // Dynamic user greeting
  const greetingName = getUserGreeting();

  return (
    <div className="space-y-5 pb-6">
      {/* Welcome Banner */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-looop-text flex items-center gap-1.5">
            Halo, {greetingName} <span className="animate-pulse">👋</span>
          </h1>
          <p className="text-xs text-looop-muted">
            Mari pilah sampah hari ini untuk lingkungan yang lebih bersih.
          </p>
        </div>
      </div>

      {/* Financial Card - Sesuai Aturan Saldo Stitch & PRD */}
      <Card className="bg-gradient-to-br from-looop-primary to-[#1c5043] text-white p-5 shadow-md border-none">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Wallet className="w-5 h-5 text-looop-accent" />
            <span className="text-xs font-semibold text-white/90">Total Saldo Digital Anda</span>
          </div>
          <span className="text-[11px] bg-white/10 px-2 py-0.5 rounded-full text-looop-accent font-medium">
            Terverifikasi
          </span>
        </div>

        <div className="mb-4">
          <div className="text-3xl font-extrabold tracking-tight font-mono">
            {formatRupiah(totalAvailable)}
          </div>
          {totalHeld > 0 && (
            <div className="text-xs text-amber-200 mt-1 flex items-center gap-1">
              <span>(Saldo tertahan/pencairan: {formatRupiah(totalHeld)})</span>
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/10">
          <Link href="/citizen/deposit">
            <Button variant="accent" size="sm" className="w-full text-xs font-bold text-looop-primary">
              + Setor Sampah
            </Button>
          </Link>
          <Link href="/citizen/payout">
            <Button variant="outline" size="sm" className="w-full text-xs font-bold text-white border-white/30 hover:bg-white/10">
              Tarik Saldo
            </Button>
          </Link>
        </div>
      </Card>

      {/* Rincian Saldo Per Bank Sampah */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-looop-text">Portofolio Bank Sampah Mitra</h2>
          <span className="text-xs text-looop-muted font-mono">{portfolioBalances.length} Unit</span>
        </div>

        <div className="grid grid-cols-1 gap-2.5">
          {portfolioBalances.map((bal) => (
            <Card key={bal.id} className="p-3.5 flex items-center justify-between hover:border-looop-secondary/40 transition">
              <div>
                <div className="text-xs font-bold text-looop-text">{bal.wasteBankName}</div>
                <div className="text-[11px] text-looop-muted">Saldo Tersedia</div>
              </div>
              <div className="text-right">
                <div className="text-sm font-extrabold text-looop-primary font-mono">
                  {formatRupiah(bal.available)}
                </div>
                {bal.held > 0 && (
                  <div className="text-[10px] text-amber-600 font-medium">
                    Tertahan: {formatRupiah(bal.held)}
                  </div>
                )}
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Recent Activity List */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-looop-text">Transaksi Terakhir</h2>
          <Link href="/citizen/activity" className="text-xs font-semibold text-looop-secondary hover:underline">
            Lihat Semua
          </Link>
        </div>

        {recentDeposits.length > 0 ? (
          <div className="space-y-2">
            {recentDeposits.map((dep) => (
              <Card key={dep.id} className="p-3 flex items-center justify-between text-xs">
                <div>
                  <div className="font-bold text-looop-text font-mono">{dep.code}</div>
                  <div className="text-[11px] text-looop-muted">{dep.wasteBankName} &bull; {formatDate(dep.createdAt)}</div>
                </div>
                <div className="text-right flex flex-col items-end gap-1">
                  <Badge variant={getStatusBadgeVariant(dep.status)}>{dep.status}</Badge>
                  <span className="font-mono font-bold text-looop-text text-xs">
                    {formatRupiah(dep.status === "COMPLETED" ? dep.totalActual : dep.totalEstimated)}
                  </span>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="p-6 text-center text-xs text-looop-muted space-y-2 border-dashed">
            <p className="font-medium text-looop-text">Belum ada transaksi</p>
            <p className="text-[11px]">Saldo Anda masih Rp0. Mulai dengan menyetorkan sampah untuk mendapatkan saldo dan berkontribusi pada lingkungan!</p>
            <div className="pt-2">
              <Link href="/citizen/deposit">
                <Button variant="outline" size="sm" className="text-xs border-looop-secondary text-looop-secondary hover:bg-looop-secondary/10">
                  + Ajukan Setoran Pertama
                </Button>
              </Link>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
