import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Instagram,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useStore } from '../context/StoreContext';
import { buildWhatsAppUrl, formatINR, getPrimaryImage } from '../lib/format';
import { isSupabaseConfigured } from '../lib/supabase';
import type { Product } from '../types/database';

const HERO_SLIDES = [
  {
    tag: 'TRADITION, WOVEN FORWARD',
    headingTop: 'EVERY DRAPE,',
    headingItalic: 'An Heirloom',
    subtitle:
      "Handwoven silks and modern drapes from India's finest looms, styled for the moments you'll remember forever.",
    primaryCta: 'EXPLORE COLLECTIONS',
    primaryTo: '/collections',
    secondaryCta: 'BOOK A STYLING CALL',
    image:
      'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=1800&q=85',
  },
  {
    tag: 'SACRED WEDDING REPERTOIRE',
    headingTop: 'CONSECRATED FOR',
    headingItalic: 'Generations',
    subtitle:
      'Up to 14,000 jacquard punch cards consecrated for a single bridal masterpiece. An unforgettable presence from the aisle to the banquet.',
    primaryCta: 'ENTER BRIDAL SALON',
    primaryTo: '/collections?category=bridal-sarees',
    secondaryCta: 'CURATE TROUSSEAU',
    image:
      'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=1800&q=85',
  },
];

const SIX_MOODS = [
  {
    drapes: '24 DRAPES',
    title: 'Wedding Edit',
    subtitle: 'Regal Vermilion & Molten Gold',
    to: '/collections?category=wedding-collection',
    image:
      'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=800&q=80',
  },
  {
    drapes: '18 DRAPES',
    title: 'Kanjivaram Icons',
    subtitle: 'Sacred Temple Weaves',
    to: '/collections?category=kanchipuram-silk-sarees',
    image:
      'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=800&q=80',
  },
  {
    drapes: '22 DRAPES',
    title: 'Banarasi Heirlooms',
    subtitle: 'Gilded Kadwa Brocades',
    to: '/collections?category=banarasi-sarees',
    image:
      'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=80',
  },
  {
    drapes: '16 DRAPES',
    title: 'Festive Edit',
    subtitle: 'Sunlit Marigold & Jewel Tones',
    to: '/collections?category=fancy-sarees',
    image:
      'https://images.unsplash.com/photo-1610030469668-8e9f641aaf27?auto=format&fit=crop&w=800&q=80',
  },
  {
    drapes: '15 DRAPES',
    title: 'Soft Silk Signatures',
    subtitle: 'Featherlight Pure Silk Sheen',
    to: '/collections?category=soft-silk-sarees',
    image:
      'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=800&q=80',
  },
  {
    drapes: '20 DRAPES',
    title: 'Handloom Cottons',
    subtitle: 'Breathable Artisanal Drapes',
    to: '/collections?category=cotton-sarees',
    image:
      'https://images.unsplash.com/photo-1610030469839-f909584b445e?auto=format&fit=crop&w=800&q=80',
  },
];

const CHRONICLE_SCENES = [
  {
    location: 'VARANASI, UTTAR PRADESH',
    title: 'Rooftop Dawn',
    quote:
      '"When the first golden ray hits the Ganges, our molten zari catches fire with incandescent beauty."',
    image:
      'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=1600&q=80',
  },
  {
    location: 'JAISALMER, RAJASTHAN',
    title: 'Monsoon Balcony',
    quote:
      '"Pastel chiffons catching the gentle morning breeze through rain-washed sandstone arches."',
    image:
      'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=1600&q=80',
  },
  {
    location: 'KANCHIPURAM, TAMIL NADU',
    title: 'Temple Courtyard',
    quote:
      '"Every korvai border carries centuries of devotional geometry woven on pit looms."',
    image:
      'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=1600&q=80',
  },
];

const LOOKBOOK_STRIP = [
  {
    badge: 'DESK TO DINNER',
    to: '/collections?category=daily-wear-sarees',
    image:
      'https://images.unsplash.com/photo-1610030469839-f909584b445e?auto=format&fit=crop&w=700&q=80',
  },
  {
    badge: 'FESTIVE 26',
    to: '/collections?category=fancy-sarees',
    image:
      'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=700&q=80',
  },
  {
    badge: 'RESORT EDIT',
    to: '/collections?category=soft-silk-sarees',
    image:
      'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=700&q=80',
  },
  {
    badge: 'BRIDAL PREVIEW',
    to: '/collections?category=bridal-sarees',
    image:
      'https://images.unsplash.com/photo-1610030469668-8e9f641aaf27?auto=format&fit=crop&w=700&q=80',
  },
];

