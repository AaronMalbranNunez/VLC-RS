import { useState } from 'react';
import { Check, Copy, MonitorPlay, Play } from 'lucide-react';
import { ThemeId } from '../types/media';
import { ALL_THEME_IDS, THEME_PALETTES } from '../data/themes';

interface PalettesViewProps {
  activeTheme: ThemeId;
  onSelectTheme: (id: ThemeId, origin?: { x: number; y: number }) => void;
  onOpenPlayer: () => void;
}

export function PalettesView({ activeTheme, onSelectTheme, onOpenPlayer }: PalettesViewProps) {
  const [copiedHex, setCopiedHex] = useState<string | null>(null);

  const handleCopyHex = async (hex: string) => {
    try {
      await navigator.clipboard.writeText(hex);
    } catch {
      // Clipboard API may be unavailable in restricted contexts
    }
    setCopiedHex(hex);
    window.setTimeout(() => setCopiedHex(null), 1400);
  };

  return (
    <main className="flex-1 overflow-y-auto vlc-scroll bg-charcoal-bg p-5 sm:p-8">
      <div className="max-w-6xl mx-auto flex flex-col gap-6">
        <div className="flex flex-wrap items-end justify-between gap-4 pb-2">
          <div className="flex flex-col gap-1">
            <h1 className="font-headline text-[24px] font-semibold text-on-surface">
              Alternativas de paleta de colores
            </h1>
            <p className="text-[13px] text-on-surface-variant">
              Compara las paletas oscuras de VLC-RS, copia sus códigos hexadecimales o aplica
              cualquiera al instante en todo el reproductor.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenPlayer}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-surface-container-high hover:bg-primary hover:text-on-primary text-on-surface text-[12px] font-medium whitespace-nowrap transition-colors cursor-pointer"
          >
            <MonitorPlay className="w-4 h-4" />
            <span>Volver al reproductor</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 items-stretch">
          {ALL_THEME_IDS.map((id) => {
            const p = THEME_PALETTES[id];
            const isSelected = activeTheme === id;
            return (
              <article
                key={id}
                className="flex flex-col justify-between gap-4 rounded-lg p-5 transition-transform hover:-translate-y-0.5"
                style={{
                  backgroundColor: p.bg,
                  border: isSelected ? `2px solid ${p.accent}` : `1px solid ${p.borderStrong}`,
                  color: p.text,
                  boxShadow: isSelected ? `0 0 28px ${p.glow}` : 'none',
                }}
              >
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-headline text-[16px] font-semibold" style={{ color: p.text }}>
                      {p.name}
                    </h2>
                    <span
                      className="font-mono text-[11px] shrink-0"
                      style={{ color: p.accentSoft }}
                    >
                      {p.tag}
                    </span>
                  </div>
                  <p className="text-[12px] leading-relaxed" style={{ color: p.textMuted }}>
                    {p.description}
                  </p>
                </div>

                {/* Mini Preview UI matching Stitch Alternativas_de_Paleta_de_Colores.html */}
                <div
                  className="rounded-md p-3.5 flex flex-col gap-2.5 border"
                  style={{ backgroundColor: p.surface, borderColor: p.borderStrong }}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className="font-headline text-[12px] font-semibold"
                      style={{ color: p.text }}
                    >
                      VLC-RS
                    </span>
                    <span className="font-mono text-[11px]" style={{ color: p.accentSoft }}>
                      Rust · FFmpeg
                    </span>
                  </div>
                  <div
                    className="flex items-center justify-between px-2.5 py-1.5 rounded-sm"
                    style={{ backgroundColor: p.accentTint }}
                  >
                    <span className="text-[12px] truncate" style={{ color: p.text }}>
                      01 NeoTokyo_2088.mkv
                    </span>
                    <span
                      className="font-mono text-[11px] tabular-nums ml-2 shrink-0"
                      style={{ color: p.accentSoft }}
                    >
                      02:14:08
                    </span>
                  </div>
                  <div className="flex items-center gap-2.5 pt-0.5">
                    <span
                      className="inline-flex items-center justify-center w-7 h-7 rounded-full shrink-0"
                      style={{ backgroundColor: p.accent, color: p.onAccent }}
                    >
                      <Play className="w-3.5 h-3.5 fill-current translate-x-[0.5px]" />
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
                    <span
                      className="font-mono text-[11px] tabular-nums shrink-0"
                      style={{ color: p.accentSoft }}
                    >
                      125%
                    </span>
                  </div>
                </div>

                {/* Clickable Hex Swatches */}
                <div className="grid grid-cols-4 gap-2">
                  {p.swatches.map((hex, i) => {
                    const isCopied = copiedHex === hex;
                    return (
                      <button
                        key={`${id}-${hex}`}
                        type="button"
                        onClick={() => handleCopyHex(hex)}
                        title={`Copiar ${hex}`}
                        className="group flex flex-col gap-1 text-left cursor-pointer"
                      >
                        <div
                          className="h-7 rounded-sm flex items-center justify-center transition-opacity group-hover:opacity-85"
                          style={{
                            backgroundColor: hex,
                            border: i < 2 ? `1px solid ${p.borderStrong}` : 'none',
                          }}
                        >
                          {isCopied ? (
                            <Check
                              className="w-3 h-3"
                              style={{ color: i < 2 ? p.text : p.onAccent }}
                            />
                          ) : (
                            <Copy
                              className="w-3 h-3 opacity-0 group-hover:opacity-80 transition-opacity"
                              style={{ color: i < 2 ? p.text : p.onAccent }}
                            />
                          )}
                        </div>
                        <span
                          className="font-mono text-[10px] tabular-nums"
                          style={{ color: i < 2 ? p.textMuted : p.accentSoft }}
                        >
                          {isCopied ? 'Copiado' : hex}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={(e) => onSelectTheme(id, { x: e.clientX, y: e.clientY })}
                  className="w-full py-2 px-4 rounded-md text-[12px] font-medium transition-opacity hover:opacity-90 cursor-pointer flex items-center justify-center gap-1.5"
                  style={
                    isSelected
                      ? { backgroundColor: p.accentTint, color: p.accentSoft, border: `1px solid ${p.accent}` }
                      : { backgroundColor: p.accent, color: p.onAccent }
                  }
                >
                  {isSelected ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Tema activo</span>
                    </>
                  ) : (
                    <span>Aplicar tema</span>
                  )}
                </button>
              </article>
            );
          })}
        </div>
      </div>
    </main>
  );
}
