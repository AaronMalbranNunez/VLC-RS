import { DragEvent, RefObject, useMemo, useState } from 'react';
import {
  ChevronRight,
  Link2,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  Plus,
  Repeat,
  Search,
  Shuffle,
  Upload,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  EqPresetId,
  MediaTrack,
  SubtitleSettings,
  VideoFxSettings,
} from '../types/media';
import { formatTime, getActiveSubtitle, sumDurations } from '../data/catalog';
import { EffectsPanel } from './EffectsPanel';

interface PlayerViewProps {
  viewportRef: RefObject<HTMLDivElement | null>;
  mediaRef: RefObject<HTMLVideoElement | null>;
  activeTrack: MediaTrack;
  queueTracks: MediaTrack[];
  isPlaying: boolean;
  isFullscreen: boolean;
  currentSec: number;
  durationSec: number;
  volume: number;
  isMuted: boolean;
  repeat: boolean;
  shuffle: boolean;
  showPlaylist: boolean;
  showEffects: boolean;
  effectsTab: 'eq' | 'vfx' | 'subs';
  showInfo: boolean;
  eqPreset: EqPresetId;
  eqBands: number[];
  videoFx: VideoFxSettings;
  subtitles: SubtitleSettings;
  onSelectTrack: (trackId: string) => void;
  onRemoveFromQueue: (trackId: string) => void;
  onToggleRepeat: () => void;
  onToggleShuffle: () => void;
  onCollapsePlaylist: () => void;
  onOpenLocalFile: () => void;
  onDropFiles: (files: FileList) => void;
  onOpenUrlModal: () => void;
  onEffectsTabChange: (tab: 'eq' | 'vfx' | 'subs') => void;
  onCloseEffects: () => void;
  onCloseInfo: () => void;
  onSelectEqPreset: (preset: Exclude<EqPresetId, 'custom'>) => void;
  onChangeEqBand: (index: number, value: number) => void;
  onChangeVideoFx: (next: VideoFxSettings) => void;
  onChangeSubtitles: (next: SubtitleSettings) => void;
  onTogglePlay: () => void;
  onToggleFullscreen: () => void;
  onSeek: (sec: number) => void;
  onToggleMute: () => void;
  onVideoTimeUpdate: (time: number) => void;
  onVideoLoadedMetadata: (duration: number) => void;
  onVideoEnded: () => void;
}

