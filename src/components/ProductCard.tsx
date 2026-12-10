import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, Sparkles } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatINR, getPrimaryImage } from '../lib/format';
import type { Product } from '../types/database';

export function ProductCard({ product }: { product: Product }) {
  const { addToCart, toggleWishlist, isWishlisted } = useCart();
  const [popped, setPopped] = useState(false);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const wishlisted = isWishlisted(product.id);
  const available = product.is_available && product.stock_quantity > 0;
  const imageUrl = getPrimaryImage(product);

  const handleAdd = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    const ok = addToCart(product, 1, imgRef.current || e.currentTarget);
    if (ok) {
      setPopped(true);
      window.setTimeout(() => setPopped(false), 480);
    }
  };

  return (
    <div className="group relative flex flex-col overflow-hidden rounded-2xl border border-[#E5DEC9] bg-white shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-[#E0AC2B] hover:shadow-xl">
      {/* Image */}
      <Link to={`/product/${product.id}`} className="relative aspect-[3/4] overflow-hidden bg-[#F5EFE4]">
        <img
          ref={imgRef}
          src={imageUrl}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
        />

        {/* Top Badges */}
        <div className="absolute left-3 top-3 flex flex-col gap-1.5">
          {!available ? (
            <span className="rounded-full bg-[#0E1011]/90 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#FBF8F1]">
              Out of Stock
            </span>
          ) : (
            <>
              {product.is_new_arrival && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#062D2E] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#E0AC2B]">
                  <Sparkles className="h-3 w-3" /> New
                </span>
              )}
              {product.stock_quantity <= 3 && (
                <span className="rounded-full bg-[#E0AC2B] px-2.5 py-0.5 text-[10px] font-bold text-[#041F20]">
                  Only {product.stock_quantity} left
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
          className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-[#062D2E] shadow-md backdrop-blur-xs transition hover:scale-110"
        >
          <Heart className={`h-4 w-4 ${wishlisted ? 'fill-[#062D2E] text-[#062D2E]' : ''}`} />
        </button>
      </Link>

      {/* Details */}
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2 text-xs text-[#A57C24]">
          <span className="truncate font-semibold uppercase tracking-wider">
            {product.category?.name || product.fabric_type}
          </span>
          <span className="shrink-0 rounded-full bg-[#F5EFE4] px-2 py-0.5 text-[11px] font-medium text-[#062D2E]">
            {product.colour}
          </span>
        </div>

        <Link to={`/product/${product.id}`} className="mt-1.5">
          <h3 className="font-serif-italic line-clamp-2 text-lg font-bold leading-snug text-[#1A1C1D] transition-colors group-hover:text-[#062D2E]">
            {product.name}
          </h3>
        </Link>

        <p className="mt-1 line-clamp-2 text-xs text-[#6E675C]">{product.description}</p>

        <div className="mt-auto pt-4">
          <div className="flex items-baseline gap-2">
            <span className="text-lg font-bold text-[#062D2E]">{formatINR(product.price)}</span>
            {product.compare_at_price && product.compare_at_price > product.price && (
              <span className="text-xs text-[#9C9386] line-through">
                {formatINR(product.compare_at_price)}
              </span>
            )}
          </div>

          <button
            type="button"
            disabled={!available}
            onClick={handleAdd}
            className={`mt-3 flex w-full items-center justify-center gap-2 rounded-full px-4 py-2.5 text-xs font-bold uppercase tracking-wider transition-all ${
              available
                ? 'bg-[#062D2E] text-[#E0AC2B] shadow-sm hover:bg-[#0D3E3F] active:scale-[0.98]'
                : 'cursor-not-allowed bg-[#EFE9DC] text-[#8A8275]'
            } ${popped ? 'animate-btn-3d ring-2 ring-[#E0AC2B]' : ''}`}
          >
            <ShoppingBag className="h-4 w-4" />
            {available ? 'Add to Bag' : 'Unavailable'}
          </button>
        </div>
      </div>
    </div>
  );
}
