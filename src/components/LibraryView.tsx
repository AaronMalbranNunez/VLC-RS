import { useMemo, useState } from 'react';
import {
  AudioLines,
  Disc3,
  Download,
  Film,
  FolderPlus,
  Globe,
  GripVertical,
  History,
  Layers,
  ListMusic,
  Palette,
  Play,
  Plus,
  Radio,
  Search,
  Shuffle,
  Trash2,
  X,
} from 'lucide-react';
import { CodecFilter, MediaCategory, MediaTrack, Playlist } from '../types/media';
import { sumDurations } from '../data/catalog';

interface LibraryViewProps {
  tracks: MediaTrack[];
  playlists: Playlist[];
  activePlaylistId: string;
  activeTrackId: string;
  isPlaying: boolean;
  onSelectPlaylist: (id: string) => void;
  onOpenNewPlaylist: () => void;
  onOpenLocalFile: () => void;
  onPlayTrack: (trackId: string) => void;
  onAddToQueue: (trackId: string) => void;
  onRemoveFromQueue: (trackId: string) => void;
  onReorderQueue: (fromIdx: number, toIdx: number) => void;
  onClearQueue: () => void;
  onPlayPlaylist: () => void;
  onShufflePlaylist: () => void;
  onExportM3U8: () => void;
}

type CategoryFilter = 'all' | MediaCategory | 'recent';
type SortMode = 'recent' | 'title' | 'duration';

