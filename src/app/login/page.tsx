"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Logo } from "@/components/ui/logo";
import { Card, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  User,
  Building2,
  TrendingUp,
  Shield,
  ArrowLeft,
  ChevronRight,
  AlertCircle,
} from "lucide-react";
import { useAppStore } from "@/lib/store";

type RoleCategory = "CITIZEN" | "BANK" | "GOVERNMENT" | "ADMIN";

interface CategoryMeta {
  id: RoleCategory;
  name: string;
  badge: string;
  icon: React.ComponentType<{ className?: string }>;
  description: string;
  heading: string;
  subheading: string;
  defaultEmail: string;
  targetRoute: string;
  dropdownLabel: string;
}

const CATEGORIES: CategoryMeta[] = [
  {
    id: "CITIZEN",
    name: "Masyarakat",
    badge: "Nasabah",
    icon: User,
    description: "Pengelolaan saldo, penyetoran sampah, dan riwayat transaksi Anda.",
    heading: "Login Sebagai Masyarakat",
    subheading: "Akses portofolio saldo pilah sampah, ajukan setoran, dan cairkan dana.",
    defaultEmail: "citizen@looop.id",
    targetRoute: "/citizen",
    dropdownLabel: "Pilih Akun Masyarakat",
  },
  {
    id: "BANK",
    name: "Bank Sampah",
    badge: "Unit Operasional",
    icon: Building2,
    description: "Kelola penyetoran, penimbangan, transaksi, dan operasional Bank Sampah.",
    heading: "Login Sebagai Bank Sampah",
    subheading: "Masuk ke sistem verifikasi penimbangan, kelola stok gudang, dan pencairan nasabah.",
    defaultEmail: "bank@looop.id",
    targetRoute: "/bank",
    dropdownLabel: "Pilih Akun Bank Sampah",
  },
  {
    id: "GOVERNMENT",
    name: "Pemerintah",
    badge: "DLH Sleman",
    icon: TrendingUp,
    description: "Pantau data, statistik, dan aktivitas pengelolaan sampah.",
    heading: "Login Sebagai Pemerintah (DLH)",
    subheading: "Monitoring makro sirkular ekonomi, sebaran timbulan sampah, dan agregasi TPS3R.",
    defaultEmail: "gov@slemankab.go.id",
    targetRoute: "/government",
    dropdownLabel: "Pilih Akun Pemerintah",
  },
  {
    id: "ADMIN",
    name: "Super Admin",
    badge: "System",
    icon: Shield,
    description: "Pengelolaan sistem, pengguna, konfigurasi, dan administrasi aplikasi.",
    heading: "Login Sebagai Super Admin",
    subheading: "Manajemen hak akses pengguna, konfigurasi ekosistem, dan audit kepatuhan.",
    defaultEmail: "admin@looop.id",
    targetRoute: "/admin",
    dropdownLabel: "Pilih Akun Super Admin",
  },
];

