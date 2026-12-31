import { FormEvent, useState } from 'react';
import { Link2, Plus, X } from 'lucide-react';
import { BrandMark } from './BrandMark';

export function AddUrlModal({
  open,
  onClose,
  onAdd,
}: {
  open: boolean;
  onClose: () => void;
  onAdd: (title: string, url: string) => void;
}) {
  const [url, setUrl] = useState('');
  const [title, setTitle] = useState('');

  if (!open) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedUrl = url.trim();
    if (!trimmedUrl) return;
    const derivedTitle =
      title.trim() || trimmedUrl.split('/').filter(Boolean).pop() || 'Flujo_de_red.mp4';
    onAdd(derivedTitle, trimmedUrl);
    setUrl('');
    setTitle('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-sm p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-url-title"
        className="w-full max-w-md rounded-lg bg-slate-surface border border-outline-variant floating-panel-shadow overflow-hidden"
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-outline-variant">
          <div className="flex items-center gap-2">
            <Link2 className="w-4 h-4 text-primary" />
            <h2 id="add-url-title" className="font-headline text-[14px] font-semibold text-on-surface">
              Abrir flujo de red (URL)
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar diálogo"
            className="p-1 rounded-sm text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 flex flex-col gap-3">
          <label className="flex flex-col gap-1">
            <span className="text-[12px] font-medium text-on-surface-variant">
              Dirección URL (MP4, WebM, audio o flujo)
            </span>
            <input
              type="url"
              required
              autoFocus
              placeholder="https://ejemplo.com/video.mp4"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="rounded bg-charcoal-bg border border-outline-variant px-3 py-2 text-[13px] text-on-surface placeholder-on-surface-variant/60 focus:border-primary focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-[12px] font-medium text-on-surface-variant">
              Nombre en la lista (opcional)
            </span>
            <input
              type="text"
              placeholder="Stream_4K_Directo.mp4"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="rounded bg-charcoal-bg border border-outline-variant px-3 py-2 text-[13px] text-on-surface placeholder-on-surface-variant/60 focus:border-primary focus:outline-none"
            />
          </label>
          <div className="flex items-center justify-end gap-2 pt-2 border-t border-outline-variant">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 rounded text-[12px] font-medium text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 rounded bg-primary text-on-primary hover:bg-primary-soft text-[12px] font-medium cursor-pointer"
            >
              Añadir y reproducir
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function NewPlaylistModal({
  open,
  onClose,
  onCreate,
}: {
  open: boolean;
  onClose: () => void;
  onCreate: (name: string) => void;
}) {
  const [name, setName] = useState('');

  if (!open) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    onCreate(trimmed);
    setName('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-sm p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="new-playlist-title"
        className="w-full max-w-sm rounded-lg bg-slate-surface border border-outline-variant floating-panel-shadow overflow-hidden"
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-outline-variant">
          <div className="flex items-center gap-2">
            <Plus className="w-4 h-4 text-primary" />
            <h2
              id="new-playlist-title"
              className="font-headline text-[14px] font-semibold text-on-surface"
            >
              Nueva lista de reproducción
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar diálogo"
            className="p-1 rounded-sm text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 flex flex-col gap-3">
          <label className="flex flex-col gap-1">
            <span className="text-[12px] font-medium text-on-surface-variant">
              Nombre de la lista
            </span>
            <input
              type="text"
              required
              autoFocus
              placeholder="Ej. Referencias HDR"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="rounded bg-charcoal-bg border border-outline-variant px-3 py-2 text-[13px] text-on-surface placeholder-on-surface-variant/60 focus:border-primary focus:outline-none"
            />
          </label>
          <div className="flex items-center justify-end gap-2 pt-2 border-t border-outline-variant">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 rounded text-[12px] font-medium text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 rounded bg-primary text-on-primary hover:bg-primary-soft text-[12px] font-medium cursor-pointer"
            >
              Crear lista
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function AboutModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-sm p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="about-vlc-title"
        className="w-full max-w-md rounded-lg bg-slate-surface border border-outline-variant floating-panel-shadow overflow-hidden"
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-outline-variant">
          <div className="flex items-center gap-2">
            <BrandMark className="w-4 h-4" />
            <h2 id="about-vlc-title" className="font-headline text-[14px] font-semibold text-on-surface">
              Acerca de VLC-RS
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="p-1 rounded-sm text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 flex flex-col gap-3">
          <p className="text-[13px] text-on-surface-variant leading-relaxed">
            Reproductor multimedia de escritorio con soporte para archivos locales de vídeo y
            audio, ecualizador paramétrico de 10 bandas, filtros de imagen en tiempo real, gestión
            de listas M3U8 y cuatro paletas visuales de alto contraste.
          </p>
          <dl className="grid grid-cols-2 gap-y-2 text-[12px] pt-2 border-t border-outline-variant">
            <dt className="text-on-surface-variant">Atajos de teclado</dt>
            <dd className="font-mono text-on-surface">Espacio · M · F · ← →</dd>
            <dt className="text-on-surface-variant">Exportación de listas</dt>
            <dd className="font-mono text-on-surface">Formato M3U8</dd>
            <dt className="text-on-surface-variant">Ganancia máxima</dt>
            <dd className="font-mono text-primary">200% (Web Audio)</dd>
          </dl>
          <div className="flex justify-end pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-1.5 rounded bg-primary text-on-primary hover:bg-primary-soft text-[12px] font-medium cursor-pointer"
            >
              Cerrar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
