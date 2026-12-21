import Link from "next/link";
import {
  Camera,
  Cloud,
  Download,
  Film,
  Mic,
  Palette,
  Sliders,
  Smartphone,
  Sparkles,
  CheckCircle2,
  ArrowRight,
} from "lucide-react";

const FEATURES = [
  {
    icon: Film,
    badge: "4K 60FPS • 10-BIT",
    title: "Capture Cinéma Manuelle",
    description:
      "Contrôle complet Camera2 API : ISO, Shutter Angle 180°, Balance des Blancs Kelvin/Tint, Focus Peaking, Zebra et Histogramme temps réel.",
  },
  {
    icon: Mic,
    badge: "USB-C / JACK / 48KHZ",
    title: "Audio Pro & VU-Mètre Stéréo",
    description:
      "Routage natif vers vos micros externes USB-C ou Jack 3.5mm avec gain réglable, monitoring stéréo et VU-mètre de précision dBFS.",
  },
  {
    icon: Palette,
    badge: "OPENGL ES • .CUBE",
    title: "LUTs .cube en Temps Réel",
    description:
      "Chargez vos LUTs 3D (.cube) en mode Monitoring seul ou Burn-in directement gravé dans le flux vidéo avec intensité ajustable.",
  },
  {
    icon: Cloud,
    badge: "TONSSBASE CLOUD SYNC",
    title: "Presets & Outils Synchronisés",
    description:
      "Préparez vos presets (.json), vos LUTs .cube et vos outils d'aide au cadrage sur le web. Retrouvez-les instantanément sur le tournage.",
  },
];