export function LibraryView({
  tracks,
  playlists,
  activePlaylistId,
  activeTrackId,
  isPlaying,
  onSelectPlaylist,
  onOpenNewPlaylist,
  onOpenLocalFile,
  onPlayTrack,
  onAddToQueue,
  onRemoveFromQueue,
  onReorderQueue,
  onClearQueue,
  onPlayPlaylist,
  onShufflePlaylist,
  onExportM3U8,
}: LibraryViewProps) {
  const [category, setCategory] = useState<CategoryFilter>('all');
  const [codecFilter, setCodecFilter] = useState<CodecFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortMode, setSortMode] = useState<SortMode>('recent');
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [dragOverIdx, setDragOverIdx] = useState<number | null>(null);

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

  const categoryCounts = useMemo(
    () => ({
      all: tracks.length,
      video4k: tracks.filter((t) => t.category === 'video4k').length,
      audio: tracks.filter((t) => t.category === 'audio').length,
      stream: tracks.filter((t) => t.category === 'stream').length,
      recent: Math.min(tracks.length, 4),
    }),
    [tracks]
  );

  const filteredTracks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = tracks.filter((t) => {
      if (category === 'video4k' && t.category !== 'video4k') return false;
      if (category === 'audio' && t.category !== 'audio') return false;
      if (category === 'stream' && t.category !== 'stream') return false;
      if (codecFilter !== 'all' && t.codecGroup !== codecFilter) return false;
      if (
        q &&
        !t.title.toLowerCase().includes(q) &&
        !t.codecTag.toLowerCase().includes(q) &&
        !t.resolution.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });

    if (sortMode === 'title') {
      return [...list].sort((a, b) => a.title.localeCompare(b.title));
    }
    if (sortMode === 'duration') {
      return [...list].sort((a, b) => b.durationSec - a.durationSec);
    }
    return category === 'recent' ? list.slice(0, 4) : list;
  }, [tracks, category, codecFilter, searchQuery, sortMode]);

  const renderPlaylistIcon = (icon: Playlist['icon'], active: boolean) => {
    const cls = `w-3.5 h-3.5 shrink-0 ${active ? 'text-primary' : 'text-on-surface-variant'}`;
    switch (icon) {
      case 'palette':
        return <Palette className={cls} />;
      case 'disc':
        return <Disc3 className={cls} />;
      case 'globe':
        return <Globe className={cls} />;
      default:
        return <ListMusic className={cls} />;
    }
  };

  return (
    <main className="flex-1 flex min-h-0 overflow-hidden">
      {/* Left Library & Playlists Sidebar */}
      <aside
        aria-label="Navegación de biblioteca"
        className="hidden md:flex w-56 shrink-0 flex-col justify-between bg-slate-surface p-3"
      >
        <div className="flex flex-col gap-5 overflow-y-auto vlc-scroll">
          {/* Categories */}
          <div className="flex flex-col gap-1">
            <span className="px-2 pb-1 text-[11px] font-semibold text-on-surface-variant tracking-wide">
              Biblioteca
            </span>
            <nav aria-label="Categorías multimedia" className="flex flex-col gap-0.5">
              {(
                [
                  { id: 'all', label: 'Todos los medios', count: categoryCounts.all, icon: Layers },
                  {
                    id: 'video4k',
                    label: 'Vídeo 4K y HDR',
                    count: categoryCounts.video4k,
                    icon: Film,
                  },
                  {
                    id: 'audio',
                    label: 'Audio sin pérdida',
                    count: categoryCounts.audio,
                    icon: AudioLines,
                  },
                  {
                    id: 'stream',
                    label: 'Streams y URLs',
                    count: categoryCounts.stream,
                    icon: Radio,
                  },
                  {
                    id: 'recent',
                    label: 'Recientes',
                    count: categoryCounts.recent,
                    icon: History,
                  },
                ] as const
              ).map((item) => {
                const Icon = item.icon;
                const active = category === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setCategory(item.id)}
                    className={`flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-sm text-[12px] font-medium transition-colors cursor-pointer ${
                      active
                        ? 'bg-primary/15 text-primary'
                        : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high/60'
                    }`}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <Icon className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </span>
                    <span className="font-mono text-[11px] tabular-nums shrink-0">{item.count}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Playlists */}
          <div className="flex flex-col gap-1 pt-3 border-t border-outline-variant">
            <div className="flex items-center justify-between px-2 pb-1">
              <span className="text-[11px] font-semibold text-on-surface-variant tracking-wide">
                Listas
              </span>
              <button
                type="button"
                onClick={onOpenNewPlaylist}
                aria-label="Nueva lista"
                title="Crear nueva lista"
                className="inline-flex items-center justify-center w-6 h-6 rounded-full text-on-surface-variant hover:text-primary hover:bg-surface-container-high/70 transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
            <ul className="flex flex-col gap-0.5">
              {playlists.map((pl) => {
                const active = pl.id === activePlaylist?.id;
                return (
                  <li key={pl.id}>
                    <button
                      type="button"
                      onClick={() => onSelectPlaylist(pl.id)}
                      className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-sm text-[12px] font-medium transition-colors cursor-pointer ${
                        active
                          ? 'bg-surface-container-high/80 text-on-surface'
                          : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high/45'
                      }`}
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        {renderPlaylistIcon(pl.icon, active)}
                        <span className="truncate">{pl.name}</span>
                      </span>
                      <span
                        className={`font-mono text-[11px] tabular-nums shrink-0 ${
                          active ? 'text-primary' : 'text-on-surface-variant'
                        }`}
                      >
                        {pl.trackIds.length}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        <div className="pt-3 border-t border-outline-variant flex items-center justify-between text-[11px] font-mono text-on-surface-variant">
          <span>{playlists.length} listas</span>
          <span className="text-primary">Indexador local</span>
        </div>
      </aside>

      {/* Center Media Browser */}
      <section
        aria-label="Explorador de medios"
        className="flex-1 flex flex-col min-w-0 bg-charcoal-bg p-4 gap-3.5 overflow-hidden"
      >
        {/* Header & Search */}
        <div className="flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-baseline gap-3 min-w-0">
            <h1 className="font-headline text-[22px] font-semibold text-on-surface whitespace-nowrap">
              Biblioteca multimedia
            </h1>
            <span className="font-mono text-[12px] text-on-surface-variant tabular-nums whitespace-nowrap">
              {filteredTracks.length} {filteredTracks.length === 1 ? 'archivo' : 'archivos'} ·{' '}
              {sumDurations(filteredTracks)}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="relative flex items-center w-48 sm:w-56">
              <Search className="w-3.5 h-3.5 text-on-surface-variant absolute left-3 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar título o códec..."
                aria-label="Buscar en biblioteca"
                className="w-full pl-8 pr-3 py-1.5 rounded-full bg-slate-surface border border-outline-variant text-on-surface placeholder-on-surface-variant text-[12px] focus:border-primary focus:outline-none"
              />
            </div>

            <button
              type="button"
              onClick={onOpenLocalFile}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-primary text-on-primary hover:bg-primary-soft text-[12px] font-medium whitespace-nowrap transition-colors cursor-pointer"
            >
              <FolderPlus className="w-3.5 h-3.5" />
              <span>Añadir archivos</span>
            </button>
          </div>
        </div>

        {/* Codec Filters & Sort */}
        <div className="flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'all', label: 'Todos' },
                { id: 'hevc', label: '4K HEVC' },
                { id: 'prores', label: 'ProRes' },
                { id: 'flac', label: 'FLAC' },
                { id: 'vp9', label: '8K VP9' },
              ] as Array<{ id: CodecFilter; label: string }>
            ).map((f) => {
              const active = codecFilter === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setCodecFilter(f.id)}
                  className={`px-3 py-1 rounded-full text-[12px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
                    active
                      ? 'bg-primary/15 border border-primary/45 text-primary'
                      : 'bg-slate-surface border border-outline-variant text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {f.label}
                </button>
              );
            })}
          </div>

          <label className="flex items-center gap-1.5 text-[12px] text-on-surface-variant whitespace-nowrap">
            <span>Ordenar:</span>
            <select
              value={sortMode}
              onChange={(e) => setSortMode(e.target.value as SortMode)}
              className="rounded-sm bg-slate-surface border border-outline-variant text-on-surface text-[12px] px-2 py-1 focus:border-primary focus:outline-none cursor-pointer"
            >
              <option value="recent">Recientes</option>
              <option value="title">Nombre</option>
              <option value="duration">Duración</option>
            </select>
          </label>
        </div>

        {/* 3-Column Media Card Grid */}
        <div className="flex-1 overflow-y-auto vlc-scroll pr-1">
          {filteredTracks.length === 0 ? (
            <div className="h-full min-h-[240px] flex flex-col items-center justify-center gap-3 text-center p-8 rounded-lg border border-outline-variant bg-slate-surface/50">
              <p className="text-[14px] font-medium text-on-surface">
                No hay elementos que coincidan con el filtro
              </p>
              <button
                type="button"
                onClick={() => {
                  setCategory('all');
                  setCodecFilter('all');
                  setSearchQuery('');
                }}
                className="px-4 py-1.5 rounded-full bg-surface-container-high hover:bg-primary hover:text-on-primary text-on-surface text-[12px] font-medium transition-colors cursor-pointer"
              >
                Restablecer filtros
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3.5 items-stretch">
              {filteredTracks.map((track) => {
                const isCurrent = track.id === activeTrackId;
                return (
                  <article
                    key={track.id}
                    className={`h-full flex flex-col rounded-md bg-slate-surface border overflow-hidden transition-colors group ${
                      isCurrent
                        ? 'border-primary/60'
                        : 'border-outline-variant hover:border-outline'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => onPlayTrack(track.id)}
                      className="relative aspect-video bg-surface-variant overflow-hidden text-left cursor-pointer"
                    >
                      <img
                        src={track.thumbnail}
                        alt={track.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                      <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-charcoal-bg/90 to-transparent" />
                      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 bg-black/25 transition-opacity">
                        <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-primary text-on-primary shadow">
                          <Play className="w-4 h-4 fill-current translate-x-[1px]" />
                        </span>
                      </div>

                      <span
                        className={`absolute top-2 left-2 px-2 py-0.5 rounded bg-charcoal-bg/85 font-mono text-[11px] ${
                          isCurrent ? 'text-primary' : 'text-on-surface'
                        }`}
                      >
                        {isCurrent && isPlaying ? 'Reproduciendo' : track.codecTag}
                      </span>
                      <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded bg-charcoal-bg/85 font-mono text-[11px] text-on-surface tabular-nums">
                        {track.durationLabel}
                      </span>
                    </button>

                    <div className="p-3 flex-1 flex flex-col justify-between gap-2.5">
                      <div className="flex flex-col gap-0.5 min-w-0">
                        <h2
                          title={track.title}
                          className="font-headline text-[13px] font-semibold text-on-surface truncate"
                        >
                          {track.title}
                        </h2>
                        <span className="font-mono text-[11px] text-on-surface-variant truncate">
                          {track.resolution}
                        </span>
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-outline-variant">
                        <span
                          className={`font-mono text-[11px] tabular-nums ${
                            isCurrent ? 'text-primary' : 'text-on-surface-variant'
                          }`}
                        >
                          {track.sizeLabel}
                        </span>
                        <button
                          type="button"
                          onClick={() => onAddToQueue(track.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-surface-container-high/70 hover:bg-primary hover:text-on-primary text-on-surface text-[11px] font-medium transition-colors cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                          <span>En cola</span>
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Right Playlist Manager Panel */}
      <aside
        aria-label="Gestor de lista de reproducción"
        className="hidden lg:flex w-80 shrink-0 flex-col bg-slate-surface"
      >
        <div className="p-3 border-b border-outline-variant flex flex-col gap-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex flex-col min-w-0">
              <span className="text-[11px] font-medium text-on-surface-variant">Lista activa</span>
              <h2 className="font-headline text-[14px] font-semibold text-on-surface truncate">
                {activePlaylist?.name}
              </h2>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={onExportM3U8}
                title="Exportar lista M3U8"
                aria-label="Exportar lista M3U8"
                className="inline-flex items-center justify-center w-7 h-7 rounded-sm text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={onClearQueue}
                title="Vaciar lista"
                aria-label="Vaciar lista"
                className="inline-flex items-center justify-center w-7 h-7 rounded-sm text-on-surface-variant hover:text-error hover:bg-surface-container-high transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onPlayPlaylist}
              disabled={queueTracks.length === 0}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-full bg-primary text-on-primary hover:bg-primary-soft disabled:opacity-40 text-[12px] font-medium whitespace-nowrap transition-colors cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Reproducir lista</span>
            </button>
            <button
              type="button"
              onClick={onShufflePlaylist}
              disabled={queueTracks.length < 2}
              aria-label="Mezclar lista"
              title="Mezclar orden"
              className="inline-flex items-center justify-center px-2.5 py-1.5 rounded-full bg-surface-container-high/70 hover:bg-surface-container-high disabled:opacity-40 text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer"
            >
              <Shuffle className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Drag-and-Drop Reorderable Queue */}
        <div className="flex-1 overflow-y-auto vlc-scroll p-2">
          {queueTracks.length === 0 ? (
            <div className="p-6 text-center text-[12px] text-on-surface-variant leading-relaxed">
              Esta lista está vacía. Pulsa «En cola» en cualquier archivo para añadirlo.
            </div>
          ) : (
            <ul className="flex flex-col gap-1">
              {queueTracks.map((track, idx) => {
                const isActive = track.id === activeTrackId;
                const isDropTarget = dragOverIdx === idx && dragIdx !== idx;
                return (
                  <li
                    key={`${track.id}-${idx}`}
                    draggable
                    onDragStart={() => setDragIdx(idx)}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDragOverIdx(idx);
                    }}
                    onDragLeave={() => setDragOverIdx(null)}
                    onDrop={() => {
                      if (dragIdx !== null && dragIdx !== idx) {
                        onReorderQueue(dragIdx, idx);
                      }
                      setDragIdx(null);
                      setDragOverIdx(null);
                    }}
                    onDragEnd={() => {
                      setDragIdx(null);
                      setDragOverIdx(null);
                    }}
                    onClick={() => onPlayTrack(track.id)}
                    className={`group flex items-center justify-between gap-2 px-2 py-2 rounded-sm cursor-pointer transition-colors ${
                      isActive ? 'bg-primary/12' : 'hover:bg-surface-container-high/55'
                    } ${isDropTarget ? 'ring-1 ring-primary' : ''}`}
                  >
                    <div className="flex items-center gap-1.5 min-w-0">
                      <GripVertical
                        className={`w-3.5 h-3.5 shrink-0 cursor-grab ${
                          isActive ? 'text-primary/70' : 'text-on-surface-variant/45'
                        }`}
                      />
                      <span
                        className={`font-mono text-[11px] tabular-nums shrink-0 ${
                          isActive ? 'text-primary font-medium' : 'text-on-surface-variant'
                        }`}
                      >
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="text-[12px] text-on-surface truncate">{track.title}</span>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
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
                          isActive ? 'opacity-85' : 'opacity-0 group-hover:opacity-100'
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
          <span className="text-primary">M3U8 listo</span>
        </div>
      </aside>
    </main>
  );
}
