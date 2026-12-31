import { RotateCcw, SlidersHorizontal, X } from 'lucide-react';
import { EqPresetId, SubtitleSettings, VideoFxSettings } from '../types/media';
import { DEFAULT_VIDEO_FX, EQ_FREQUENCIES, EQ_PRESETS } from '../data/catalog';

interface EffectsPanelProps {
  activeTab: 'eq' | 'vfx' | 'subs';
  onTabChange: (tab: 'eq' | 'vfx' | 'subs') => void;
  onClose: () => void;
  eqPreset: EqPresetId;
  eqBands: number[];
  onSelectEqPreset: (preset: Exclude<EqPresetId, 'custom'>) => void;
  onChangeEqBand: (index: number, value: number) => void;
  videoFx: VideoFxSettings;
  onChangeVideoFx: (next: VideoFxSettings) => void;
  subtitles: SubtitleSettings;
  onChangeSubtitles: (next: SubtitleSettings) => void;
}

const PRESET_ORDER: Array<Exclude<EqPresetId, 'custom'>> = [
  'flat',
  'rock',
  'pop',
  'jazz',
  'bass',
  'vocal',
];

export function EffectsPanel({
  activeTab,
  onTabChange,
  onClose,
  eqPreset,
  eqBands,
  onSelectEqPreset,
  onChangeEqBand,
  videoFx,
  onChangeVideoFx,
  subtitles,
  onChangeSubtitles,
}: EffectsPanelProps) {
  return (
    <aside
      aria-label="Efectos de Audio y Vídeo"
      className="absolute right-4 top-16 z-20 w-[min(380px,calc(100%-2rem))] rounded-lg bg-slate-surface/92 backdrop-blur-xl border-t-2 border-t-primary/70 floating-panel-shadow overflow-hidden"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/[0.06]">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-primary" />
          <h2 className="font-headline text-[14px] font-semibold text-on-surface">
            Efectos de Audio y Vídeo
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar efectos"
          className="inline-flex items-center justify-center w-6 h-6 rounded-sm text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Tabs */}
      <div className="p-3">
        <div
          role="tablist"
          aria-label="Secciones de efectos"
          className="flex items-center gap-1 p-1 rounded bg-charcoal-bg border border-outline-variant"
        >
          {(
            [
              { id: 'eq', label: 'Ecualizador' },
              { id: 'vfx', label: 'Vídeo FX' },
              { id: 'subs', label: 'Subtítulos' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`flex-1 px-2 py-1 rounded-sm text-[12px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-primary text-on-primary'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab 1: 10-Band Audio EQ */}
        {activeTab === 'eq' && (
          <div role="tabpanel" className="mt-3 flex flex-col gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {PRESET_ORDER.map((id) => {
                const isActive = eqPreset === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => onSelectEqPreset(id)}
                    className={`px-2.5 py-1 rounded-sm text-[12px] font-medium transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-primary/15 border border-primary/50 text-primary'
                        : 'bg-charcoal-bg border border-transparent text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    {EQ_PRESETS[id].label}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-10 gap-1 py-3 px-2 rounded bg-charcoal-bg border border-outline-variant">
              {EQ_FREQUENCIES.map((freq, i) => {
                const val = eqBands[i] ?? 0;
                const pct = Math.round(((val + 12) / 24) * 100);
                return (
                  <div key={freq} className="flex flex-col items-center gap-1.5">
                    <span
                      className={`font-mono text-[11px] tabular-nums ${
                        val > 0 ? 'text-primary' : 'text-on-surface-variant'
                      }`}
                    >
                      {val > 0 ? `+${val}` : val}
                    </span>
                    <div className="relative w-6 h-24 flex items-center justify-center">
                      <div className="w-0.5 h-full rounded-full bg-white/10 relative">
                        <div className="absolute inset-x-0 top-1/2 h-px bg-white/10 -mx-0.5" />
                        <div
                          className="absolute bottom-0 inset-x-0 rounded-full bg-primary"
                          style={{ height: `${pct}%` }}
                        />
                        <div
                          className="absolute left-1/2 -translate-x-1/2 w-3 h-1 rounded-full bg-on-surface shadow"
                          style={{ bottom: `calc(${pct}% - 2px)` }}
                        />
                      </div>
                      <input
                        type="range"
                        min={-12}
                        max={12}
                        step={1}
                        value={val}
                        onChange={(e) => onChangeEqBand(i, Number(e.target.value))}
                        aria-label={`Banda ${freq} Hz`}
                        className="eq-vertical-overlay absolute inset-0"
                      />
                    </div>
                    <span className="font-mono text-[10px] text-on-surface-variant">{freq}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Tab 2: Video FX */}
        {activeTab === 'vfx' && (
          <div role="tabpanel" className="mt-3 flex flex-col gap-3">
            <div className="grid grid-cols-2 gap-3">
              <label className="flex flex-col gap-1.5">
                <div className="flex justify-between text-[12px]">
                  <span className="text-on-surface-variant font-medium">Brillo</span>
                  <span className="font-mono text-primary tabular-nums">{videoFx.brightness}%</span>
                </div>
                <input
                  type="range"
                  min={50}
                  max={150}
                  value={videoFx.brightness}
                  onChange={(e) =>
                    onChangeVideoFx({ ...videoFx, brightness: Number(e.target.value) })
                  }
                  className="vlc-range w-full"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <div className="flex justify-between text-[12px]">
                  <span className="text-on-surface-variant font-medium">Contraste</span>
                  <span className="font-mono text-primary tabular-nums">{videoFx.contrast}%</span>
                </div>
                <input
                  type="range"
                  min={50}
                  max={150}
                  value={videoFx.contrast}
                  onChange={(e) =>
                    onChangeVideoFx({ ...videoFx, contrast: Number(e.target.value) })
                  }
                  className="vlc-range w-full"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <div className="flex justify-between text-[12px]">
                  <span className="text-on-surface-variant font-medium">Saturación</span>
                  <span className="font-mono text-primary tabular-nums">{videoFx.saturation}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={200}
                  value={videoFx.saturation}
                  onChange={(e) =>
                    onChangeVideoFx({ ...videoFx, saturation: Number(e.target.value) })
                  }
                  className="vlc-range w-full"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <div className="flex justify-between text-[12px]">
                  <span className="text-on-surface-variant font-medium">Gamma</span>
                  <span className="font-mono text-primary tabular-nums">
                    {(videoFx.gamma / 100).toFixed(2)}
                  </span>
                </div>
                <input
                  type="range"
                  min={50}
                  max={150}
                  value={videoFx.gamma}
                  onChange={(e) => onChangeVideoFx({ ...videoFx, gamma: Number(e.target.value) })}
                  className="vlc-range w-full"
                />
              </label>
            </div>

            <div className="grid grid-cols-3 gap-2 pt-3 border-t border-outline-variant">
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-on-surface-variant font-medium">Relación</span>
                <select
                  value={videoFx.aspectRatio}
                  onChange={(e) =>
                    onChangeVideoFx({
                      ...videoFx,
                      aspectRatio: e.target.value as VideoFxSettings['aspectRatio'],
                    })
                  }
                  className="rounded-sm bg-charcoal-bg border border-outline-variant text-on-surface font-mono text-[12px] px-2 py-1 focus:border-primary focus:outline-none cursor-pointer"
                >
                  <option value="16:9">16:9</option>
                  <option value="21:9">21:9</option>
                  <option value="4:3">4:3</option>
                  <option value="origin">Origen</option>
                </select>
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-on-surface-variant font-medium">Rotación</span>
                <select
                  value={videoFx.rotation}
                  onChange={(e) =>
                    onChangeVideoFx({
                      ...videoFx,
                      rotation: Number(e.target.value) as VideoFxSettings['rotation'],
                    })
                  }
                  className="rounded-sm bg-charcoal-bg border border-outline-variant text-on-surface font-mono text-[12px] px-2 py-1 focus:border-primary focus:outline-none cursor-pointer"
                >
                  <option value={0}>0°</option>
                  <option value={90}>90°</option>
                  <option value={180}>180°</option>
                  <option value={270}>270°</option>
                </select>
              </label>

              <div className="flex flex-col gap-1">
                <span className="text-[11px] text-on-surface-variant font-medium">Voltear</span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    aria-pressed={videoFx.flipH}
                    onClick={() => onChangeVideoFx({ ...videoFx, flipH: !videoFx.flipH })}
                    className={`flex-1 px-2 py-1 rounded-sm border text-[12px] font-medium transition-colors cursor-pointer ${
                      videoFx.flipH
                        ? 'bg-primary/15 border-primary/50 text-primary'
                        : 'bg-charcoal-bg border-outline-variant text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    H
                  </button>
                  <button
                    type="button"
                    aria-pressed={videoFx.flipV}
                    onClick={() => onChangeVideoFx({ ...videoFx, flipV: !videoFx.flipV })}
                    className={`flex-1 px-2 py-1 rounded-sm border text-[12px] font-medium transition-colors cursor-pointer ${
                      videoFx.flipV
                        ? 'bg-primary/15 border-primary/50 text-primary'
                        : 'bg-charcoal-bg border-outline-variant text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    V
                  </button>
                </div>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => onChangeVideoFx(DEFAULT_VIDEO_FX)}
                className="inline-flex items-center gap-1.5 text-[11px] text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                Restablecer filtros
              </button>
            </div>
          </div>
        )}

        {/* Tab 3: Subtitles */}
        {activeTab === 'subs' && (
          <div role="tabpanel" className="mt-3 flex flex-col gap-3">
            <div className="flex items-center justify-between py-1">
              <span className="text-[12px] font-medium text-on-surface-variant">
                Mostrar subtítulos superpuestos
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={subtitles.enabled}
                onClick={() => onChangeSubtitles({ ...subtitles, enabled: !subtitles.enabled })}
                className={`px-2.5 py-1 rounded-full text-[11px] font-medium transition-colors cursor-pointer ${
                  subtitles.enabled
                    ? 'bg-primary text-on-primary'
                    : 'bg-charcoal-bg border border-outline-variant text-on-surface-variant'
                }`}
              >
                {subtitles.enabled ? 'Activo' : 'Oculto'}
              </button>
            </div>

            <label className="flex flex-col gap-1.5">
              <div className="flex justify-between text-[12px]">
                <span className="text-on-surface-variant font-medium">Tamaño de fuente</span>
                <span className="font-mono text-primary tabular-nums">{subtitles.fontSize}px</span>
              </div>
              <input
                type="range"
                min={12}
                max={28}
                value={subtitles.fontSize}
                onChange={(e) =>
                  onChangeSubtitles({ ...subtitles, fontSize: Number(e.target.value) })
                }
                className="vlc-range w-full"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <div className="flex justify-between text-[12px]">
                <span className="text-on-surface-variant font-medium">Retraso de sincronía</span>
                <span className="font-mono text-primary tabular-nums">
                  {subtitles.delaySec > 0 ? '+' : ''}
                  {subtitles.delaySec.toFixed(1)}s
                </span>
              </div>
              <input
                type="range"
                min={-5}
                max={5}
                step={0.1}
                value={subtitles.delaySec}
                onChange={(e) =>
                  onChangeSubtitles({ ...subtitles, delaySec: Number(e.target.value) })
                }
                className="vlc-range w-full"
              />
            </label>
          </div>
        )}
      </div>
    </aside>
  );
}
