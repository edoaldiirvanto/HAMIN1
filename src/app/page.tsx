"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Logo } from "@/components/ui/logo";
import { Button } from "@/components/ui/button";
import { Card, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Recycle,
  Scale,
  Wallet,
  Building2,
  TrendingUp,
  MapPin,
  ArrowRight,
  ShieldCheck,
  User,
  Shield,
  ChevronRight,
  ArrowLeft,
  Sparkles,
  CheckCircle2,
} from "lucide-react";
import { INITIAL_WASTE_BANKS } from "@/lib/static-data";
import { useAppStore } from "@/lib/store";

type RoleCategory = "CITIZEN" | "BANK" | "GOVERNMENT" | "ADMIN";

interface CategoryMeta {
  id: RoleCategory;
  name: string;
  badge: string;
  icon: React.ComponentType<{ className?: string }>;
  description: string;
  defaultEmail: string;
  targetRoute: string;
  accountSelectorTitle: string;
}

const CATEGORIES: CategoryMeta[] = [
  {
    id: "CITIZEN",
    name: "Masyarakat",
    badge: "Nasabah",
    icon: User,
    description: "Pengelolaan saldo, penyetoran sampah, dan riwayat transaksi Anda.",
    defaultEmail: "citizen@looop.id",
    targetRoute: "/citizen",
    accountSelectorTitle: "Pilih Akun Warga Terdaftar",
  },
  {
    id: "BANK",
    name: "Bank Sampah",
    badge: "Unit Operasional",
    icon: Building2,
    description: "Kelola penyetoran, penimbangan, transaksi, dan operasional Bank Sampah.",
    defaultEmail: "bank@looop.id",
    targetRoute: "/bank",
    accountSelectorTitle: "Pilih Unit Bank Sampah Mitra",
  },
  {
    id: "GOVERNMENT",
    name: "Pemerintah",
    badge: "DLH Sleman",
    icon: TrendingUp,
    description: "Pantau data, statistik, dan aktivitas pengelolaan sampah daerah.",
    defaultEmail: "gov@slemankab.go.id",
    targetRoute: "/government",
    accountSelectorTitle: "Pilih Akun Pemerintah",
  },
  {
    id: "ADMIN",
    name: "Super Admin",
    badge: "System",
    icon: Shield,
    description: "Pengelolaan sistem, pengguna, konfigurasi, dan administrasi aplikasi.",
    defaultEmail: "admin@looop.id",
    targetRoute: "/admin",
    accountSelectorTitle: "Pilih Akun Administrator",
  },
];

