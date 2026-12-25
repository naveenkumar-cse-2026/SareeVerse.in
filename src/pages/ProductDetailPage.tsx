import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  Heart,
  MessageCircle,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Zap,
} from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { useCart } from '../context/CartContext';
import { useStore } from '../context/StoreContext';
import {
  buildProductShareWhatsAppUrl,
  buildWhatsAppUrl,
  formatINR,
  getProductShareUrl,
} from '../lib/format';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type { Product } from '../types/database';

export function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { products, settings, loading } = useStore();
  const { addToCart, buyNow, toggleWishlist, isWishlisted, showToast } = useCart();
  const navigate = useNavigate();

  const [selectedSize, setSelectedSize] = useState<'free-size' | 'stitched'>('free-size');

  const cachedProduct = useMemo(
    () => products.find((p) => p.slug === id || p.id === id) ?? null,
    [products, id]
  );
  const [directProduct, setDirectProduct] = useState<Product | null>(null);
  const [directLoading, setDirectLoading] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    if (cachedProduct || !id || !isSupabaseConfigured) return;
    let active = true;
    setDirectLoading(true);
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
    const q = supabase
      .from('products')
      .select('*, category:categories(*), images:product_images(*)');
    const req = isUuid ? q.eq('id', id).maybeSingle() : q.eq('slug', id).maybeSingle();
    req.then(({ data }) => {
      if (!active) return;
      if (data) {
        setDirectProduct({
          ...data,
          price: Number(data.price),
          compare_at_price: data.compare_at_price !== null ? Number(data.compare_at_price) : null,
          images: (data.images ?? []).sort(
            (a: { display_order: number }, b: { display_order: number }) =>
              a.display_order - b.display_order
          ),
        } as Product);
      }
      setDirectLoading(false);
    });
    return () => {
      active = false;
    };
  }, [cachedProduct, id]);

  const product = cachedProduct ?? directProduct;
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [popped, setPopped] = useState(false);
  const mainImageRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    setSelectedIdx(0);
    setQuantity(1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [id]);

  useEffect(() => {
    if (!product) return;
    document.title = `${product.name} — ${formatINR(product.price)} | SareeVerse`;
    return () => {
      document.title = 'SareeVerse — Every Saree, A New Story.';
    };
  }, [product]);

  const images = useMemo(() => {
    if (!product?.images || product.images.length === 0) {
      return [
        {
          id: 'fallback',
          image_url:
            'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=1000&q=80',
          alt_text: product?.name || 'SareeVerse Saree',
        },
      ];
    }
    return [...product.images].sort((a, b) => {
      if (a.is_primary !== b.is_primary) return a.is_primary ? -1 : 1;
      return a.display_order - b.display_order;
    });
  }, [product]);

  const relatedProducts = useMemo(() => {
    if (!product) return [];
    return products
      .filter(
        (p) =>
          p.id !== product.id &&
          (p.category_id === product.category_id || p.colour === product.colour)
      )
      .slice(0, 4);
  }, [products, product]);

  if (loading || directLoading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-2">
          <div className="skeleton-shimmer aspect-[4/5] rounded-3xl" />
          <div className="space-y-4">
            <div className="skeleton-shimmer h-10 w-3/4 rounded-xl" />
            <div className="skeleton-shimmer h-6 w-1/3 rounded-xl" />
            <div className="skeleton-shimmer h-32 w-full rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="font-display text-3xl font-bold text-[#5B0E1D]">Saree Not Found</h1>
        <p className="mt-2 text-sm text-[#6E5358]">
          This saree may have been removed or is no longer available.
        </p>
        <Link
          to="/collections"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#5B0E1D] px-6 py-3 text-sm font-semibold text-[#FAF6EE]"
        >
          <ArrowLeft className="h-4 w-4" /> Browse All Collections
        </Link>
      </div>
    );
  }

  const available = product.is_available && product.stock_quantity > 0;
  const wishlisted = isWishlisted(product.id);
  const currentImage = images[selectedIdx] ?? images[0];

  const handleAddToCart = () => {
    const ok = addToCart(product, quantity, mainImageRef.current);
    if (ok) {
      setPopped(true);
      window.setTimeout(() => setPopped(false), 480);
    }
  };

  const handleBuyNow = () => {
    if (buyNow(product, quantity)) {
      navigate('/checkout');
    }
  };

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate('/collections');
    }
  };

  const handleCopyShareLink = async () => {
    try {
      await navigator.clipboard.writeText(getProductShareUrl(product));
      setCopiedLink(true);
      showToast('Product link copied!', 'success');
      window.setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      showToast('Copy failed. Please copy the URL from your browser.', 'error');
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-3 py-6 pb-24 sm:px-6 sm:py-10 lg:px-8 lg:pb-12">
      <button
        type="button"
        onClick={handleBack}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#5B0E1D] hover:text-[#A57C24]"
      >
        <ArrowLeft className="h-4 w-4" /> Back
      </button>

      <div className="mt-6 grid grid-cols-1 gap-10 lg:grid-cols-2">
        {/* Image Gallery */}
        <div className="space-y-4">
          <div className="relative aspect-[4/5] overflow-hidden rounded-3xl border border-[#E7DCC9] bg-[#F3ECE0] shadow-md">
            <img
              ref={mainImageRef}
              key={currentImage.id}
              src={currentImage.image_url}
              alt={currentImage.alt_text || product.name}
              className="animate-fade-up h-full w-full object-cover"
            />
            {!available && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/45 backdrop-blur-[2px]">
                <span className="rounded-full bg-[#FAF6EE] px-6 py-2 text-sm font-bold uppercase tracking-widest text-[#5B0E1D]">
                  Out of Stock
                </span>
              </div>
            )}
          </div>

          {images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-1">
              {images.map((img, idx) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => setSelectedIdx(idx)}
                  className={`relative h-20 w-16 shrink-0 overflow-hidden rounded-xl border-2 transition ${
                    selectedIdx === idx
                      ? 'border-[#5B0E1D] ring-2 ring-[#C89B3C]/60'
                      : 'border-[#E7DCC9] opacity-75 hover:opacity-100'
                  }`}
                >
                  <img
                    src={img.image_url}
                    alt={img.alt_text || `${product.name} view ${idx + 1}`}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="flex flex-col">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#A57C24]">
            <span>{product.category?.name || 'Handloom Saree'}</span>
            {product.collection_name && (
              <>
                <span>•</span>
                <span>{product.collection_name}</span>
              </>
            )}
          </div>

          <h1 className="font-display mt-2 text-3xl font-bold leading-tight text-[#2A181B] sm:text-4xl">
            {product.name}
          </h1>

          <p className="mt-2 text-xs font-medium text-[#7D5E63]">
            Product ID: <span className="font-mono text-[#5B0E1D]">{product.product_code}</span>
          </p>

          <div className="mt-5 flex items-baseline gap-3">
            <span className="text-3xl font-bold text-[#5B0E1D]">{formatINR(product.price)}</span>
            {product.compare_at_price && product.compare_at_price > product.price && (
              <>
                <span className="text-lg text-[#9C8286] line-through">
                  {formatINR(product.compare_at_price)}
                </span>
                <span className="rounded-full bg-[#F4E6C3] px-2.5 py-0.5 text-xs font-bold text-[#5B0E1D]">
                  Save {formatINR(product.compare_at_price - product.price)}
                </span>
              </>
            )}
          </div>

          {/* Availability */}
          <div className="mt-4">
            {available ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
                <CheckCircle2 className="h-3.5 w-3.5" />
                In Stock ({product.stock_quantity} available)
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-800">
                Currently Out of Stock
              </span>
            )}
          </div>

          {/* Attributes */}
          <div className="mt-6 grid grid-cols-2 gap-3 rounded-2xl border border-[#E7DCC9] bg-[#FDFBF7] p-4 text-sm">
            <div>
              <span className="block text-xs uppercase tracking-wider text-[#8A6D72]">Colour</span>
              <span className="font-semibold text-[#2A181B]">{product.colour}</span>
            </div>
            <div>
              <span className="block text-xs uppercase tracking-wider text-[#8A6D72]">
                Fabric Type
              </span>
              <span className="font-semibold text-[#2A181B]">{product.fabric_type}</span>
            </div>
          </div>

          {/* Size / Drape Selection */}
          <div className="mt-6">
            <span className="block text-xs font-bold uppercase tracking-wider text-[#701C25]">
              Saree Length &amp; Blouse Option
            </span>
            <div className="mt-2.5 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => setSelectedSize('free-size')}
                className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                  selectedSize === 'free-size'
                    ? 'bg-[#701C25] text-[#FFF8EF]'
                    : 'border border-[#E8D8C3] bg-white text-[#39251F] hover:border-[#D6A64B]'
                }`}
              >
                Free Size (5.5m + Unstitched Blouse)
              </button>
              <button
                type="button"
                onClick={() => setSelectedSize('stitched')}
                className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                  selectedSize === 'stitched'
                    ? 'bg-[#701C25] text-[#FFF8EF]'
                    : 'border border-[#E8D8C3] bg-white text-[#39251F] hover:border-[#D6A64B]'
                }`}
              >
                Custom Stitched Blouse
              </button>
            </div>
          </div>

          {/* Description */}
          <div className="mt-6">
            <h2 className="text-sm font-bold uppercase tracking-wider text-[#5B0E1D]">
              Weave & Craftsmanship
            </h2>
            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[#4A2E33]">
              {product.description}
            </p>
          </div>

          {/* Quantity + Buttons */}
          <div className="mt-8 space-y-4">
            {available && (
              <div className="flex items-center gap-4">
                <span className="text-sm font-semibold text-[#3E2328]">Quantity</span>
                <div className="inline-flex items-center rounded-full border border-[#C89B3C]/60 bg-white">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="p-2.5 text-[#5B0E1D] hover:text-[#A57C24]"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="w-10 text-center text-sm font-bold text-[#2A181B]">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(product.stock_quantity, q + 1))}
                    className="p-2.5 text-[#5B0E1D] hover:text-[#A57C24]"
                    aria-label="Increase quantity"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}

            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                disabled={!available}
                onClick={handleAddToCart}
                className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-sm font-bold uppercase tracking-wider transition ${
                  available
                    ? 'bg-[#5B0E1D] text-[#FAF6EE] shadow-md hover:bg-[#7A1428]'
                    : 'cursor-not-allowed bg-[#E7DCC9] text-[#8A6D72]'
                } ${popped ? 'animate-btn-3d ring-2 ring-[#C89B3C]' : ''}`}
              >
                <ShoppingBag className="h-4 w-4 text-[#E6C26E]" />
                {available ? 'Add to Cart' : 'Out of Stock'}
              </button>

              <button
                type="button"
                disabled={!available}
                onClick={handleBuyNow}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-[#C89B3C] bg-[#C89B3C] px-6 py-3.5 text-sm font-bold uppercase tracking-wider text-[#380711] shadow-md transition hover:bg-[#DFB963] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Zap className="h-4 w-4" />
                Buy Now
              </button>

              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                aria-label="Toggle wishlist"
                className="flex items-center justify-center rounded-xl border border-[#E7DCC9] bg-white px-4 py-3.5 text-[#5B0E1D] transition hover:border-[#C89B3C]"
              >
                <Heart className={`h-5 w-5 ${wishlisted ? 'fill-[#5B0E1D]' : ''}`} />
              </button>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            {(() => {
              const directOrderWa = buildWhatsAppUrl(
                settings?.business_whatsapp_number || '917338759575',
                `Hello SareeVerse! I would like to order:\nProduct: ${product.name} (${product.product_code})\nPrice: ₹${product.price.toLocaleString('en-IN')}\nLink: ${getProductShareUrl(product)}`
              );
              return directOrderWa ? (
                <a
                  href={directOrderWa}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#1B7A43] px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-[#156336]"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  Order via WhatsApp
                </a>
              ) : null;
            })()}
            <button
              type="button"
              onClick={handleCopyShareLink}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E8D8C3] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#701C25] transition hover:border-[#D6A64B]"
            >
              {copiedLink ? (
                <Check className="h-3.5 w-3.5 text-emerald-700" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              {copiedLink ? 'Link Copied' : 'Share Link'}
            </button>
            <a
              href={buildProductShareWhatsAppUrl(product)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#1B7A43]/30 bg-emerald-50 px-3.5 py-1.5 text-xs font-semibold text-[#1B7A43] transition hover:bg-emerald-100"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              Share on WhatsApp
            </a>
          </div>

          <div className="mt-6 flex items-center gap-3 rounded-2xl border border-[#E7DCC9] bg-[#FAF6EE] p-4 text-xs text-[#6E5358]">
            <ShieldCheck className="h-5 w-5 shrink-0 text-[#A57C24]" />
            <span>
              Every SareeVerse drape includes an unstitched matching/contrast blouse piece and is
              dispatched in signature moisture-protected heirloom packaging.
            </span>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="mt-12 border-t border-[#E7DCC9] pt-10 sm:mt-16 sm:pt-12">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-[#A57C24]" />
            <h2 className="font-display text-2xl font-bold text-[#5B0E1D] sm:text-3xl">
              You May Also Adore
            </h2>
          </div>
          <div className="mt-5 grid grid-cols-2 gap-2.5 sm:mt-6 sm:gap-5 lg:grid-cols-4 lg:gap-6">
            {relatedProducts.map((rel) => (
              <ProductCard key={rel.id} product={rel} />
            ))}
          </div>
        </section>
      )}

      {/* Mobile Sticky Purchase Bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[#E7DCC9] bg-[#FAF6EE]/95 px-3 py-2.5 shadow-[0_-8px_24px_rgba(0,0,0,0.08)] backdrop-blur-md lg:hidden">
        <div className="mx-auto flex max-w-lg items-center gap-2">
          <button
            type="button"
            disabled={!available}
            onClick={handleAddToCart}
            className={`flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-bold uppercase tracking-wider transition ${
              available
                ? 'bg-[#5B0E1D] text-[#FAF6EE] hover:bg-[#7A1428]'
                : 'cursor-not-allowed bg-[#E7DCC9] text-[#8A6D72]'
            }`}
          >
            <ShoppingBag className="h-4 w-4 text-[#E6C26E]" />
            {available ? 'Add to Bag' : 'Out of Stock'}
          </button>
          <button
            type="button"
            disabled={!available}
            onClick={handleBuyNow}
            className="btn-luxury-gold flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-bold uppercase tracking-wider shadow-sm disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Zap className="h-4 w-4" />
            Buy Now
          </button>
        </div>
      </div>
    </div>
  );
}
