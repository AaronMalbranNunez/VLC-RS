import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Download,
  FolderOpen,
  Minus,
  Palette,
  Play,
  Rocket,
  X,
} from 'lucide-react';
import { ThemeId } from '../types/media';
import { INSTALLER_THEME_IDS, THEME_PALETTES } from '../data/themes';
import { BrandMark } from './BrandMark';

interface InstallerViewProps {
  activeTheme: ThemeId;
  onSelectTheme: (id: ThemeId, origin?: { x: number; y: number }) => void;
  onFinish: () => void;
  onClose: () => void;
}

const STEPS = [
  { num: 1, title: 'Bienvenida', subtitle: 'Licencia MIT / GPL' },
  { num: 2, title: 'Componentes', subtitle: 'Códecs y Vulkan' },
  { num: 3, title: 'Tema Visual', subtitle: '' },
  { num: 4, title: 'Instalación', subtitle: '' },
] as const;

export function InstallerView({
  activeTheme,
  onSelectTheme,
  onFinish,
  onClose,
}: InstallerViewProps) {
  const [step, setStep] = useState<number>(3);
  const [vulkanEnabled, setVulkanEnabled] = useState(true);
  const [fileAssocEnabled, setFileAssocEnabled] = useState(true);
  const [progress, setProgress] = useState(100);
  const [taskLabel, setTaskLabel] = useState('Extrayendo vlc-rs-core y bibliotecas multimedia...');

  const totalMb = 98 + (vulkanEnabled ? 28 : 0) + (fileAssocEnabled ? 16 : 0);
  const currentPalette = THEME_PALETTES[activeTheme];

  useEffect(() => {
    if (step !== 4) return;
    setProgress(8);
    setTaskLabel('Verificando entorno y preparando directorios...');
    const t1 = window.setTimeout(() => {
      setProgress(42);
      setTaskLabel('Extrayendo núcleo VLC-RS y FFmpeg 7.1...');
    }, 320);
    const t2 = window.setTimeout(() => {
      setProgress(78);
      setTaskLabel(`Configurando tema ${currentPalette.shortName}...`);
    }, 780);
    const t3 = window.setTimeout(() => {
      setProgress(100);
      setTaskLabel('Instalación completada correctamente.');
    }, 1260);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, [step, currentPalette.shortName]);

  return (
    <main className="flex-1 overflow-y-auto vlc-scroll bg-charcoal-bg flex items-center justify-center p-4 sm:p-6">
      <div
        className="w-full max-w-5xl rounded-lg border border-outline-variant bg-slate-surface overflow-hidden flex flex-col viewport-glow"
        style={{ transition: 'background-color 180ms ease-out, border-color 180ms ease-out' }}
      >
        {/* Window Title Bar */}
        <div className="flex items-center justify-between gap-4 px-4 py-2.5 border-b border-outline-variant bg-charcoal-bg">
          <div className="flex items-center gap-2.5 min-w-0">
            <BrandMark />
            <span className="font-headline text-[14px] font-semibold text-on-surface whitespace-nowrap">
              Instalador de VLC-RS
            </span>
            <span className="hidden sm:inline font-mono text-[11px] text-on-surface-variant">
              v0.9.4 · Rust
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full font-mono text-[11px] border border-outline-variant text-primary-light">
              FFmpeg 7.1 · Vulkan
            </span>
            <div className="flex items-center gap-1 pl-2 border-l border-outline-variant">
              <button
                type="button"
                onClick={onClose}
                aria-label="Minimizar"
                className="w-7 h-7 rounded-sm flex items-center justify-center text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high cursor-pointer"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar instalador"
                className="w-7 h-7 rounded-sm flex items-center justify-center text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Body Grid: Left Stepper + Right Content */}
        <div className="grid grid-cols-1 md:grid-cols-12 min-h-[540px]">
          {/* Stepper Sidebar */}
          <aside className="md:col-span-4 lg:col-span-3 border-b md:border-b-0 md:border-r border-outline-variant bg-charcoal-bg p-4 flex flex-col justify-between gap-6">
            <div className="flex flex-col gap-5">
              <div className="flex flex-col gap-1">
                <span className="font-headline text-[22px] font-semibold text-on-surface">
                  VLC-RS
                </span>
                <p className="text-[12px] text-on-surface-variant leading-relaxed">
                  Reproductor multimedia nativo con aceleración por hardware y temas oscuros.
                </p>
              </div>

              <nav aria-label="Pasos de instalación">
                <ol className="flex flex-row md:flex-col gap-1.5 overflow-x-auto md:overflow-visible">
                  {STEPS.map((s) => {
                    const isCurrent = step === s.num;
                    const isDone = s.num < step;
                    const subtitle =
                      s.num === 3
                        ? currentPalette.shortName
                        : s.num === 4
                        ? `${totalMb} MB requeridos`
                        : s.subtitle;
                    return (
                      <li key={s.num} className="shrink-0 md:shrink">
                        <button
                          type="button"
                          onClick={() => setStep(s.num)}
                          className={`w-full flex items-center gap-3 px-3 py-2 rounded border text-left transition-colors cursor-pointer ${
                            isCurrent
                              ? 'border-primary bg-primary/14 text-on-surface'
                              : 'border-transparent hover:bg-surface-container-high/40 text-on-surface-variant'
                          }`}
                        >
                          <span
                            className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 font-mono text-[11px] ${
                              isCurrent
                                ? 'bg-primary text-on-primary font-semibold'
                                : isDone
                                ? 'bg-primary/15 text-primary border border-primary'
                                : 'bg-slate-surface text-on-surface-variant border border-outline-variant'
                            }`}
                          >
                            {isDone ? <Check className="w-3.5 h-3.5" /> : s.num}
                          </span>
                          <div className="flex flex-col min-w-0">
                            <span
                              className={`text-[12px] font-medium whitespace-nowrap ${
                                isCurrent || isDone ? 'text-on-surface' : 'text-on-surface-variant'
                              }`}
                            >
                              {s.title}
                            </span>
                            <span
                              className={`text-[11px] truncate ${
                                s.num === 3 && isCurrent
                                  ? 'text-primary-light'
                                  : 'text-on-surface-variant'
                              }`}
                            >
                              {subtitle}
                            </span>
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ol>
              </nav>
            </div>

            <div className="hidden md:flex rounded-md p-3 border border-outline-variant bg-surface-container-high/45 flex-col gap-1">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-medium text-on-surface-variant">
                  Carpeta de destino
                </span>
                <FolderOpen className="w-3.5 h-3.5 text-primary-light" />
              </div>
              <span className="font-mono text-[11px] text-on-surface break-all">
                C:\Program Files\VLC-RS
              </span>
              <span className="text-[11px] text-on-surface-variant">Espacio libre: 84.2 GB</span>
            </div>
          </aside>

          {/* Right Step Content */}
          <div className="md:col-span-8 lg:col-span-9 p-5 sm:p-6 flex flex-col justify-between gap-6">
            {step === 1 && (
              <section className="flex flex-col gap-5">
                <div className="flex flex-col gap-1.5">
                  <h1 className="font-headline text-[24px] font-semibold text-on-surface">
                    Bienvenido al instalador de VLC-RS
                  </h1>
                  <p className="text-[13px] text-on-surface-variant max-w-prose leading-relaxed">
                    Este asistente configurará VLC-RS en tu equipo con decodificación por hardware
                    Vulkan, motor FFmpeg integrado y tu paleta visual preferida.
                  </p>
                </div>

                <div className="rounded-md p-5 border border-outline-variant bg-surface-container-high/35 flex flex-col gap-3">
                  <span className="font-headline text-[14px] font-semibold text-on-surface">
                    Resumen de la versión 0.9.4
                  </span>
                  <ul className="flex flex-col gap-2.5 text-[13px] text-on-surface-variant">
                    <li className="flex items-center gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-primary-light shrink-0" />
                      Motor de audio y vídeo ligero sin dependencias externas.
                    </li>
                    <li className="flex items-center gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-primary-light shrink-0" />
                      Soporte nativo 4K HDR, MKV, FLAC, AV1 y subtítulos ASS/SRT.
                    </li>
                    <li className="flex items-center gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-primary-light shrink-0" />
                      Paletas oscuras de alto contraste aplicables en tiempo real.
                    </li>
                  </ul>
                </div>
              </section>
            )}

            {step === 2 && (
              <section className="flex flex-col gap-5">
                <div className="flex flex-col gap-1.5">
                  <h1 className="font-headline text-[24px] font-semibold text-on-surface">
                    Componentes y códecs
                  </h1>
                  <p className="text-[13px] text-on-surface-variant">
                    Selecciona los módulos opcionales que deseas instalar junto al núcleo de VLC-RS.
                  </p>
                </div>

                <div className="flex flex-col gap-2.5">
                  <label className="flex items-center justify-between gap-4 p-4 rounded-md border border-outline-variant bg-surface-container-high/35">
                    <div className="flex items-center gap-3 min-w-0">
                      <input
                        type="checkbox"
                        checked
                        disabled
                        className="rounded-sm accent-primary w-4 h-4 shrink-0"
                      />
                      <div className="flex flex-col min-w-0">
                        <span className="font-headline text-[14px] font-semibold text-on-surface">
                          Núcleo VLC-RS + FFmpeg 7.1 (Obligatorio)
                        </span>
                        <span className="text-[12px] text-on-surface-variant">
                          Reproductor principal, biblioteca multimedia y gestor M3U8.
                        </span>
                      </div>
                    </div>
                    <span className="font-mono text-[12px] text-primary-light shrink-0 tabular-nums">
                      98 MB
                    </span>
                  </label>

                  <label className="flex items-center justify-between gap-4 p-4 rounded-md border border-outline-variant bg-surface-container-high/35 cursor-pointer hover:border-outline transition-colors">
                    <div className="flex items-center gap-3 min-w-0">
                      <input
                        type="checkbox"
                        checked={vulkanEnabled}
                        onChange={(e) => setVulkanEnabled(e.target.checked)}
                        className="rounded-sm accent-primary w-4 h-4 shrink-0 cursor-pointer"
                      />
                      <div className="flex flex-col min-w-0">
                        <span className="font-headline text-[14px] font-semibold text-on-surface">
                          Aceleración Vulkan HW &amp; Shaders HDR
                        </span>
                        <span className="text-[12px] text-on-surface-variant">
                          Tone-mapping y escalado por GPU en tiempo real.
                        </span>
                      </div>
                    </div>
                    <span className="font-mono text-[12px] text-primary-light shrink-0 tabular-nums">
                      28 MB
                    </span>
                  </label>

                  <label className="flex items-center justify-between gap-4 p-4 rounded-md border border-outline-variant bg-surface-container-high/35 cursor-pointer hover:border-outline transition-colors">
                    <div className="flex items-center gap-3 min-w-0">
                      <input
                        type="checkbox"
                        checked={fileAssocEnabled}
                        onChange={(e) => setFileAssocEnabled(e.target.checked)}
                        className="rounded-sm accent-primary w-4 h-4 shrink-0 cursor-pointer"
                      />
                      <div className="flex flex-col min-w-0">
                        <span className="font-headline text-[14px] font-semibold text-on-surface">
                          Asociación de archivos (.mkv, .mp4, .flac)
                        </span>
                        <span className="text-[12px] text-on-surface-variant">
                          Añade acceso directo al menú contextual del sistema.
                        </span>
                      </div>
                    </div>
                    <span className="font-mono text-[12px] text-primary-light shrink-0 tabular-nums">
                      16 MB
                    </span>
                  </label>
                </div>

                <div className="flex justify-end font-mono text-[12px] text-on-surface-variant tabular-nums">
                  Total estimado: <span className="text-on-surface ml-1.5">{totalMb} MB</span>
                </div>
              </section>
            )}

            {step === 3 && (
              <section className="flex flex-col gap-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex flex-col gap-1">
                    <h1 className="font-headline text-[24px] font-semibold text-on-surface">
                      Elige tu paleta de color
                    </h1>
                    <p className="text-[13px] text-on-surface-variant">
                      Haz clic en cualquier tema para previsualizarlo al instante en todo VLC-RS.
                    </p>
                  </div>
                  <span className="px-3 py-1 rounded-full font-mono text-[11px] border border-outline-variant text-primary-light shrink-0">
                    Activo: {currentPalette.shortName}
                  </span>
                </div>

                <div
                  role="radiogroup"
                  aria-label="Selector de paleta de color"
                  className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-stretch"
                >
                  {INSTALLER_THEME_IDS.map((id) => {
                    const p = THEME_PALETTES[id];
                    const selected = activeTheme === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={(e) => onSelectTheme(id, { x: e.clientX, y: e.clientY })}
                        className="text-left flex flex-col justify-between gap-3.5 rounded-lg p-3.5 cursor-pointer h-full transition-transform hover:-translate-y-0.5"
                        style={{
                          backgroundColor: p.bg,
                          border: selected ? `2px solid ${p.accent}` : `1px solid ${p.borderStrong}`,
                          color: p.text,
                          boxShadow: selected ? `0 0 24px ${p.glow}` : 'none',
                        }}
                      >
                        <div className="flex flex-col gap-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className="font-headline text-[14px] font-semibold"
                              style={{ color: p.text }}
                            >
                              {p.shortName}
                            </span>
                            <span
                              className="w-5 h-5 rounded-full flex items-center justify-center shrink-0"
                              style={{
                                backgroundColor: selected ? p.accent : p.surface,
                                border: `1px solid ${selected ? p.accent : p.borderStrong}`,
                              }}
                            >
                              {selected && (
                                <Check className="w-3 h-3" style={{ color: p.onAccent }} />
                              )}
                            </span>
                          </div>
                          <span className="font-mono text-[11px]" style={{ color: p.accentSoft }}>
                            {p.tag}
                          </span>
                          <p className="text-[12px] leading-snug pt-0.5" style={{ color: p.textMuted }}>
                            {p.description}
                          </p>
                        </div>

                        {/* Mini Player Preview */}
                        <div
                          className="rounded-md p-2.5 flex flex-col gap-2 border"
                          style={{ backgroundColor: p.surface, borderColor: p.borderStrong }}
                        >
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="font-headline font-semibold" style={{ color: p.text }}>
                              VLC-RS
                            </span>
                            <span className="font-mono" style={{ color: p.accentSoft }}>
                              FFmpeg
                            </span>
                          </div>
                          <div
                            className="px-2 py-1 rounded-sm text-[11px] truncate"
                            style={{ backgroundColor: p.accentTint, color: p.text }}
                          >
                            NeoTokyo_2088.mkv
                          </div>
                          <div className="flex items-center gap-2 pt-0.5">
                            <span
                              className="inline-flex items-center justify-center w-6 h-6 rounded-full shrink-0"
                              style={{ backgroundColor: p.accent, color: p.onAccent }}
                            >
                              <Play className="w-3 h-3 fill-current translate-x-[0.5px]" />
                            </span>
                            <div
                              className="flex-1 h-1 rounded-full"
                              style={{ backgroundColor: p.surfaceHigh }}
                            >
                              <div
                                className="h-full rounded-full w-2/3"
                                style={{ backgroundColor: p.accent }}
                              />
                            </div>
                          </div>
                        </div>

                        {/* Swatches */}
                        <div className="grid grid-cols-4 gap-1.5">
                          {p.swatches.map((hex, i) => (
                            <div
                              key={`${id}-${hex}`}
                              className="h-5 rounded-sm"
                              style={{
                                backgroundColor: hex,
                                border: i < 2 ? `1px solid ${p.borderStrong}` : 'none',
                              }}
                            />
                          ))}
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="rounded-md px-3.5 py-2.5 border border-outline-variant bg-surface-container-high/35 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 text-[12px] text-on-surface">
                    <Palette className="w-4 h-4 text-primary-light shrink-0" />
                    <span>
                      Aplicar el tema seleccionado también al reproductor y la biblioteca multimedia
                    </span>
                  </div>
                  <span className="font-mono text-[11px] text-primary-light shrink-0">
                    Incluido
                  </span>
                </div>
              </section>
            )}

            {step === 4 && (
              <section className="flex flex-col gap-5">
                <div className="flex flex-col gap-1.5">
                  <h1 className="font-headline text-[24px] font-semibold text-on-surface">
                    {progress < 100 ? 'Instalando VLC-RS...' : 'Instalación completada'}
                  </h1>
                  <p className="text-[13px] text-on-surface-variant">
                    {progress < 100
                      ? 'Copiando módulos seleccionados y aplicando el tema visual.'
                      : 'Todo listo para abrir el reproductor con tus preferencias guardadas.'}
                  </p>
                </div>

                <div className="rounded-md p-5 border border-outline-variant bg-surface-container-high/35 flex flex-col gap-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[13px] font-medium text-on-surface">{taskLabel}</span>
                    <span className="font-mono text-[12px] text-primary-light tabular-nums shrink-0">
                      {progress}%
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full overflow-hidden bg-charcoal-bg">
                    <div
                      className="h-full rounded-full bg-primary transition-all duration-300"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <span className="font-mono text-[12px] text-on-surface-variant">
                      Tema aplicado: {currentPalette.shortName} · {totalMb} MB
                    </span>
                    {progress === 100 && (
                      <span className="inline-flex items-center gap-1.5 font-mono text-[12px] text-success">
                        <CheckCircle2 className="w-4 h-4" />
                        Listo para iniciar
                      </span>
                    )}
                  </div>
                </div>
              </section>
            )}

            {/* Wizard Footer Navigation */}
            <div className="flex items-center justify-between pt-4 border-t border-outline-variant">
              <button
                type="button"
                onClick={() => setStep((s) => Math.max(1, s - 1))}
                style={{ visibility: step === 1 ? 'hidden' : 'visible' }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded border border-outline-variant bg-surface-container-high/45 text-on-surface text-[13px] font-medium hover:bg-surface-container-high transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Atrás</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (step < 4) {
                    setStep((s) => s + 1);
                  } else {
                    onFinish();
                  }
                }}
                className="inline-flex items-center gap-2 px-5 py-2 rounded bg-primary text-on-primary hover:bg-primary-soft text-[13px] font-medium transition-colors cursor-pointer"
              >
                {step < 3 ? (
                  <>
                    <span>Continuar</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                ) : step === 3 ? (
                  <>
                    <Download className="w-4 h-4" />
                    <span>Instalar VLC-RS</span>
                  </>
                ) : (
                  <>
                    <Rocket className="w-4 h-4" />
                    <span>Abrir VLC-RS</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
