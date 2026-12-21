"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/tonssbase/client";
import { Aperture, Loader2, UserPlus } from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    setLoading(true);

    try {
      const siteUrl =
        process.env.NEXT_PUBLIC_SITE_URL || window.location.origin;
      const tonssbase = createClient();
      const { data, error: authError } = await tonssbase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          emailRedirectTo: `${siteUrl}/dashboard`,
          data: {
            display_name: displayName.trim() || undefined,
          },
        },
      });

      if (authError) {
        setError(authError.message);
        return;
      }

      if (data.session) {
        router.push("/dashboard");
        router.refresh();
      } else {
        setSuccessMsg(
          "Compte créé ! Vérifiez votre boîte mail pour confirmer votre adresse, puis connectez-vous."
        );
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Impossible de créer le compte."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-[calc(100vh-65px)] items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-[#323236] bg-[#1C1C1E] p-8 shadow-2xl">
        <div className="mb-6 text-center space-y-2">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-[#323236] bg-[#0E0E0E]">
            <Aperture className="h-6 w-6 text-[#FFD700]" />
          </div>
          <h1 className="text-2xl font-bold text-[#F5F5F7]">Créer un compte</h1>
          <p className="text-xs text-[#9A9AA0]">
            Synchronisez vos LUTs .cube, presets de tournage et outils sur Android.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#9A9AA0]">
              Nom d&apos;affichage
            </label>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Alex Ciné"
              className="w-full rounded-xl border border-[#323236] bg-[#0E0E0E] px-4 py-2.5 text-sm text-[#F5F5F7] placeholder-[#9A9AA0]/50 focus:border-[#FFD700] focus:outline-none"
            />
          </div>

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
              Mot de passe (6 caractères min.)
            </label>
            <input
              type="password"
              required
              minLength={6}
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

          {successMsg && (
            <div className="rounded-xl border border-[#30D158]/40 bg-[#30D158]/10 px-4 py-2.5 text-xs text-[#30D158]">
              {successMsg}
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
              <UserPlus className="h-4 w-4" />
            )}
            Créer mon compte Cloud
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-[#9A9AA0]">
          Déjà inscrit ?{" "}
          <Link href="/login" className="font-semibold text-[#FFD700] hover:underline">
            Se connecter
          </Link>
        </p>
      </div>
    </main>
  );
}
