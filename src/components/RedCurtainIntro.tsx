import { useEffect, useState } from 'react';

const CURTAIN_SEEN_KEY = 'sareeverse_curtain_seen_v1';

export function RedCurtainIntro() {
  const [phase, setPhase] = useState<'idle' | 'opening' | 'done'>(() => {
    try {
      if (typeof window === 'undefined') return 'done';
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return 'done';
      return sessionStorage.getItem(CURTAIN_SEEN_KEY) ? 'done' : 'idle';
    } catch {
      return 'done';
    }
  });

  useEffect(() => {
    if (phase === 'done') return;

    const startTimer = window.setTimeout(() => {
      setPhase('opening');
    }, 350);

    const endTimer = window.setTimeout(() => {
      setPhase('done');
      try {
        sessionStorage.setItem(CURTAIN_SEEN_KEY, '1');
      } catch {
        // Ignore storage errors
      }
    }, 2450);

    return () => {
      window.clearTimeout(startTimer);
      window.clearTimeout(endTimer);
    };
  }, [phase]);

  if (phase === 'done') return null;

  const isOpen = phase === 'opening';

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-[100] flex overflow-hidden transition-opacity duration-500 ${
        isOpen ? 'opacity-100' : 'opacity-100'
      }`}
    >
      {/* Left Red Silk Curtain */}
      <div
        className="curtain-silk-panel relative h-full w-1/2 border-r border-[#E6C26E]/40 shadow-[12px_0_45px_rgba(0,0,0,0.75)]"
        style={{
          transform: isOpen ? 'translateX(-104%) skewY(-1.5deg)' : 'translateX(0%)',
          transition: 'transform 1950ms cubic-bezier(0.77, 0, 0.175, 1)',
        }}
      >
        <div className="curtain-gold-trim-right" />
      </div>

      {/* Right Red Silk Curtain */}
      <div
        className="curtain-silk-panel relative h-full w-1/2 border-l border-[#E6C26E]/40 shadow-[-12px_0_45px_rgba(0,0,0,0.75)]"
        style={{
          transform: isOpen ? 'translateX(104%) skewY(1.5deg)' : 'translateX(0%)',
          transition: 'transform 1950ms cubic-bezier(0.77, 0, 0.175, 1)',
        }}
      >
        <div className="curtain-gold-trim-left" />
      </div>

      {/* Center Gold Crest that fades out as curtains part */}
      <div
        className={`absolute inset-0 flex flex-col items-center justify-center transition-all duration-700 ${
          isOpen ? 'scale-110 opacity-0' : 'scale-100 opacity-100'
        }`}
      >
        <div className="flex h-20 w-20 items-center justify-center rounded-full border border-[#E6C26E]/70 bg-[#2E040B]/90 shadow-[0_0_50px_rgba(230,194,110,0.35)]">
          <span className="font-serif-italic text-3xl font-bold text-[#E6C26E]">S</span>
        </div>
        <p className="font-heading mt-3 text-lg font-bold tracking-[0.35em] text-[#E6C26E] uppercase">
          SAREEVERSE
        </p>
        <p className="font-serif-italic mt-1 text-xs tracking-wider text-[#FAF6EE]/80">
          Every Saree, A New Story.
        </p>
      </div>
    </div>
  );
}
