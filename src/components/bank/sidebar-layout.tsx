"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/ui/logo";
import { useAppStore } from "@/lib/store";
import {
  LayoutDashboard,
  Inbox,
  Scale,
  Users,
  Tags,
  DollarSign,
  Package,
  Wallet,
  FileText,
  UserCheck,
  LogOut,
  Menu,
  X,
  Building2,
  Check,
} from "lucide-react";
import { cn } from "@/lib/utils";

const menuItems = [
  { label: "Dashboard", href: "/bank", icon: LayoutDashboard },
  { label: "Transaksi Masuk", href: "/bank/deposits", icon: Inbox },
  { label: "Penimbangan", href: "/bank/weighing", icon: Scale },
  { label: "Data Warga", href: "/bank/citizens", icon: Users },
  { label: "Kategori Sampah", href: "/bank/categories", icon: Tags },
  { label: "Harga Sampah", href: "/bank/pricing", icon: DollarSign },
  { label: "Persediaan (Stok)", href: "/bank/inventory", icon: Package },
  { label: "Saldo & Pencairan", href: "/bank/payouts", icon: Wallet },
  { label: "Laporan", href: "/bank/reports", icon: FileText },
  { label: "Petugas", href: "/bank/staff", icon: UserCheck },
];

export function WasteBankLayoutClient({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { state, activeBankId, setActiveBankSession, currentUser, logout } = useAppStore();

  const currentBank = state.wasteBanks.find((b) => b.id === activeBankId) || state.wasteBanks[0];
  const bankName = currentBank?.name || "Bank Sampah Guyub Rukun";

  return (
    <div className="min-h-screen bg-looop-bg flex flex-col md:flex-row">
      {/* Mobile Top Header */}
      <div className="md:hidden flex items-center justify-between p-4 bg-looop-primary text-white sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <Logo size="sm" variant="light" className="max-w-[140px]" />
        </div>
        <div className="flex items-center gap-2">
          <select
            value={currentBank?.id}
            onChange={(e) => setActiveBankSession(e.target.value)}
            className="text-[11px] bg-white/10 text-white rounded px-2 py-1 border border-white/20 focus:outline-none"
          >
            {state.wasteBanks.map((b) => (
              <option key={b.id} value={b.id} className="text-looop-text bg-white">
                {b.name}
              </option>
            ))}
          </select>
          <button onClick={() => setMobileOpen(!mobileOpen)} className="p-1">
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Desktop Persistent Sidebar (240-260px) sesuai Stitch 5.1 & 9.4 */}
      <aside
        className={cn(
          "w-64 bg-looop-primary text-white flex-shrink-0 flex flex-col justify-between p-5 md:sticky md:top-0 md:h-screen z-40 transition-all",
          mobileOpen ? "block fixed inset-0 top-14" : "hidden md:flex"
        )}
      >
        <div>
          <div className="hidden md:block mb-6 px-1">
            <Logo size="md" variant="light" />

            {/* Multi-Bank Selector */}
            <div className="mt-4 p-2.5 rounded-lg bg-white/10 border border-white/15">
              <label className="block text-[10px] text-white/60 font-semibold mb-1 flex items-center gap-1">
                <Building2 className="w-3 h-3 text-looop-accent" />
                <span>Unit Operasional Aktif:</span>
              </label>
              <select
                value={currentBank?.id}
                onChange={(e) => setActiveBankSession(e.target.value)}
                className="w-full text-xs font-bold bg-transparent text-white focus:outline-none cursor-pointer"
              >
                {state.wasteBanks.map((b) => (
                  <option key={b.id} value={b.id} className="text-looop-text bg-white">
                    {b.name} ({b.code})
                  </option>
                ))}
              </select>
              <div className="text-[10px] text-looop-accent mt-1 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-looop-accent inline-block"></span>
                <span>{currentBank?.region?.district || "Sleman"}</span>
              </div>
            </div>
          </div>

          <nav className="space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "flex items-center gap-3 px-3.5 py-2.5 rounded-button text-xs font-semibold transition",
                    isActive
                      ? "bg-looop-secondary text-white shadow-sm"
                      : "text-white/70 hover:bg-white/10 hover:text-white"
                  )}
                >
                  <Icon className="w-4 h-4 flex-shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="pt-4 border-t border-white/10">
          <button
            onClick={() => {
              logout();
              window.location.href = "/login";
            }}
            className="w-full flex items-center gap-3 px-3.5 py-2 rounded-button text-xs font-semibold text-rose-300 hover:bg-white/10 transition text-left"
          >
            <LogOut className="w-4 h-4 flex-shrink-0" />
            <span>Keluar Sistem</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <main className="flex-1 p-4 md:p-8 max-w-7xl mx-auto w-full">{children}</main>
      </div>
    </div>
  );
}
