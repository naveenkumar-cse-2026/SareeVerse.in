import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, CheckCircle2, ShoppingBag, X } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatINR, getPrimaryImage } from '../lib/format';

export function QuickOrderDrawer() {
  const { quickOrder, dismissQuickOrder, totalQuantity, grandTotal } = useCart();
  const navigate = useNavigate();

  if (!quickOrder) return null;

  const { product, quantity } = quickOrder;

  const handleProceed = () => {
    dismissQuickOrder();
    navigate('/checkout');
  };

  return (
    <div className="fixed inset-x-0 bottom-0 z-50 p-3 sm:inset-x-auto sm:bottom-5 sm:right-5 sm:w-full sm:max-w-md">
      <div className="animate-fade-up rounded-2xl border border-[#C89B3C]/70 bg-[#FDFBF7] p-4 shadow-2xl">
        <div className="flex items-start justify-between gap-2 border-b border-[#E7DCC9] pb-2.5">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-800">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            Added to Bag ({totalQuantity} {totalQuantity === 1 ? 'item' : 'items'})
          </div>
          <button
            type="button"
            onClick={dismissQuickOrder}
            aria-label="Close quick order"
            className="rounded-full p-1 text-[#5B0E1D] hover:bg-[#F3ECE0]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-3 flex items-center gap-3">
          <img
            src={getPrimaryImage(product)}
            alt={product.name}
            className="h-16 w-14 shrink-0 rounded-xl object-cover"
          />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold text-[#1A1C1D]">{product.name}</p>
            <p className="text-xs text-[#6E5358]">
              Qty: {quantity} • {formatINR(product.price * quantity)}
            </p>
            <p className="mt-0.5 text-[11px] font-semibold text-[#5B0E1D]">
              Order Total (incl. ₹80 courier): {formatINR(grandTotal)}
            </p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={dismissQuickOrder}
            className="min-h-[44px] rounded-xl border border-[#5B0E1D]/30 bg-white px-3 py-2 text-xs font-bold uppercase tracking-wider text-[#5B0E1D] transition hover:bg-[#F3ECE0]"
          >
            Continue Shopping
          </button>
          <button
            type="button"
            onClick={handleProceed}
            className="btn-luxury-gold flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold uppercase tracking-wider shadow-md"
          >
            Proceed to Order
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="mt-2 text-center">
          <Link
            to="/cart"
            onClick={dismissQuickOrder}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#6E5358] underline hover:text-[#5B0E1D]"
          >
            <ShoppingBag className="h-3 w-3" /> View Full Bag
          </Link>
        </div>
      </div>
    </div>
  );
}
