import React, { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, ShoppingBag, Sparkles, Zap } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatINR, getPrimaryImage, getProductPath } from '../lib/format';
import type { Product } from '../types/database';

export function ProductCard({ product }: { product: Product }) {
  const { addToCart, buyNow, toggleWishlist, isWishlisted } = useCart();
  const [popped, setPopped] = useState(false);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const navigate = useNavigate();

  const wishlisted = isWishlisted(product.id);
  const available = product.is_available && product.stock_quantity > 0;
  const imageUrl = getPrimaryImage(product);

  const discountPct =
    product.compare_at_price && product.compare_at_price > product.price
      ? Math.round(((product.compare_at_price - product.price) / product.compare_at_price) * 100)
      : null;

  const handleAdd = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    const ok = addToCart(product, 1, imgRef.current || e.currentTarget);
    if (ok) {
      setPopped(true);
      window.setTimeout(() => setPopped(false), 480);
    }
  };

  const handleBuyNow = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (buyNow(product, 1)) {
      navigate('/checkout');
    }
  };

  return (
    <div className="group relative flex flex-col overflow-hidden rounded-xl border border-[#E8D8C3] bg-white shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-[#D6A64B] hover:shadow-lg sm:rounded-2xl">
      {/* Image */}
      <Link
        to={getProductPath(product)}
        className="relative aspect-[4/5] overflow-hidden bg-[#F5EBDD] sm:aspect-[3/4]"
      >
        <img
          ref={imgRef}
          src={imageUrl}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
        />

        {/* Top Badges */}
        <div className="absolute left-2 top-2 flex flex-col gap-1 sm:left-3 sm:top-3 sm:gap-1.5">
          {!available ? (
            <span className="rounded-full bg-[#39251F]/90 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-[#FFF8EF] sm:px-3 sm:py-1 sm:text-[11px]">
              Out of Stock
            </span>
          ) : (
            <>
              {product.is_new_arrival && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#701C25] px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-[#FFF8EF] sm:px-2.5 sm:py-1 sm:text-[10px]">
                  <Sparkles className="h-2.5 w-2.5 text-[#D6A64B] sm:h-3 sm:w-3" /> New
                </span>
              )}
              {product.stock_quantity <= 3 && (
                <span className="rounded-full bg-[#D6A64B] px-2 py-0.5 text-[9px] font-bold text-[#39251F] sm:px-2.5 sm:text-[10px]">
                  {product.stock_quantity} left
                </span>
              )}
            </>
          )}
        </div>

        {/* Wishlist Button */}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleWishlist(product.id);
          }}
          aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-[#701C25] shadow-sm backdrop-blur-xs transition hover:scale-110 sm:right-3 sm:top-3 sm:h-9 sm:w-9"
        >
          <Heart className={`h-3.5 w-3.5 sm:h-4 sm:w-4 ${wishlisted ? 'fill-[#701C25]' : ''}`} />
        </button>
      </Link>

      {/* Details */}
      <div className="flex flex-1 flex-col p-2.5 sm:p-4">
        <div className="flex items-center justify-between gap-1 text-[10px] text-[#9E7428] sm:gap-2 sm:text-xs">
          <span className="truncate font-semibold uppercase tracking-wider">
            {product.category?.name || product.fabric_type}
          </span>
          <span className="hidden shrink-0 rounded-full bg-[#F5EBDD] px-2 py-0.5 text-[10px] font-medium text-[#701C25] sm:inline-block">
            {product.colour}
          </span>
        </div>

        <Link to={getProductPath(product)} className="mt-1 sm:mt-1.5">
          <h3 className="font-serif-italic line-clamp-2 text-sm font-bold leading-snug text-[#39251F] transition-colors group-hover:text-[#701C25] sm:text-lg">
            {product.name}
          </h3>
        </Link>

        <p className="mt-1 hidden line-clamp-2 text-xs text-[#6F564F] sm:block">
          {product.description}
        </p>

        <div className="mt-auto pt-2 sm:pt-4">
          <div className="flex flex-wrap items-baseline gap-1.5 sm:gap-2">
            <span className="text-sm font-bold text-[#701C25] sm:text-lg">
              {formatINR(product.price)}
            </span>
            {product.compare_at_price && product.compare_at_price > product.price && (
              <>
                <span className="text-[10px] text-[#8C756D] line-through sm:text-xs">
                  {formatINR(product.compare_at_price)}
                </span>
                {discountPct && (
                  <span className="text-[10px] font-bold text-emerald-700 sm:text-xs">
                    {discountPct}% off
                  </span>
                )}
              </>
            )}
          </div>

          <div className="mt-2.5 grid grid-cols-2 gap-1.5 sm:mt-3 sm:gap-2">
            <button
              type="button"
              disabled={!available}
              onClick={handleAdd}
              className={`flex min-h-[40px] items-center justify-center gap-1 rounded-lg px-2 py-2 text-[11px] font-bold uppercase tracking-wide transition-all sm:min-h-[44px] sm:rounded-full sm:px-3 sm:text-xs ${
                available
                  ? 'bg-[#701C25] text-[#FFF8EF] shadow-xs hover:bg-[#57131B] active:scale-[0.98]'
                  : 'cursor-not-allowed bg-[#F5EBDD] text-[#8C756D]'
              } ${popped ? 'animate-btn-3d ring-2 ring-[#D6A64B]' : ''}`}
            >
              <ShoppingBag className="h-3.5 w-3.5 shrink-0 text-[#D6A64B]" />
              <span>{available ? 'Add' : 'Sold'}</span>
            </button>

            <button
              type="button"
              disabled={!available}
              onClick={handleBuyNow}
              className="btn-luxury-gold flex min-h-[40px] items-center justify-center gap-1 rounded-lg px-2 py-2 text-[11px] font-bold uppercase tracking-wide shadow-xs disabled:cursor-not-allowed disabled:opacity-40 sm:min-h-[44px] sm:rounded-full sm:px-3 sm:text-xs"
            >
              <Zap className="h-3.5 w-3.5 shrink-0" />
              <span>Buy Now</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
