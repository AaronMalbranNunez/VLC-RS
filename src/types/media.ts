export type AppView = 'player' | 'library' | 'installer' | 'palettes';

export type ThemeId =
  | 'vlc-orange'
  | 'obsidian-cyan'
  | 'rust-terracotta'
  | 'graphite-emerald'
  | 'phonk-cyberpunk';

export interface ThemePalette {
  id: ThemeId;
  name: string;
  shortName: string;
  tag: string;
  description: string;
  bg: string;
  surface: string;
  surfaceVariant: string;
  surfaceHigh: string;
  border: string;
  borderStrong: string;
  accent: string;
  accentHover: string;
  accentSoft: string;
  accentTint: string;
  accentBorder: string;
  onAccent: string;
  text: string;
  textMuted: string;
  glow: string;
  swatches: [string, string, string, string];
}

export type MediaCategory = 'video4k' | 'audio' | 'stream';

export type CodecFilter = 'all' | 'hevc' | 'prores' | 'flac' | 'vp9';

export interface SubtitleLine {
  startPct: number;
  endPct: number;
  text: string;
}

export interface MediaTrack {
  id: string;
  title: string;
  durationSec: number;
  durationLabel: string;
  sizeLabel: string;
  codecTag: string;
  codecGroup: Exclude<CodecFilter, 'all'>;
  category: MediaCategory;
  resolution: string;
  audioSpec: string;
  decoder: string;
  thumbnail: string;
  isLocal?: boolean;
  localUrl?: string;
  localMime?: string;
  isAudioOnly?: boolean;
  subtitles?: SubtitleLine[];
}

export interface Playlist {
  id: string;
  name: string;
  icon: 'queue' | 'palette' | 'disc' | 'globe' | 'folder';
  trackIds: string[];
}

export interface VideoFxSettings {
  brightness: number;
  contrast: number;
  saturation: number;
  gamma: number;
  aspectRatio: '16:9' | '21:9' | '4:3' | 'origin';
  rotation: 0 | 90 | 180 | 270;
  flipH: boolean;
  flipV: boolean;
}

export type EqPresetId = 'flat' | 'rock' | 'pop' | 'jazz' | 'bass' | 'vocal' | 'custom';

export interface SubtitleSettings {
  enabled: boolean;
  fontSize: number;
  delaySec: number;
}
