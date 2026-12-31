import { ChangeEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AppView,
  EqPresetId,
  MediaTrack,
  Playlist,
  SubtitleSettings,
  ThemeId,
  VideoFxSettings,
} from './types/media';
import { applyThemeToDocument, THEME_PALETTES } from './data/themes';
import {
  buildM3U8,
  DEFAULT_VIDEO_FX,
  EQ_HZ_VALUES,
  EQ_PRESETS,
  formatTime,
  INITIAL_PLAYLISTS,
  INITIAL_TRACKS,
} from './data/catalog';
import { TopMenuBar } from './components/TopMenuBar';
import { PlayerView } from './components/PlayerView';
import { LibraryView } from './components/LibraryView';
import { InstallerView } from './components/InstallerView';
import { PalettesView } from './components/PalettesView';
import { TransportBar } from './components/TransportBar';
import { AboutModal, AddUrlModal, NewPlaylistModal } from './components/Dialogs';
import { StartupSplash } from './components/StartupSplash';

const STORAGE_KEY = 'vlc_rs_state_v1';

interface PersistedState {
  themeId?: ThemeId;
  playlists?: Playlist[];
  activePlaylistId?: string;
  eqPreset?: EqPresetId;
  eqBands?: number[];
  volume?: number;
  repeat?: boolean;
  shuffle?: boolean;
  subtitles?: SubtitleSettings;
}

function loadState(): PersistedState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as PersistedState;
  } catch {
    return {};
  }
}