export default function HomePage() {
  const router = useRouter();
  const { state, mounted, setActiveUserByEmail, setActiveBankSession } = useAppStore();
  const wasteBanks = INITIAL_WASTE_BANKS;

  const [activeCategory, setActiveCategory] = useState<RoleCategory | null>(null);
  const [selectedUserEmail, setSelectedUserEmail] = useState<string>("");
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Filter akun per kategori dari centralized store
  const getCategoryUsers = (cat: RoleCategory) => {
    if (!mounted) return [];
    if (cat === "CITIZEN") {
      return state.users.filter((u) => u.role === "CITIZEN");
    }
    if (cat === "BANK") {
      return state.users.filter(
        (u) => u.role === "WASTE_BANK_ADMIN" || u.role === "WASTE_BANK_STAFF"
      );
    }
    if (cat === "GOVERNMENT") {
      return state.users.filter((u) => u.role === "GOVERNMENT");
    }
    if (cat === "ADMIN") {
      return state.users.filter((u) => u.role === "SUPER_ADMIN");
    }
    return [];
  };

  const handleOpenCategory = (cat: RoleCategory) => {
    setActiveCategory(cat);
    const users = getCategoryUsers(cat);
    if (users.length > 0) {
      setSelectedUserEmail(users[0].email);
    } else {
      setSelectedUserEmail("");
    }
  };

  const handleLoginExplicit = (emailToLogin: string) => {
    setIsLoggingIn(true);
    const loggedUser = setActiveUserByEmail(emailToLogin);
    if (loggedUser) {
      if (loggedUser.role === "GOVERNMENT") {
        router.push("/government");
      } else if (loggedUser.role === "SUPER_ADMIN") {
        router.push("/admin");
      } else if (
        loggedUser.role === "WASTE_BANK_ADMIN" ||
        loggedUser.role === "WASTE_BANK_STAFF"
      ) {
        if (loggedUser.wasteBankId) {
          setActiveBankSession(loggedUser.wasteBankId);
        }
        router.push("/bank");
      } else {
        router.push("/citizen");
      }
    } else {
      setIsLoggingIn(false);
    }
  };

  const currentCategoryMeta = CATEGORIES.find((c) => c.id === activeCategory);
  const currentCategoryUsers = activeCategory ? getCategoryUsers(activeCategory) : [];

  return (
    <div className="flex flex-col min-h-screen">
      {/* Top Navigation */}
      <header className="sticky top-0 z-50 bg-looop-surface/90 backdrop-blur border-b border-looop-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Logo size="md" />

          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-looop-muted">
            <Link href="#tentang" className="hover:text-looop-primary transition">
              Tentang
            </Link>
            <Link href="#cara-kerja" className="hover:text-looop-primary transition">
              Cara Kerja
            </Link>
            <Link href="#bank-sampah" className="hover:text-looop-primary transition">
              Bank Sampah
            </Link>
            <Link href="#dampak" className="hover:text-looop-primary transition">
              Dampak
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            <Link href="/login">
              <Button variant="ghost" size="sm">
                Masuk
              </Button>
            </Link>
            <Link href="/login">
              <Button variant="primary" size="sm">
                Pilih Akun Demo
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-16 md:pt-18 md:pb-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-looop-accent/40 text-looop-primary text-xs font-semibold mb-6">
              <Recycle className="w-3.5 h-3.5 text-looop-secondary" />
              <span>Platform Ekonomi Sirkular Terintegrasi</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-extrabold text-looop-text tracking-tight leading-tight sm:leading-tight mb-6">
              Ubah Sampah Menjadi Nilai, Mulai dari Sekarang.
            </h1>

            <p className="text-base sm:text-lg text-looop-muted mb-8 leading-relaxed">
              Looop menghubungkan masyarakat, bank sampah, dan pemerintah daerah dalam satu
              ekosistem digital untuk pengelolaan sampah yang transparan, terukur, dan bernilai ekonomi.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
              <Link href="/login" className="w-full sm:w-auto">
                <Button variant="primary" size="lg" className="w-full gap-2">
                  <span>Mulai Sekarang</span>
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
              <Link href="#cara-kerja" className="w-full sm:w-auto">
                <Button variant="outline" size="lg" className="w-full">
                  Pelajari Cara Kerja
                </Button>
              </Link>
            </div>
          </div>

          {/* Centralized Demo Account Selector (Aligned with /login) */}
          <div className="mt-12 max-w-3xl mx-auto bg-looop-surface rounded-2xl border border-looop-border p-5 sm:p-7 shadow-sm">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-looop-border">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-looop-secondary" />
                <span className="text-sm font-bold text-looop-text">
                  Eksplorasi Prototipe Peran (Pilih Kategori & Akun Eksplisit):
                </span>
              </div>
              <span className="text-xs text-looop-muted font-medium hidden sm:inline">
                Tanpa Pengalihan Acak
              </span>
            </div>

            {!activeCategory ? (
              /* Step 1: 4 Main Role Categories */
              <div>
                <p className="text-xs text-looop-muted mb-3">
                  Pilih kategori peran di bawah ini untuk melihat akun demo yang tersedia:
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {CATEGORIES.map((cat) => {
                    const IconComponent = cat.icon;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => handleOpenCategory(cat.id)}
                        className="p-3.5 rounded-xl border border-looop-border bg-white hover:border-looop-primary hover:bg-emerald-50/20 text-left transition flex items-start gap-3 group focus:outline-none focus:ring-2 focus:ring-looop-primary"
                      >
                        <div className="w-9 h-9 rounded-lg bg-looop-bg text-looop-primary group-hover:bg-looop-primary group-hover:text-white flex items-center justify-center flex-shrink-0 transition-colors">
                          <IconComponent className="w-4 h-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between mb-0.5">
                            <span className="text-xs font-bold text-looop-text group-hover:text-looop-primary">
                              {cat.name}
                            </span>
                            <span className="text-[10px] text-looop-muted bg-looop-bg px-2 py-0.5 rounded-full border border-looop-border">
                              {cat.badge}
                            </span>
                          </div>
                          <p className="text-[11px] text-looop-muted line-clamp-1">
                            {cat.description}
                          </p>
                        </div>
                        <ChevronRight className="w-4 h-4 text-looop-muted group-hover:text-looop-primary self-center flex-shrink-0" />
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              /* Step 2: Explicit Account Picker within Selected Category */
              <div className="space-y-4">
                <div className="flex items-center justify-between pb-2 border-b border-looop-border">
                  <button
                    type="button"
                    onClick={() => setActiveCategory(null)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-looop-muted hover:text-looop-text py-1 px-2 rounded-md hover:bg-looop-bg transition"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Kembali Pilih Kategori</span>
                  </button>
                  <span className="text-xs font-bold text-looop-primary bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                    Kategori: {currentCategoryMeta?.name}
                  </span>
                </div>

                <div>
                  <label className="block text-xs font-bold text-looop-text mb-2">
                    {currentCategoryMeta?.accountSelectorTitle}:
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {currentCategoryUsers.map((u) => {
                      let sublabel = u.email;
                      if (u.wasteBankId) {
                        const b = state.wasteBanks.find((w) => w.id === u.wasteBankId);
                        if (b) sublabel = `${b.name} (${b.code})`;
                      } else if (u.role === "CITIZEN") {
                        if (u.id === "user-citizen-1") {
                          sublabel = "Budi Santoso (Memiliki Saldo & Riwayat di 2 Bank)";
                        } else {
                          sublabel = `${u.email} (Akun Warga)`;
                        }
                      }

                      const isSelected = selectedUserEmail === u.email;

                      return (
                        <div
                          key={u.id}
                          onClick={() => setSelectedUserEmail(u.email)}
                          className={`p-3 rounded-xl border text-left cursor-pointer transition flex items-start justify-between gap-2 ${
                            isSelected
                              ? "border-looop-primary bg-emerald-50/40 ring-1 ring-looop-primary"
                              : "border-looop-border bg-white hover:bg-looop-bg/60"
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-looop-text flex items-center gap-1.5">
                              <span>{u.name}</span>
                              {isSelected && (
                                <CheckCircle2 className="w-3.5 h-3.5 text-looop-primary flex-shrink-0" />
                              )}
                            </div>
                            <div className="text-[10px] text-looop-muted truncate mt-0.5">
                              {sublabel}
                            </div>
                          </div>
                          <Button
                            variant="secondary"
                            size="sm"
                            disabled={isLoggingIn}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleLoginExplicit(u.email);
                            }}
                            className="h-7 text-[11px] px-2.5 flex-shrink-0 font-bold"
                          >
                            Masuk
                          </Button>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-looop-muted border-t border-looop-border">
                  <span>
                    Dipilih: <strong className="text-looop-text">{selectedUserEmail}</strong>
                  </span>
                  <Button
                    variant="primary"
                    size="sm"
                    disabled={!selectedUserEmail || isLoggingIn}
                    onClick={() => handleLoginExplicit(selectedUserEmail)}
                    className="w-full sm:w-auto font-bold text-xs"
                  >
                    {isLoggingIn ? "Mengakses..." : `Masuk Sebagai ${selectedUserEmail.split("@")[0]}`}
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 3-Step How It Works */}
      <section id="cara-kerja" className="py-16 bg-looop-surface border-y border-looop-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-looop-text mb-3">
              Cara Kerja Looop
            </h2>
            <p className="text-sm sm:text-base text-looop-muted">
              Hanya dengan 3 langkah praktis untuk mulai berpartisipasi dalam ekonomi sirkular.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Card className="relative p-6">
              <div className="w-10 h-10 rounded-full bg-looop-accent/30 text-looop-primary flex items-center justify-center font-bold text-base mb-4">
                1
              </div>
              <CardTitle className="mb-2">Pilah Sampah & Ajukan</CardTitle>
              <CardDescription>
                Pilih jenis sampah anorganik (plastik, kardus, logam), pilih bank sampah terdekat, dan ajukan penyetoran secara online.
              </CardDescription>
            </Card>

            <Card className="relative p-6">
              <div className="w-10 h-10 rounded-full bg-looop-accent/30 text-looop-primary flex items-center justify-center font-bold text-base mb-4">
                2
              </div>
              <CardTitle className="mb-2">Timbang di Bank Sampah</CardTitle>
              <CardDescription>
                Bawa sampah yang telah dipilah ke bank sampah mitra untuk ditimbang langsung oleh petugas menggunakan timbangan terkalibrasi.
              </CardDescription>
            </Card>

            <Card className="relative p-6">
              <div className="w-10 h-10 rounded-full bg-looop-accent/30 text-looop-primary flex items-center justify-center font-bold text-base mb-4">
                3
              </div>
              <CardTitle className="mb-2">Dapatkan Saldo Digital</CardTitle>
              <CardDescription>
                Hasil penimbangan otomatis tercatat ke buku besar saldo Anda dan dapat dicairkan melalui transfer bank atau tunai.
              </CardDescription>
            </Card>
          </div>
        </div>
      </section>

      {/* Bank Sampah Mitra List */}
      <section id="bank-sampah" className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold text-looop-text mb-2">
                Bank Sampah Mitra di Sleman
              </h2>
              <p className="text-sm sm:text-base text-looop-muted">
                Temukan unit bank sampah terdekat di wilayah Sleman untuk menyetorkan sampah pilah Anda.
              </p>
            </div>
            <Link href="/login">
              <Button variant="outline" size="sm" className="self-start sm:self-auto">
                Lihat Semua Lokasi
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {wasteBanks.map((bank) => (
              <Card key={bank.id} className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-bold text-looop-text">{bank.name}</h3>
                    <div className="flex items-center gap-1.5 text-xs text-looop-muted mt-1">
                      <MapPin className="w-3.5 h-3.5 text-looop-secondary" />
                      <span>{bank.address} ({bank.region.village}, {bank.region.district})</span>
                    </div>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-looop-success border border-emerald-200">
                    Aktif
                  </span>
                </div>

                <div className="mb-5 pt-3 border-t border-looop-border">
                  <div className="text-xs font-semibold text-looop-text mb-2">Harga Sampah Terkini:</div>
                  <div className="flex flex-wrap gap-2">
                    {bank.prices.map((p) => (
                      <span
                        key={p.id}
                        className="text-xs bg-looop-bg px-2.5 py-1 rounded-md text-looop-text border border-looop-border"
                      >
                        {p.wasteItem.name}: <strong>Rp{p.pricePerKg.toLocaleString("id-ID")}/kg</strong>
                      </span>
                    ))}
                  </div>
                </div>

                <Link href={`/citizen/deposit?bankId=${bank.id}`}>
                  <Button variant="secondary" size="sm" className="w-full">
                    Setor ke Bank Sampah Ini
                  </Button>
                </Link>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto bg-looop-primary text-white py-12 border-t border-looop-primary/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6 pb-8 border-b border-white/10">
            <div>
              <Logo size="md" variant="light" />
              <p className="text-xs text-white/70 mt-2">
                Connecting Waste, Creating Value.
              </p>
            </div>
            <div className="flex items-center gap-6 text-xs text-white/80">
              <Link href="/citizen" className="hover:text-looop-accent">Masyarakat</Link>
              <Link href="/bank" className="hover:text-looop-accent">Bank Sampah</Link>
              <Link href="/government" className="hover:text-looop-accent">Pemerintah</Link>
              <Link href="/admin" className="hover:text-looop-accent">Super Admin</Link>
            </div>
          </div>
          <div className="pt-6 text-center text-xs text-white/60">
            &copy; 2026 Looop Ecosystem. Hak Cipta Dilindungi Undang-Undang.
          </div>
        </div>
      </footer>
    </div>
  );
}