export function PlayerView({
  viewportRef,
  mediaRef,
  activeTrack,
  queueTracks,
  isPlaying,
  isFullscreen,
  currentSec,
  durationSec,
  volume,
  isMuted,
  repeat,
  shuffle,
  showPlaylist,
  showEffects,
  effectsTab,
  showInfo,
  eqPreset,
  eqBands,
  videoFx,
  subtitles,
  onSelectTrack,
  onRemoveFromQueue,
  onToggleRepeat,
  onToggleShuffle,
  onCollapsePlaylist,
  onOpenLocalFile,
  onDropFiles,
  onOpenUrlModal,
  onEffectsTabChange,
  onCloseEffects,
  onCloseInfo,
  onSelectEqPreset,
  onChangeEqBand,
  onChangeVideoFx,
  onChangeSubtitles,
  onTogglePlay,
  onToggleFullscreen,
  onSeek,
  onToggleMute,
  onVideoTimeUpdate,
  onVideoLoadedMetadata,
  onVideoEnded,
}: PlayerViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [isDragOver, setIsDragOver] = useState(false);

  const filteredQueue = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return queueTracks;
    return queueTracks.filter((t) => t.title.toLowerCase().includes(q));
  }, [queueTracks, searchQuery]);

  const subtitleText = useMemo(
    () => getActiveSubtitle(activeTrack, currentSec, subtitles.delaySec),
    [activeTrack, currentSec, subtitles.delaySec]
  );

  // Compose live CSS Video FX filter string
  const cssFilter = useMemo(() => {
    const gammaFactor = videoFx.gamma / 100;
    const effectiveBrightness = (videoFx.brightness / 100) * (0.65 + gammaFactor * 0.35);
    return `brightness(${effectiveBrightness.toFixed(2)}) contrast(${(
      videoFx.contrast / 100
    ).toFixed(2)}) saturate(${(videoFx.saturation / 100).toFixed(2)})`;
  }, [videoFx.brightness, videoFx.contrast, videoFx.saturation, videoFx.gamma]);

  const cssTransform = useMemo(() => {
    const sx = videoFx.flipH ? -1 : 1;
    const sy = videoFx.flipV ? -1 : 1;
    return `rotate(${videoFx.rotation}deg) scale(${sx}, ${sy})`;
  }, [videoFx.rotation, videoFx.flipH, videoFx.flipV]);

  const aspectClass = useMemo(() => {
    switch (videoFx.aspectRatio) {
      case '21:9':
        return 'aspect-[21/9]';
      case '4:3':
        return 'aspect-[4/3] max-w-4xl';
      default:
        return 'aspect-video';
    }
  }, [videoFx.aspectRatio]);

  const handleDragOver = (e: DragEvent) => {
    e.preventDefault();
    if (!isDragOver) setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e: DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files?.length) {
      onDropFiles(e.dataTransfer.files);
    }
  };

  const safeDuration = Math.max(1, durationSec || activeTrack.durationSec || 1);
  const progressPct = Math.max(0, Math.min(100, (currentSec / safeDuration) * 100));

  return (
    <main className="flex-1 flex min-h-0 overflow-hidden">
      {/* Central Video Viewport */}
      <section
        ref={viewportRef}
        aria-label="Visor de vídeo"
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={
          isFullscreen
            ? 'fixed inset-0 z-50 flex items-center justify-center bg-black p-0 m-0 w-screen h-screen overflow-hidden'
            : 'flex-1 relative flex items-center justify-center p-3 sm:p-4 bg-charcoal-bg min-w-0 overflow-hidden'
        }
      >
        <div
          onDoubleClick={onToggleFullscreen}
          className={
            isFullscreen
              ? 'group relative w-full h-full bg-black flex items-center justify-center overflow-hidden'
              : `group relative w-full max-h-full ${aspectClass} rounded-lg overflow-hidden border border-primary/25 viewport-glow bg-surface-variant flex items-center justify-center transition-all`
          }
        >
          {activeTrack.localUrl && !activeTrack.isAudioOnly ? (
            <video
              ref={mediaRef}
              src={activeTrack.localUrl}
              playsInline
              onTimeUpdate={(e) => onVideoTimeUpdate(e.currentTarget.currentTime)}
              onLoadedMetadata={(e) => onVideoLoadedMetadata(e.currentTarget.duration)}
              onEnded={onVideoEnded}
              className="w-full h-full object-contain bg-black transition-transform duration-200"
              style={{ filter: cssFilter, transform: cssTransform }}
            />
          ) : (
            <div className="w-full h-full overflow-hidden">
              <img
                src={activeTrack.thumbnail}
                alt={`Fotograma de reproducción de ${activeTrack.title}`}
                referrerPolicy="no-referrer"
                className={`w-full h-full ${isFullscreen ? 'object-cover' : 'object-cover'} transition-all duration-200 ${
                  isPlaying ? 'cinema-ken-burns' : ''
                }`}
                style={{ filter: cssFilter }}
              />
              {activeTrack.localUrl && activeTrack.isAudioOnly && (
                <audio
                  ref={mediaRef as unknown as RefObject<HTMLAudioElement>}
                  src={activeTrack.localUrl}
                  onTimeUpdate={(e) => onVideoTimeUpdate(e.currentTarget.currentTime)}
                  onLoadedMetadata={(e) => onVideoLoadedMetadata(e.currentTarget.duration)}
                  onEnded={onVideoEnded}
                />
              )}
              {(videoFx.rotation !== 0 || videoFx.flipH || videoFx.flipV) && (
                <div
                  className="pointer-events-none absolute inset-0"
                  style={{ transform: cssTransform }}
                />
              )}
            </div>
          )}

          {/* Subtle cinematic gradient scrims */}
          <div className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-charcoal-bg/85 to-transparent pointer-events-none" />
          <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-charcoal-bg/90 to-transparent pointer-events-none" />

          {/* Top centered media title */}
          <div className="absolute inset-x-0 top-3 flex items-center justify-center pointer-events-none px-4">
            <div className="inline-flex items-center gap-2.5 px-3.5 py-1 rounded-full bg-charcoal-bg/65 backdrop-blur-md border border-white/10 max-w-full">
              <span className="font-headline text-[13px] font-semibold text-on-surface truncate">
                {activeTrack.title}
              </span>
              <span className="w-1 h-1 rounded-full bg-outline shrink-0" aria-hidden="true" />
              <span className="font-mono text-[11px] text-primary whitespace-nowrap shrink-0">
                {activeTrack.codecTag}
              </span>
            </div>
          </div>

          {/* Corner fullscreen toggle button (normal view) */}
          {!isFullscreen && (
            <button
              type="button"
              onClick={onToggleFullscreen}
              aria-label="Pantalla completa"
              title="Pantalla completa (F)"
              className="absolute bottom-3 right-3 z-10 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-charcoal-bg/75 hover:bg-primary hover:text-on-primary text-on-surface backdrop-blur-md border border-white/10 text-[12px] font-medium opacity-85 sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100 transition-all cursor-pointer"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Pantalla completa</span>
            </button>
          )}

          {/* Subtitle overlay */}
          {subtitles.enabled && subtitleText && (
            <div
              className={`absolute inset-x-0 flex justify-center px-6 pointer-events-none ${
                isFullscreen ? 'bottom-20' : 'bottom-4'
              }`}
            >
              <p
                className="px-4 py-1.5 rounded-full bg-charcoal-bg/75 backdrop-blur-md text-on-surface font-body text-center leading-snug max-w-3xl"
                style={{ fontSize: `${isFullscreen ? Math.max(subtitles.fontSize, 20) : subtitles.fontSize}px` }}
              >
                {subtitleText}
              </p>
            </div>
          )}

          {/* Fullscreen floating bottom controls bar */}
          {isFullscreen && (
            <div className="absolute inset-x-0 bottom-0 z-20 p-4 sm:p-5 bg-gradient-to-t from-black/85 via-black/45 to-transparent flex flex-col gap-2.5 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 focus-within:opacity-100 transition-opacity duration-200">
              <div className="flex items-center gap-3">
                <span className="font-mono text-[12px] text-white tabular-nums shrink-0 w-16">
                  {formatTime(currentSec)}
                </span>
                <div className="relative flex-1 flex items-center h-5">
                  <div className="w-full h-1 rounded-full bg-white/25 relative">
                    <div
                      className="h-full rounded-full bg-primary relative"
                      style={{ width: `${progressPct}%` }}
                    >
                      <span className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 w-3 h-3 rounded-full bg-white border-2 border-primary shadow" />
                    </div>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={safeDuration}
                    step={1}
                    value={Math.min(safeDuration, currentSec)}
                    onChange={(e) => onSeek(Number(e.target.value))}
                    aria-label="Barra de progreso"
                    className="absolute inset-0 w-full opacity-0 cursor-pointer"
                  />
                </div>
                <span className="font-mono text-[12px] text-white/80 tabular-nums shrink-0 w-16 text-right">
                  {formatTime(safeDuration)}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={onTogglePlay}
                    aria-label={isPlaying ? 'Pausar' : 'Reproducir'}
                    className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-primary text-on-primary hover:bg-primary-soft transition-colors cursor-pointer"
                  >
                    {isPlaying ? (
                      <Pause className="w-4 h-4 fill-current" />
                    ) : (
                      <Play className="w-4 h-4 fill-current translate-x-[1px]" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={onToggleMute}
                    aria-label={isMuted ? 'Activar sonido' : 'Silenciar'}
                    className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
                  >
                    {isMuted || volume === 0 ? (
                      <VolumeX className="w-4 h-4" />
                    ) : (
                      <Volume2 className="w-4 h-4" />
                    )}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={onToggleFullscreen}
                  aria-label="Salir de pantalla completa"
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-white/15 hover:bg-primary hover:text-on-primary text-white text-[12px] font-medium backdrop-blur-md transition-colors cursor-pointer"
                >
                  <Minimize2 className="w-4 h-4" />
                  <span>Salir de pantalla completa</span>
                </button>
              </div>
            </div>
          )}

          {/* Drag & drop overlay */}
          {isDragOver && (
            <div className="absolute inset-0 z-30 flex flex-col items-center justify-center gap-2 bg-charcoal-bg/85 border-2 border-dashed border-primary rounded-lg backdrop-blur-sm">
              <Upload className="w-8 h-8 text-primary" />
              <p className="font-headline text-[15px] font-semibold text-on-surface">
                Suelta archivos de vídeo o audio para reproducir
              </p>
              <span className="text-[12px] text-on-surface-variant">
                Compatible con MP4, WebM, MOV, MP3, FLAC, WAV
              </span>
            </div>
          )}
        </div>

        {/* Floating Effects & Filters Panel */}
        {!isFullscreen && showEffects && (
          <EffectsPanel
            activeTab={effectsTab}
            onTabChange={onEffectsTabChange}
            onClose={onCloseEffects}
            eqPreset={eqPreset}
            eqBands={eqBands}
            onSelectEqPreset={onSelectEqPreset}
            onChangeEqBand={onChangeEqBand}
            videoFx={videoFx}
            onChangeVideoFx={onChangeVideoFx}
            subtitles={subtitles}
            onChangeSubtitles={onChangeSubtitles}
          />
        )}

        {/* Media Info Popover */}
        {!isFullscreen && showInfo && (
          <aside
            aria-label="Información del medio"
            className="absolute right-5 bottom-5 z-20 w-72 rounded-md bg-slate-surface border border-outline floating-panel-shadow p-4"
          >
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-headline text-[14px] font-semibold text-on-surface">
                Información del medio
              </h2>
              <button
                type="button"
                onClick={onCloseInfo}
                aria-label="Cerrar información"
                className="text-on-surface-variant hover:text-on-surface cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <dl className="divide-y divide-outline-variant rounded bg-charcoal-bg border border-outline-variant">
              <div className="px-3 py-2 flex flex-col gap-0.5">
                <dt className="text-[11px] font-medium text-on-surface-variant">Códec de vídeo</dt>
                <dd className="font-mono text-[12px] text-on-surface">{activeTrack.resolution}</dd>
              </div>
              <div className="px-3 py-2 flex flex-col gap-0.5">
                <dt className="text-[11px] font-medium text-on-surface-variant">Pista de audio</dt>
                <dd className="font-mono text-[12px] text-on-surface">{activeTrack.audioSpec}</dd>
              </div>
              <div className="px-3 py-2 flex flex-col gap-0.5">
                <dt className="text-[11px] font-medium text-on-surface-variant">Decodificador HW</dt>
                <dd className="font-mono text-[12px] text-primary">{activeTrack.decoder}</dd>
              </div>
              <div className="px-3 py-2 flex flex-col gap-0.5">
                <dt className="text-[11px] font-medium text-on-surface-variant">Tamaño</dt>
                <dd className="font-mono text-[12px] text-on-surface tabular-nums">
                  {activeTrack.sizeLabel}
                </dd>
              </div>
            </dl>
          </aside>
        )}
      </section>

      {/* Right Collapsible Playlist Sidebar */}
      {!isFullscreen && showPlaylist && (
        <aside
          aria-label="Lista de reproducción"
          className="hidden md:flex w-72 shrink-0 flex-col bg-slate-surface"
        >
          <div className="p-3 border-b border-white/[0.05] flex flex-col gap-2.5">
            <div className="flex items-center justify-between gap-1.5">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={onOpenLocalFile}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-surface-container-high/60 hover:bg-surface-container-high text-on-surface hover:text-primary text-[12px] font-medium whitespace-nowrap transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Archivos</span>
                </button>
                <button
                  type="button"
                  onClick={onOpenUrlModal}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-surface-container-high/60 hover:bg-surface-container-high text-on-surface hover:text-primary text-[12px] font-medium whitespace-nowrap transition-colors cursor-pointer"
                >
                  <Link2 className="w-3.5 h-3.5" />
                  <span>URL</span>
                </button>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  aria-label="Repetir"
                  aria-pressed={repeat}
                  title="Repetir lista"
                  onClick={onToggleRepeat}
                  className={`inline-flex items-center justify-center w-7 h-7 rounded-sm transition-colors cursor-pointer ${
                    repeat
                      ? 'bg-primary/15 text-primary'
                      : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high'
                  }`}
                >
                  <Repeat className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="Aleatorio"
                  aria-pressed={shuffle}
                  title="Modo aleatorio"
                  onClick={onToggleShuffle}
                  className={`inline-flex items-center justify-center w-7 h-7 rounded-sm transition-colors cursor-pointer ${
                    shuffle
                      ? 'bg-primary/15 text-primary'
                      : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high'
                  }`}
                >
                  <Shuffle className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="Ocultar lista"
                  title="Ocultar lista"
                  onClick={onCollapsePlaylist}
                  className="inline-flex items-center justify-center w-7 h-7 rounded-sm text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="relative flex items-center">
              <Search className="w-3.5 h-3.5 text-on-surface-variant absolute left-2.5 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filtrar lista..."
                aria-label="Filtrar lista"
                className="w-full pl-8 pr-2.5 py-1.5 rounded bg-charcoal-bg border border-outline-variant text-on-surface placeholder-on-surface-variant text-[12px] focus:border-primary focus:outline-none"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto vlc-scroll p-2">
            {filteredQueue.length === 0 ? (
              <div className="p-4 text-center text-[12px] text-on-surface-variant">
                No se encontraron pistas.
              </div>
            ) : (
              <ul className="flex flex-col gap-1">
                {filteredQueue.map((track, idx) => {
                  const isActive = track.id === activeTrack.id;
                  return (
                    <li
                      key={track.id}
                      onClick={() => onSelectTrack(track.id)}
                      className={`group flex items-center justify-between gap-2 px-2.5 py-2 rounded-sm cursor-pointer transition-colors ${
                        isActive
                          ? 'bg-primary/12 text-on-surface'
                          : 'hover:bg-surface-container-high/55 text-on-surface'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className={`font-mono text-[11px] tabular-nums shrink-0 ${
                            isActive ? 'text-primary font-medium' : 'text-on-surface-variant'
                          }`}
                        >
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <span className="text-[12px] truncate">{track.title}</span>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span
                          className={`font-mono text-[11px] tabular-nums ${
                            isActive ? 'text-primary' : 'text-on-surface-variant'
                          }`}
                        >
                          {track.durationLabel}
                        </span>
                        <button
                          type="button"
                          aria-label={`Quitar ${track.title}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            onRemoveFromQueue(track.id);
                          }}
                          className={`text-on-surface-variant hover:text-error transition-opacity cursor-pointer ${
                            isActive ? 'opacity-90' : 'opacity-0 group-hover:opacity-100'
                          }`}
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <div className="px-3 py-2 border-t border-outline-variant flex items-center justify-between text-[11px] font-mono text-on-surface-variant">
            <span className="tabular-nums">
              {queueTracks.length} {queueTracks.length === 1 ? 'pista' : 'pistas'} ·{' '}
              {sumDurations(queueTracks)}
            </span>
            <span className="text-primary">Vulkan HW</span>
          </div>
        </aside>
      )}
    </main>
  );
}