export default function App() {
  const saved = useMemo(() => loadState(), []);

  const [activeView, setActiveView] = useState<AppView>('player');
  const [themeId, setThemeId] = useState<ThemeId>(
    saved.themeId && THEME_PALETTES[saved.themeId] ? saved.themeId : 'vlc-orange'
  );

  const [tracks, setTracks] = useState<MediaTrack[]>(INITIAL_TRACKS);
  const [playlists, setPlaylists] = useState<Playlist[]>(
    saved.playlists?.length ? saved.playlists : INITIAL_PLAYLISTS
  );
  const [activePlaylistId, setActivePlaylistId] = useState<string>(
    saved.activePlaylistId || INITIAL_PLAYLISTS[0].id
  );
  const [activeTrackId, setActiveTrackId] = useState<string>(INITIAL_TRACKS[0].id);

  // Playback state (matches Stitch initial state: NeoTokyo playing at 00:48:12 / 36%)
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [currentSec, setCurrentSec] = useState<number>(48 * 60 + 12);
  const [durationSec, setDurationSec] = useState<number>(INITIAL_TRACKS[0].durationSec);
  const [playbackRate, setPlaybackRate] = useState<number>(1);
  const [volume, setVolume] = useState<number>(typeof saved.volume === 'number' ? saved.volume : 125);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [repeat, setRepeat] = useState<boolean>(saved.repeat ?? true);
  const [shuffle, setShuffle] = useState<boolean>(saved.shuffle ?? false);
  const [abLoopActive, setAbLoopActive] = useState<boolean>(true);
  const abStartPct = 22;
  const abEndPct = 58;

  // Player panels
  const [showPlaylist, setShowPlaylist] = useState<boolean>(true);
  const [showEffects, setShowEffects] = useState<boolean>(true);
  const [effectsTab, setEffectsTab] = useState<'eq' | 'vfx' | 'subs'>('eq');
  const [showInfo, setShowInfo] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  // Effects state
  const [eqPreset, setEqPreset] = useState<EqPresetId>(saved.eqPreset || 'rock');
  const [eqBands, setEqBands] = useState<number[]>(
    Array.isArray(saved.eqBands) && saved.eqBands.length === 10
      ? saved.eqBands
      : EQ_PRESETS.rock.values
  );
  const [videoFx, setVideoFx] = useState<VideoFxSettings>(DEFAULT_VIDEO_FX);
  const [subtitles, setSubtitles] = useState<SubtitleSettings>(
    saved.subtitles || { enabled: true, fontSize: 16, delaySec: 0 }
  );

  // Modals, splash & toast
  const [showSplash, setShowSplash] = useState(true);
  const [themeWave, setThemeWave] = useState<{
    id: number;
    x: number;
    y: number;
    size: number;
    color: string;
  } | null>(null);
  const [urlModalOpen, setUrlModalOpen] = useState(false);
  const [newPlaylistOpen, setNewPlaylistOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const mediaRef = useRef<HTMLVideoElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  // Web Audio graph refs for real local media EQ + 200% gain
  const audioCtxRef = useRef<AudioContext | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const filtersRef = useRef<BiquadFilterNode[]>([]);
  const connectedMediaElRef = useRef<HTMLMediaElement | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2200);
  }, []);

  // Apply theme CSS vars immediately on change
  useEffect(() => {
    applyThemeToDocument(themeId);
  }, [themeId]);

  // Persist user preferences (excluding ephemeral blob URLs)
  useEffect(() => {
    try {
      const staticTrackIds = new Set(INITIAL_TRACKS.map((t) => t.id));
      const cleanPlaylists = playlists.map((pl) => ({
        ...pl,
        trackIds: pl.trackIds.filter((id) => staticTrackIds.has(id)),
      }));
      const payload: PersistedState = {
        themeId,
        playlists: cleanPlaylists,
        activePlaylistId,
        eqPreset,
        eqBands,
        volume,
        repeat,
        shuffle,
        subtitles,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [themeId, playlists, activePlaylistId, eqPreset, eqBands, volume, repeat, shuffle, subtitles]);

  const activePlaylist = useMemo(
    () => playlists.find((p) => p.id === activePlaylistId) || playlists[0],
    [playlists, activePlaylistId]
  );

  const queueTracks = useMemo(() => {
    if (!activePlaylist) return [];
    return activePlaylist.trackIds
      .map((id) => tracks.find((t) => t.id === id))
      .filter((t): t is MediaTrack => Boolean(t));
  }, [activePlaylist, tracks]);

  const activeTrack = useMemo(
    () => tracks.find((t) => t.id === activeTrackId) || tracks[0],
    [tracks, activeTrackId]
  );

  // Ensure local <video>/<audio> element syncs play/pause, rate, and Web Audio EQ
  useEffect(() => {
    const el = mediaRef.current;
    if (!el || !activeTrack.localUrl) return;

    if (!connectedMediaElRef.current || connectedMediaElRef.current !== el) {
      try {
        const AudioCtor =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (AudioCtor) {
          const ctx = audioCtxRef.current || new AudioCtor();
          audioCtxRef.current = ctx;
          const src = ctx.createMediaElementSource(el);
          const filters = EQ_HZ_VALUES.map((freq) => {
            const f = ctx.createBiquadFilter();
            f.type = 'peaking';
            f.frequency.value = freq;
            f.Q.value = 1.4;
            return f;
          });
          const gain = ctx.createGain();
          src.connect(filters[0]);
          for (let i = 0; i < filters.length - 1; i++) {
            filters[i].connect(filters[i + 1]);
          }
          filters[filters.length - 1].connect(gain);
          gain.connect(ctx.destination);
          filtersRef.current = filters;
          gainNodeRef.current = gain;
          connectedMediaElRef.current = el;
        }
      } catch {
        // Fallback to native element volume if CORS/AudioContext prevents wrapping
      }
    }

    if (audioCtxRef.current?.state === 'suspended' && isPlaying) {
      audioCtxRef.current.resume().catch(() => {});
    }

    el.playbackRate = playbackRate;
    if (gainNodeRef.current) {
      el.volume = 1;
      gainNodeRef.current.gain.value = isMuted ? 0 : volume / 100;
    } else {
      el.volume = isMuted ? 0 : Math.min(1, volume / 100);
    }

    filtersRef.current.forEach((f, i) => {
      f.gain.value = eqBands[i] ?? 0;
    });

    if (isPlaying) {
      el.play().catch(() => {});
    } else {
      el.pause();
    }
  }, [activeTrack.localUrl, isPlaying, playbackRate, volume, isMuted, eqBands]);

  const selectTrack = useCallback(
    (trackId: string, switchToPlayer = false) => {
      const target = tracks.find((t) => t.id === trackId);
      if (!target) return;
      setActiveTrackId(target.id);
      setCurrentSec(0);
      setDurationSec(target.durationSec || 60);
      setIsPlaying(true);
      if (switchToPlayer) setActiveView('player');
    },
    [tracks]
  );

  const handleNext = useCallback(() => {
    if (queueTracks.length === 0) return;
    if (shuffle && queueTracks.length > 1) {
      const candidates = queueTracks.filter((t) => t.id !== activeTrack.id);
      const next = candidates[Math.floor(Math.random() * candidates.length)];
      if (next) selectTrack(next.id);
      return;
    }
    const idx = queueTracks.findIndex((t) => t.id === activeTrack.id);
    if (idx === -1 || idx === queueTracks.length - 1) {
      if (repeat) {
        selectTrack(queueTracks[0].id);
      } else {
        setIsPlaying(false);
      }
    } else {
      selectTrack(queueTracks[idx + 1].id);
    }
  }, [queueTracks, shuffle, activeTrack.id, repeat, selectTrack]);

  const handlePrev = useCallback(() => {
    if (queueTracks.length === 0) return;
    if (currentSec > 5) {
      setCurrentSec(0);
      if (mediaRef.current && activeTrack.localUrl) mediaRef.current.currentTime = 0;
      return;
    }
    const idx = queueTracks.findIndex((t) => t.id === activeTrack.id);
    const prevIdx = idx <= 0 ? queueTracks.length - 1 : idx - 1;
    selectTrack(queueTracks[prevIdx].id);
  }, [queueTracks, currentSec, activeTrack.id, activeTrack.localUrl, selectTrack]);

  // Simulated clock for built-in cinematic demo tracks
  useEffect(() => {
    if (!isPlaying || activeTrack.localUrl) return;
    const interval = window.setInterval(() => {
      setCurrentSec((prev) => {
        const next = prev + playbackRate;
        const safeDur = Math.max(1, durationSec);
        if (abLoopActive) {
          const loopStart = (abStartPct / 100) * safeDur;
          const loopEnd = (abEndPct / 100) * safeDur;
          if (prev <= loopEnd && next >= loopEnd) {
            return loopStart;
          }
        }
        if (next >= safeDur) {
          window.setTimeout(() => handleNext(), 0);
          return safeDur;
        }
        return next;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [isPlaying, activeTrack.localUrl, playbackRate, durationSec, abLoopActive, handleNext]);

  const handleSeek = useCallback(
    (sec: number) => {
      const clamped = Math.max(0, Math.min(durationSec, sec));
      setCurrentSec(clamped);
      if (mediaRef.current && activeTrack.localUrl) {
        mediaRef.current.currentTime = clamped;
      }
    },
    [durationSec, activeTrack.localUrl]
  );

  const handleStop = useCallback(() => {
    setIsPlaying(false);
    setCurrentSec(0);
    if (mediaRef.current && activeTrack.localUrl) {
      mediaRef.current.pause();
      mediaRef.current.currentTime = 0;
    }
  }, [activeTrack.localUrl]);

  const handleImportFiles = useCallback(
    (files: FileList | null) => {
      if (!files?.length) return;
      const newTracks: MediaTrack[] = [];
      Array.from(files).forEach((file, i) => {
        const url = URL.createObjectURL(file);
        const isAudio = file.type.startsWith('audio/');
        const sizeMb = file.size / (1024 * 1024);
        const sizeLabel =
          sizeMb >= 1024 ? `${(sizeMb / 1024).toFixed(1)} GB` : `${sizeMb.toFixed(1)} MB`;
        newTracks.push({
          id: `local-${Date.now()}-${i}`,
          title: file.name,
          durationSec: 180,
          durationLabel: '--:--:--',
          sizeLabel,
          codecTag: isAudio ? 'AUDIO LOCAL' : 'VÍDEO LOCAL',
          codecGroup: isAudio ? 'flac' : 'hevc',
          category: isAudio ? 'audio' : 'video4k',
          resolution: file.type || 'Archivo local',
          audioSpec: 'Web Audio · 48.0 kHz',
          decoder: 'Decodificador nativo del navegador',
          thumbnail: INITIAL_TRACKS[0].thumbnail,
          isLocal: true,
          localUrl: url,
          localMime: file.type,
          isAudioOnly: isAudio,
        });
      });

      setTracks((prev) => [...newTracks, ...prev]);
      setPlaylists((prev) =>
        prev.map((pl) =>
          pl.id === activePlaylistId
            ? { ...pl, trackIds: [...newTracks.map((t) => t.id), ...pl.trackIds] }
            : pl
        )
      );
      setActiveTrackId(newTracks[0].id);
      setCurrentSec(0);
      setIsPlaying(true);
      setActiveView('player');
      showToast(
        newTracks.length === 1
          ? `Cargado: ${newTracks[0].title}`
          : `${newTracks.length} archivos añadidos a la lista`
      );
    },
    [activePlaylistId, showToast]
  );

  const handleAddUrl = useCallback(
    (title: string, url: string) => {
      const id = `url-${Date.now()}`;
      const isAudio = /\.(mp3|flac|wav|ogg|aac)(\?|$)/i.test(url);
      const track: MediaTrack = {
        id,
        title,
        durationSec: 120,
        durationLabel: 'STREAM',
        sizeLabel: 'Red',
        codecTag: 'STREAM URL',
        codecGroup: 'vp9',
        category: 'stream',
        resolution: url,
        audioSpec: 'Flujo de red directo',
        decoder: 'Reproductor HTML5',
        thumbnail: INITIAL_TRACKS[5].thumbnail,
        isLocal: true,
        localUrl: url,
        isAudioOnly: isAudio,
      };
      setTracks((prev) => [track, ...prev]);
      setPlaylists((prev) =>
        prev.map((pl) =>
          pl.id === activePlaylistId ? { ...pl, trackIds: [id, ...pl.trackIds] } : pl
        )
      );
      setActiveTrackId(id);
      setCurrentSec(0);
      setIsPlaying(true);
      setActiveView('player');
      showToast(`Flujo añadido: ${title}`);
    },
    [activePlaylistId, showToast]
  );

  const handleAddToQueue = useCallback(
    (trackId: string) => {
      const target = tracks.find((t) => t.id === trackId);
      setPlaylists((prev) =>
        prev.map((pl) =>
          pl.id === activePlaylistId ? { ...pl, trackIds: [...pl.trackIds, trackId] } : pl
        )
      );
      if (target) showToast(`Añadido a la cola: ${target.title}`);
    },
    [activePlaylistId, tracks, showToast]
  );

  const handleRemoveFromQueue = useCallback(
    (trackId: string) => {
      setPlaylists((prev) =>
        prev.map((pl) => {
          if (pl.id !== activePlaylistId) return pl;
          const idx = pl.trackIds.indexOf(trackId);
          if (idx === -1) return pl;
          const next = [...pl.trackIds];
          next.splice(idx, 1);
          return { ...pl, trackIds: next };
        })
      );
    },
    [activePlaylistId]
  );

  const handleReorderQueue = useCallback(
    (fromIdx: number, toIdx: number) => {
      setPlaylists((prev) =>
        prev.map((pl) => {
          if (pl.id !== activePlaylistId) return pl;
          const next = [...pl.trackIds];
          const [moved] = next.splice(fromIdx, 1);
          next.splice(toIdx, 0, moved);
          return { ...pl, trackIds: next };
        })
      );
    },
    [activePlaylistId]
  );

  const handleClearQueue = useCallback(() => {
    setPlaylists((prev) =>
      prev.map((pl) => (pl.id === activePlaylistId ? { ...pl, trackIds: [] } : pl))
    );
    showToast('Lista vaciada');
  }, [activePlaylistId, showToast]);

  const handleShufflePlaylist = useCallback(() => {
    setPlaylists((prev) =>
      prev.map((pl) => {
        if (pl.id !== activePlaylistId) return pl;
        const copy = [...pl.trackIds];
        for (let i = copy.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [copy[i], copy[j]] = [copy[j], copy[i]];
        }
        return { ...pl, trackIds: copy };
      })
    );
    showToast('Orden mezclado');
  }, [activePlaylistId, showToast]);

  const handleCreatePlaylist = useCallback(
    (name: string) => {
      const id = `pl-${Date.now()}`;
      setPlaylists((prev) => [...prev, { id, name, icon: 'folder', trackIds: [] }]);
      setActivePlaylistId(id);
      showToast(`Lista creada: ${name}`);
    },
    [showToast]
  );

  const handleExportM3U8 = useCallback(() => {
    if (!activePlaylist) return;
    const content = buildM3U8(activePlaylist.name, queueTracks);
    const blob = new Blob([content], { type: 'application/vnd.apple.mpegurl' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activePlaylist.name.replace(/\s+/g, '_')}.m3u8`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Exportada: ${activePlaylist.name}.m3u8`);
  }, [activePlaylist, queueTracks, showToast]);

  const handleSnapshot = useCallback(() => {
    const canvas = document.createElement('canvas');
    const drawAndDownload = (
      source: CanvasImageSource,
      width: number,
      height: number
    ) => {
      canvas.width = Math.max(1, width);
      canvas.height = Math.max(1, height);
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const gammaFactor = videoFx.gamma / 100;
      const effB = (videoFx.brightness / 100) * (0.65 + gammaFactor * 0.35);
      ctx.filter = `brightness(${effB.toFixed(2)}) contrast(${(
        videoFx.contrast / 100
      ).toFixed(2)}) saturate(${(videoFx.saturation / 100).toFixed(2)})`;
      ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
      const a = document.createElement('a');
      a.href = canvas.toDataURL('image/png');
      a.download = `VLC-RS_${activeTrack.title.replace(/\.[^.]+$/, '')}_${formatTime(
        currentSec
      ).replace(/:/g, '-')}.png`;
      a.click();
      showToast('Captura PNG guardada');
    };

    if (mediaRef.current && activeTrack.localUrl && !activeTrack.isAudioOnly) {
      drawAndDownload(
        mediaRef.current,
        mediaRef.current.videoWidth || 1280,
        mediaRef.current.videoHeight || 720
      );
      return;
    }

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => drawAndDownload(img, img.naturalWidth || 1280, img.naturalHeight || 720);
    img.onerror = () => showToast('No se pudo capturar este fotograma');
    img.src = activeTrack.thumbnail;
  }, [activeTrack, currentSec, videoFx, showToast]);

  const handleToggleFullscreen = useCallback(() => {
    setActiveView('player');
    if (!isFullscreen) {
      setIsFullscreen(true);
      const el = viewportRef.current;
      if (el && el.requestFullscreen && !document.fullscreenElement) {
        el.requestFullscreen().catch(() => {
          // Fallback to fixed inset-0 full-viewport mode when native API is blocked
        });
      }
    } else {
      setIsFullscreen(false);
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
      }
    }
  }, [isFullscreen]);

  useEffect(() => {
    const onFsChange = () => {
      if (!document.fullscreenElement) {
        setIsFullscreen(false);
      }
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const handleSelectTheme = useCallback(
    (id: ThemeId, origin?: { x: number; y: number }) => {
      if (id === themeId) return;
      const x = origin?.x ?? window.innerWidth * 0.5;
      const y = origin?.y ?? window.innerHeight * 0.2;
      const endRadius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y)
      );
      const root = document.documentElement;
      root.style.setProperty('--vt-x', `${x}px`);
      root.style.setProperty('--vt-y', `${y}px`);
      root.style.setProperty('--vt-r', `${endRadius}px`);

      const nextPalette = THEME_PALETTES[id];
      const waveId = Date.now();
      setThemeWave({
        id: waveId,
        x,
        y,
        size: endRadius * 2.1,
        color: nextPalette.accent,
      });
      window.setTimeout(() => {
        setThemeWave((cur) => (cur?.id === waveId ? null : cur));
      }, 650);

      const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      const docWithVT = document as Document & {
        startViewTransition?: (cb: () => void) => { ready: Promise<void> };
      };

      if (!prefersReduced && typeof docWithVT.startViewTransition === 'function') {
        try {
          docWithVT.startViewTransition(() => {
            applyThemeToDocument(id);
            setThemeId(id);
          });
        } catch {
          applyThemeToDocument(id);
          setThemeId(id);
        }
      } else {
        applyThemeToDocument(id);
        setThemeId(id);
      }

      showToast(`Tema aplicado: ${nextPalette.shortName}`);
    },
    [themeId, showToast]
  );

  // Global keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.code === 'Space') {
        e.preventDefault();
        setIsPlaying((p) => !p);
      } else if (e.key === 'ArrowRight') {
        handleSeek(currentSec + 5);
      } else if (e.key === 'ArrowLeft') {
        handleSeek(currentSec - 5);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setIsMuted(false);
        setVolume((v) => Math.min(200, v + 5));
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setVolume((v) => Math.max(0, v - 5));
      } else if (e.key.toLowerCase() === 'm') {
        setIsMuted((m) => !m);
      } else if (e.key.toLowerCase() === 'f') {
        handleToggleFullscreen();
      } else if (e.key === 'Escape' && isFullscreen) {
        setIsFullscreen(false);
        if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'o') {
        e.preventDefault();
        fileInputRef.current?.click();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentSec, isFullscreen, handleSeek, handleToggleFullscreen]);

  const showTransport = activeView === 'player' || activeView === 'library';

  return (
    <div className="h-screen flex flex-col bg-charcoal-bg text-on-surface overflow-hidden">
      <div className="flex-1 flex flex-col min-h-0 workspace-enter">
      {/* Hidden native file picker for local videos & audio */}
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept="video/*,audio/*"
        onChange={(e: ChangeEvent<HTMLInputElement>) => {
          handleImportFiles(e.target.files);
          e.target.value = '';
        }}
        className="hidden"
      />

      <TopMenuBar
        activeView={activeView}
        onSelectView={setActiveView}
        isPlaying={isPlaying}
        onTogglePlay={() => setIsPlaying((p) => !p)}
        onStop={handleStop}
        onPrev={handlePrev}
        onNext={handleNext}
        repeat={repeat}
        onToggleRepeat={() => setRepeat((r) => !r)}
        shuffle={shuffle}
        onToggleShuffle={() => setShuffle((s) => !s)}
        isMuted={isMuted}
        onToggleMute={() => setIsMuted((m) => !m)}
        onOpenLocalFile={() => fileInputRef.current?.click()}
        onOpenUrlModal={() => setUrlModalOpen(true)}
        onToggleEffects={(tab) => {
          setActiveView('player');
          if (tab) {
            setEffectsTab(tab);
            setShowEffects(true);
          } else {
            setShowEffects((s) => !s);
          }
        }}
        onTogglePlaylist={() => {
          setActiveView('player');
          setShowPlaylist((s) => !s);
        }}
        onToggleInfo={() => {
          setActiveView('player');
          setShowInfo((s) => !s);
        }}
        onToggleSubtitles={() =>
          setSubtitles((prev) => ({ ...prev, enabled: !prev.enabled }))
        }
        subtitlesEnabled={subtitles.enabled}
        onRotateVideo={() =>
          setVideoFx((prev) => ({
            ...prev,
            rotation: ((prev.rotation + 90) % 360) as VideoFxSettings['rotation'],
          }))
        }
        onSnapshot={handleSnapshot}
        onToggleFullscreen={handleToggleFullscreen}
        onToggleAbLoop={() => setAbLoopActive((v) => !v)}
        abLoopActive={abLoopActive}
        onOpenAbout={() => setAboutOpen(true)}
        activeTheme={themeId}
        onSelectTheme={handleSelectTheme}
      />

      {activeView === 'player' && (
        <PlayerView
          viewportRef={viewportRef}
          mediaRef={mediaRef}
          activeTrack={activeTrack}
          queueTracks={queueTracks}
          isPlaying={isPlaying}
          isFullscreen={isFullscreen}
          currentSec={currentSec}
          durationSec={durationSec}
          volume={volume}
          isMuted={isMuted}
          repeat={repeat}
          shuffle={shuffle}
          showPlaylist={showPlaylist}
          showEffects={showEffects}
          effectsTab={effectsTab}
          showInfo={showInfo}
          eqPreset={eqPreset}
          eqBands={eqBands}
          videoFx={videoFx}
          subtitles={subtitles}
          onSelectTrack={(id) => selectTrack(id, false)}
          onRemoveFromQueue={handleRemoveFromQueue}
          onToggleRepeat={() => setRepeat((r) => !r)}
          onToggleShuffle={() => setShuffle((s) => !s)}
          onCollapsePlaylist={() => setShowPlaylist(false)}
          onOpenLocalFile={() => fileInputRef.current?.click()}
          onDropFiles={handleImportFiles}
          onOpenUrlModal={() => setUrlModalOpen(true)}
          onEffectsTabChange={setEffectsTab}
          onCloseEffects={() => setShowEffects(false)}
          onCloseInfo={() => setShowInfo(false)}
          onSelectEqPreset={(preset) => {
            setEqPreset(preset);
            setEqBands(EQ_PRESETS[preset].values);
          }}
          onChangeEqBand={(idx, val) => {
            setEqPreset('custom');
            setEqBands((prev) => {
              const next = [...prev];
              next[idx] = val;
              return next;
            });
          }}
          onChangeVideoFx={setVideoFx}
          onChangeSubtitles={setSubtitles}
          onTogglePlay={() => setIsPlaying((p) => !p)}
          onToggleFullscreen={handleToggleFullscreen}
          onSeek={handleSeek}
          onToggleMute={() => setIsMuted((m) => !m)}
          onVideoTimeUpdate={(time) => setCurrentSec(time)}
          onVideoLoadedMetadata={(dur) => {
            if (Number.isFinite(dur) && dur > 0) {
              setDurationSec(dur);
              setTracks((prev) =>
                prev.map((t) =>
                  t.id === activeTrack.id
                    ? { ...t, durationSec: dur, durationLabel: formatTime(dur) }
                    : t
                )
              );
            }
          }}
          onVideoEnded={handleNext}
        />
      )}

      {activeView === 'library' && (
        <LibraryView
          tracks={tracks}
          playlists={playlists}
          activePlaylistId={activePlaylistId}
          activeTrackId={activeTrack.id}
          isPlaying={isPlaying}
          onSelectPlaylist={setActivePlaylistId}
          onOpenNewPlaylist={() => setNewPlaylistOpen(true)}
          onOpenLocalFile={() => fileInputRef.current?.click()}
          onPlayTrack={(id) => selectTrack(id, true)}
          onAddToQueue={handleAddToQueue}
          onRemoveFromQueue={handleRemoveFromQueue}
          onReorderQueue={handleReorderQueue}
          onClearQueue={handleClearQueue}
          onPlayPlaylist={() => {
            if (queueTracks[0]) selectTrack(queueTracks[0].id, true);
          }}
          onShufflePlaylist={handleShufflePlaylist}
          onExportM3U8={handleExportM3U8}
        />
      )}

      {activeView === 'installer' && (
        <InstallerView
          activeTheme={themeId}
          onSelectTheme={handleSelectTheme}
          onFinish={() => {
            setActiveView('player');
            showToast(`VLC-RS listo con ${THEME_PALETTES[themeId].shortName}`);
          }}
          onClose={() => setActiveView('player')}
        />
      )}

      {activeView === 'palettes' && (
        <PalettesView
          activeTheme={themeId}
          onSelectTheme={handleSelectTheme}
          onOpenPlayer={() => setActiveView('player')}
        />
      )}

      {showTransport && (
        <TransportBar
          activeView={activeView}
          activeTrack={activeTrack}
          isPlaying={isPlaying}
          currentSec={currentSec}
          durationSec={durationSec}
          playbackRate={playbackRate}
          volume={volume}
          isMuted={isMuted}
          abLoopActive={abLoopActive}
          abStartPct={abStartPct}
          abEndPct={abEndPct}
          showPlaylist={showPlaylist}
          showEffects={showEffects}
          showInfo={showInfo}
          isFullscreen={isFullscreen}
          onTogglePlay={() => setIsPlaying((p) => !p)}
          onStop={handleStop}
          onPrev={handlePrev}
          onNext={handleNext}
          onFrameStep={() => handleSeek(currentSec + 1)}
          onSeek={handleSeek}
          onChangeRate={setPlaybackRate}
          onChangeVolume={(v) => {
            setVolume(v);
            if (v > 0 && isMuted) setIsMuted(false);
          }}
          onToggleMute={() => setIsMuted((m) => !m)}
          onSnapshot={handleSnapshot}
          onTogglePlaylist={() => setShowPlaylist((s) => !s)}
          onToggleEffects={() => setShowEffects((s) => !s)}
          onToggleInfo={() => setShowInfo((s) => !s)}
          onToggleFullscreen={handleToggleFullscreen}
          onSwitchView={setActiveView}
          onToggleAbLoop={() => setAbLoopActive((v) => !v)}
        />
      )}

      <AddUrlModal
        open={urlModalOpen}
        onClose={() => setUrlModalOpen(false)}
        onAdd={handleAddUrl}
      />
      <NewPlaylistModal
        open={newPlaylistOpen}
        onClose={() => setNewPlaylistOpen(false)}
        onCreate={handleCreatePlaylist}
      />
      <AboutModal open={aboutOpen} onClose={() => setAboutOpen(false)} />

      </div>

      {/* Radial accent wave on theme switch */}
      {themeWave && (
        <div
          key={themeWave.id}
          aria-hidden="true"
          className="theme-wave-ring"
          style={{
            left: `${themeWave.x}px`,
            top: `${themeWave.y}px`,
            width: `${themeWave.size}px`,
            height: `${themeWave.size}px`,
            background: `radial-gradient(circle, transparent 58%, ${themeWave.color}55 76%, ${themeWave.color}00 100%)`,
            border: `1.5px solid ${themeWave.color}88`,
          }}
        />
      )}

      {/* Startup cinematic intro splash */}
      {showSplash && <StartupSplash onDone={() => setShowSplash(false)} />}

      {/* Subtle transient feedback toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-14 left-1/2 -translate-x-1/2 z-50 px-4 py-1.5 rounded-full bg-slate-surface border border-primary/50 text-on-surface text-[12px] font-medium floating-panel-shadow pointer-events-none"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