export default function HomePage() {
  return (
    <main className="overflow-x-hidden">
      {/* HERO SECTION */}
      <section className="relative border-b border-[#323236] bg-[#0E0E0E] py-16 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#323236] bg-[#1C1C1E] px-3 py-1 text-xs">
                <span className="h-2 w-2 rounded-full bg-[#FF3B30] animate-pulse" />
                <span className="font-mono-tech font-semibold text-[#FFD700]">
                  TONSS CAM PRO v1.0
                </span>
                <span className="text-[#9A9AA0]">• Android & Cloud</span>
              </div>

              <h1 className="text-4xl font-extrabold tracking-tight text-[#F5F5F7] sm:text-5xl lg:text-6xl">
                Votre Android.{" "}
                <span className="text-[#FFD700]">Caméra Cinéma.</span>
              </h1>

              <p className="max-w-xl text-base leading-relaxed text-[#9A9AA0] sm:text-lg">
                Filmez en <strong className="text-[#F5F5F7]">4K 60fps HEVC/H.264</strong> avec
                exposition manuelle, LUTs <code className="text-[#FFD700]">.cube</code> temps réel,
                micro externe USB-C et synchronisation cloud de vos presets de tournage.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <a
                  href="#download"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#FFD700] px-6 py-3.5 text-sm font-bold text-[#0E0E0E] shadow-lg shadow-[#FFD700]/10 hover:bg-[#FFD700]/90 transition-all"
                >
                  <Download className="h-4 w-4" />
                  Télécharger l&apos;APK Android
                </a>
                <Link
                  href="/register"
                  className="inline-flex items-center gap-2 rounded-xl border border-[#323236] bg-[#1C1C1E] px-6 py-3.5 text-sm font-semibold text-[#F5F5F7] hover:border-[#FFD700] transition-all"
                >
                  Créer un compte Cloud
                  <ArrowRight className="h-4 w-4 text-[#FFD700]" />
                </Link>
              </div>

              <div className="flex flex-wrap items-center gap-6 pt-4 text-xs text-[#9A9AA0] font-mono-tech">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-[#30D158]" /> Android 8.0+ (API 26)
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-[#30D158]" /> Camera2 Full Manual
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-[#30D158]" /> Sync Web ↔ Mobile
                </span>
              </div>
            </div>

            {/* VIEWFINDER MOCKUP */}
            <div className="relative rounded-2xl border border-[#323236] bg-[#1C1C1E] p-4 shadow-2xl">
              <div className="relative aspect-video overflow-hidden rounded-xl border border-[#323236] bg-[#0E0E0E] p-4 flex flex-col justify-between">
                {/* Top HUD */}
                <div className="flex items-center justify-between font-mono-tech text-[11px]">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded bg-[#FF3B30] px-2 py-0.5 font-bold text-white">
                      <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse" />
                      REC 00:04:18
                    </span>
                    <span className="rounded border border-[#323236] bg-[#1C1C1E] px-2 py-0.5 text-[#FFD700]">
                      4K • 24FPS • HEVC
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-[#9A9AA0]">
                    <span className="rounded border border-[#323236] bg-[#1C1C1E] px-2 py-0.5 text-[#30D158]">
                      USB-C MIC
                    </span>
                    <span className="rounded border border-[#323236] bg-[#1C1C1E] px-2 py-0.5">
                      BAT 88%
                    </span>
                  </div>
                </div>

                {/* Center Frame Guides */}
                <div className="relative my-3 flex-1 rounded border border-dashed border-[#FFD700]/30 flex items-center justify-center">
                  <div className="text-center space-y-1">
                    <Camera className="mx-auto h-8 w-8 text-[#FFD700]/80" />
                    <p className="font-mono-tech text-xs text-[#9A9AA0]">
                      CINEMASCOPE 2.39:1 • LUT: KODAK_2383.CUBE
                    </p>
                  </div>
                  {/* Corner reticles */}
                  <span className="absolute top-0 left-0 h-3 w-3 border-t-2 border-l-2 border-[#FFD700]" />
                  <span className="absolute top-0 right-0 h-3 w-3 border-t-2 border-r-2 border-[#FFD700]" />
                  <span className="absolute bottom-0 left-0 h-3 w-3 border-b-2 border-l-2 border-[#FFD700]" />
                  <span className="absolute bottom-0 right-0 h-3 w-3 border-b-2 border-r-2 border-[#FFD700]" />
                </div>

                {/* Bottom Manual Telemetry */}
                <div className="grid grid-cols-4 gap-2 font-mono-tech text-[11px]">
                  <div className="rounded border border-[#323236] bg-[#1C1C1E] px-2.5 py-1.5 text-center">
                    <div className="text-[9px] text-[#9A9AA0]">ISO</div>
                    <div className="font-bold text-[#FFD700]">400</div>
                  </div>
                  <div className="rounded border border-[#323236] bg-[#1C1C1E] px-2.5 py-1.5 text-center">
                    <div className="text-[9px] text-[#9A9AA0]">SHUTTER</div>
                    <div className="font-bold text-[#F5F5F7]">180°</div>
                  </div>
                  <div className="rounded border border-[#323236] bg-[#1C1C1E] px-2.5 py-1.5 text-center">
                    <div className="text-[9px] text-[#9A9AA0]">WB</div>
                    <div className="font-bold text-[#F5F5F7]">5600K</div>
                  </div>
                  <div className="rounded border border-[#323236] bg-[#1C1C1E] px-2.5 py-1.5 text-center">
                    <div className="text-[9px] text-[#9A9AA0]">BITRATE</div>
                    <div className="font-bold text-[#30D158]">100 Mbps</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURES SECTION */}
      <section id="features" className="border-b border-[#323236] py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mb-12 max-w-2xl space-y-3">
            <span className="font-mono-tech text-xs font-bold uppercase tracking-widest text-[#FFD700]">
              Outils de Production
            </span>
            <h2 className="text-3xl font-bold text-[#F5F5F7] sm:text-4xl">
              Pensé pour les créateurs exigeants
            </h2>
            <p className="text-[#9A9AA0]">
              Chaque paramètre est accessible sans latence, avec la même ergonomie sombre cinéma sur mobile et sur votre navigateur.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            {FEATURES.map((feat) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.title}
                  className="rounded-2xl border border-[#323236] bg-[#1C1C1E] p-6 hover:border-[#FFD700]/60 transition-colors"
                >
                  <div className="mb-4 flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#323236] bg-[#0E0E0E]">
                      <Icon className="h-5 w-5 text-[#FFD700]" />
                    </div>
                    <span className="font-mono-tech text-[10px] font-semibold tracking-wider text-[#FFD700] rounded border border-[#FFD700]/30 bg-[#FFD700]/10 px-2.5 py-1">
                      {feat.badge}
                    </span>
                  </div>
                  <h3 className="mb-2 text-lg font-bold text-[#F5F5F7]">{feat.title}</h3>
                  <p className="text-sm leading-relaxed text-[#9A9AA0]">{feat.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CLOUD SYNC SECTION */}
      <section id="cloud-sync" className="border-b border-[#323236] bg-[#1C1C1E]/40 py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid items-center gap-10 lg:grid-cols-3">
            <div className="lg:col-span-2 space-y-4">
              <span className="inline-flex items-center gap-1.5 font-mono-tech text-xs font-bold uppercase tracking-widest text-[#FFD700]">
                <Sparkles className="h-3.5 w-3.5" /> Synchronisation Bidirectionnelle
              </span>
              <h2 className="text-3xl font-bold text-[#F5F5F7]">
                Un seul compte. Site Web + App Android.
              </h2>
              <p className="text-[#9A9AA0] leading-relaxed">
                Uploadez vos fichiers <code className="text-[#FFD700]">.cube</code>, configurez vos
                presets de tournage (<code className="text-[#F5F5F7]">4K / 24fps / HEVC / ISO / WB</code>)
                et activez vos outils de monitoring depuis votre espace web. Ouvrez ensuite{" "}
                <strong className="text-[#F5F5F7]">Tonss Cam Pro</strong> sur Android, appuyez sur{" "}
                <strong className="text-[#FFD700]">Connexion</strong> dans les Réglages et tout se synchronise.
              </p>
            </div>
            <div className="rounded-2xl border border-[#323236] bg-[#1C1C1E] p-6 space-y-4">
              <div className="flex items-center gap-3 text-sm font-semibold">
                <Sliders className="h-5 w-5 text-[#FFD700]" />
                <span>Workflow Cloud Sync</span>
              </div>
              <ul className="space-y-2.5 text-xs text-[#9A9AA0] font-mono-tech">
                <li className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#FFD700]" />
                  1. Créez votre compte sur le site
                </li>
                <li className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#FFD700]" />
                  2. Importez vos LUTs .cube & Presets
                </li>
                <li className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#FFD700]" />
                  3. Connectez-vous dans l&apos;app Android
                </li>
              </ul>
              <Link
                href="/dashboard"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#FFD700] px-4 py-2.5 text-xs font-bold text-[#0E0E0E] hover:bg-[#FFD700]/90 transition-colors"
              >
                Ouvrir le Dashboard Cloud
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* DOWNLOAD APK SECTION */}
      <section id="download" className="py-16 sm:py-24">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <div className="rounded-2xl border border-[#FFD700]/40 bg-[#1C1C1E] p-8 sm:p-10 text-center space-y-6">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-[#323236] bg-[#0E0E0E]">
              <Smartphone className="h-7 w-7 text-[#FFD700]" />
            </div>
            <div className="space-y-2">
              <h2 className="text-2xl font-bold text-[#F5F5F7] sm:text-3xl">
                Télécharger Tonss Cam Pro (APK Android)
              </h2>
              <p className="text-sm text-[#9A9AA0] max-w-lg mx-auto">
                Version 1.0.0 — Compatible Android 8.0+ (API 26 à 35). Inclut le moteur Camera2 manuel,
                le rendu OpenGL LUT 3D et la synchronisation TonssBase.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <a
                href="/downloads/tonss-cam-pro-v1.0.0.apk"
                download
                className="inline-flex items-center gap-2 rounded-xl bg-[#FFD700] px-7 py-3.5 text-sm font-bold text-[#0E0E0E] hover:bg-[#FFD700]/90 transition-colors"
              >
                <Download className="h-4 w-4" />
                Télécharger tonss-cam-pro-v1.0.0.apk
              </a>
              <Link
                href="/login"
                className="inline-flex items-center gap-2 rounded-xl border border-[#323236] bg-[#0E0E0E] px-6 py-3.5 text-sm font-semibold text-[#F5F5F7] hover:border-[#FFD700] transition-colors"
              >
                Se connecter au Cloud
              </Link>
            </div>

            <p className="font-mono-tech text-[11px] text-[#9A9AA0]">
              Package : com.tonss.campro • Placez le build release APK dans{" "}
              <code className="text-[#F5F5F7]">public/downloads/tonss-cam-pro-v1.0.0.apk</code>
            </p>
          </div>
        </div>
      </section>

      <footer className="border-t border-[#323236] py-8 text-center text-xs text-[#9A9AA0]">
        <div className="mx-auto max-w-6xl px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <span className="font-mono-tech text-[#F5F5F7]">
            TONSS CAM PRO © {new Date().getFullYear()}
          </span>
          <span>Synchronisation propulsée par TonssBase (PostgreSQL + Auth + Storage)</span>
        </div>
      </footer>
    </main>
  );
}
