import { useEffect, useRef, useState } from 'react';
import {
  Camera,
  Check,
  FolderOpen,
  Info,
  Library,
  Link2,
  Maximize2,
  Palette,
  Pause,
  Play,
  Repeat,
  RotateCw,
  Settings2,
  Shuffle,
  SkipBack,
  SkipForward,
  SlidersHorizontal,
  Square,
  Subtitles,
  Volume2,
  VolumeX,
  Wrench,
} from 'lucide-react';
import { AppView, ThemeId } from '../types/media';
import { ALL_THEME_IDS, THEME_PALETTES } from '../data/themes';
import { BrandMark } from './BrandMark';

interface TopMenuBarProps {
  activeView: AppView;
  onSelectView: (view: AppView) => void;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onStop: () => void;
  onPrev: () => void;
  onNext: () => void;
  repeat: boolean;
  onToggleRepeat: () => void;
  shuffle: boolean;
  onToggleShuffle: () => void;
  isMuted: boolean;
  onToggleMute: () => void;
  onOpenLocalFile: () => void;
  onOpenUrlModal: () => void;
  onToggleEffects: (tab?: 'eq' | 'vfx' | 'subs') => void;
  onTogglePlaylist: () => void;
  onToggleInfo: () => void;
  onToggleSubtitles: () => void;
  subtitlesEnabled: boolean;
  onRotateVideo: () => void;
  onSnapshot: () => void;
  onToggleFullscreen: () => void;
  onToggleAbLoop: () => void;
  abLoopActive: boolean;
  onOpenAbout: () => void;
  activeTheme: ThemeId;
  onSelectTheme: (id: ThemeId, origin?: { x: number; y: number }) => void;
}

type MenuKey =
  | 'media'
  | 'playback'
  | 'audio'
  | 'video'
  | 'subtitles'
  | 'tools'
  | 'view'
  | 'help';

