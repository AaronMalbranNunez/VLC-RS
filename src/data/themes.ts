import { ThemeId, ThemePalette } from '../types/media';

export const THEME_PALETTES: Record<ThemeId, ThemePalette> = {
  'vlc-orange': {
    id: 'vlc-orange',
    name: 'Carbón & Naranja VLC',
    shortName: 'Naranja VLC',
    tag: 'Clásico Pro',
    description:
      'Paleta original del reproductor de escritorio con base carbón neutra y acento naranja icónico.',
    bg: '#14161A',
    surface: '#181A1F',
    surfaceVariant: '#1A1C20',
    surfaceHigh: '#2F3035',
    border: '#2F3035',
    borderStrong: '#45474B',
    accent: '#FF8800',
    accentHover: '#DD7500',
    accentSoft: '#FFB781',
    accentTint: 'rgba(255, 136, 0, 0.14)',
    accentBorder: 'rgba(255, 136, 0, 0.45)',
    onAccent: '#14161A',
    text: '#E2E2E8',
    textMuted: '#AAABB0',
    glow: 'rgba(255, 136, 0, 0.14)',
    swatches: ['#14161A', '#181A1F', '#FF8800', '#FFB781'],
  },
  'obsidian-cyan': {
    id: 'obsidian-cyan',
    name: 'Obsidiana & Cian Estudio',
    shortName: 'Obsidiana & Cian',
    tag: 'Cine / HDR',
    description:
      'Inspirada en suites de etalonaje y monitores OLED de referencia; máxima legibilidad sin fatiga visual.',
    bg: '#0E1417',
    surface: '#1A2123',
    surfaceVariant: '#151B1D',
    surfaceHigh: '#242D30',
    border: '#2F3639',
    borderStrong: '#3C494E',
    accent: '#00D2FF',
    accentHover: '#00B4DB',
    accentSoft: '#A5E7FF',
    accentTint: 'rgba(0, 210, 255, 0.14)',
    accentBorder: 'rgba(0, 210, 255, 0.45)',
    onAccent: '#003543',
    text: '#DDE3E7',
    textMuted: '#BBC9CF',
    glow: 'rgba(0, 210, 255, 0.15)',
    swatches: ['#0E1417', '#1A2123', '#00D2FF', '#A5E7FF'],
  },
  'rust-terracotta': {
    id: 'rust-terracotta',
    name: 'Óxido Rust & Terracota',
    shortName: 'Óxido Rust',
    tag: 'Rust Nativo',
    description:
      'Tonos cálidos de óxido y cobre más sobrios que el naranja neón, alineados con el ecosistema Rust.',
    bg: '#1C100D',
    surface: '#2A1D18',
    surfaceVariant: '#231712',
    surfaceHigh: '#362721',
    border: '#40312D',
    borderStrong: '#59413A',
    accent: '#F06536',
    accentHover: '#D85428',
    accentSoft: '#FFB59D',
    accentTint: 'rgba(240, 101, 54, 0.16)',
    accentBorder: 'rgba(240, 101, 54, 0.48)',
    onAccent: '#3C0C00',
    text: '#F6DDD6',
    textMuted: '#E1BFB5',
    glow: 'rgba(240, 101, 54, 0.16)',
    swatches: ['#1C100D', '#2A1D18', '#F06536', '#FFB59D'],
  },
  'graphite-emerald': {
    id: 'graphite-emerald',
    name: 'Grafito & Esmeralda Pro',
    shortName: 'Grafito & Esmeralda',
    tag: 'Audio / Vulkan',
    description:
      'Estética de consola de masterización e ingeniería de audio; limpia, técnica y de alto contraste.',
    bg: '#0E1511',
    surface: '#1A211D',
    surfaceVariant: '#141B17',
    surfaceHigh: '#242E28',
    border: '#2F3632',
    borderStrong: '#3C4A42',
    accent: '#10B981',
    accentHover: '#0EA572',
    accentSoft: '#4EDEA3',
    accentTint: 'rgba(16, 185, 129, 0.14)',
    accentBorder: 'rgba(16, 185, 129, 0.45)',
    onAccent: '#003824',
    text: '#DDE4DD',
    textMuted: '#BBCABF',
    glow: 'rgba(16, 185, 129, 0.14)',
    swatches: ['#0E1511', '#1A211D', '#10B981', '#4EDEA3'],
  },
  'phonk-cyberpunk': {
    id: 'phonk-cyberpunk',
    name: 'Morado Phonk Cyberpunk',
    shortName: 'Phonk Morado',
    tag: 'Cyberpunk / Phonk',
    description:
      'Estética nocturna cyberpunk y phonk con violeta neón eléctrico sobre fondo púrpura abisal.',
    bg: '#110B19',
    surface: '#191224',
    surfaceVariant: '#150E1E',
    surfaceHigh: '#2A1E3D',
    border: '#322347',
    borderStrong: '#4B356B',
    accent: '#B84DFF',
    accentHover: '#9E33E6',
    accentSoft: '#DFB3FF',
    accentTint: 'rgba(184, 77, 255, 0.16)',
    accentBorder: 'rgba(184, 77, 255, 0.5)',
    onAccent: '#150424',
    text: '#EDE4F7',
    textMuted: '#C4B3D9',
    glow: 'rgba(184, 77, 255, 0.22)',
    swatches: ['#110B19', '#191224', '#B84DFF', '#DFB3FF'],
  },
};

export const INSTALLER_THEME_IDS: ThemeId[] = [
  'obsidian-cyan',
  'rust-terracotta',
  'graphite-emerald',
  'phonk-cyberpunk',
];

export const ALL_THEME_IDS: ThemeId[] = [
  'vlc-orange',
  'obsidian-cyan',
  'rust-terracotta',
  'graphite-emerald',
  'phonk-cyberpunk',
];

export function applyThemeToDocument(themeId: ThemeId) {
  const t = THEME_PALETTES[themeId];
  const root = document.documentElement;
  root.style.setProperty('--vlc-bg', t.bg);
  root.style.setProperty('--vlc-surface', t.surface);
  root.style.setProperty('--vlc-surface-variant', t.surfaceVariant);
  root.style.setProperty('--vlc-surface-high', t.surfaceHigh);
  root.style.setProperty('--vlc-accent', t.accent);
  root.style.setProperty('--vlc-accent-soft', t.accentSoft);
  root.style.setProperty('--vlc-accent-hover', t.accentHover);
  root.style.setProperty('--vlc-accent-tint', t.accentTint);
  root.style.setProperty('--vlc-accent-border', t.accentBorder);
  root.style.setProperty('--vlc-on-accent', t.onAccent);
  root.style.setProperty('--vlc-text', t.text);
  root.style.setProperty('--vlc-text-muted', t.textMuted);
  root.style.setProperty('--vlc-outline', 'rgba(255, 255, 255, 0.13)');
  root.style.setProperty('--vlc-outline-variant', 'rgba(255, 255, 255, 0.055)');
  root.style.setProperty('--vlc-glow', t.glow);
}