const IG_ARCHIVE = [
  'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=500&q=80',
  'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=500&q=80',
  'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=500&q=80',
  'https://images.unsplash.com/photo-1610030469668-8e9f641aaf27?auto=format&fit=crop&w=500&q=80',
  'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=500&q=80',
  'https://images.unsplash.com/photo-1610030469839-f909584b445e?auto=format&fit=crop&w=500&q=80',
];

const COLOUR_HEX: Record<string, string> = {
  ivory: '#F4EFE6',
  maroon: '#6A1B29',
  red: '#9B1B26',
  pink: '#E8A5B2',
  gold: '#D4A23A',
  green: '#1D5B47',
  teal: '#145C63',
  blue: '#1E3A6E',
  purple: '#5D2A68',
  yellow: '#D9A426',
};

function QuickAddCard({ product }: { product: Product }) {
  const { addToCart } = useCart();
  const [popped, setPopped] = useState(false);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const available = product.is_available && product.stock_quantity > 0;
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
      window.setTimeout(() => setPopped(false), 450);
    }
  };

  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-[#164445] bg-[#041F20] p-3 text-[#FBF8F1] transition-all duration-300 hover:-translate-y-1 hover:border-[#E0AC2B]/60">
      <Link
        to={`/product/${product.id}`}
        className="relative aspect-[3/4] overflow-hidden rounded-xl bg-[#0D3E3F]"
      >
        <img
          ref={imgRef}
          src={getPrimaryImage(product)}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        {discountPct && (
          <span className="absolute left-2.5 top-2.5 rounded-full bg-[#B91C1C] px-2.5 py-0.5 text-[10px] font-bold text-white">
            -{discountPct}%
          </span>
        )}
      </Link>

      <div className="mt-3 flex flex-1 flex-col">
        <Link to={`/product/${product.id}`}>
          <h3 className="line-clamp-1 text-sm font-bold text-[#FBF8F1] group-hover:text-[#E0AC2B]">
            {product.name}
          </h3>
        </Link>
        <p className="mt-0.5 line-clamp-1 text-[11px] text-[#9BB0AE]">{product.fabric_type}</p>

        <div className="mt-3 flex items-center justify-between gap-2">
          <div>
            <span className="text-sm font-bold text-[#E0AC2B]">{formatINR(product.price)}</span>
            {product.compare_at_price && product.compare_at_price > product.price && (
              <span className="ml-1.5 text-[11px] text-[#7D9492] line-through">
                {formatINR(product.compare_at_price)}
              </span>
            )}
          </div>

          <button
            type="button"
            disabled={!available}
            onClick={handleAdd}
            className={`rounded-full px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-wider transition ${
              available
                ? 'bg-[#E0AC2B] text-[#041F20] hover:bg-[#ECC04A]'
                : 'cursor-not-allowed bg-[#164445] text-[#7D9492]'
            } ${popped ? 'animate-btn-3d' : ''}`}
          >
            {available ? '+ ADD' : 'SOLD'}
          </button>
        </div>
      </div>
    </div>
  );
}