export function TopMenuBar({
  activeView,
  onSelectView,
  isPlaying,
  onTogglePlay,
  onStop,
  onPrev,
  onNext,
  repeat,
  onToggleRepeat,
  shuffle,
  onToggleShuffle,
  isMuted,
  onToggleMute,
  onOpenLocalFile,
  onOpenUrlModal,
  onToggleEffects,
  onTogglePlaylist,
  onToggleInfo,
  onToggleSubtitles,
  subtitlesEnabled,
  onRotateVideo,
  onSnapshot,
  onToggleFullscreen,
  onToggleAbLoop,
  abLoopActive,
  onOpenAbout,
  activeTheme,
  onSelectTheme,
}: TopMenuBarProps) {
  const [openMenu, setOpenMenu] = useState<MenuKey | null>(null);
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    }
    function handleEsc(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpenMenu(null);
    }
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  const runAction = (fn: () => void) => {
    setOpenMenu(null);
    fn();
  };

  const menus: Array<{ key: MenuKey; label: string; isActive?: boolean }> = [
    { key: 'media', label: 'Medio' },
    { key: 'playback', label: 'Reproducción' },
    { key: 'audio', label: 'Audio' },
    { key: 'video', label: 'Vídeo' },
    { key: 'subtitles', label: 'Subtítulos' },
    { key: 'tools', label: 'Herramientas' },
    { key: 'view', label: 'Ver', isActive: activeView === 'library' },
    { key: 'help', label: 'Ayuda' },
  ];

  const renderMenuItems = (key: MenuKey) => {
    const itemCls =
      'w-full flex items-center justify-between gap-4 px-3 py-1.5 text-left text-[12px] text-on-surface hover:bg-surface-container-high hover:text-primary transition-colors rounded-sm whitespace-nowrap cursor-pointer';
    const shortcutCls = 'font-mono text-[11px] text-on-surface-variant';
    const sepCls = 'my-1 border-t border-outline-variant';

    switch (key) {
      case 'media':
        return (
          <>
            <button type="button" className={itemCls} onClick={() => runAction(onOpenLocalFile)}>
              <span className="flex items-center gap-2">
                <FolderOpen className="w-3.5 h-3.5" /> Abrir archivo local...
              </span>
              <span className={shortcutCls}>Ctrl+O</span>
            </button>
            <button type="button" className={itemCls} onClick={() => runAction(onOpenUrlModal)}>
              <span className="flex items-center gap-2">
                <Link2 className="w-3.5 h-3.5" /> Abrir flujo de red (URL)...
              </span>
              <span className={shortcutCls}>Ctrl+N</span>
            </button>
            <div className={sepCls} />
            <button
              type="button"
              className={itemCls}
              onClick={() => runAction(() => onSelectView('library'))}
            >
              <span className="flex items-center gap-2">
                <Library className="w-3.5 h-3.5" /> Biblioteca multimedia
              </span>
            </button>
            <button
              type="button"
              className={itemCls}
              onClick={() => runAction(() => onSelectView('installer'))}
            >
              <span className="flex items-center gap-2">
                <Wrench className="w-3.5 h-3.5" /> Instalador y configuración
              </span>
            </button>
          </>
        );
      case 'playback':
        return (
          <>
            <button type="button" className={itemCls} onClick={() => runAction(onTogglePlay)}>
              <span className="flex items-center gap-2">
                {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                {isPlaying ? 'Pausar' : 'Reproducir'}
              </span>
              <span className={shortcutCls}>Espacio</span>
            </button>
            <button type="button" className={itemCls} onClick={() => runAction(onStop)}>
              <span className="flex items-center gap-2">
                <Square className="w-3.5 h-3.5" /> Detener
              </span>
            </button>
            <div className={sepCls} />
            <button type="button" className={itemCls} onClick={() => runAction(onPrev)}>
              <span className="flex items-center gap-2">
                <SkipBack className="w-3.5 h-3.5" /> Pista anterior
              </span>
            </button>
            <button type="button" className={itemCls} onClick={() => runAction(onNext)}>
              <span className="flex items-center gap-2">
                <SkipForward className="w-3.5 h-3.5" /> Siguiente pista
              </span>
            </button>
            <div className={sepCls} />
            <button type="button" className={itemCls} onClick={() => runAction(onToggleRepeat)}>
              <span className="flex items-center gap-2">
                <Repeat className="w-3.5 h-3.5" /> Repetir lista
              </span>
              {repeat && <Check className="w-3.5 h-3.5 text-primary" />}
            </button>
            <button type="button" className={itemCls} onClick={() => runAction(onToggleShuffle)}>
              <span className="flex items-center gap-2">
                <Shuffle className="w-3.5 h-3.5" /> Modo aleatorio
              </span>
              {shuffle && <Check className="w-3.5 h-3.5 text-primary" />}
            </button>
            <button type="button" className={itemCls} onClick={() => runAction(onToggleAbLoop)}>
              <span className="flex items-center gap-2">Bucle A-B en barra</span>
              {abLoopActive && <Check className="w-3.5 h-3.5 text-primary" />}
            </button>
          </>
        );
      case 'audio':
        return (
          <>
            <button
              type="button"
              className={itemCls}
              onClick={() => runAction(() => onToggleEffects('eq'))}
            >
              <span className="flex items-center gap-2">
                <SlidersHorizontal className="w-3.5 h-3.5" /> Ecualizador de 10 bandas
              </span>
            </button>
            <button type="button" className={itemCls} onClick={() => runAction(onToggleMute)}>
              <span className="flex items-center gap-2">
                {isMuted ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
                {isMuted ? 'Activar sonido' : 'Silenciar audio'}
              </span>
              <span className={shortcutCls}>M</span>
            </button>
          </>
        );
      case 'video':
        return (
          <>
            <button
              type="button"
              className={itemCls}
              onClick={() => runAction(() => onToggleEffects('vfx'))}
            >
              <span className="flex items-center gap-2">
                <Settings2 className="w-3.5 h-3.5" /> Filtros y ajuste de color
              </span>
            </button>
            <button type="button" className={itemCls} onClick={() => runAction(onRotateVideo)}>
              <span className="flex items-center gap-2">
                <RotateCw className="w-3.5 h-3.5" /> Rotar 90°
              </span>
            </button>
            <button type="button" className={itemCls} onClick={() => runAction(onSnapshot)}>
              <span className="flex items-center gap-2">
                <Camera className="w-3.5 h-3.5" /> Tomar captura PNG
              </span>
            </button>
            <div className={sepCls} />
            <button type="button" className={itemCls} onClick={() => runAction(onToggleFullscreen)}>
              <span className="flex items-center gap-2">
                <Maximize2 className="w-3.5 h-3.5" /> Pantalla completa
              </span>
              <span className={shortcutCls}>F</span>
            </button>
          </>
        );
      case 'subtitles':
        return (
          <>
            <button type="button" className={itemCls} onClick={() => runAction(onToggleSubtitles)}>
              <span className="flex items-center gap-2">
                <Subtitles className="w-3.5 h-3.5" /> Mostrar subtítulos
              </span>
              {subtitlesEnabled && <Check className="w-3.5 h-3.5 text-primary" />}
            </button>
            <button
              type="button"
              className={itemCls}
              onClick={() => runAction(() => onToggleEffects('subs'))}
            >
              <span className="flex items-center gap-2">Tamaño y retraso de sincronía</span>
            </button>
          </>
        );
      case 'tools':
        return (
          <>
            <button
              type="button"
              className={itemCls}
              onClick={() => runAction(() => onToggleEffects('eq'))}
            >
              <span className="flex items-center gap-2">
                <SlidersHorizontal className="w-3.5 h-3.5" /> Efectos y filtros
              </span>
            </button>
            <button type="button" className={itemCls} onClick={() => runAction(onToggleInfo)}>
              <span className="flex items-center gap-2">
                <Info className="w-3.5 h-3.5" /> Información del medio
              </span>
            </button>
            <div className={sepCls} />
            <div className="px-3 py-1 text-[11px] font-medium text-on-surface-variant">
              Paleta de color rápida
            </div>
            {ALL_THEME_IDS.map((id) => {
              const p = THEME_PALETTES[id];
              return (
                <button
                  key={id}
                  type="button"
                  className={itemCls}
                  onClick={(e) => {
                    const origin = { x: e.clientX, y: e.clientY };
                    runAction(() => onSelectTheme(id, origin));
                  }}
                >
                  <span className="flex items-center gap-2">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: p.accent }}
                    />
                    {p.shortName}
                  </span>
                  {activeTheme === id && <Check className="w-3.5 h-3.5 text-primary" />}
                </button>
              );
            })}
            <button
              type="button"
              className={itemCls}
              onClick={() => runAction(() => onSelectView('palettes'))}
            >
              <span className="flex items-center gap-2 text-primary">
                <Palette className="w-3.5 h-3.5" /> Comparador de paletas
              </span>
            </button>
          </>
        );
      case 'view':
        return (
          <>
            <button
              type="button"
              className={itemCls}
              onClick={() => runAction(() => onSelectView('player'))}
            >
              <span className="flex items-center gap-2">Reproductor de escritorio</span>
              {activeView === 'player' && <Check className="w-3.5 h-3.5 text-primary" />}
            </button>
            <button
              type="button"
              className={itemCls}
              onClick={() => runAction(() => onSelectView('library'))}
            >
              <span className="flex items-center gap-2">Biblioteca y listas</span>
              {activeView === 'library' && <Check className="w-3.5 h-3.5 text-primary" />}
            </button>
            <button
              type="button"
              className={itemCls}
              onClick={() => runAction(() => onSelectView('palettes'))}
            >
              <span className="flex items-center gap-2">Alternativas de paleta</span>
              {activeView === 'palettes' && <Check className="w-3.5 h-3.5 text-primary" />}
            </button>
            <button
              type="button"
              className={itemCls}
              onClick={() => runAction(() => onSelectView('installer'))}
            >
              <span className="flex items-center gap-2">Instalador y tema</span>
              {activeView === 'installer' && <Check className="w-3.5 h-3.5 text-primary" />}
            </button>
            <div className={sepCls} />
            <button type="button" className={itemCls} onClick={() => runAction(onTogglePlaylist)}>
              <span>Mostrar / ocultar lista lateral</span>
            </button>
          </>
        );
      case 'help':
        return (
          <>
            <button
              type="button"
              className={itemCls}
              onClick={() => runAction(() => onSelectView('installer'))}
            >
              <span className="flex items-center gap-2">
                <Wrench className="w-3.5 h-3.5" /> Asistente de instalación
              </span>
            </button>
            <button type="button" className={itemCls} onClick={() => runAction(onOpenAbout)}>
              <span className="flex items-center gap-2">
                <Info className="w-3.5 h-3.5" /> Acerca de VLC-RS
              </span>
            </button>
          </>
        );
    }
  };

  return (
    <header
      ref={headerRef}
      className="relative z-40 flex items-center justify-between gap-4 px-4 py-1.5 bg-slate-surface shrink-0"
    >
      <div className="flex items-center gap-4 min-w-0">
        <button
          type="button"
          onClick={() => onSelectView('player')}
          className="flex items-center gap-2 shrink-0 cursor-pointer hover:opacity-90 transition-opacity"
          title="Ir al reproductor"
        >
          <BrandMark />
          <span className="font-headline text-[14px] font-semibold text-on-surface tracking-tight whitespace-nowrap">
            VLC-RS
          </span>
        </button>

        <nav aria-label="Menú de la aplicación" className="hidden lg:flex items-center gap-0.5">
          {menus.map((m) => (
            <div key={m.key} className="relative">
              <button
                type="button"
                aria-expanded={openMenu === m.key}
                onClick={() => setOpenMenu((cur) => (cur === m.key ? null : m.key))}
                className={`px-2 py-1 rounded-sm text-[12px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  openMenu === m.key || m.isActive
                    ? 'bg-surface-container-high text-primary'
                    : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high/60'
                }`}
              >
                {m.label}
              </button>
              {openMenu === m.key && (
                <div
                  role="menu"
                  className="absolute left-0 top-full mt-1 min-w-[230px] rounded-md bg-slate-surface border border-outline-variant floating-panel-shadow p-1.5 z-50"
                >
                  {renderMenuItems(m.key)}
                </div>
              )}
            </div>
          ))}
        </nav>
      </div>

      {/* Right quick navigation (single unified set across all breakpoints) */}
      <div className="flex items-center gap-1.5 min-w-0">
        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
          {(
            [
              { id: 'player', label: 'Reproductor' },
              { id: 'library', label: 'Biblioteca' },
              { id: 'palettes', label: 'Paletas' },
              { id: 'installer', label: 'Instalador' },
            ] as Array<{ id: AppView; label: string }>
          ).map((v) => (
            <button
              key={v.id}
              type="button"
              onClick={() => onSelectView(v.id)}
              className={`px-2.5 py-1 rounded-sm text-[12px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                activeView === v.id
                  ? 'bg-surface-container-high text-primary'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high/60'
              }`}
            >
              {v.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => onSelectView('palettes')}
          title="Cambiar tema visual"
          className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-charcoal-bg border border-outline-variant hover:border-outline text-[12px] font-mono text-on-surface-variant whitespace-nowrap shrink-0 transition-colors cursor-pointer"
        >
          <span
            className="w-2 h-2 rounded-full shrink-0"
            style={{ backgroundColor: THEME_PALETTES[activeTheme].accent }}
          />
          <span className="text-on-surface">{THEME_PALETTES[activeTheme].shortName}</span>
        </button>
      </div>
    </header>
  );
}
