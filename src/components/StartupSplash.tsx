import { useEffect, useState } from 'react';
import { BrandMark } from './BrandMark';

interface StartupSplashProps {
  onDone: () => void;
}

export function StartupSplash({ onDone }: StartupSplashProps) {
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      onDone();
      return;
    }

    const exitTimer = window.setTimeout(() => setExiting(true), 880);
    const doneTimer = window.setTimeout(() => onDone(), 1260);
    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(doneTimer);
    };
  }, [onDone]);

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-charcoal-bg transition-all duration-300 ease-out ${
        exiting ? 'opacity-0 scale-[1.03] pointer-events-none' : 'opacity-100 scale-100'
      }`}
    >
      {/* Ambient radial accent glow */}
      <div
        className="splash-glow absolute w-[420px] h-[420px] rounded-full pointer-events-none"
        style={{
          background:
            'radial-gradient(circle, var(--vlc-accent) 0%, transparent 66%)',
          filter: 'blur(68px)',
        }}
      />

      {/* Brand lockup */}
      <div className="relative flex flex-col items-center gap-4">
        <div className="splash-mark flex items-center justify-center w-20 h-20 rounded-2xl bg-slate-surface/90 shadow-2xl">
          <BrandMark className="w-11 h-11" />
        </div>

        <span className="splash-word font-headline text-[26px] font-bold text-on-surface tracking-wide">
          VLC-RS
        </span>

        {/* Thin luminous progress sweep */}
        <div className="w-36 h-[2px] rounded-full bg-white/10 overflow-hidden mt-1">
          <div className="splash-sweep h-full w-full rounded-full bg-primary" />
        </div>
      </div>
    </div>
  );
}
