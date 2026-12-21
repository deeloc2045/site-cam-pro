export interface Profile {
  id: string;
  email: string;
  display_name: string | null;
  avatar_url: string | null;
  subscription_tier: "free" | "pro";
  created_at: string;
}

export interface LutRecord {
  id: string;
  user_id: string;
  name: string;
  file_url: string;
  intensity_default: number;
  is_public: boolean;
  created_at: string;
}

export interface AudioProfile {
  sample_rate_hz: number;
  channels: number;
  gain_db: number;
}

export interface GuidesEnabled {
  show_grid: boolean;
  frame_guide: "NONE" | "RATIO_16_9" | "CINEMASCOPE_2_39" | "VERTICAL_9_16";
  focus_peaking: boolean;
  zebra: boolean;
  histogram: boolean;
}

export interface PresetRecord {
  id: string;
  user_id: string;
  name: string;
  resolution: "480p" | "720p" | "1080p" | "4K";
  fps: number;
  codec: "H264" | "HEVC";
  bitrate: number;
  iso: number;
  shutter: number;
  wb_kelvin: number;
  wb_tint: number;
  lut_id: string | null;
  audio_profile: AudioProfile;
  guides_enabled: GuidesEnabled;
  updated_at: string;
}

export interface CloudToolRecord {
  id: string;
  user_id: string;
  tool_key: "focus_peaking" | "zebra" | "histo" | "grid" | "frame_guide" | string;
  config: Record<string, unknown>;
  updated_at: string;
}
