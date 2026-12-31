import { EqPresetId, MediaTrack, Playlist, VideoFxSettings } from '../types/media';
import neotokyoImg from '../assets/images/video_frame_neotokyo_1798679769194.jpg';
import bladerunnerImg from '../assets/images/thumb_bladerunner_grade_1798679769019.jpg';
import synthwaveImg from '../assets/images/thumb_synthwave_tokyo_1798679770885.jpg';
import duneImg from '../assets/images/thumb_dune_imax_1798679769524.jpg';
import akiraImg from '../assets/images/thumb_akira_remaster_1798679769996.jpg';
import orbitalImg from '../assets/images/thumb_orbital_timelapse_1798679771353.jpg';

export const EQ_FREQUENCIES = [
  '60',
  '170',
  '310',
  '600',
  '1k',
  '3k',
  '6k',
  '12k',
  '14k',
  '16k',
] as const;

export const EQ_HZ_VALUES = [60, 170, 310, 600, 1000, 3000, 6000, 12000, 14000, 16000];

export const EQ_PRESETS: Record<
  Exclude<EqPresetId, 'custom'>,
  { label: string; values: number[] }
> = {
  flat: { label: 'Plano', values: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  rock: { label: 'Rock', values: [4, 3, 0, -2, -1, 2, 4, 5, 4, 3] },
  pop: { label: 'Pop', values: [-1, 2, 4, 4, 2, 0, -1, -1, 2, 3] },
  jazz: { label: 'Jazz', values: [3, 2, 1, 2, -2, -2, 0, 2, 3, 4] },
  bass: { label: 'Graves', values: [8, 6, 4, 2, 0, 0, 0, 0, 0, 0] },
  vocal: { label: 'Voz', values: [-3, -2, 0, 3, 5, 5, 3, 1, 0, -1] },
};

export const DEFAULT_VIDEO_FX: VideoFxSettings = {
  brightness: 100,
  contrast: 100,
  saturation: 100,
  gamma: 100,
  aspectRatio: '16:9',
  rotation: 0,
  flipH: false,
  flipV: false,
};

export const INITIAL_TRACKS: MediaTrack[] = [
  {
    id: 'track-neotokyo',
    title: 'NeoTokyo_2088_HDR_DirectorCut.mkv',
    durationSec: 2 * 3600 + 14 * 60 + 8,
    durationLabel: '02:14:08',
    sizeLabel: '42.8 GB',
    codecTag: '4K HEVC',
    codecGroup: 'hevc',
    category: 'video4k',
    resolution: 'H.265 / HEVC 10-bit · 3840x2160',
    audioSpec: 'DTS-HD MA 5.1 · 48.0 kHz',
    decoder: 'Vulkan Video · Zero-Copy',
    thumbnail: neotokyoImg,
    subtitles: [
      {
        startPct: 0,
        endPct: 33,
        text: 'Sector 7 despejado. Mantenemos velocidad constante hacia el viaducto.',
      },
      {
        startPct: 33,
        endPct: 68,
        text: 'Los sensores de la autopista están apagados — quédate bajo las luces de sodio.',
      },
      {
        startPct: 68,
        endPct: 100,
        text: 'La lluvia ocultará la señal térmica hasta cruzar el puente sur.',
      },
    ],
  },
  {
    id: 'track-bladerunner',
    title: 'Blade_Runner_2049_ColorGrade.mov',
    durationSec: 42 * 60 + 19,
    durationLabel: '00:42:19',
    sizeLabel: '68.4 GB',
    codecTag: 'ProRes 422',
    codecGroup: 'prores',
    category: 'video4k',
    resolution: 'Apple ProRes 422 HQ · 3840x2160 · 23.976 fps',
    audioSpec: 'PCM 24-bit · 48.0 kHz Estéreo',
    decoder: 'FFmpeg 7.1 · LUT Rec.2020',
    thumbnail: bladerunnerImg,
    subtitles: [
      {
        startPct: 0,
        endPct: 50,
        text: 'Referencia de etalonaje: exposición cálida en altas luces con sombras neutras.',
      },
      {
        startPct: 50,
        endPct: 100,
        text: 'Comparativa directa ACEScct frente a curva de salida PQ 1000 nits.',
      },
    ],
  },
  {
    id: 'track-synthwave',
    title: 'Synthwave_Live_Tokyo_Dome.flac',
    durationSec: 1 * 3600 + 8 * 60 + 45,
    durationLabel: '01:08:45',
    sizeLabel: '2.1 GB',
    codecTag: 'FLAC 24-bit',
    codecGroup: 'flac',
    category: 'audio',
    resolution: 'Audio sin pérdida · Portada 16:9',
    audioSpec: 'FLAC 24-bit · 96.0 kHz Estéreo',
    decoder: 'Motor DSP Rust · 32-bit Float',
    thumbnail: synthwaveImg,
    isAudioOnly: true,
    subtitles: [
      {
        startPct: 0,
        endPct: 100,
        text: '♪ Grabación directa de consola analógica — Tokyo Dome (Live Master) ♪',
      },
    ],
  },
  {
    id: 'track-dune',
    title: 'Dune_Pt2_IMAX_Master_ProRes.mp4',
    durationSec: 4 * 60 + 12,
    durationLabel: '00:04:12',
    sizeLabel: '14.2 GB',
    codecTag: 'IMAX 1.43:1',
    codecGroup: 'prores',
    category: 'video4k',
    resolution: 'ProRes 4444 XQ · 4096x2864',
    audioSpec: 'Dolby Atmos TrueHD · 48.0 kHz',
    decoder: 'Vulkan Video · HDR10+',
    thumbnail: duneImg,
    subtitles: [
      {
        startPct: 0,
        endPct: 50,
        text: 'Crepúsculo sobre la cuenca sur. Visibilidad reducida a quinientos metros.',
      },
      {
        startPct: 50,
        endPct: 100,
        text: 'Muestra IMAX calibrada a gama 2.4 y brillo pico de referencia.',
      },
    ],
  },
  {
    id: 'track-akira',
    title: 'Akira_1988_4K_Remaster_JP.mkv',
    durationSec: 2 * 3600 + 4 * 60 + 33,
    durationLabel: '02:04:33',
    sizeLabel: '38.6 GB',
    codecTag: '4K HDR10',
    codecGroup: 'hevc',
    category: 'video4k',
    resolution: 'HEVC Main10 · 3840x2160 · 24 fps',
    audioSpec: 'JP TrueHD 5.1 · Sub ES/EN',
    decoder: 'Vulkan Video · Zero-Copy',
    thumbnail: akiraImg,
    subtitles: [
      {
        startPct: 0,
        endPct: 50,
        text: 'Autopista de la bahía, salida 4. Cuidado con el tráfico en el túnel.',
      },
      {
        startPct: 50,
        endPct: 100,
        text: 'Restauración 35mm fotograma a fotograma sin reducción excesiva de grano.',
      },
    ],
  },
  {
    id: 'track-orbital',
    title: 'Orbital_Station_Timelapse_8K.webm',
    durationSec: 18 * 60 + 54,
    durationLabel: '00:18:54',
    sizeLabel: '18.5 GB',
    codecTag: '8K VP9',
    codecGroup: 'vp9',
    category: 'stream',
    resolution: 'VP9 Profile 2 · 7680x4320 · 60 fps',
    audioSpec: 'Opus 510 kbps · 48.0 kHz',
    decoder: 'GPU AV1/VP9 · Tone-Map HDR',
    thumbnail: orbitalImg,
    subtitles: [
      {
        startPct: 0,
        endPct: 55,
        text: 'Altitud orbital: 408 km. Paso nocturno sobre el Mediterráneo occidental.',
      },
      {
        startPct: 55,
        endPct: 100,
        text: 'Secuencia en tiempo real capturada a 60 cuadros por segundo.',
      },
    ],
  },
];

export const INITIAL_PLAYLISTS: Playlist[] = [
  {
    id: 'pl-night-drive',
    name: 'Night Drive 4K',
    icon: 'queue',
    trackIds: [
      'track-neotokyo',
      'track-bladerunner',
      'track-synthwave',
      'track-dune',
      'track-akira',
      'track-orbital',
    ],
  },
  {
    id: 'pl-color-refs',
    name: 'Color Grading Refs',
    icon: 'palette',
    trackIds: ['track-bladerunner', 'track-dune', 'track-akira', 'track-neotokyo'],
  },
  {
    id: 'pl-tokyo-synth',
    name: 'Tokyo Synthwave',
    icon: 'disc',
    trackIds: ['track-synthwave', 'track-neotokyo', 'track-akira'],
  },
  {
    id: 'pl-8k-timelapses',
    name: '8K Timelapses',
    icon: 'globe',
    trackIds: ['track-orbital', 'track-dune'],
  },
];

export function formatTime(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(safe / 3600);
  const m = Math.floor((safe % 3600) / 60);
  const s = safe % 60;
  return [h, m, s].map((v) => String(v).padStart(2, '0')).join(':');
}

export function sumDurations(tracks: MediaTrack[]): string {
  const total = tracks.reduce((acc, t) => acc + (t.durationSec || 0), 0);
  return formatTime(total);
}

export function buildM3U8(playlistName: string, tracks: MediaTrack[]): string {
  const lines = ['#EXTM3U', `#PLAYLIST:${playlistName}`];
  tracks.forEach((track) => {
    lines.push(`#EXTINF:${Math.round(track.durationSec)},${track.title}`);
    lines.push(track.localUrl || `file:///media/${track.title}`);
  });
  return lines.join('\n') + '\n';
}

export function getActiveSubtitle(
  track: MediaTrack | undefined,
  currentSec: number,
  delaySec: number
): string {
  if (!track?.subtitles?.length || !track.durationSec) return '';
  const adjusted = Math.max(0, Math.min(track.durationSec, currentSec - delaySec));
  const pct = (adjusted / track.durationSec) * 100;
  const line = track.subtitles.find((s) => pct >= s.startPct && pct <= s.endPct);
  return line?.text || track.subtitles[0].text;
}
