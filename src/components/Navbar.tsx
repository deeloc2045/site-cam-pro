import Link from "next/link";
import { createClient } from "@/utils/tonssbase/server";
import { isSuperAdmin } from "@/utils/tonssbase/admin";
import { Aperture, Cloud, Download, LogIn, Shield } from "lucide-react";

export async function Navbar() {
  let isLoggedIn = false;
  let isAdmin = false;
  try {
    const tonssbase = await createClient();
    if (tonssbase) {
      const { data } = await tonssbase.auth.getUser();
      isLoggedIn = Boolean(data.user);
      isAdmin = isSuperAdmin(data.user);
    }
  } catch {
    isLoggedIn = false;
    isAdmin = false;
  }

  return (
    <header className="sticky top-0 z-50 border-b border-[#323236] bg-[#0E0E0E]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-3 group">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#323236] bg-[#1C1C1E] group-hover:border-[#FFD700] transition-colors">
            <Aperture className="h-5 w-5 text-[#FFD700]" />
          </div>
          <div className="flex items-center gap-2">
            <span className="font-mono-tech text-sm font-bold tracking-wider text-[#F5F5F7]">
              TONSS CAM PRO
            </span>
            <span className="inline-flex items-center gap-1 rounded bg-[#FF3B30]/15 px-1.5 py-0.5 font-mono-tech text-[10px] font-bold text-[#FF3B30] border border-[#FF3B30]/40">
              <span className="h-1.5 w-1.5 rounded-full bg-[#FF3B30] animate-pulse" />
              REC
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-6 text-sm text-[#9A9AA0] md:flex">
          <Link href="/#features" className="hover:text-[#FFD700] transition-colors">
            Fonctionnalités
          </Link>
          <Link href="/#cloud-sync" className="hover:text-[#FFD700] transition-colors">
            Cloud Sync
          </Link>
          <Link href="/#download" className="hover:text-[#FFD700] transition-colors">
            Télécharger APK
          </Link>
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href="/#download"
            className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-[#323236] bg-[#1C1C1E] px-3 py-1.5 text-xs font-semibold text-[#F5F5F7] hover:border-[#FFD700] transition-colors"
          >
            <Download className="h-3.5 w-3.5 text-[#FFD700]" />
            APK
          </Link>

          {isAdmin && (
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#FF3B30]/50 bg-[#FF3B30]/15 px-3 py-1.5 text-xs font-bold text-[#FF3B30] hover:bg-[#FF3B30]/25 transition-colors"
            >
              <Shield className="h-3.5 w-3.5" />
              Admin
            </Link>
          )}

          {isLoggedIn ? (
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#FFD700] px-3.5 py-1.5 text-xs font-bold text-[#0E0E0E] hover:bg-[#FFD700]/90 transition-colors"
            >
              <Cloud className="h-3.5 w-3.5" />
              Dashboard
            </Link>
          ) : (
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#FFD700] px-3.5 py-1.5 text-xs font-bold text-[#0E0E0E] hover:bg-[#FFD700]/90 transition-colors"
            >
              <LogIn className="h-3.5 w-3.5" />
              Connexion
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
