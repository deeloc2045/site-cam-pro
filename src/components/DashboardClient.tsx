"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/tonssbase/client";
import type {
  CloudToolRecord,
  LutRecord,
  PresetRecord,
  Profile,
} from "@/types/tonssbase";
import {
  Download,
  Film,
  LogOut,
  Palette,
  Plus,
  Save,
  Sliders,
  Trash2,
  Upload,
  User,
  Wrench,
} from "lucide-react";

interface DashboardClientProps {
  userId: string;
  userEmail: string;
  initialProfile: Profile;
  initialLuts: LutRecord[];
  initialPresets: PresetRecord[];
  initialTools: CloudToolRecord[];
}

type TabKey = "account" | "luts" | "presets" | "tools";

export function DashboardClient({
  userId,
  userEmail,
  initialProfile,
  initialLuts,
  initialPresets,
  initialTools,
}: DashboardClientProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabKey>("presets");
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Account state
  const [profile, setProfile] = useState<Profile>(initialProfile);
  const [displayName, setDisplayName] = useState(
    initialProfile.display_name ?? ""
  );
  const [savingProfile, setSavingProfile] = useState(false);

  // LUTs state
  const [luts, setLuts] = useState<LutRecord[]>(initialLuts);
  const [lutName, setLutName] = useState("");
  const [lutIntensity, setLutIntensity] = useState(1.0);
  const [lutPublic, setLutPublic] = useState(false);
  const [uploadingLut, setUploadingLut] = useState(false);

  // Presets state
  const [presets, setPresets] = useState<PresetRecord[]>(initialPresets);
  const [editingPresetId, setEditingPresetId] = useState<string | null>(null);
  const [presetForm, setPresetForm] = useState({
    name: "",
    resolution: "4K" as PresetRecord["resolution"],
    fps: 24,
    codec: "HEVC" as PresetRecord["codec"],
    bitrate: 100,
    iso: 400,
    shutter: 180,
    wb_kelvin: 5600,
    wb_tint: 0,
    lut_id: "" as string,
    show_grid: false,
    focus_peaking: false,
    zebra: false,
    histogram: true,
    frame_guide: "NONE" as PresetRecord["guides_enabled"]["frame_guide"],
  });
  const [savingPreset, setSavingPreset] = useState(false);

  // Cloud tools state
  const findTool = (key: string) =>
    initialTools.find((t) => t.tool_key === key)?.config ?? {};

  const [focusPeakingEnabled, setFocusPeakingEnabled] = useState<boolean>(
    Boolean(findTool("focus_peaking").enabled ?? false)
  );
  const [peakingColor, setPeakingColor] = useState<string>(
    String(findTool("focus_peaking").color ?? "GOLD")
  );
  const [zebraEnabled, setZebraEnabled] = useState<boolean>(
    Boolean(findTool("zebra").enabled ?? false)
  );
  const [zebraThreshold, setZebraThreshold] = useState<number>(
    Number(findTool("zebra").threshold ?? 0.95)
  );
  const [histoEnabled, setHistoEnabled] = useState<boolean>(
    Boolean(findTool("histo").enabled ?? true)
  );
  const [gridEnabled, setGridEnabled] = useState<boolean>(
    Boolean(findTool("grid").enabled ?? false)
  );
  const [frameGuide, setFrameGuide] = useState<string>(
    String(findTool("frame_guide").mode ?? "NONE")
  );
  const [savingTools, setSavingTools] = useState(false);

  function notify(msg: string) {
    setErrorMessage(null);
    setStatusMessage(msg);
  }

  function notifyError(err: unknown, fallback: string) {
    setStatusMessage(null);
    setErrorMessage(err instanceof Error ? err.message : fallback);
  }

  async function handleSignOut() {
    const tonssbase = createClient();
    await tonssbase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const tonssbase = createClient();
      const { data, error } = await tonssbase
        .from("profiles")
        .upsert({
          id: userId,
          email: userEmail,
          display_name: displayName.trim() || null,
        })
        .select()
        .single();

      if (error) throw error;
      setProfile(data as Profile);
      notify("Profil mis à jour.");
    } catch (err) {
      notifyError(err, "Erreur lors de la sauvegarde du profil.");
    } finally {
      setSavingProfile(false);
    }
  }

  async function handleAvatarUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const tonssbase = createClient();
      const ext = file.name.split(".").pop() || "png";
      const path = `${userId}/avatar_${Date.now()}.${ext}`;
      const { error: uploadError } = await tonssbase.storage
        .from("avatars")
        .upload(path, file, { upsert: true });
      if (uploadError) throw uploadError;

      const { data: urlData } = tonssbase.storage
        .from("avatars")
        .getPublicUrl(path);

      const { data: updated, error: dbError } = await tonssbase
        .from("profiles")
        .update({ avatar_url: urlData.publicUrl })
        .eq("id", userId)
        .select()
        .single();
      if (dbError) throw dbError;
      setProfile(updated as Profile);
      notify("Avatar mis à jour.");
    } catch (err) {
      notifyError(err, "Erreur lors de l'upload de l'avatar.");
    }
  }

  async function handleLutUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.name.toLowerCase().endsWith(".cube")) {
      notifyError(null, "Seuls les fichiers .cube sont acceptés.");
      return;
    }

    setUploadingLut(true);
    try {
      const tonssbase = createClient();
      const cleanFileName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
      const storagePath = `${userId}/${Date.now()}_${cleanFileName}`;

      const { error: uploadError } = await tonssbase.storage
        .from("luts")
        .upload(storagePath, file, {
          contentType: "text/plain",
          upsert: false,
        });
      if (uploadError) throw uploadError;

      const finalName =
        lutName.trim() || file.name.replace(/\.cube$/i, "");

      const { data, error: insertError } = await tonssbase
        .from("luts")
        .insert({
          user_id: userId,
          name: finalName,
          file_url: storagePath,
          intensity_default: lutIntensity,
          is_public: lutPublic,
        })
        .select()
        .single();

      if (insertError) throw insertError;
      setLuts((prev) => [data as LutRecord, ...prev]);
      setLutName("");
      notify(`LUT "${finalName}" uploadée et prête pour la sync Android.`);
    } catch (err) {
      notifyError(err, "Erreur lors de l'upload de la LUT.");
    } finally {
      setUploadingLut(false);
      e.target.value = "";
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
      notifyError(err, "Erreur lors de la suppression de la LUT.");
    }
  }

  function startEditPreset(p: PresetRecord) {
    setEditingPresetId(p.id);
    setPresetForm({
      name: p.name,
      resolution: p.resolution,
      fps: p.fps,
      codec: p.codec,
      bitrate: p.bitrate,
      iso: p.iso,
      shutter: p.shutter,
      wb_kelvin: p.wb_kelvin,
      wb_tint: p.wb_tint,
      lut_id: p.lut_id ?? "",
      show_grid: p.guides_enabled?.show_grid ?? false,
      focus_peaking: p.guides_enabled?.focus_peaking ?? false,
      zebra: p.guides_enabled?.zebra ?? false,
      histogram: p.guides_enabled?.histogram ?? true,
      frame_guide: p.guides_enabled?.frame_guide ?? "NONE",
    });
  }

  function resetPresetForm() {
    setEditingPresetId(null);
    setPresetForm({
      name: "",
      resolution: "4K",
      fps: 24,
      codec: "HEVC",
      bitrate: 100,
      iso: 400,
      shutter: 180,
      wb_kelvin: 5600,
      wb_tint: 0,
      lut_id: "",
      show_grid: false,
      focus_peaking: false,
      zebra: false,
      histogram: true,
      frame_guide: "NONE",
    });
  }

  async function handleSavePreset(e: React.FormEvent) {
    e.preventDefault();
    if (!presetForm.name.trim()) return;
    setSavingPreset(true);
    try {
      const tonssbase = createClient();
      const payload = {
        user_id: userId,
        name: presetForm.name.trim(),
        resolution: presetForm.resolution,
        fps: Number(presetForm.fps),
        codec: presetForm.codec,
        bitrate: Number(presetForm.bitrate),
        iso: Number(presetForm.iso),
        shutter: Number(presetForm.shutter),
        wb_kelvin: Number(presetForm.wb_kelvin),
        wb_tint: Number(presetForm.wb_tint),
        lut_id: presetForm.lut_id || null,
        audio_profile: { sample_rate_hz: 48000, channels: 2, gain_db: 0 },
        guides_enabled: {
          show_grid: presetForm.show_grid,
          frame_guide: presetForm.frame_guide,
          focus_peaking: presetForm.focus_peaking,
          zebra: presetForm.zebra,
          histogram: presetForm.histogram,
        },
      };

      if (editingPresetId) {
        const { data, error } = await tonssbase
          .from("presets")
          .update(payload)
          .eq("id", editingPresetId)
          .select()
          .single();
        if (error) throw error;
        setPresets((prev) =>
          prev.map((item) =>
            item.id === editingPresetId ? (data as PresetRecord) : item
          )
        );
        notify(`Preset "${payload.name}" mis à jour.`);
      } else {
        const { data, error } = await tonssbase
          .from("presets")
          .insert(payload)
          .select()
          .single();
        if (error) throw error;
        setPresets((prev) => [data as PresetRecord, ...prev]);
        notify(`Preset "${payload.name}" créé.`);
      }
      resetPresetForm();
    } catch (err) {
      notifyError(err, "Erreur lors de l'enregistrement du preset.");
    } finally {
      setSavingPreset(false);
    }
  }

  async function handleDeletePreset(id: string) {
    try {
      const tonssbase = createClient();
      const { error } = await tonssbase.from("presets").delete().eq("id", id);
      if (error) throw error;
      setPresets((prev) => prev.filter((p) => p.id !== id));
      if (editingPresetId === id) resetPresetForm();
      notify("Preset supprimé.");
    } catch (err) {
      notifyError(err, "Erreur lors de la suppression du preset.");
    }
  }

  function handleExportPresetJson(p: PresetRecord) {
    const androidJson = {
      id: p.id,
      name: p.name,
      isDefault: false,
      resolution: p.resolution,
      frameRate: p.fps,
      codec: p.codec,
      bitrateMbps: p.bitrate,
      iso: p.iso,
      shutterAngleDeg: p.shutter,
      wbAuto: false,
      wbKelvin: p.wb_kelvin,
      wbTint: p.wb_tint,
      audioSampleRateHz: p.audio_profile?.sample_rate_hz ?? 48000,
      audioChannels: p.audio_profile?.channels ?? 2,
      audioGainDb: p.audio_profile?.gain_db ?? 0,
      lutEnabled: Boolean(p.lut_id),
      selectedLutId: p.lut_id,
      lutIntensity: 1.0,
      showGrid: p.guides_enabled?.show_grid ?? false,
      frameGuide: p.guides_enabled?.frame_guide ?? "NONE",
      focusPeakingEnabled: p.guides_enabled?.focus_peaking ?? false,
      zebraEnabled: p.guides_enabled?.zebra ?? false,
      showHistogram: p.guides_enabled?.histogram ?? true,
    };

    const blob = new Blob([JSON.stringify(androidJson, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${p.name.replace(/[^a-zA-Z0-9_-]/g, "_")}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleSaveTools(e: React.FormEvent) {
    e.preventDefault();
    setSavingTools(true);
    try {
      const tonssbase = createClient();
      const rows = [
        {
          user_id: userId,
          tool_key: "focus_peaking",
          config: { enabled: focusPeakingEnabled, color: peakingColor },
        },
        {
          user_id: userId,
          tool_key: "zebra",
          config: { enabled: zebraEnabled, threshold: zebraThreshold },
        },
        {
          user_id: userId,
          tool_key: "histo",
          config: { enabled: histoEnabled },
        },
        {
          user_id: userId,
          tool_key: "grid",
          config: { enabled: gridEnabled },
        },
        {
          user_id: userId,
          tool_key: "frame_guide",
          config: { mode: frameGuide },
        },
      ];

      const { error } = await tonssbase
        .from("cloud_tools")
        .upsert(rows, { onConflict: "user_id,tool_key" });

      if (error) throw error;
      notify("Outils Cloud sauvegardés et prêts pour l'application Android.");
    } catch (err) {
      notifyError(err, "Erreur lors de la sauvegarde des outils.");
    } finally {
      setSavingTools(false);
    }
  }

  const tabs: { key: TabKey; label: string; icon: typeof User }[] = [
    { key: "presets", label: "Presets (.json)", icon: Sliders },
    { key: "luts", label: "LUTs (.cube)", icon: Palette },
    { key: "tools", label: "Outils Cloud", icon: Wrench },
    { key: "account", label: "Compte", icon: User },
  ];

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-[#323236] bg-[#1C1C1E] p-5">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-xl border border-[#323236] bg-[#0E0E0E]">
            {profile.avatar_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={profile.avatar_url}
                alt="Avatar"
                className="h-full w-full object-cover"
              />
            ) : (
              <Film className="h-6 w-6 text-[#FFD700]" />
            )}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold text-[#F5F5F7]">
                {profile.display_name || userEmail}
              </h1>
              <span className="rounded bg-[#FFD700]/15 px-2 py-0.5 font-mono-tech text-[10px] font-bold uppercase text-[#FFD700] border border-[#FFD700]/40">
                {profile.subscription_tier}
              </span>
            </div>
            <p className="font-mono-tech text-xs text-[#9A9AA0]">{userEmail}</p>
          </div>
        </div>

        <button
          onClick={handleSignOut}
          className="inline-flex items-center gap-2 rounded-xl border border-[#323236] bg-[#0E0E0E] px-4 py-2 text-xs font-semibold text-[#FF3B30] hover:border-[#FF3B30] transition-colors self-start sm:self-auto"
        >
          <LogOut className="h-4 w-4" />
          Déconnexion
        </button>
      </div>

      {/* Feedback Banner */}
      {statusMessage && (
        <div className="rounded-xl border border-[#30D158]/40 bg-[#30D158]/10 px-4 py-3 text-xs text-[#30D158]">
          {statusMessage}
        </div>
      )}
      {errorMessage && (
        <div className="rounded-xl border border-[#FF3B30]/40 bg-[#FF3B30]/10 px-4 py-3 text-xs text-[#FF3B30]">
          {errorMessage}
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#323236] pb-3">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-colors ${
                active
                  ? "bg-[#FFD700] text-[#0E0E0E]"
                  : "border border-[#323236] bg-[#1C1C1E] text-[#9A9AA0] hover:text-[#F5F5F7]"
              }`}
            >
              <Icon className="h-4 w-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* TAB: PRESETS */}
      {activeTab === "presets" && (
        <div className="grid gap-6 lg:grid-cols-5">
          <form
            onSubmit={handleSavePreset}
            className="lg:col-span-2 rounded-2xl border border-[#323236] bg-[#1C1C1E] p-6 space-y-4 h-fit"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold uppercase tracking-wider text-[#FFD700]">
                {editingPresetId ? "Modifier le Preset" : "Nouveau Preset"}
              </h2>
              {editingPresetId && (
                <button
                  type="button"
                  onClick={resetPresetForm}
                  className="text-xs text-[#9A9AA0] hover:text-[#F5F5F7]"
                >
                  Annuler
                </button>
              )}
            </div>

            <div>
              <label className="mb-1 block text-xs text-[#9A9AA0]">Nom</label>
              <input
                type="text"
                required
                value={presetForm.name}
                onChange={(e) =>
                  setPresetForm({ ...presetForm, name: e.target.value })
                }
                placeholder="Ciné Nuit 4K24"
                className="w-full rounded-xl border border-[#323236] bg-[#0E0E0E] px-3 py-2 text-sm text-[#F5F5F7] focus:border-[#FFD700] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs text-[#9A9AA0]">
                  Résolution
                </label>
                <select
                  value={presetForm.resolution}
                  onChange={(e) =>
                    setPresetForm({
                      ...presetForm,
                      resolution: e.target.value as PresetRecord["resolution"],
                    })
                  }
                  className="w-full rounded-xl border border-[#323236] bg-[#0E0E0E] px-3 py-2 text-sm text-[#F5F5F7]"
                >
                  <option value="480p">480p</option>
                  <option value="720p">720p</option>
                  <option value="1080p">1080p</option>
                  <option value="4K">4K UHD</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs text-[#9A9AA0]">FPS</label>
                <select
                  value={presetForm.fps}
                  onChange={(e) =>
                    setPresetForm({
                      ...presetForm,
                      fps: Number(e.target.value),
                    })
                  }
                  className="w-full rounded-xl border border-[#323236] bg-[#0E0E0E] px-3 py-2 text-sm text-[#F5F5F7]"
                >
                  {[24, 25, 30, 50, 60].map((f) => (
                    <option key={f} value={f}>
                      {f} fps
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs text-[#9A9AA0]">
                  Codec
                </label>
                <select
                  value={presetForm.codec}
                  onChange={(e) =>
                    setPresetForm({
                      ...presetForm,
                      codec: e.target.value as PresetRecord["codec"],
                    })
                  }
                  className="w-full rounded-xl border border-[#323236] bg-[#0E0E0E] px-3 py-2 text-sm text-[#F5F5F7]"
                >
                  <option value="HEVC">HEVC (H.265)</option>
                  <option value="H264">H.264</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs text-[#9A9AA0]">
                  Bitrate (Mbps)
                </label>
                <input
                  type="number"
                  min={5}
                  max={200}
                  value={presetForm.bitrate}
                  onChange={(e) =>
                    setPresetForm({
                      ...presetForm,
                      bitrate: Number(e.target.value),
                    })
                  }
                  className="w-full rounded-xl border border-[#323236] bg-[#0E0E0E] px-3 py-2 text-sm text-[#F5F5F7]"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="mb-1 block text-xs text-[#9A9AA0]">ISO</label>
                <input
                  type="number"
                  min={50}
                  max={12800}
                  value={presetForm.iso}
                  onChange={(e) =>
                    setPresetForm({
                      ...presetForm,
                      iso: Number(e.target.value),
                    })
                  }
                  className="w-full rounded-xl border border-[#323236] bg-[#0E0E0E] px-3 py-2 text-sm text-[#F5F5F7]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-[#9A9AA0]">
                  Shutter (°)
                </label>
                <input
                  type="number"
                  min={11}
                  max={360}
                  value={presetForm.shutter}
                  onChange={(e) =>
                    setPresetForm({
                      ...presetForm,
                      shutter: Number(e.target.value),
                    })
                  }
                  className="w-full rounded-xl border border-[#323236] bg-[#0E0E0E] px-3 py-2 text-sm text-[#F5F5F7]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-[#9A9AA0]">
                  WB (K)
                </label>
                <input
                  type="number"
                  min={2000}
                  max={10000}
                  step={100}
                  value={presetForm.wb_kelvin}
                  onChange={(e) =>
                    setPresetForm({
                      ...presetForm,
                      wb_kelvin: Number(e.target.value),
                    })
                  }
                  className="w-full rounded-xl border border-[#323236] bg-[#0E0E0E] px-3 py-2 text-sm text-[#F5F5F7]"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs text-[#9A9AA0]">
                LUT associée
              </label>
              <select
                value={presetForm.lut_id}
                onChange={(e) =>
                  setPresetForm({ ...presetForm, lut_id: e.target.value })
                }
                className="w-full rounded-xl border border-[#323236] bg-[#0E0E0E] px-3 py-2 text-sm text-[#F5F5F7]"
              >
                <option value="">Aucune LUT</option>
                {luts.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.name}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              disabled={savingPreset}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#FFD700] px-4 py-2.5 text-xs font-bold text-[#0E0E0E] hover:bg-[#FFD700]/90 disabled:opacity-50"
            >
              <Plus className="h-4 w-4" />
              {editingPresetId ? "Mettre à jour" : "Créer le Preset"}
            </button>
          </form>

          <div className="lg:col-span-3 space-y-3">
            {presets.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#323236] bg-[#1C1C1E]/40 p-10 text-center text-sm text-[#9A9AA0]">
                Aucun preset cloud pour l&apos;instant. Créez-en un à gauche ou
                synchronisez depuis l&apos;app Android.
              </div>
            ) : (
              presets.map((p) => (
                <div
                  key={p.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-[#323236] bg-[#1C1C1E] p-4"
                >
                  <div className="space-y-1">
                    <h3 className="font-bold text-[#F5F5F7]">{p.name}</h3>
                    <p className="font-mono-tech text-xs text-[#9A9AA0]">
                      {p.resolution} • {p.fps}fps • {p.codec} ({p.bitrate} Mbps)
                      • ISO {p.iso} • {p.shutter}° • {p.wb_kelvin}K
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => startEditPreset(p)}
                      className="rounded-lg border border-[#323236] bg-[#0E0E0E] px-3 py-1.5 text-xs font-semibold text-[#FFD700] hover:border-[#FFD700]"
                    >
                      Éditer
                    </button>
                    <button
                      onClick={() => handleExportPresetJson(p)}
                      title="Télécharger .json"
                      className="rounded-lg border border-[#323236] bg-[#0E0E0E] p-1.5 text-[#F5F5F7] hover:border-[#FFD700]"
                    >
                      <Download className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDeletePreset(p.id)}
                      title="Supprimer"
                      className="rounded-lg border border-[#323236] bg-[#0E0E0E] p-1.5 text-[#FF3B30] hover:border-[#FF3B30]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB: LUTS */}
      {activeTab === "luts" && (
        <div className="grid gap-6 lg:grid-cols-5">
          <div className="lg:col-span-2 rounded-2xl border border-[#323236] bg-[#1C1C1E] p-6 space-y-4 h-fit">
            <h2 className="text-sm font-bold uppercase tracking-wider text-[#FFD700]">
              Importer une LUT (.cube)
            </h2>
            <div>
              <label className="mb-1 block text-xs text-[#9A9AA0]">
                Nom personnalisé (optionnel)
              </label>
              <input
                type="text"
                value={lutName}
                onChange={(e) => setLutName(e.target.value)}
                placeholder="Kodak 2383 Warm"
                className="w-full rounded-xl border border-[#323236] bg-[#0E0E0E] px-3 py-2 text-sm text-[#F5F5F7]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs text-[#9A9AA0]">
                Intensité par défaut : {Math.round(lutIntensity * 100)}%
              </label>
              <input
                type="range"
                min={0.1}
                max={1.0}
                step={0.05}
                value={lutIntensity}
                onChange={(e) => setLutIntensity(Number(e.target.value))}
                className="w-full accent-[#FFD700]"
              />
            </div>

            <label className="flex items-center gap-2 text-xs text-[#9A9AA0]">
              <input
                type="checkbox"
                checked={lutPublic}
                onChange={(e) => setLutPublic(e.target.checked)}
                className="accent-[#FFD700]"
              />
              Rendre cette LUT publique
            </label>

            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#FFD700] px-4 py-3 text-xs font-bold text-[#0E0E0E] hover:bg-[#FFD700]/90">
              <Upload className="h-4 w-4" />
              {uploadingLut
                ? "Upload en cours..."
                : "Choisir un fichier .cube"}
              <input
                type="file"
                accept=".cube"
                onChange={handleLutUpload}
                disabled={uploadingLut}
                className="hidden"
              />
            </label>
          </div>

          <div className="lg:col-span-3 space-y-3">
            {luts.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#323236] bg-[#1C1C1E]/40 p-10 text-center text-sm text-[#9A9AA0]">
                Aucune LUT .cube uploadée.
              </div>
            ) : (
              luts.map((l) => (
                <div
                  key={l.id}
                  className="flex items-center justify-between gap-4 rounded-2xl border border-[#323236] bg-[#1C1C1E] p-4"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-[#F5F5F7]">{l.name}</h3>
                      {l.is_public && (
                        <span className="rounded bg-[#30D158]/15 px-1.5 py-0.5 font-mono-tech text-[10px] text-[#30D158]">
                          PUBLIC
                        </span>
                      )}
                    </div>
                    <p className="font-mono-tech text-xs text-[#9A9AA0]">
                      Intensité : {Math.round(l.intensity_default * 100)}% •{" "}
                      {l.file_url}
                    </p>
                  </div>
                  <button
                    onClick={() => handleDeleteLut(l)}
                    className="rounded-lg border border-[#323236] bg-[#0E0E0E] p-2 text-[#FF3B30] hover:border-[#FF3B30]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB: CLOUD TOOLS */}
      {activeTab === "tools" && (
        <form
          onSubmit={handleSaveTools}
          className="rounded-2xl border border-[#323236] bg-[#1C1C1E] p-6 space-y-6 max-w-2xl"
        >
          <h2 className="text-sm font-bold uppercase tracking-wider text-[#FFD700]">
            Configuration des Outils Cloud (Sync Android)
          </h2>

          <div className="space-y-4">
            <div className="flex items-center justify-between rounded-xl border border-[#323236] bg-[#0E0E0E] p-4">
              <div>
                <p className="text-sm font-semibold">Focus Peaking</p>
                <p className="text-xs text-[#9A9AA0]">
                  Surlignage des contours nets en temps réel
                </p>
              </div>
              <div className="flex items-center gap-3">
                <select
                  value={peakingColor}
                  onChange={(e) => setPeakingColor(e.target.value)}
                  className="rounded-lg border border-[#323236] bg-[#1C1C1E] px-2.5 py-1 text-xs"
                >
                  <option value="GOLD">OR</option>
                  <option value="GREEN">VERT</option>
                  <option value="RED">ROUGE</option>
                </select>
                <input
                  type="checkbox"
                  checked={focusPeakingEnabled}
                  onChange={(e) => setFocusPeakingEnabled(e.target.checked)}
                  className="h-4 w-4 accent-[#FFD700]"
                />
              </div>
            </div>

            <div className="flex items-center justify-between rounded-xl border border-[#323236] bg-[#0E0E0E] p-4">
              <div>
                <p className="text-sm font-semibold">Zebra (Surexposition)</p>
                <p className="text-xs text-[#9A9AA0]">
                  Seuil d&apos;alerte : {Math.round(zebraThreshold * 100)}% IRE
                </p>
              </div>
              <div className="flex items-center gap-3">
                <input
                  type="number"
                  min={0.7}
                  max={1.0}
                  step={0.05}
                  value={zebraThreshold}
                  onChange={(e) => setZebraThreshold(Number(e.target.value))}
                  className="w-20 rounded-lg border border-[#323236] bg-[#1C1C1E] px-2 py-1 text-xs"
                />
                <input
                  type="checkbox"
                  checked={zebraEnabled}
                  onChange={(e) => setZebraEnabled(e.target.checked)}
                  className="h-4 w-4 accent-[#FFD700]"
                />
              </div>
            </div>

            <div className="flex items-center justify-between rounded-xl border border-[#323236] bg-[#0E0E0E] p-4">
              <div>
                <p className="text-sm font-semibold">Histogramme Luma</p>
                <p className="text-xs text-[#9A9AA0]">
                  Afficher l&apos;histogramme dans le HUD
                </p>
              </div>
              <input
                type="checkbox"
                checked={histoEnabled}
                onChange={(e) => setHistoEnabled(e.target.checked)}
                className="h-4 w-4 accent-[#FFD700]"
              />
            </div>

            <div className="flex items-center justify-between rounded-xl border border-[#323236] bg-[#0E0E0E] p-4">
              <div>
                <p className="text-sm font-semibold">Grille des Tiers</p>
                <p className="text-xs text-[#9A9AA0]">
                  Repères de composition 3×3
                </p>
              </div>
              <input
                type="checkbox"
                checked={gridEnabled}
                onChange={(e) => setGridEnabled(e.target.checked)}
                className="h-4 w-4 accent-[#FFD700]"
              />
            </div>

            <div className="flex items-center justify-between rounded-xl border border-[#323236] bg-[#0E0E0E] p-4">
              <div>
                <p className="text-sm font-semibold">Guides de Cadrage</p>
                <p className="text-xs text-[#9A9AA0]">
                  Ratio cinéma superposé au viseur
                </p>
              </div>
              <select
                value={frameGuide}
                onChange={(e) => setFrameGuide(e.target.value)}
                className="rounded-lg border border-[#323236] bg-[#1C1C1E] px-3 py-1.5 text-xs"
              >
                <option value="NONE">OFF</option>
                <option value="RATIO_16_9">16:9</option>
                <option value="CINEMASCOPE_2_39">2.39:1</option>
                <option value="VERTICAL_9_16">9:16</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={savingTools}
            className="inline-flex items-center gap-2 rounded-xl bg-[#FFD700] px-5 py-2.5 text-xs font-bold text-[#0E0E0E] hover:bg-[#FFD700]/90 disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            {savingTools ? "Sauvegarde..." : "Enregistrer les Outils Cloud"}
          </button>
        </form>
      )}

      {/* TAB: ACCOUNT */}
      {activeTab === "account" && (
        <form
          onSubmit={handleSaveProfile}
          className="rounded-2xl border border-[#323236] bg-[#1C1C1E] p-6 space-y-4 max-w-lg"
        >
          <h2 className="text-sm font-bold uppercase tracking-wider text-[#FFD700]">
            Gestion du Compte
          </h2>

          <div>
            <label className="mb-1 block text-xs text-[#9A9AA0]">Email</label>
            <input
              type="text"
              disabled
              value={userEmail}
              className="w-full rounded-xl border border-[#323236] bg-[#0E0E0E]/60 px-3 py-2 text-sm text-[#9A9AA0]"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs text-[#9A9AA0]">
              Nom d&apos;affichage
            </label>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full rounded-xl border border-[#323236] bg-[#0E0E0E] px-3 py-2 text-sm text-[#F5F5F7]"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs text-[#9A9AA0]">
              Photo de profil (Bucket avatars)
            </label>
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handleAvatarUpload}
              className="block w-full text-xs text-[#9A9AA0] file:mr-4 file:rounded-lg file:border-0 file:bg-[#28282B] file:px-3 file:py-2 file:text-xs file:font-semibold file:text-[#F5F5F7]"
            />
          </div>

          <button
            type="submit"
            disabled={savingProfile}
            className="inline-flex items-center gap-2 rounded-xl bg-[#FFD700] px-5 py-2.5 text-xs font-bold text-[#0E0E0E] hover:bg-[#FFD700]/90 disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            {savingProfile ? "Enregistrement..." : "Mettre à jour le profil"}
          </button>
        </form>
      )}
    </main>
  );
}
