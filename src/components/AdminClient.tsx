"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/tonssbase/client";
import type { LutRecord, PresetRecord, Profile } from "@/types/tonssbase";
import {
  Crown,
  Globe,
  Lock,
  LogOut,
  Palette,
  Search,
  Shield,
  Sliders,
  Trash2,
  Users,
} from "lucide-react";

interface AdminClientProps {
  adminEmail: string;
  adminUid: string;
  initialProfiles: Profile[];
  initialLuts: LutRecord[];
  initialPresets: PresetRecord[];
}

type AdminTab = "users" | "luts" | "presets";

export function AdminClient({
  adminEmail,
  adminUid,
  initialProfiles,
  initialLuts,
  initialPresets,
}: AdminClientProps) {
  const router = useRouter();
  const [tab, setTab] = useState<AdminTab>("users");
  const [profiles, setProfiles] = useState<Profile[]>(initialProfiles);
  const [luts, setLuts] = useState<LutRecord[]>(initialLuts);
  const [presets, setPresets] = useState<PresetRecord[]>(initialPresets);
  const [search, setSearch] = useState("");
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  function notify(msg: string) {
    setErrorMsg(null);
    setStatusMsg(msg);
  }

  function notifyErr(err: unknown, fallback: string) {
    setStatusMsg(null);
    setErrorMsg(err instanceof Error ? err.message : fallback);
  }

  async function handleSignOut() {
    const tonssbase = createClient();
    await tonssbase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  async function handleToggleTier(p: Profile) {
    const nextTier = p.subscription_tier === "pro" ? "free" : "pro";
    try {
      const tonssbase = createClient();
      const { data, error } = await tonssbase
        .from("profiles")
        .update({ subscription_tier: nextTier })
        .eq("id", p.id)
        .select()
        .single();
      if (error) throw error;
      setProfiles((prev) =>
        prev.map((item) => (item.id === p.id ? (data as Profile) : item))
      );
      notify(`${p.email} passé en formule ${nextTier.toUpperCase()}.`);
    } catch (err) {
      notifyErr(err, "Erreur lors du changement de formule.");
    }
  }

  async function handleToggleLutPublic(lut: LutRecord) {
    const nextPublic = !lut.is_public;
    try {
      const tonssbase = createClient();
      const { data, error } = await tonssbase
        .from("luts")
        .update({ is_public: nextPublic })
        .eq("id", lut.id)
        .select()
        .single();
      if (error) throw error;
      setLuts((prev) =>
        prev.map((item) => (item.id === lut.id ? (data as LutRecord) : item))
      );
      notify(
        `LUT "${lut.name}" marquée ${nextPublic ? "PUBLIQUE" : "PRIVÉE"}.`
      );
    } catch (err) {
      notifyErr(err, "Erreur lors de la modification de la LUT.");
    }
  }

  async function handleDeleteLut(lut: LutRecord) {
    try {
      const tonssbase = createClient();
      await tonssbase.storage.from("luts").remove([lut.file_url]);
      const { error } = await tonssbase.from("luts").delete().eq("id", lut.id);
      if (error) throw error;
      setLuts((prev) => prev.filter((item) => item.id !== lut.id));
      notify(`LUT "${lut.name}" supprimée.`);
    } catch (err) {
      notifyErr(err, "Erreur lors de la suppression de la LUT.");
    }
  }

  async function handleDeletePreset(preset: PresetRecord) {
    try {
      const tonssbase = createClient();
      const { error } = await tonssbase
        .from("presets")
        .delete()
        .eq("id", preset.id);
      if (error) throw error;
      setPresets((prev) => prev.filter((item) => item.id !== preset.id));
      notify(`Preset "${preset.name}" supprimé.`);
    } catch (err) {
      notifyErr(err, "Erreur lors de la suppression du preset.");
    }
  }

  const proCount = profiles.filter((p) => p.subscription_tier === "pro").length;
  const publicLutsCount = luts.filter((l) => l.is_public).length;

  const q = search.trim().toLowerCase();
  const filteredProfiles = profiles.filter(
    (p) =>
      !q ||
      p.email.toLowerCase().includes(q) ||
      (p.display_name ?? "").toLowerCase().includes(q) ||
      p.id.toLowerCase().includes(q)
  );
  const filteredLuts = luts.filter(
    (l) => !q || l.name.toLowerCase().includes(q) || l.user_id.toLowerCase().includes(q)
  );
  const filteredPresets = presets.filter(
    (p) => !q || p.name.toLowerCase().includes(q) || p.user_id.toLowerCase().includes(q)
  );

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 space-y-6">
      {/* Super-Admin Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-[#FF3B30]/40 bg-[#1C1C1E] p-5">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#FF3B30]/50 bg-[#FF3B30]/15">
            <Shield className="h-6 w-6 text-[#FF3B30]" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-lg font-bold text-[#F5F5F7]">
                Espace Super-Admin — Tonss Cam Pro
              </h1>
              <span className="rounded bg-[#FF3B30]/20 px-2 py-0.5 font-mono-tech text-[10px] font-bold text-[#FF3B30] border border-[#FF3B30]/40">
                SUPER ADMIN
              </span>
            </div>
            <p className="font-mono-tech text-xs text-[#9A9AA0]">
              {adminEmail} • UID : {adminUid}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/dashboard"
            className="rounded-xl border border-[#323236] bg-[#0E0E0E] px-3.5 py-2 text-xs font-semibold text-[#F5F5F7] hover:border-[#FFD700]"
          >
            Mon Dashboard
          </Link>
          <button
            onClick={handleSignOut}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#323236] bg-[#0E0E0E] px-3.5 py-2 text-xs font-semibold text-[#FF3B30] hover:border-[#FF3B30]"
          >
            <LogOut className="h-4 w-4" />
            Déconnexion
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#323236] bg-[#1C1C1E] p-5">
          <div className="flex items-center justify-between text-xs text-[#9A9AA0]">
            <span>Utilisateurs</span>
            <Users className="h-4 w-4 text-[#FFD700]" />
          </div>
          <div className="mt-2 font-mono-tech text-2xl font-bold text-[#F5F5F7]">
            {profiles.length}
          </div>
          <p className="mt-1 font-mono-tech text-[11px] text-[#30D158]">
            {proCount} compte(s) PRO
          </p>
        </div>

        <div className="rounded-2xl border border-[#323236] bg-[#1C1C1E] p-5">
          <div className="flex items-center justify-between text-xs text-[#9A9AA0]">
            <span>LUTs .cube</span>
            <Palette className="h-4 w-4 text-[#FFD700]" />
          </div>
          <div className="mt-2 font-mono-tech text-2xl font-bold text-[#F5F5F7]">
            {luts.length}
          </div>
          <p className="mt-1 font-mono-tech text-[11px] text-[#FFD700]">
            {publicLutsCount} publique(s)
          </p>
        </div>

        <div className="rounded-2xl border border-[#323236] bg-[#1C1C1E] p-5">
          <div className="flex items-center justify-between text-xs text-[#9A9AA0]">
            <span>Presets Cloud</span>
            <Sliders className="h-4 w-4 text-[#FFD700]" />
          </div>
          <div className="mt-2 font-mono-tech text-2xl font-bold text-[#F5F5F7]">
            {presets.length}
          </div>
          <p className="mt-1 font-mono-tech text-[11px] text-[#9A9AA0]">
            Synchronisés Web ↔ Android
          </p>
        </div>
      </div>

      {/* Feedback */}
      {statusMsg && (
        <div className="rounded-xl border border-[#30D158]/40 bg-[#30D158]/10 px-4 py-3 text-xs text-[#30D158]">
          {statusMsg}
        </div>
      )}
      {errorMsg && (
        <div className="rounded-xl border border-[#FF3B30]/40 bg-[#FF3B30]/10 px-4 py-3 text-xs text-[#FF3B30]">
          {errorMsg}
        </div>
      )}

      {/* Tabs + Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#323236] pb-3">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setTab("users")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold ${
              tab === "users"
                ? "bg-[#FFD700] text-[#0E0E0E]"
                : "border border-[#323236] bg-[#1C1C1E] text-[#9A9AA0]"
            }`}
          >
            <Users className="h-4 w-4" />
            Utilisateurs ({profiles.length})
          </button>
          <button
            onClick={() => setTab("luts")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold ${
              tab === "luts"
                ? "bg-[#FFD700] text-[#0E0E0E]"
                : "border border-[#323236] bg-[#1C1C1E] text-[#9A9AA0]"
            }`}
          >
            <Palette className="h-4 w-4" />
            LUTs ({luts.length})
          </button>
          <button
            onClick={() => setTab("presets")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold ${
              tab === "presets"
                ? "bg-[#FFD700] text-[#0E0E0E]"
                : "border border-[#323236] bg-[#1C1C1E] text-[#9A9AA0]"
            }`}
          >
            <Sliders className="h-4 w-4" />
            Presets ({presets.length})
          </button>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-[#9A9AA0]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher email, nom, UID..."
            className="w-full rounded-xl border border-[#323236] bg-[#1C1C1E] pl-9 pr-3 py-2 text-xs text-[#F5F5F7] focus:border-[#FFD700] focus:outline-none"
          />
        </div>
      </div>

      {/* TAB: USERS */}
      {tab === "users" && (
        <div className="space-y-3">
          {filteredProfiles.map((p) => (
            <div
              key={p.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-[#323236] bg-[#1C1C1E] p-4"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-[#F5F5F7]">
                    {p.display_name || p.email}
                  </span>
                  {p.id === adminUid && (
                    <span className="rounded bg-[#FF3B30]/20 px-1.5 py-0.5 font-mono-tech text-[10px] font-bold text-[#FF3B30]">
                      SUPER-ADMIN
                    </span>
                  )}
                  <span
                    className={`rounded px-2 py-0.5 font-mono-tech text-[10px] font-bold uppercase ${
                      p.subscription_tier === "pro"
                        ? "bg-[#FFD700]/20 text-[#FFD700] border border-[#FFD700]/40"
                        : "bg-[#28282B] text-[#9A9AA0]"
                    }`}
                  >
                    {p.subscription_tier}
                  </span>
                </div>
                <p className="font-mono-tech text-xs text-[#9A9AA0]">
                  {p.email} • UID: {p.id}
                </p>
              </div>

              <button
                onClick={() => handleToggleTier(p)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#323236] bg-[#0E0E0E] px-3.5 py-2 text-xs font-semibold text-[#FFD700] hover:border-[#FFD700] self-start sm:self-auto"
              >
                <Crown className="h-3.5 w-3.5" />
                {p.subscription_tier === "pro" ? "Passer en FREE" : "Activer PRO"}
              </button>
            </div>
          ))}
        </div>
      )}

      {/* TAB: LUTS */}
      {tab === "luts" && (
        <div className="space-y-3">
          {filteredLuts.map((l) => (
            <div
              key={l.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-[#323236] bg-[#1C1C1E] p-4"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-[#F5F5F7]">{l.name}</span>
                  <span
                    className={`rounded px-1.5 py-0.5 font-mono-tech text-[10px] ${
                      l.is_public
                        ? "bg-[#30D158]/15 text-[#30D158]"
                        : "bg-[#28282B] text-[#9A9AA0]"
                    }`}
                  >
                    {l.is_public ? "PUBLIC" : "PRIVÉ"}
                  </span>
                </div>
                <p className="font-mono-tech text-xs text-[#9A9AA0]">
                  {l.file_url} • User: {l.user_id}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleToggleLutPublic(l)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#323236] bg-[#0E0E0E] px-3 py-1.5 text-xs font-semibold text-[#F5F5F7] hover:border-[#FFD700]"
                >
                  {l.is_public ? (
                    <>
                      <Lock className="h-3.5 w-3.5 text-[#9A9AA0]" />
                      Rendre privée
                    </>
                  ) : (
                    <>
                      <Globe className="h-3.5 w-3.5 text-[#30D158]" />
                      Rendre publique
                    </>
                  )}
                </button>
                <button
                  onClick={() => handleDeleteLut(l)}
                  className="rounded-xl border border-[#323236] bg-[#0E0E0E] p-2 text-[#FF3B30] hover:border-[#FF3B30]"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB: PRESETS */}
      {tab === "presets" && (
        <div className="space-y-3">
          {filteredPresets.map((p) => (
            <div
              key={p.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-[#323236] bg-[#1C1C1E] p-4"
            >
              <div>
                <h3 className="font-bold text-[#F5F5F7]">{p.name}</h3>
                <p className="font-mono-tech text-xs text-[#9A9AA0]">
                  {p.resolution} • {p.fps}fps • {p.codec} ({p.bitrate} Mbps) •
                  User: {p.user_id}
                </p>
              </div>
              <button
                onClick={() => handleDeletePreset(p)}
                className="rounded-xl border border-[#323236] bg-[#0E0E0E] p-2 text-[#FF3B30] hover:border-[#FF3B30] self-start sm:self-auto"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