export function HomePage() {
  const { products, settings, loading } = useStore();
  const { addToCart } = useCart();

  const [heroIdx, setHeroIdx] = useState(0);
  const [bridalOffset, setBridalOffset] = useState(0);
  const [editTab, setEditTab] = useState<'trending' | 'seasonal'>('trending');
  const [spotlightIdx, setSpotlightIdx] = useState(0);
  const [drapeOption, setDrapeOption] = useState<'unstitched' | 'stitched'>('unstitched');
  const [spotlightQty, setSpotlightQty] = useState(1);
  const [chronicleIdx, setChronicleIdx] = useState(0);
  const spotlightImgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setHeroIdx((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, []);

  const bridalProducts = useMemo(() => {
    const filtered = products.filter(
      (p) =>
        p.category?.slug === 'bridal-sarees' ||
        p.category?.slug === 'wedding-collection' ||
        p.category?.slug === 'kanchipuram-silk-sarees' ||
        p.category?.slug === 'banarasi-sarees'
    );
    return filtered.length > 0 ? filtered : products;
  }, [products]);

  const visibleBridal = bridalProducts.slice(bridalOffset, bridalOffset + 3);
  const creamShowcase = useMemo(() => products.slice(0, 4), [products]);
  const todaysEditProducts = useMemo(() => {
    if (editTab === 'trending') {
      const list = products.filter((p) => p.is_bestseller || p.is_featured);
      return (list.length >= 4 ? list : products).slice(0, 4);
    }
    const list = products.filter((p) => p.is_new_arrival);
    return (list.length >= 4 ? list : products).slice(0, 4);
  }, [products, editTab]);

  const spotlightProducts = useMemo(() => products.slice(0, 4), [products]);
  const activeSpotlight = spotlightProducts[spotlightIdx] ?? spotlightProducts[0];

  const stylingWhatsappUrl = buildWhatsAppUrl(
    settings?.business_whatsapp_number || '919543249696',
    `Hello ${settings?.store_name || 'SareeVerse'}! I would like to book a Bridal / Saree Styling consultation.`
  );

  const hero = HERO_SLIDES[heroIdx];
  const chronicle = CHRONICLE_SCENES[chronicleIdx];

  return (
    <div className="min-h-screen bg-[#FBF8F1] text-[#1A1C1D]">
      {!isSupabaseConfigured && (
        <div className="bg-[#041F20] px-4 py-2.5 text-center text-xs text-[#E0AC2B]">
          Connect your Supabase project in <code className="underline">.env</code> to load live
          catalog products.
        </div>
      )}

      {/* 1. FULL-BLEED CINEMATIC HERO CAROUSEL */}
      <section className="relative min-h-[78vh] overflow-hidden bg-[#041F20] text-[#FBF8F1] sm:min-h-[84vh]">
        {HERO_SLIDES.map((slide, idx) => (
          <img
            key={slide.tag}
            src={slide.image}
            alt={slide.headingTop}
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${
              idx === heroIdx ? 'opacity-55' : 'opacity-0'
            }`}
          />
        ))}
        <div className="absolute inset-0 bg-gradient-to-r from-[#041F20]/95 via-[#062D2E]/70 to-transparent" />

        <div className="relative mx-auto flex min-h-[78vh] max-w-7xl flex-col justify-end px-4 pb-16 pt-24 sm:min-h-[84vh] sm:px-6 lg:px-8">
          <div key={hero.tag} className="max-w-2xl animate-fade-up">
            <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-[#E0AC2B]">
              {hero.tag}
            </p>
            <h1 className="font-heading mt-3 text-4xl font-bold leading-[1.02] tracking-tight text-[#FBF8F1] uppercase sm:text-6xl lg:text-7xl">
              {hero.headingTop}
              <span className="font-serif-italic mt-1 block font-semibold normal-case text-[#E0AC2B]">
                {hero.headingItalic}
              </span>
            </h1>
            <p className="mt-5 max-w-lg text-sm leading-relaxed text-[#E5ECEA] sm:text-base">
              {hero.subtitle}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                to={hero.primaryTo}
                className="inline-flex items-center gap-2.5 rounded-full bg-[#E0AC2B] px-7 py-3.5 text-xs font-bold uppercase tracking-[0.14em] text-[#041F20] shadow-lg transition hover:bg-[#ECC04A]"
              >
                {hero.primaryCta}
                <ChevronRight className="h-4 w-4" />
              </Link>
              <a
                href={stylingWhatsappUrl || '/contact'}
                target={stylingWhatsappUrl ? '_blank' : undefined}
                rel={stylingWhatsappUrl ? 'noreferrer' : undefined}
                className="inline-flex items-center gap-2 rounded-full border border-[#FBF8F1]/40 bg-[#041F20]/70 px-6 py-3.5 text-xs font-bold uppercase tracking-[0.14em] text-[#FBF8F1] backdrop-blur-xs transition hover:border-[#E0AC2B] hover:text-[#E0AC2B]"
              >
                {hero.secondaryCta}
              </a>
            </div>
          </div>

          {/* Slide Dots */}
          <div className="mt-10 flex items-center gap-2">
            {HERO_SLIDES.map((s, i) => (
              <button
                key={s.tag}
                type="button"
                onClick={() => setHeroIdx(i)}
                aria-label={`Hero slide ${i + 1}`}
                className={`h-1.5 rounded-full transition-all ${
                  i === heroIdx ? 'w-10 bg-[#E0AC2B]' : 'w-3 bg-[#FBF8F1]/40'
                }`}
              />
            ))}
          </div>

          {/* Rotating Circular Seal */}
          <div className="pointer-events-none absolute bottom-12 right-8 hidden h-24 w-24 items-center justify-center rounded-full border border-[#E0AC2B]/40 text-[#E0AC2B] md:flex">
            <svg viewBox="0 0 100 100" className="animate-spin-slow h-full w-full">
              <defs>
                <path
                  id="heroSeal"
                  d="M 50, 50 m -36, 0 a 36,36 0 1,1 72,0 a 36,36 0 1,1 -72,0"
                />
              </defs>
              <text className="fill-[#E0AC2B] text-[9.5px] font-bold uppercase tracking-[0.22em]">
                <textPath href="#heroSeal">HANDWOVEN • PURE SILK • SAREEVERSE •</textPath>
              </text>
            </svg>
            <Sparkles className="absolute h-4 w-4 text-[#E0AC2B]" />
          </div>
        </div>
      </section>

      {/* 2. INFINITE MARQUEE STRIP */}
      <div className="overflow-hidden border-y border-[#164445] bg-[#041F20] py-3 text-[11px] font-bold uppercase tracking-[0.22em] text-[#E0AC2B]">
        <div className="animate-marquee gap-10">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex shrink-0 items-center gap-10 pr-10">
              <span>✦ MADE-TO-DRAPE BLOUSE STITCHING</span>
              <span>✦ EASY 7-DAY RETURNS</span>
              <span>✦ HANDWOVEN SILK</span>
              <span>✦ FLAT ₹80 PAN-INDIA COURIER</span>
              <span>✦ AUTHENTIC ZARI CERTIFIED</span>
            </div>
          ))}
        </div>
      </div>

      {/* 3. CURATED EDITS — SIX MOODS */}
      <section className="bg-[#062D2E] px-4 py-16 text-[#FBF8F1] sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#E0AC2B]">
                CURATED EDITS
              </p>
              <h2 className="font-heading mt-1 text-3xl font-bold uppercase tracking-tight sm:text-5xl">
                SIX MOODS.{' '}
                <span className="font-serif-italic font-normal normal-case text-[#E0AC2B]">
                  Woven to be Remembered
                </span>
              </h2>
            </div>
            <Link
              to="/collections"
              className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.16em] text-[#E0AC2B] hover:underline"
            >
              EXPLORE ALL EDITS <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
            {SIX_MOODS.map((mood) => (
              <Link
                key={mood.title}
                to={mood.to}
                className="group relative aspect-[3/4.2] overflow-hidden rounded-2xl border border-[#1E5456] bg-[#041F20] transition-all duration-300 hover:-translate-y-1.5 hover:border-[#E0AC2B]"
              >
                <img
                  src={mood.image}
                  alt={mood.title}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#041F20] via-[#041F20]/30 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-4">
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#E0AC2B]">
                    {mood.drapes}
                  </p>
                  <h3 className="font-serif-italic mt-0.5 text-2xl font-bold text-[#FBF8F1]">
                    {mood.title}
                  </h3>
                  <p className="mt-0.5 text-[11px] text-[#D4DFDD]/85">{mood.subtitle}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 4. CREAM PRODUCT SHOWCASE + VIEW ALL SAREES */}
      <section className="bg-[#FBF8F1] px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          {loading ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="skeleton-shimmer h-96 rounded-2xl" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {creamShowcase.map((p) => (
                <Link
                  key={p.id}
                  to={`/product/${p.id}`}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-[#E7DEC9] bg-white p-3 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-[#E0AC2B] hover:shadow-lg"
                >
                  <div className="relative aspect-[3/4] overflow-hidden rounded-xl bg-[#F5EFE4]">
                    <img
                      src={getPrimaryImage(p)}
                      alt={p.name}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#062D2E]">
                      100% PURE
                    </span>
                  </div>
                  <div className="mt-3 px-1 pb-1">
                    <h3 className="line-clamp-1 text-sm font-bold text-[#1A1C1D] group-hover:text-[#062D2E]">
                      {p.name}
                    </h3>
                    <p className="mt-0.5 line-clamp-1 text-xs text-[#6E675C]">{p.fabric_type}</p>
                    <div className="mt-2 flex items-baseline gap-2">
                      <span className="text-sm font-bold text-[#1A1C1D]">{formatINR(p.price)}</span>
                      {p.compare_at_price && p.compare_at_price > p.price && (
                        <span className="text-xs text-[#9C9386] line-through">
                          {formatINR(p.compare_at_price)}
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}

          <div className="mt-10 text-center">
            <Link
              to="/collections"
              className="inline-flex items-center gap-2 rounded-full bg-[#E0AC2B] px-8 py-3.5 text-xs font-bold uppercase tracking-[0.16em] text-[#041F20] shadow-md transition hover:bg-[#ECC04A]"
            >
              VIEW ALL SAREES <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* 5. SACRED WEDDING ATELIER — BRIDAL COLLECTION */}
      <section className="bg-[#062D2E] px-4 py-16 text-[#FBF8F1] sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col justify-between gap-4 border-b border-[#164445] pb-8 md:flex-row md:items-end">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#E0AC2B]">
                SACRED WEDDING ATELIER
              </p>
              <h2 className="font-heading mt-1 text-4xl font-bold uppercase sm:text-5xl">
                BRIDAL{' '}
                <span className="font-serif-italic font-normal normal-case text-[#E0AC2B]">
                  Collection
                </span>
              </h2>
              <p className="mt-2 max-w-xl text-xs leading-relaxed text-[#D4DFDD]/85 sm:text-sm">
                Every drape in our bridal trousseau is consecrated with blessings. Hand-guided
                shuttles, tested zari, and pure mulberry silks woven in Varanasi and Kanchipuram.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-xs font-semibold text-[#D4DFDD]">
                {bridalOffset + 1}–{Math.min(bridalOffset + 3, bridalProducts.length)} OF{' '}
                {bridalProducts.length}
              </span>
              <button
                type="button"
                disabled={bridalOffset === 0}
                onClick={() => setBridalOffset((o) => Math.max(0, o - 1))}
                aria-label="Previous bridal sarees"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#1E5456] text-[#FBF8F1] transition hover:border-[#E0AC2B] disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                disabled={bridalOffset + 3 >= bridalProducts.length}
                onClick={() =>
                  setBridalOffset((o) =>
                    o + 3 < bridalProducts.length ? o + 1 : o
                  )
                }
                aria-label="Next bridal sarees"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-[#E0AC2B] text-[#041F20] transition hover:bg-[#ECC04A] disabled:opacity-40"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Left Featured Archive Card */}
            <Link
              to="/collections?category=bridal-sarees"
              className="group relative min-h-[380px] overflow-hidden rounded-3xl border border-[#1E5456] lg:col-span-5"
            >
              <img
                src="https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=900&q=80"
                alt="The Auspicious Sindoor"
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#041F20] via-[#041F20]/25 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6">
                <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#E0AC2B]">
                  ROYAL ATELIER ARCHIVE
                </p>
                <h3 className="font-serif-italic mt-1 text-3xl font-bold text-[#FBF8F1]">
                  The Auspicious Sindoor
                </h3>
                <p className="mt-1 text-xs text-[#D4DFDD]">Pure Katan Silk • Tested Gold Zari</p>
              </div>
            </Link>

            {/* Right 3 Bridal Cards */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:col-span-7">
              {visibleBridal.map((bp, i) => (
                <Link
                  key={bp.id}
                  to={`/product/${bp.id}`}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-[#164445] bg-[#041F20] p-3 transition hover:border-[#E0AC2B]"
                >
                  <div className="relative aspect-[3/4] overflow-hidden rounded-xl bg-[#0D3E3F]">
                    <img
                      src={getPrimaryImage(bp)}
                      alt={bp.name}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <span className="absolute left-2.5 top-2.5 rounded-full bg-[#B91C1C] px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white">
                      {i === 0 ? 'MUHURTHAM' : i === 1 ? 'EXCLUSIVE' : 'LIMITED EDIT'}
                    </span>
                  </div>
                  <div className="mt-3 flex flex-1 flex-col justify-between">
                    <div>
                      <h4 className="line-clamp-1 text-sm font-bold text-[#FBF8F1] group-hover:text-[#E0AC2B]">
                        {bp.name}
                      </h4>
                      <p className="mt-0.5 line-clamp-1 text-[11px] text-[#9BB0AE]">
                        {bp.fabric_type}
                      </p>
                    </div>
                    <div className="mt-3 flex items-center justify-between">
                      <span className="text-sm font-bold text-[#E0AC2B]">{formatINR(bp.price)}</span>
                      <span className="flex h-7 w-7 items-center justify-center rounded-full border border-[#1E5456] text-[#E0AC2B] group-hover:bg-[#E0AC2B] group-hover:text-[#041F20]">
                        <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          <div className="mt-10 text-center">
            <a
              href={stylingWhatsappUrl || '/contact'}
              target={stylingWhatsappUrl ? '_blank' : undefined}
              rel={stylingWhatsappUrl ? 'noreferrer' : undefined}
              className="inline-flex items-center gap-2 rounded-full bg-[#E0AC2B] px-8 py-3.5 text-xs font-bold uppercase tracking-[0.16em] text-[#041F20] shadow-lg transition hover:bg-[#ECC04A]"
            >
              SCHEDULE BRIDAL CONSULTATION <ChevronRight className="h-4 w-4" />
            </a>
          </div>
        </div>
      </section>

      {/* 6. DAILY ATELIER CURATION — TODAY'S EDIT */}
      <section className="border-t border-[#164445] bg-[#062D2E] px-4 py-16 text-[#FBF8F1] sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#E0AC2B]">
                DAILY ATELIER CURATION
              </p>
              <h2 className="font-heading mt-1 text-3xl font-bold uppercase sm:text-5xl">
                TODAY&apos;S{' '}
                <span className="font-serif-italic font-normal normal-case text-[#E0AC2B]">
                  Edit
                </span>
              </h2>
            </div>

            <div className="inline-flex rounded-full border border-[#1E5456] bg-[#041F20] p-1 text-[11px] font-bold uppercase tracking-wider">
              <button
                type="button"
                onClick={() => setEditTab('trending')}
                className={`rounded-full px-4 py-1.5 transition ${
                  editTab === 'trending' ? 'bg-[#E0AC2B] text-[#041F20]' : 'text-[#D4DFDD]'
                }`}
              >
                TRENDING NOW
              </button>
              <button
                type="button"
                onClick={() => setEditTab('seasonal')}
                className={`rounded-full px-4 py-1.5 transition ${
                  editTab === 'seasonal' ? 'bg-[#E0AC2B] text-[#041F20]' : 'text-[#D4DFDD]'
                }`}
              >
                SEASONAL PICKS
              </button>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {todaysEditProducts.map((p) => (
              <QuickAddCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      </section>

      {/* 7. INTERACTIVE SAREE OF THE SEASON SPOTLIGHT */}
      {activeSpotlight && (
        <section className="bg-[#0E1011] px-4 py-20 text-[#FBF8F1] sm:px-6 lg:px-8">
          <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 lg:grid-cols-12">
            {/* Left Swatch & Thumbnail Strip */}
            <div className="flex flex-row items-center justify-center gap-4 lg:col-span-2 lg:flex-col">
              <div className="flex flex-row gap-2.5 lg:flex-col">
                {spotlightProducts.map((sp, idx) => {
                  const hex = COLOUR_HEX[sp.colour.toLowerCase()] || '#E0AC2B';
                  return (
                    <button
                      key={sp.id}
                      type="button"
                      onClick={() => {
                        setSpotlightIdx(idx);
                        setSpotlightQty(1);
                      }}
                      title={sp.colour}
                      aria-label={`Select ${sp.colour} saree`}
                      style={{ backgroundColor: hex }}
                      className={`h-7 w-7 rounded-full border-2 transition ${
                        idx === spotlightIdx
                          ? 'scale-110 border-[#E0AC2B] ring-2 ring-[#E0AC2B]/40'
                          : 'border-white/30 opacity-75 hover:opacity-100'
                      }`}
                    />
                  );
                })}
              </div>

              <div className="flex flex-row gap-2 lg:mt-4 lg:flex-col">
                {spotlightProducts.map((sp, idx) => (
                  <button
                    key={sp.id}
                    type="button"
                    onClick={() => setSpotlightIdx(idx)}
                    className={`h-14 w-11 overflow-hidden rounded-lg border-2 transition ${
                      idx === spotlightIdx ? 'border-[#E0AC2B]' : 'border-transparent opacity-55'
                    }`}
                  >
                    <img
                      src={getPrimaryImage(sp)}
                      alt={sp.name}
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>

              <span className="text-[11px] font-bold tracking-widest text-[#E0AC2B]">
                0{spotlightIdx + 1} / 0{spotlightProducts.length}
              </span>
            </div>

            {/* Center Portrait Image */}
            <div className="relative mx-auto w-full max-w-md lg:col-span-5">
              <div className="relative aspect-[3/4] overflow-hidden rounded-3xl border border-white/15 bg-[#191C1E] shadow-2xl">
                <img
                  ref={spotlightImgRef}
                  key={activeSpotlight.id}
                  src={getPrimaryImage(activeSpotlight)}
                  alt={activeSpotlight.name}
                  className="animate-fade-up h-full w-full object-cover"
                />
                <span className="absolute left-4 top-4 rounded-full bg-black/70 px-3.5 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-[#E0AC2B] backdrop-blur-xs">
                  • {activeSpotlight.colour.toUpperCase()} EDIT
                </span>
              </div>
            </div>

            {/* Right Interactive Purchase Panel */}
            <div className="relative lg:col-span-5">
              <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.24em] text-[#E0AC2B]">
                <Sparkles className="h-3.5 w-3.5" /> SAREE OF THE SEASON
              </p>
              <h2 className="font-heading mt-2 text-3xl font-bold uppercase sm:text-4xl">
                {activeSpotlight.name}
              </h2>
              <p className="font-serif-italic mt-1 text-xl text-[#E0AC2B]">
                {activeSpotlight.collection_name || 'Heirloom Atelier Edition'}
              </p>

              <div className="mt-5 flex items-baseline gap-3">
                <span className="text-3xl font-bold text-[#FBF8F1]">
                  {formatINR(activeSpotlight.price)}
                </span>
                {activeSpotlight.compare_at_price &&
                  activeSpotlight.compare_at_price > activeSpotlight.price && (
                    <span className="text-sm text-[#8F969A] line-through">
                      {formatINR(activeSpotlight.compare_at_price)}
                    </span>
                  )}
              </div>

              {/* Drape Option Selector */}
              <div className="mt-6">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#8F969A]">
                  SELECT CUSTOM DRAPE OPTION:
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => setDrapeOption('unstitched')}
                    className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                      drapeOption === 'unstitched'
                        ? 'bg-[#FBF8F1] text-[#0E1011]'
                        : 'border border-white/20 text-[#D4DFDD] hover:border-[#E0AC2B]'
                    }`}
                  >
                    Free Size (Unstitched)
                  </button>
                  <button
                    type="button"
                    onClick={() => setDrapeOption('stitched')}
                    className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                      drapeOption === 'stitched'
                        ? 'bg-[#FBF8F1] text-[#0E1011]'
                        : 'border border-white/20 text-[#D4DFDD] hover:border-[#E0AC2B]'
                    }`}
                  >
                    With Stitched Blouse
                  </button>
                </div>
              </div>

              {/* Quantity + Add to Bag */}
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <div className="inline-flex items-center rounded-full border border-white/20 bg-[#191C1E]">
                  <button
                    type="button"
                    onClick={() => setSpotlightQty((q) => Math.max(1, q - 1))}
                    className="p-3 text-[#FBF8F1] hover:text-[#E0AC2B]"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-8 text-center text-sm font-bold">{spotlightQty}</span>
                  <button
                    type="button"
                    onClick={() =>
                      setSpotlightQty((q) => Math.min(activeSpotlight.stock_quantity || 1, q + 1))
                    }
                    className="p-3 text-[#FBF8F1] hover:text-[#E0AC2B]"
                    aria-label="Increase quantity"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  disabled={!activeSpotlight.is_available || activeSpotlight.stock_quantity <= 0}
                  onClick={() =>
                    addToCart(activeSpotlight, spotlightQty, spotlightImgRef.current)
                  }
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#E0AC2B] px-7 py-3.5 text-xs font-bold uppercase tracking-[0.16em] text-[#041F20] shadow-lg transition hover:bg-[#ECC04A] disabled:opacity-40"
                >
                  <ShoppingBag className="h-4 w-4" /> ADD TO BAG
                </button>
              </div>

              <div className="mt-6 space-y-1.5 border-t border-white/10 pt-5 text-xs text-[#9BA3A7]">
                <p>
                  <strong className="text-[#FBF8F1]">Fabric:</strong> {activeSpotlight.fabric_type}
                </p>
                <p>
                  <strong className="text-[#FBF8F1]">Product ID:</strong>{' '}
                  {activeSpotlight.product_code}
                </p>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 8. CINEMATIC CHRONICLES — FIRST LIGHT */}
      <section className="relative min-h-[65vh] overflow-hidden bg-[#041F20] text-[#FBF8F1]">
        <img
          key={chronicle.title}
          src={chronicle.image}
          alt={chronicle.title}
          className="animate-fade-up absolute inset-0 h-full w-full object-cover opacity-50"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#041F20] via-[#041F20]/45 to-transparent" />

        <div className="relative mx-auto flex min-h-[65vh] max-w-7xl flex-col justify-between px-4 py-14 sm:px-6 lg:px-8">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-[#E0AC2B]">
              • CINEMATIC CHRONICLES
            </p>
            <h2 className="font-heading mt-1 text-4xl font-bold uppercase sm:text-6xl">
              FIRST{' '}
              <span className="font-serif-italic font-normal normal-case text-[#E0AC2B]">
                Light
              </span>
            </h2>
          </div>

          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-lg">
              <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#E0AC2B]">
                {chronicle.location}
              </p>
              <h3 className="font-serif-italic mt-1 text-3xl font-bold text-[#FBF8F1]">
                {chronicle.title}
              </h3>
              <p className="mt-2 text-sm italic text-[#D4DFDD]">{chronicle.quote}</p>
            </div>

            <div className="flex gap-2.5">
              {CHRONICLE_SCENES.map((scene, idx) => (
                <button
                  key={scene.title}
                  type="button"
                  onClick={() => setChronicleIdx(idx)}
                  className={`h-16 w-24 overflow-hidden rounded-xl border-2 transition ${
                    idx === chronicleIdx
                      ? 'scale-105 border-[#E0AC2B]'
                      : 'border-white/25 opacity-65 hover:opacity-100'
                  }`}
                >
                  <img
                    src={scene.image}
                    alt={scene.title}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 9. FORECAST & EDITORIAL — ISSUE 07: LATEST TRENDS */}
      <section className="bg-[#FBF8F1] px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col justify-between gap-4 border-b border-[#E5DEC9] pb-8 md:flex-row md:items-end">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#A57C24]">
                FORECAST &amp; EDITORIAL • ISSUE 07
              </p>
              <h2 className="font-heading mt-1 text-4xl font-bold uppercase text-[#1A1C1D] sm:text-5xl">
                LATEST TRENDS
              </h2>
            </div>
            <p className="font-serif-italic max-w-md text-sm text-[#6E675C]">
              Six silhouettes our stylists are draping this season, from liquid tissue to tribal
              tussar.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-4">
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#A57C24]">
                01 / LIQUID TISSUE
              </p>
              <h3 className="font-serif-italic text-3xl font-bold text-[#1A1C1D]">
                Metallic Sheen Reimagined
              </h3>
              <p className="text-xs leading-relaxed text-[#6E675C]">
                Modern draping embraces featherweight silk tissue with champagne gold and rose-gold
                electroplating. Minimal pleats, maximum fluidity.
              </p>
              <div className="flex flex-wrap gap-2 pt-1 text-[11px] font-semibold text-[#1A1C1D]">
                <span className="rounded-full border border-[#D4CBB8] bg-white px-3 py-1">
                  Tissue
                </span>
                <span className="rounded-full border border-[#D4CBB8] bg-white px-3 py-1">
                  Champagne
                </span>
                <span className="rounded-full border border-[#D4CBB8] bg-white px-3 py-1">
                  Rose Gold
                </span>
              </div>
            </div>

            <div className="lg:col-span-4">
              <Link
                to="/collections?category=designer-sarees"
                className="group relative block aspect-[3/4] overflow-hidden rounded-3xl border border-[#E0AC2B]/60 shadow-xl"
              >
                <img
                  src="https://images.unsplash.com/photo-1610030469668-8e9f641aaf27?auto=format&fit=crop&w=900&q=80"
                  alt="Coral Twirl Georgette"
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-6 text-white">
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#E0AC2B]">
                    SPOTLIGHT
                  </p>
                  <p className="font-serif-italic text-2xl font-bold">Designer Zardozi Drapes</p>
                </div>
              </Link>
            </div>

            <div className="space-y-4 lg:col-span-4">
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#A57C24]">
                02 / MODERN JAAL
              </p>
              <h3 className="font-serif-italic text-3xl font-bold text-[#1A1C1D]">
                Decentered Motifs
              </h3>
              <p className="text-xs leading-relaxed text-[#6E675C]">
                Asymmetric botanical vines clustering along the pallu and dissolving gracefully across
                the waistline for gala evenings.
              </p>
              <Link
                to="/collections"
                className="inline-flex items-center gap-2 rounded-full bg-[#E0AC2B] px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-[#041F20] transition hover:bg-[#ECC04A]"
              >
                VIEW LOOKBOOK <ChevronRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* 4-Card Lookbook Strip */}
          <div className="mt-12 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {LOOKBOOK_STRIP.map((card) => (
              <Link
                key={card.badge}
                to={card.to}
                className="group relative aspect-[3/4] overflow-hidden rounded-2xl bg-[#EFE9DC]"
              >
                <img
                  src={card.image}
                  alt={card.badge}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <span className="absolute left-3 top-3 rounded-full bg-black/75 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#E0AC2B]">
                  {card.badge}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 10. THE SILK ARCHIVE ON INSTAGRAM */}
      <section className="border-t border-[#E5DEC9] bg-[#FBF8F1] px-4 py-14 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl text-center">
          <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.24em] text-[#A57C24]">
            <Instagram className="h-3.5 w-3.5" /> @SAREEVERSEOFFICIAL
          </p>
          <h2 className="font-serif-italic mt-1 text-3xl font-bold text-[#1A1C1D] sm:text-4xl">
            The Silk Archive on Instagram
          </h2>
          <p className="mt-1 text-xs text-[#6E675C]">
            Daily weaves from our looms in Varanasi and Kanchipuram. Tag #SareeVerseBride to be
            archived.
          </p>

          <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {IG_ARCHIVE.map((src, i) => (
              <a
                key={i}
                href={settings?.instagram_url || 'https://instagram.com'}
                target="_blank"
                rel="noreferrer"
                className="group aspect-square overflow-hidden rounded-2xl bg-[#EFE9DC]"
              >
                <img
                  src={src}
                  alt={`SareeVerse Archive ${i + 1}`}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
              </a>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
