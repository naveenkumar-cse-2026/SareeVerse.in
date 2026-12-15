import { Link } from 'react-router-dom';
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatINR, getPrimaryImage, getProductPath } from '../lib/format';

export function CartPage() {
  const { items, subtotal, courierCharges, grandTotal, updateQuantity, removeFromCart } = useCart();

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full border border-[#C89B3C]/50 bg-[#F3ECE0] text-[#5B0E1D]">
          <ShoppingBag className="h-9 w-9 text-[#A57C24]" />
        </div>
        <h1 className="font-display mt-6 text-3xl font-bold text-[#5B0E1D]">
          Your SareeVerse Bag Is Empty
        </h1>
        <p className="mt-2 text-sm text-[#6E5358]">
          Explore our curated Kanchipuram silks, Banarasi brocades, and handloom cottons to begin
          your story.
        </p>
        <Link
          to="/collections"
          className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#5B0E1D] px-7 py-3.5 text-sm font-semibold text-[#FAF6EE] shadow-md transition hover:bg-[#7A1428]"
        >
          Browse Sarees <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-b border-[#E7DCC9] pb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A57C24]">
          Review Selection
        </p>
        <h1 className="font-display mt-1 text-3xl font-bold text-[#5B0E1D] sm:text-4xl">
          Your Shopping Bag
        </h1>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Items */}
        <div className="space-y-4 lg:col-span-2">
          {items.map(({ product, quantity }) => (
            <div
              key={product.id}
              className="flex flex-col gap-4 rounded-2xl border border-[#E7DCC9] bg-[#FDFBF7] p-4 shadow-xs sm:flex-row sm:items-center"
            >
              <Link to={getProductPath(product)} className="shrink-0">
                <img
                  src={getPrimaryImage(product)}
                  alt={product.name}
                  className="h-28 w-24 rounded-xl object-cover"
                />
              </Link>

              <div className="flex flex-1 flex-col">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <Link
                      to={getProductPath(product)}
                      className="font-display text-xl font-bold text-[#2A181B] hover:text-[#5B0E1D]"
                    >
                      {product.name}
                    </Link>
                    <p className="mt-0.5 text-xs text-[#7D5E63]">
                      {product.colour} • {product.fabric_type} • ID: {product.product_code}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeFromCart(product.id)}
                    aria-label="Remove item"
                    className="rounded-lg p-1.5 text-[#8A6D72] transition hover:bg-red-50 hover:text-red-700"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
                  <div className="inline-flex items-center rounded-full border border-[#C89B3C]/60 bg-white">
                    <button
                      type="button"
                      onClick={() => updateQuantity(product.id, quantity - 1)}
                      className="p-2 text-[#5B0E1D]"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-8 text-center text-sm font-bold">{quantity}</span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(product.id, quantity + 1)}
                      className="p-2 text-[#5B0E1D]"
                      aria-label="Increase quantity"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="text-right">
                    <p className="text-xs text-[#8A6D72]">
                      Unit: {formatINR(product.price)}
                    </p>
                    <p className="text-base font-bold text-[#5B0E1D]">
                      {formatINR(product.price * quantity)}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div className="rounded-3xl border border-[#C89B3C]/50 bg-[#FDFBF7] p-6 shadow-sm lg:self-start">
          <h2 className="font-display text-2xl font-bold text-[#5B0E1D]">Order Summary</h2>

          <div className="mt-5 space-y-3 text-sm">
            <div className="flex justify-between text-[#4A2E33]">
              <span>Product Subtotal</span>
              <span className="font-semibold">{formatINR(subtotal)}</span>
            </div>
            <div className="flex justify-between text-[#4A2E33]">
              <span>Courier Charge</span>
              <span className="font-semibold">{formatINR(courierCharges)}</span>
            </div>
            <div className="ornate-border my-3 opacity-50" />
            <div className="flex justify-between text-lg font-bold text-[#5B0E1D]">
              <span>Final Total</span>
              <span>{formatINR(grandTotal)}</span>
            </div>
            <div className="rounded-xl border border-[#C89B3C]/40 bg-[#F4E6C3]/40 px-3.5 py-2.5 text-xs text-[#5B0E1D]">
              Payment details will be confirmed by our SareeVerse team through WhatsApp.
            </div>
          </div>

          <Link
            to="/checkout"
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[#5B0E1D] px-6 py-3.5 text-sm font-bold uppercase tracking-wider text-[#FAF6EE] shadow-md transition hover:bg-[#7A1428]"
          >
            Proceed to Checkout
            <ArrowRight className="h-4 w-4 text-[#E6C26E]" />
          </Link>
        </div>
      </div>
    </div>
  );
}