export default function LoginPage() {
  const router = useRouter();
  const { setActiveUserByEmail, setActiveBankSession, state, mounted } = useAppStore();

  const [selectedCategory, setSelectedCategory] = useState<RoleCategory | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("demo123");
  const [errorMessage, setErrorMessage] = useState("");
  const [loading, setLoading] = useState(false);

  // Filter akun demo yang tersedia khusus kategori yang dipilih
  const getCategoryAccounts = (cat: RoleCategory) => {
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

  const handleSelectCategory = (cat: RoleCategory) => {
    setSelectedCategory(cat);
    setErrorMessage("");
    const meta = CATEGORIES.find((c) => c.id === cat)!;
    setEmail(meta.defaultEmail);
    setPassword("demo123");
  };

  const handleDemoAccountChange = (selectedEmail: string) => {
    setEmail(selectedEmail);
    setErrorMessage("");
    // Jika bank sampah dipilih, sinkronkan bank session
    const user = state.users.find((u) => u.email.toLowerCase() === selectedEmail.toLowerCase());
    if (user?.wasteBankId) {
      setActiveBankSession(user.wasteBankId);
    }
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");
    setLoading(true);

    try {
      const loggedUser = setActiveUserByEmail(email);

      if (loggedUser) {
        // Validasi kesesuaian kategori yang dipilih dengan role user
        if (selectedCategory === "CITIZEN" && loggedUser.role !== "CITIZEN") {
          setErrorMessage("Akun ini bukan akun Masyarakat. Silakan pilih kategori yang sesuai.");
          setLoading(false);
          return;
        }
        if (
          selectedCategory === "BANK" &&
          loggedUser.role !== "WASTE_BANK_ADMIN" &&
          loggedUser.role !== "WASTE_BANK_STAFF"
        ) {
          setErrorMessage("Akun ini bukan akun petugas Bank Sampah.");
          setLoading(false);
          return;
        }
        if (selectedCategory === "GOVERNMENT" && loggedUser.role !== "GOVERNMENT") {
          setErrorMessage("Akun ini bukan akun Pemerintah (DLH).");
          setLoading(false);
          return;
        }
        if (selectedCategory === "ADMIN" && loggedUser.role !== "SUPER_ADMIN") {
          setErrorMessage("Akun ini bukan akun Super Administrator.");
          setLoading(false);
          return;
        }

        // Routing sesuai role resmi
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
        return;
      }

      // Jika user tidak terdaftar di store
      setErrorMessage("Email tidak ditemukan dalam sistem. Pastikan Anda sudah terdaftar.");
    } catch {
      setErrorMessage("Terjadi kesalahan saat memproses login. Coba lagi.");
    } finally {
      setLoading(false);
    }
  };

  const currentMeta = CATEGORIES.find((c) => c.id === selectedCategory);
  const availableAccounts = selectedCategory ? getCategoryAccounts(selectedCategory) : [];

  return (
    <div className="min-h-screen flex flex-col justify-center items-center px-4 py-8 sm:py-12 bg-looop-bg">
      <div className="mb-6 flex flex-col items-center">
        <Logo size="lg" />
      </div>

      <div className="w-full max-w-lg">
        {!selectedCategory ? (
          /* STEP 1: PILIH KATEGORI ROLE */
          <Card className="p-6 sm:p-8 shadow-sm border-looop-border">
            <div className="text-center mb-6">
              <span className="inline-block text-[11px] font-semibold tracking-wider uppercase text-looop-secondary bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full mb-2">
                Portal Akses Terintegrasi
              </span>
              <CardTitle className="text-xl sm:text-2xl font-extrabold text-looop-text tracking-tight">
                Pilih Kategori Masuk
              </CardTitle>
              <CardDescription className="text-xs sm:text-sm text-looop-muted mt-1 max-w-sm mx-auto">
                Silakan tentukan peran Anda untuk mengakses layanan dan dashboard yang sesuai.
              </CardDescription>
            </div>

            <div className="space-y-3">
              {CATEGORIES.map((cat) => {
                const IconComponent = cat.icon;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => handleSelectCategory(cat.id)}
                    className="w-full text-left p-4 rounded-xl border border-looop-border bg-white hover:border-looop-primary hover:bg-emerald-50/30 transition-all flex items-start gap-3.5 group shadow-sm focus:outline-none focus:ring-2 focus:ring-looop-primary"
                  >
                    <div className="w-10 h-10 rounded-lg bg-looop-bg group-hover:bg-looop-primary group-hover:text-white text-looop-primary flex items-center justify-center flex-shrink-0 transition-colors">
                      <IconComponent className="w-5 h-5" />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-0.5">
                        <span className="text-sm font-bold text-looop-text group-hover:text-looop-primary transition-colors">
                          {cat.name}
                        </span>
                        <span className="text-[10px] font-medium text-looop-muted bg-looop-bg px-2 py-0.5 rounded-full border border-looop-border">
                          {cat.badge}
                        </span>
                      </div>
                      <p className="text-xs text-looop-muted line-clamp-2 leading-relaxed">
                        {cat.description}
                      </p>
                    </div>

                    <ChevronRight className="w-5 h-5 text-looop-muted group-hover:text-looop-primary self-center transition-colors flex-shrink-0 ml-1" />
                  </button>
                );
              })}
            </div>

            <div className="mt-8 pt-5 border-t border-looop-border text-center text-xs text-looop-muted">
              Belum memiliki akun Looop?{" "}
              <Link
                href="/register"
                className="font-bold text-looop-secondary hover:underline"
              >
                Daftar Akun Baru
              </Link>
            </div>
          </Card>
        ) : (
          /* STEP 2: FORM LOGIN SESUAI KATEGORI */
          <Card className="p-6 sm:p-8 shadow-sm border-looop-border">
            <div className="flex items-center justify-between mb-5 pb-3 border-b border-looop-border">
              <button
                type="button"
                onClick={() => setSelectedCategory(null)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-looop-muted hover:text-looop-text py-1 px-2 rounded-md hover:bg-looop-bg transition"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Kembali Pilih Kategori</span>
              </button>

              <span className="text-[11px] font-bold text-looop-primary bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                {currentMeta?.name}
              </span>
            </div>

            <div className="text-left mb-6">
              <h2 className="text-lg sm:text-xl font-bold text-looop-text tracking-tight">
                {currentMeta?.heading}
              </h2>
              <p className="text-xs text-looop-muted mt-1 leading-relaxed">
                {currentMeta?.subheading}
              </p>
            </div>

            {/* Error Notification */}
            {errorMessage && (
              <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* Demo Account Dropdown Khusus Kategori */}
            {availableAccounts.length > 0 && (
              <div className="mb-5 p-3.5 rounded-xl bg-looop-bg/80 border border-looop-border space-y-1.5">
                <label className="block text-[11px] font-bold text-looop-text">
                  {currentMeta?.dropdownLabel}:
                </label>
                <select
                  value={email}
                  onChange={(e) => handleDemoAccountChange(e.target.value)}
                  className="w-full text-xs font-semibold bg-white border border-looop-border rounded-lg px-3 py-2 text-looop-text focus:outline-none focus:ring-2 focus:ring-looop-primary"
                >
                  {availableAccounts.map((acc) => {
                    let extraInfo = "";
                    if (acc.wasteBankId) {
                      const b = state.wasteBanks.find((w) => w.id === acc.wasteBankId);
                      if (b) extraInfo = ` • ${b.name}`;
                    }
                    return (
                      <option key={acc.id} value={acc.email}>
                        {acc.name} ({acc.email}){extraInfo}
                      </option>
                    );
                  })}
                </select>
                <p className="text-[10px] text-looop-muted">
                  Pilih akun terdaftar untuk demonstrasi atau masukkan email lain di bawah.
                </p>
              </div>
            )}

            {/* Form Login Kredensial */}
            <form onSubmit={handleLogin} className="space-y-4">
              <Input
                id="email"
                label="Alamat Email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setErrorMessage("");
                }}
                placeholder="nama@looop.id"
                required
              />

              <Input
                id="password"
                label="Kata Sandi"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />

              <Button
                type="submit"
                variant="primary"
                disabled={loading}
                className="w-full mt-2 font-bold py-2.5"
              >
                {loading ? "Memverifikasi..." : `Masuk ke Dashboard ${currentMeta?.name}`}
              </Button>
            </form>

            <div className="mt-6 pt-4 border-t border-looop-border text-center text-xs text-looop-muted">
              {selectedCategory === "CITIZEN" && (
                <span>
                  Belum memiliki akun warga?{" "}
                  <Link href="/register" className="font-bold text-looop-secondary hover:underline">
                    Daftar Akun Warga
                  </Link>
                </span>
              )}
              {selectedCategory === "BANK" && (
                <span>
                  Ingin mendaftarkan unit Bank Sampah baru?{" "}
                  <Link href="/register" className="font-bold text-looop-secondary hover:underline">
                    Registrasi Bank Sampah
                  </Link>
                </span>
              )}
              {selectedCategory === "GOVERNMENT" && (
                <span>
                  Kredensial instansi diterbitkan oleh DLH Kabupaten Sleman.
                </span>
              )}
              {selectedCategory === "ADMIN" && (
                <span>
                  Akses khusus tim pemeliharaan dan pengembang sistem Looop.
                </span>
              )}
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
