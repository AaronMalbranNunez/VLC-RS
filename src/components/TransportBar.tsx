import {
  Camera,
  ChevronDown,
  Info,
  ListMusic,
  Maximize2,
  Minimize2,
  MonitorPlay,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  SlidersHorizontal,
  Square,
  StepForward,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { AppView, MediaTrack } from '../types/media';
import { formatTime } from '../data/catalog';

interface TransportBarProps {
  activeView: AppView;
  activeTrack: MediaTrack;
  isPlaying: boolean;
  currentSec: number;
  durationSec: number;
  playbackRate: number;
  volume: number;
  isMuted: boolean;
  abLoopActive: boolean;
  abStartPct: number;
  abEndPct: number;
  showPlaylist: boolean;
  showEffects: boolean;
  showInfo: boolean;
  isFullscreen: boolean;
  onTogglePlay: () => void;
  onStop: () => void;
  onPrev: () => void;
  onNext: () => void;
  onFrameStep: () => void;
  onSeek: (sec: number) => void;
  onChangeRate: (rate: number) => void;
  onChangeVolume: (vol: number) => void;
  onToggleMute: () => void;
  onSnapshot: () => void;
  onTogglePlaylist: () => void;
  onToggleEffects: () => void;
  onToggleInfo: () => void;
  onToggleFullscreen: () => void;
  onSwitchView: (view: AppView) => void;
  onToggleAbLoop: () => void;
}

const SPEED_OPTIONS = [0.25, 0.5, 1, 1.25, 1.5, 2, 4];

export function TransportBar({
  activeView,
  activeTrack,
  isPlaying,
  currentSec,
  durationSec,
  playbackRate,
  volume,
  isMuted,
  abLoopActive,
  abStartPct,
  abEndPct,
  showPlaylist,
  showEffects,
  showInfo,
  isFullscreen,
  onTogglePlay,
  onStop,
  onPrev,
  onNext,
  onFrameStep,
  onSeek,
  onChangeRate,
  onChangeVolume,
  onToggleMute,
  onSnapshot,
  onTogglePlaylist,
  onToggleEffects,
  onToggleInfo,
  onToggleFullscreen,
  onSwitchView,
  onToggleAbLoop,
}: TransportBarProps) {
  const safeDuration = Math.max(1, durationSec || activeTrack.durationSec || 1);
  const progressPct = Math.max(0, Math.min(100, (currentSec / safeDuration) * 100));
  const effectiveVolume = isMuted ? 0 : volume;
  const volPct = Math.max(0, Math.min(100, (effectiveVolume / 200) * 100));

  return (
    <footer className="bg-slate-surface px-4 pt-2.5 pb-3 flex flex-col gap-2 shrink-0 z-30">
      {/* Seek Timeline with A-B Loop Highlight */}
      <div className="flex items-center gap-3">
        <span className="font-mono text-[12px] text-on-surface tabular-nums shrink-0 w-16">
          {formatTime(currentSec)}
        </span>

        <div className="relative flex-1 flex items-center h-5 group">
          <div className="w-full h-1 rounded-full bg-white/10 relative overflow-visible">
            {abLoopActive && (
              <>
                <div
                  className="absolute inset-y-0 bg-primary/25 border-x-2 border-primary/80 pointer-events-none"
                  style={{
                    left: `${abStartPct}%`,
                    width: `${Math.max(1, abEndPct - abStartPct)}%`,
                  }}
                />
                <span
                  className="absolute -top-3.5 -translate-x-1/2 text-primary font-mono text-[10px] leading-none pointer-events-none"
                  style={{ left: `${abStartPct}%` }}
                >
                  A
                </span>
                <span
                  className="absolute -top-3.5 -translate-x-1/2 text-primary font-mono text-[10px] leading-none pointer-events-none"
                  style={{ left: `${abEndPct}%` }}
                >
                  B
                </span>
              </>
            )}

            <div
              className="h-full rounded-full bg-primary relative"
              style={{ width: `${progressPct}%` }}
            >
              <span className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 w-3 h-3 rounded-full bg-on-surface border-2 border-primary shadow" />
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

        <span className="font-mono text-[12px] text-on-surface-variant tabular-nums shrink-0 w-16 text-right">
          {formatTime(safeDuration)}
        </span>
      </div>

      {/* Balanced 3-Column Transport Row */}
      <div className="grid grid-cols-3 items-center gap-3">
        {/* Left Zone */}
        {activeView === 'library' ? (
          <div className="flex items-center gap-2.5 justify-self-start min-w-0">
            <img
              src={activeTrack.thumbnail}
              alt={activeTrack.title}
              referrerPolicy="no-referrer"
              className="w-10 h-7 rounded-sm object-cover shrink-0 border border-outline-variant bg-surface-variant"
            />
            <div className="flex flex-col min-w-0">
              <span className="text-[12px] font-medium text-on-surface truncate">
                {activeTrack.title}
              </span>
              <span className="font-mono text-[11px] text-primary truncate">
                {activeTrack.codecTag} · {isPlaying ? 'Reproduciendo' : 'En pausa'}
              </span>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-1.5 justify-self-start">
            <div className="relative inline-flex items-center">
              <label htmlFor="speed-select" className="sr-only">
                Velocidad de reproducción
              </label>
              <select
                id="speed-select"
                value={playbackRate}
                onChange={(e) => onChangeRate(Number(e.target.value))}
                className="appearance-none rounded-full bg-charcoal-bg border border-outline-variant hover:border-outline text-on-surface font-mono text-[12px] pl-3 pr-7 py-1 focus:border-primary focus:outline-none cursor-pointer transition-colors"
              >
                {SPEED_OPTIONS.map((spd) => (
                  <option key={spd} value={spd} className="bg-slate-surface text-on-surface">
                    {spd.toFixed(2)}x
                  </option>
                ))}
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-on-surface-variant pointer-events-none absolute right-2" />
            </div>

            <button
              type="button"
              onClick={onSnapshot}
              title="Tomar captura del fotograma"
              className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high/70 text-[12px] font-medium whitespace-nowrap transition-colors cursor-pointer"
            >
              <Camera className="w-3.5 h-3.5" />
              <span>Captura</span>
            </button>

            <button
              type="button"
              onClick={onToggleAbLoop}
              aria-pressed={abLoopActive}
              title="Activar o desactivar bucle A-B"
              className={`hidden md:inline-flex items-center px-2 py-1 rounded-full font-mono text-[11px] whitespace-nowrap transition-colors cursor-pointer ${
                abLoopActive
                  ? 'bg-primary/15 text-primary border border-primary/40'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high/70 border border-transparent'
              }`}
            >
              A–B
            </button>
          </div>
        )}

        {/* Center Zone: Primary Transport Controls */}
        <div className="flex items-center gap-1.5 justify-self-center">
          <button
            type="button"
            onClick={onPrev}
            aria-label="Pista anterior"
            title="Anterior"
            className="inline-flex items-center justify-center w-8 h-8 rounded-full text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high/70 transition-colors cursor-pointer"
          >
            <SkipBack className="w-4 h-4" />
          </button>

          {activeView === 'player' && (
            <button
              type="button"
              onClick={onFrameStep}
              aria-label="Avanzar fotograma"
              title="Avanzar 1 segundo"
              className="hidden sm:inline-flex items-center justify-center w-8 h-8 rounded-full text-on-surface-variant hover:text-primary hover:bg-surface-container-high/70 transition-colors cursor-pointer"
            >
              <StepForward className="w-4 h-4" />
            </button>
          )}

          <button
            type="button"
            onClick={onTogglePlay}
            aria-label={isPlaying ? 'Pausar' : 'Reproducir'}
            title={isPlaying ? 'Pausar (Espacio)' : 'Reproducir (Espacio)'}
            className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-primary text-on-primary hover:bg-primary-soft transition-colors mx-1 cursor-pointer shrink-0"
          >
            {isPlaying ? (
              <Pause className="w-5 h-5 fill-current" />
            ) : (
              <Play className="w-5 h-5 fill-current translate-x-[1px]" />
            )}
          </button>

          <button
            type="button"
            onClick={onStop}
            aria-label="Detener"
            title="Detener"
            className="inline-flex items-center justify-center w-8 h-8 rounded-full text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high/70 transition-colors cursor-pointer"
          >
            <Square className="w-3.5 h-3.5 fill-current" />
          </button>

          <button
            type="button"
            onClick={onNext}
            aria-label="Siguiente pista"
            title="Siguiente"
            className="inline-flex items-center justify-center w-8 h-8 rounded-full text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high/70 transition-colors cursor-pointer"
          >
            <SkipForward className="w-4 h-4" />
          </button>
        </div>

        {/* Right Zone: Volume (0–200%) + Panel Toggles */}
        <div className="flex items-center gap-3 justify-self-end">
          <div className="hidden sm:flex items-center gap-1.5">
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={isMuted ? 'Activar sonido' : 'Silenciar volumen'}
              className="inline-flex items-center justify-center w-7 h-7 rounded-full text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer"
            >
              {effectiveVolume === 0 ? (
                <VolumeX className="w-4 h-4" />
              ) : (
                <Volume2 className="w-4 h-4" />
              )}
            </button>
            <div className="relative w-20 h-5 flex items-center">
              <div className="w-full h-1 rounded-full bg-white/10 relative">
                <div
                  className="h-full rounded-full bg-primary relative"
                  style={{ width: `${volPct}%` }}
                >
                  <span className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 w-2.5 h-2.5 rounded-full bg-on-surface border border-primary" />
                </div>
              </div>
              <input
                type="range"
                min={0}
                max={200}
                value={effectiveVolume}
                onChange={(e) => onChangeVolume(Number(e.target.value))}
                aria-label="Volumen hasta 200 por ciento"
                className="absolute inset-0 w-full opacity-0 cursor-pointer"
              />
            </div>
            <span className="font-mono text-[12px] text-primary tabular-nums w-10 text-right">
              {effectiveVolume}%
            </span>
          </div>

          {activeView === 'library' ? (
            <button
              type="button"
              onClick={() => onSwitchView('player')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface-container-high/80 hover:bg-primary hover:text-on-primary text-on-surface text-[12px] font-medium whitespace-nowrap transition-colors cursor-pointer"
            >
              <MonitorPlay className="w-3.5 h-3.5" />
              <span>Vista de vídeo</span>
            </button>
          ) : (
            <div className="flex items-center gap-1">
              <button
                type="button"
                aria-pressed={showPlaylist}
                onClick={onTogglePlaylist}
                title="Mostrar u ocultar lista"
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[12px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  showPlaylist
                    ? 'bg-primary/15 text-primary'
                    : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high/60'
                }`}
              >
                <ListMusic className="w-3.5 h-3.5" />
                <span className="hidden xl:inline">Lista</span>
              </button>

              <button
                type="button"
                aria-pressed={showEffects}
                onClick={onToggleEffects}
                title="Efectos y filtros"
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[12px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  showEffects
                    ? 'bg-primary/15 text-primary'
                    : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high/60'
                }`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span className="hidden xl:inline">Efectos</span>
              </button>

              <button
                type="button"
                aria-pressed={showInfo}
                onClick={onToggleInfo}
                title="Información del medio"
                className={`inline-flex items-center justify-center w-8 h-8 rounded-full transition-colors cursor-pointer ${
                  showInfo
                    ? 'bg-primary/15 text-primary'
                    : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high/60'
                }`}
              >
                <Info className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                aria-pressed={isFullscreen}
                aria-label={isFullscreen ? 'Salir de pantalla completa' : 'Pantalla completa'}
                title={isFullscreen ? 'Salir de pantalla completa (F)' : 'Pantalla completa (F)'}
                onClick={onToggleFullscreen}
                className={`inline-flex items-center justify-center w-8 h-8 rounded-full transition-colors cursor-pointer ${
                  isFullscreen
                    ? 'bg-primary/15 text-primary'
                    : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high/60'
                }`}
              >
                {isFullscreen ? (
                  <Minimize2 className="w-3.5 h-3.5" />
                ) : (
                  <Maximize2 className="w-3.5 h-3.5" />
                )}
              </button>
            </div>
          )}
        </div>
      </div>
    </footer>
  );
}
