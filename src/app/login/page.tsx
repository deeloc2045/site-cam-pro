"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Aperture, Loader2, LogIn } from "lucide-react";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") || "/dashboard";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });

      const payload = (await res.json()) as { error?: string };

      if (!res.ok) {
        setError(payload.error || "Échec de la connexion.");
        return;
      }

      const safeNext = nextPath.startsWith("/") ? nextPath : "/dashboard";
      router.push(safeNext);
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Impossible de se connecter à TonssBase."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full max-w-md rounded-2xl border border-[#323236] bg-[#1C1C1E] p-8 shadow-2xl">
      <div className="mb-6 text-center space-y-2">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-[#323236] bg-[#0E0E0E]">
          <Aperture className="h-6 w-6 text-[#FFD700]" />
        </div>
        <h1 className="text-2xl font-bold text-[#F5F5F7]">Connexion Cloud</h1>
        <p className="text-xs text-[#9A9AA0]">
          Utilisez le même compte sur le site web et l&apos;application Tonss Cam Pro Android.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-1.5 block text-xs font-medium text-[#9A9AA0]">
            Adresse email
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="cineaste@exemple.com"
            className="w-full rounded-xl border border-[#323236] bg-[#0E0E0E] px-4 py-2.5 text-sm text-[#F5F5F7] placeholder-[#9A9AA0]/50 focus:border-[#FFD700] focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-[#9A9AA0]">
            Mot de passe
          </label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full rounded-xl border border-[#323236] bg-[#0E0E0E] px-4 py-2.5 text-sm text-[#F5F5F7] placeholder-[#9A9AA0]/50 focus:border-[#FFD700] focus:outline-none"
          />
        </div>

        {error && (
          <div className="rounded-xl border border-[#FF3B30]/40 bg-[#FF3B30]/10 px-4 py-2.5 text-xs text-[#FF3B30]">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#FFD700] px-4 py-3 text-sm font-bold text-[#0E0E0E] hover:bg-[#FFD700]/90 disabled:opacity-50 transition-colors"
        >
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <LogIn className="h-4 w-4" />
          )}
          Se connecter
        </button>
      </form>

      <p className="mt-6 text-center text-xs text-[#9A9AA0]">
        Pas encore de compte ?{" "}
        <Link href="/register" className="font-semibold text-[#FFD700] hover:underline">
          Créer un compte
        </Link>
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <main className="flex min-h-[calc(100vh-65px)] items-center justify-center px-4 py-12">
      <Suspense fallback={<div className="text-xs text-[#9A9AA0]">Chargement...</div>}>
        <LoginForm />
      </Suspense>
    </main>
  );
}
