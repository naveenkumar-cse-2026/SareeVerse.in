import { useEffect, useState } from 'react';
import { CheckCircle2, AlertCircle, X } from 'lucide-react';
import { useCart, type FlyingAnimation } from '../context/CartContext';

function FlyingItem({ anim }: { anim: FlyingAnimation }) {
  const [launched, setLaunched] = useState(false);

  useEffect(() => {
    const raf = requestAnimationFrame(() => setLaunched(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div
      style={{
        position: 'fixed',
        left: anim.startX - 28,
        top: anim.startY - 34,
        width: 56,
        height: 68,
        zIndex: 90,
        pointerEvents: 'none',
        transition: 'transform 700ms cubic-bezier(0.22, 1, 0.36, 1), opacity 700ms ease',
        transform: launched
          ? `translate3d(${anim.endX - anim.startX}px, ${anim.endY - anim.startY}px, 0) scale(0.25) rotateY(360deg) rotateZ(18deg)`
          : 'translate3d(0, 0, 0) scale(1.1) rotateY(0deg)',
        opacity: launched ? 0.15 : 1,
      }}
      className="overflow-hidden rounded-xl border-2 border-[#C89B3C] bg-[#FAF6EE] shadow-2xl"
    >
      <img src={anim.imageUrl} alt="" className="h-full w-full object-cover" />
    </div>
  );
}

export function FlyingCartOverlay() {
  const { flyingAnimations, toasts, dismissToast } = useCart();

  return (
    <>
      {flyingAnimations.map((anim) => (
        <FlyingItem key={anim.id} anim={anim} />
      ))}

      {/* Toast Notifications */}
      <div className="fixed bottom-5 right-5 z-50 flex max-w-sm flex-col gap-2.5">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`animate-fade-up flex items-center gap-3 rounded-2xl border px-4 py-3 shadow-xl backdrop-blur-md ${
              toast.type === 'error'
                ? 'border-red-300 bg-red-950/95 text-red-50'
                : 'border-[#C89B3C]/60 bg-[#380711]/95 text-[#FAF6EE]'
            }`}
          >
            {toast.type === 'error' ? (
              <AlertCircle className="h-5 w-5 shrink-0 text-red-300" />
            ) : (
              <CheckCircle2 className="h-5 w-5 shrink-0 text-[#E6C26E]" />
            )}
            <p className="text-sm font-medium">{toast.text}</p>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="ml-auto rounded-full p-1 opacity-75 hover:opacity-100"
              aria-label="Dismiss"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </>
  );
}
