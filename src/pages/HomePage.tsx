import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Camera,
  ChevronLeft,
  ChevronRight,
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
    modelCaption: 'Maroon Banarasi Brocade • Pure Zari',
    image: '/images/hero-model-1.jpg',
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
    modelCaption: 'Royal Crimson Kanchipuram • Bridal Edit',
    image:
      'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=1400&q=85',
  },
  {
    tag: 'ATELIER COUTURE',
    headingTop: 'RADIANCE IN',
    headingItalic: 'Pure Silk',
    subtitle:
      'Featherlight organzas, temple korvai silks, and hand-embroidered designer drapes crafted for timeless grace.',
    primaryCta: 'SHOP NEW ARRIVALS',
    primaryTo: '/collections?sort=latest',
    secondaryCta: 'WHATSAPP STYLIST',
    modelCaption: 'Heritage Zari Pallu • Couture Series',
    image:
      'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=1400&q=85',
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
    image: '/images/hero-model-1.jpg',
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
    image: '/images/hero-model-1.jpg',
  },
];

const IG_ARCHIVE = [
  '/images/hero-model-1.jpg',
  'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=500&q=80',
  'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=500&q=80',
  'https://images.unsplash.com/photo-1610030469668-8e9f641aaf27?auto=format&fit=crop&w=500&q=80',
  'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=500&q=80',
  'https://images.unsplash.com/photo-1610030469839-f909584b445e?auto=format&fit=crop&w=500&q=80',
];

const COLOUR_HEX: Record<string, string> = {
  ivory: '#F4EFE6',
  maroon: '#6A0F1E',
  red: '#9B1B26',
  pink: '#E8A5B2',
  gold: '#D4A23A',
  green: '#1D5B47',
  teal: '#145C63',
  blue: '#1E3A6E',
  purple: '#5D2A68',
  yellow: '#D9A426',
};

function RevealBlock({
  children,
  className = '',
  id,
}: {
  children: React.ReactNode;
  className?: string;
  id?: string;
}) {
  const ref = useRef<HTMLElement | null>(null);
  const [visible, setVisible] = useState(() =>
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  useEffect(() => {
    if (visible) return;
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.08 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [visible]);

  return (
    <section
      id={id}
      ref={ref}
      className={`transition-all duration-700 ${
        visible ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'
      } ${className}`}
    >
      {children}
    </section>
  );
}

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
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-[#8C1D2E]/40 bg-[#260309] p-3 text-[#FAF6EE] transition-all duration-300 hover:-translate-y-1 hover:border-[#E6C26E]/70 hover:shadow-xl">
      <Link
        to={`/product/${product.id}`}
        className="relative aspect-[3/4] overflow-hidden rounded-xl bg-[#3B060F]"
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
          <h3 className="line-clamp-1 text-sm font-bold text-[#FAF6EE] group-hover:text-[#E6C26E]">
            {product.name}
          </h3>
        </Link>
        <p className="mt-0.5 line-clamp-1 text-[11px] text-[#D5BDC1]">{product.fabric_type}</p>

        <div className="mt-3 flex items-center justify-between gap-2">
          <div>
            <span className="text-sm font-bold text-[#E6C26E]">{formatINR(product.price)}</span>
            {product.compare_at_price && product.compare_at_price > product.price && (
              <span className="ml-1.5 text-[11px] text-[#9E7C82] line-through">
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
                ? 'btn-luxury-gold'
                : 'cursor-not-allowed bg-[#4A0D18] text-[#9E7C82]'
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
    }, 5500);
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
    <div className="min-h-screen bg-[#FAF6EE] text-[#1A1C1D]">
      {!isSupabaseConfigured && (
        <div className="bg-[#260309] px-4 py-2.5 text-center text-xs text-[#E6C26E]">
          Connect your Supabase project in <code className="underline">.env</code> to load live
          catalog products.
        </div>
      )}

      {/* 1. ANIMATED SAREE FASHION MODEL HERO (RED, GOLD & IVORY) */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#2B0309] via-[#4A0814] to-[#260309] text-[#FAF6EE]">
        {/* Subtle Ambient Gold Light Glow */}
        <div className="animate-gold-pulse pointer-events-none absolute -left-24 top-12 h-96 w-96 rounded-full bg-[#E6C26E]/15 blur-3xl" />
        <div className="animate-gold-pulse pointer-events-none absolute -right-20 bottom-10 h-80 w-80 rounded-full bg-[#C89B3C]/20 blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:min-h-[82vh] lg:grid-cols-12 lg:px-8 lg:py-14">
          {/* Left Editorial Copy */}
          <div key={hero.tag} className="animate-fade-up z-10 lg:col-span-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#E6C26E]/50 bg-[#260309]/80 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.24em] text-[#E6C26E]">
              <Sparkles className="h-3.5 w-3.5" />
              {hero.tag}
            </span>

            <h1 className="font-heading mt-5 text-4xl font-bold leading-[1.02] tracking-tight text-[#FAF6EE] uppercase sm:text-6xl lg:text-7xl">
              {hero.headingTop}
              <span className="font-serif-italic mt-1 block font-semibold normal-case text-[#E6C26E]">
                {hero.headingItalic}
              </span>
            </h1>

            <p className="mt-5 max-w-lg text-sm leading-relaxed text-[#E7DCC9] sm:text-base">
              {hero.subtitle}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                to={hero.primaryTo}
                className="btn-luxury-gold inline-flex items-center gap-2.5 rounded-full px-7 py-3.5 text-xs font-bold uppercase tracking-[0.16em] shadow-xl"
              >
                {hero.primaryCta}
                <ChevronRight className="h-4 w-4" />
              </Link>
              <a
                href={stylingWhatsappUrl || '/contact'}
                target={stylingWhatsappUrl ? '_blank' : undefined}
                rel={stylingWhatsappUrl ? 'noreferrer' : undefined}
                className="inline-flex items-center gap-2 rounded-full border border-[#E6C26E]/50 bg-[#260309]/70 px-6 py-3.5 text-xs font-bold uppercase tracking-[0.16em] text-[#FAF6EE] backdrop-blur-xs transition hover:border-[#E6C26E] hover:bg-[#5B0E1D]"
              >
                {hero.secondaryCta}
              </a>
            </div>

            {/* Pose Transition Indicators */}
            <div className="mt-10 flex items-center gap-3">
              {HERO_SLIDES.map((s, i) => (
                <button
                  key={s.tag}
                  type="button"
                  onClick={() => setHeroIdx(i)}
                  aria-label={`Model pose ${i + 1}`}
                  className={`h-1.5 rounded-full transition-all ${
                    i === heroIdx ? 'w-10 bg-[#E6C26E]' : 'w-3 bg-[#FAF6EE]/35 hover:bg-[#FAF6EE]/60'
                  }`}
                />
              ))}
              <span className="ml-2 text-[11px] font-medium tracking-wider text-[#E7DCC9]/80">
                0{heroIdx + 1} / 0{HERO_SLIDES.length}
              </span>
            </div>
          </div>

          {/* Right Animated Fashion Model Showcase */}
          <div className="relative mx-auto w-full max-w-md lg:col-span-6 lg:max-w-lg">
            <div className="relative aspect-[3/4] overflow-hidden rounded-[2rem] border border-[#E6C26E]/50 bg-[#260309] shadow-[0_24px_70px_rgba(0,0,0,0.65)]">
              {HERO_SLIDES.map((slide, idx) => (
                <img
                  key={slide.image}
                  src={slide.image}
                  alt={slide.modelCaption}
                  className={`animate-ken-burns absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${
                    idx === heroIdx ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              ))}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#260309]/85 via-transparent to-transparent" />

              {/* Model Caption Pill */}
              <div className="absolute inset-x-4 bottom-4 flex items-center justify-between rounded-2xl border border-[#E6C26E]/35 bg-[#260309]/85 px-4 py-2.5 backdrop-blur-md">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#E6C26E]">
                    SIGNATURE SILK COUTURE
                  </p>
                  <p className="text-xs font-medium text-[#FAF6EE]">{hero.modelCaption}</p>
                </div>
                <Link
                  to="/collections"
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-[#E6C26E] text-[#260309] transition hover:scale-105"
                  aria-label="Explore saree"
                >
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            {/* Rotating Circular Seal */}
            <div className="pointer-events-none absolute -bottom-5 -left-5 hidden h-24 w-24 items-center justify-center rounded-full border border-[#E6C26E]/50 bg-[#260309]/90 text-[#E6C26E] shadow-xl md:flex">
              <svg viewBox="0 0 100 100" className="animate-spin-slow h-full w-full">
                <defs>
                  <path
                    id="heroSeal"
                    d="M 50, 50 m -36, 0 a 36,36 0 1,1 72,0 a 36,36 0 1,1 -72,0"
                  />
                </defs>
                <text className="fill-[#E6C26E] text-[9.5px] font-bold uppercase tracking-[0.22em]">
                  <textPath href="#heroSeal">HANDWOVEN • PURE SILK • SAREEVERSE •</textPath>
                </text>
              </svg>
              <Sparkles className="absolute h-4 w-4 text-[#E6C26E]" />
            </div>
          </div>
        </div>
      </section>

      {/* 2. INFINITE MARQUEE STRIP */}
      <div className="overflow-hidden border-y border-[#8C1D2E]/40 bg-[#260309] py-3 text-[11px] font-bold uppercase tracking-[0.22em] text-[#E6C26E]">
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
      <RevealBlock className="bg-[#3B060F] px-4 py-16 text-[#FAF6EE] sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#E6C26E]">
                CURATED EDITS
              </p>
              <h2 className="font-heading mt-1 text-3xl font-bold uppercase tracking-tight sm:text-5xl">
                SIX MOODS.{' '}
                <span className="font-serif-italic font-normal normal-case text-[#E6C26E]">
                  Woven to be Remembered
                </span>
              </h2>
            </div>
            <Link
              to="/collections"
              className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.16em] text-[#E6C26E] hover:underline"
            >
              EXPLORE ALL EDITS <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
            {SIX_MOODS.map((mood) => (
              <Link
                key={mood.title}
                to={mood.to}
                className="group relative aspect-[3/4.2] overflow-hidden rounded-2xl border border-[#8C1D2E]/50 bg-[#260309] transition-all duration-300 hover:-translate-y-1.5 hover:border-[#E6C26E]"
              >
                <img
                  src={mood.image}
                  alt={mood.title}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#260309] via-[#260309]/30 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-4">
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#E6C26E]">
                    {mood.drapes}
                  </p>
                  <h3 className="font-serif-italic mt-0.5 text-2xl font-bold text-[#FAF6EE]">
                    {mood.title}
                  </h3>
                  <p className="mt-0.5 text-[11px] text-[#E7DCC9]/85">{mood.subtitle}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </RevealBlock>

      {/* 4. IVORY PRODUCT SHOWCASE + VIEW ALL SAREES */}
      <RevealBlock className="bg-[#FAF6EE] px-4 py-16 sm:px-6 lg:px-8">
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
                  className="group flex flex-col overflow-hidden rounded-2xl border border-[#E7DCC9] bg-white p-3 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-[#C89B3C] hover:shadow-lg"
                >
                  <div className="relative aspect-[3/4] overflow-hidden rounded-xl bg-[#F5EFE4]">
                    <img
                      src={getPrimaryImage(p)}
                      alt={p.name}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#5B0E1D]">
                      100% PURE
                    </span>
                  </div>
                  <div className="mt-3 px-1 pb-1">
                    <h3 className="line-clamp-1 text-sm font-bold text-[#1A1C1D] group-hover:text-[#5B0E1D]">
                      {p.name}
                    </h3>
                    <p className="mt-0.5 line-clamp-1 text-xs text-[#6E675C]">{p.fabric_type}</p>
                    <div className="mt-2 flex items-baseline gap-2">
                      <span className="text-sm font-bold text-[#5B0E1D]">{formatINR(p.price)}</span>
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
              className="btn-luxury-gold inline-flex items-center gap-2 rounded-full px-8 py-3.5 text-xs font-bold uppercase tracking-[0.16em] shadow-md"
            >
              VIEW ALL SAREES <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </RevealBlock>

      {/* 5. SACRED WEDDING ATELIER — BRIDAL COLLECTION */}
      <RevealBlock className="bg-[#3B060F] px-4 py-16 text-[#FAF6EE] sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col justify-between gap-4 border-b border-[#8C1D2E]/40 pb-8 md:flex-row md:items-end">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#E6C26E]">
                SACRED WEDDING ATELIER
              </p>
              <h2 className="font-heading mt-1 text-4xl font-bold uppercase sm:text-5xl">
                BRIDAL{' '}
                <span className="font-serif-italic font-normal normal-case text-[#E6C26E]">
                  Collection
                </span>
              </h2>
              <p className="mt-2 max-w-xl text-xs leading-relaxed text-[#E7DCC9]/85 sm:text-sm">
                Every drape in our bridal trousseau is consecrated with blessings. Hand-guided
                shuttles, tested zari, and pure mulberry silks woven in Varanasi and Kanchipuram.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-xs font-semibold text-[#E7DCC9]">
                {bridalOffset + 1}–{Math.min(bridalOffset + 3, bridalProducts.length)} OF{' '}
                {bridalProducts.length}
              </span>
              <button
                type="button"
                disabled={bridalOffset === 0}
                onClick={() => setBridalOffset((o) => Math.max(0, o - 1))}
                aria-label="Previous bridal sarees"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#8C1D2E]/60 text-[#FAF6EE] transition hover:border-[#E6C26E] disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                disabled={bridalOffset + 3 >= bridalProducts.length}
                onClick={() =>
                  setBridalOffset((o) => (o + 3 < bridalProducts.length ? o + 1 : o))
                }
                aria-label="Next bridal sarees"
                className="btn-luxury-gold flex h-9 w-9 items-center justify-center rounded-full disabled:opacity-40"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Left Featured Archive Card */}
            <Link
              to="/collections?category=bridal-sarees"
              className="group relative min-h-[380px] overflow-hidden rounded-3xl border border-[#8C1D2E]/50 lg:col-span-5"
            >
              <img
                src="/images/hero-model-1.jpg"
                alt="The Auspicious Sindoor"
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#260309] via-[#260309]/25 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6">
                <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#E6C26E]">
                  ROYAL ATELIER ARCHIVE
                </p>
                <h3 className="font-serif-italic mt-1 text-3xl font-bold text-[#FAF6EE]">
                  The Auspicious Sindoor
                </h3>
                <p className="mt-1 text-xs text-[#E7DCC9]">Pure Katan Silk • Tested Gold Zari</p>
              </div>
            </Link>

            {/* Right 3 Bridal Cards */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:col-span-7">
              {visibleBridal.map((bp, i) => (
                <Link
                  key={bp.id}
                  to={`/product/${bp.id}`}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-[#8C1D2E]/40 bg-[#260309] p-3 transition hover:border-[#E6C26E]"
                >
                  <div className="relative aspect-[3/4] overflow-hidden rounded-xl bg-[#3B060F]">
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
                      <h4 className="line-clamp-1 text-sm font-bold text-[#FAF6EE] group-hover:text-[#E6C26E]">
                        {bp.name}
                      </h4>
                      <p className="mt-0.5 line-clamp-1 text-[11px] text-[#D5BDC1]">
                        {bp.fabric_type}
                      </p>
                    </div>
                    <div className="mt-3 flex items-center justify-between">
                      <span className="text-sm font-bold text-[#E6C26E]">
                        {formatINR(bp.price)}
                      </span>
                      <span className="flex h-7 w-7 items-center justify-center rounded-full border border-[#8C1D2E]/60 text-[#E6C26E] group-hover:bg-[#E6C26E] group-hover:text-[#260309]">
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
              className="btn-luxury-gold inline-flex items-center gap-2 rounded-full px-8 py-3.5 text-xs font-bold uppercase tracking-[0.16em] shadow-lg"
            >
              SCHEDULE BRIDAL CONSULTATION <ChevronRight className="h-4 w-4" />
            </a>
          </div>
        </div>
      </RevealBlock>

      {/* 6. DAILY ATELIER CURATION — TODAY'S EDIT */}
      <RevealBlock className="border-t border-[#8C1D2E]/40 bg-[#3B060F] px-4 py-16 text-[#FAF6EE] sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#E6C26E]">
                DAILY ATELIER CURATION
              </p>
              <h2 className="font-heading mt-1 text-3xl font-bold uppercase sm:text-5xl">
                TODAY&apos;S{' '}
                <span className="font-serif-italic font-normal normal-case text-[#E6C26E]">
                  Edit
                </span>
              </h2>
            </div>

            <div className="inline-flex rounded-full border border-[#8C1D2E]/60 bg-[#260309] p-1 text-[11px] font-bold uppercase tracking-wider">
              <button
                type="button"
                onClick={() => setEditTab('trending')}
                className={`rounded-full px-4 py-1.5 transition ${
                  editTab === 'trending' ? 'bg-[#E6C26E] text-[#260309]' : 'text-[#E7DCC9]'
                }`}
              >
                TRENDING NOW
              </button>
              <button
                type="button"
                onClick={() => setEditTab('seasonal')}
                className={`rounded-full px-4 py-1.5 transition ${
                  editTab === 'seasonal' ? 'bg-[#E6C26E] text-[#260309]' : 'text-[#E7DCC9]'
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
      </RevealBlock>

      {/* 7. INTERACTIVE SAREE OF THE SEASON SPOTLIGHT */}
      {activeSpotlight && (
        <RevealBlock className="bg-[#12080A] px-4 py-20 text-[#FAF6EE] sm:px-6 lg:px-8">
          <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 lg:grid-cols-12">
            {/* Left Swatch & Thumbnail Strip */}
            <div className="flex flex-row items-center justify-center gap-4 lg:col-span-2 lg:flex-col">
              <div className="flex flex-row gap-2.5 lg:flex-col">
                {spotlightProducts.map((sp, idx) => {
                  const hex = COLOUR_HEX[sp.colour.toLowerCase()] || '#E6C26E';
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
                          ? 'scale-110 border-[#E6C26E] ring-2 ring-[#E6C26E]/40'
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
                      idx === spotlightIdx ? 'border-[#E6C26E]' : 'border-transparent opacity-55'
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

              <span className="text-[11px] font-bold tracking-widest text-[#E6C26E]">
                0{spotlightIdx + 1} / 0{spotlightProducts.length}
              </span>
            </div>

            {/* Center Portrait Image */}
            <div className="relative mx-auto w-full max-w-md lg:col-span-5">
              <div className="relative aspect-[3/4] overflow-hidden rounded-3xl border border-[#E6C26E]/35 bg-[#1F0B0F] shadow-2xl">
                <img
                  ref={spotlightImgRef}
                  key={activeSpotlight.id}
                  src={getPrimaryImage(activeSpotlight)}
                  alt={activeSpotlight.name}
                  className="animate-fade-up h-full w-full object-cover"
                />
                <span className="absolute left-4 top-4 rounded-full bg-black/75 px-3.5 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-[#E6C26E] backdrop-blur-xs">
                  • {activeSpotlight.colour.toUpperCase()} EDIT
                </span>
              </div>
            </div>

            {/* Right Interactive Purchase Panel */}
            <div className="relative lg:col-span-5">
              <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.24em] text-[#E6C26E]">
                <Sparkles className="h-3.5 w-3.5" /> SAREE OF THE SEASON
              </p>
              <h2 className="font-heading mt-2 text-3xl font-bold uppercase sm:text-4xl">
                {activeSpotlight.name}
              </h2>
              <p className="font-serif-italic mt-1 text-xl text-[#E6C26E]">
                {activeSpotlight.collection_name || 'Heirloom Atelier Edition'}
              </p>

              <div className="mt-5 flex items-baseline gap-3">
                <span className="text-3xl font-bold text-[#FAF6EE]">
                  {formatINR(activeSpotlight.price)}
                </span>
                {activeSpotlight.compare_at_price &&
                  activeSpotlight.compare_at_price > activeSpotlight.price && (
                    <span className="text-sm text-[#A5898E] line-through">
                      {formatINR(activeSpotlight.compare_at_price)}
                    </span>
                  )}
              </div>

              <div className="mt-6">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#A5898E]">
                  SELECT CUSTOM DRAPE OPTION:
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => setDrapeOption('unstitched')}
                    className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                      drapeOption === 'unstitched'
                        ? 'bg-[#FAF6EE] text-[#260309]'
                        : 'border border-white/20 text-[#E7DCC9] hover:border-[#E6C26E]'
                    }`}
                  >
                    Free Size (Unstitched)
                  </button>
                  <button
                    type="button"
                    onClick={() => setDrapeOption('stitched')}
                    className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                      drapeOption === 'stitched'
                        ? 'bg-[#FAF6EE] text-[#260309]'
                        : 'border border-white/20 text-[#E7DCC9] hover:border-[#E6C26E]'
                    }`}
                  >
                    With Stitched Blouse
                  </button>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <div className="inline-flex items-center rounded-full border border-white/20 bg-[#260309]">
                  <button
                    type="button"
                    onClick={() => setSpotlightQty((q) => Math.max(1, q - 1))}
                    className="p-3 text-[#FAF6EE] hover:text-[#E6C26E]"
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
                    className="p-3 text-[#FAF6EE] hover:text-[#E6C26E]"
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
                  className="btn-luxury-gold inline-flex flex-1 items-center justify-center gap-2 rounded-full px-7 py-3.5 text-xs font-bold uppercase tracking-[0.16em] shadow-lg disabled:opacity-40"
                >
                  <ShoppingBag className="h-4 w-4" /> ADD TO BAG
                </button>
              </div>

              <div className="mt-6 space-y-1.5 border-t border-white/10 pt-5 text-xs text-[#C7B3B7]">
                <p>
                  <strong className="text-[#FAF6EE]">Fabric:</strong> {activeSpotlight.fabric_type}
                </p>
                <p>
                  <strong className="text-[#FAF6EE]">Product ID:</strong>{' '}
                  {activeSpotlight.product_code}
                </p>
              </div>
            </div>
          </div>
        </RevealBlock>
      )}

      {/* 8. ABOUT US / CINEMATIC CHRONICLES — FIRST LIGHT */}
      <RevealBlock id="about-us" className="relative min-h-[65vh] overflow-hidden bg-[#260309] text-[#FAF6EE]">
        <img
          key={chronicle.title}
          src={chronicle.image}
          alt={chronicle.title}
          className="animate-fade-up absolute inset-0 h-full w-full object-cover opacity-50"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#260309] via-[#260309]/45 to-transparent" />

        <div className="relative mx-auto flex min-h-[65vh] max-w-7xl flex-col justify-between px-4 py-14 sm:px-6 lg:px-8">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-[#E6C26E]">
              • OUR HERITAGE &amp; CHRONICLES
            </p>
            <h2 className="font-heading mt-1 text-4xl font-bold uppercase sm:text-6xl">
              FIRST{' '}
              <span className="font-serif-italic font-normal normal-case text-[#E6C26E]">
                Light
              </span>
            </h2>
          </div>

          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-lg">
              <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#E6C26E]">
                {chronicle.location}
              </p>
              <h3 className="font-serif-italic mt-1 text-3xl font-bold text-[#FAF6EE]">
                {chronicle.title}
              </h3>
              <p className="mt-2 text-sm italic text-[#E7DCC9]">{chronicle.quote}</p>
            </div>

            <div className="flex gap-2.5">
              {CHRONICLE_SCENES.map((scene, idx) => (
                <button
                  key={scene.title}
                  type="button"
                  onClick={() => setChronicleIdx(idx)}
                  className={`h-16 w-24 overflow-hidden rounded-xl border-2 transition ${
                    idx === chronicleIdx
                      ? 'scale-105 border-[#E6C26E]'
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
      </RevealBlock>

      {/* 9. FORECAST & EDITORIAL — ISSUE 07: LATEST TRENDS */}
      <RevealBlock className="bg-[#FAF6EE] px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col justify-between gap-4 border-b border-[#E7DCC9] pb-8 md:flex-row md:items-end">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#A57C24]">
                FORECAST &amp; EDITORIAL • ISSUE 07
              </p>
              <h2 className="font-heading mt-1 text-4xl font-bold uppercase text-[#5B0E1D] sm:text-5xl">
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
              <div className="flex flex-wrap gap-2 pt-1 text-[11px] font-semibold text-[#5B0E1D]">
                <span className="rounded-full border border-[#E7DCC9] bg-white px-3 py-1">
                  Tissue
                </span>
                <span className="rounded-full border border-[#E7DCC9] bg-white px-3 py-1">
                  Champagne
                </span>
                <span className="rounded-full border border-[#E7DCC9] bg-white px-3 py-1">
                  Rose Gold
                </span>
              </div>
            </div>

            <div className="lg:col-span-4">
              <Link
                to="/collections?category=designer-sarees"
                className="group relative block aspect-[3/4] overflow-hidden rounded-3xl border border-[#C89B3C]/60 shadow-xl"
              >
                <img
                  src="https://images.unsplash.com/photo-1610030469668-8e9f641aaf27?auto=format&fit=crop&w=900&q=80"
                  alt="Designer Zardozi Drapes"
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-6 text-white">
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#E6C26E]">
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
                className="btn-luxury-gold inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-xs font-bold uppercase tracking-wider"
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
                className="group relative aspect-[3/4] overflow-hidden rounded-2xl bg-[#EFE7D8]"
              >
                <img
                  src={card.image}
                  alt={card.badge}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <span className="absolute left-3 top-3 rounded-full bg-[#260309]/85 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#E6C26E]">
                  {card.badge}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </RevealBlock>

      {/* 10. THE SILK ARCHIVE ON INSTAGRAM */}
      <RevealBlock className="border-t border-[#E7DCC9] bg-[#FAF6EE] px-4 py-14 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl text-center">
          <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.24em] text-[#A57C24]">
            <Camera className="h-3.5 w-3.5" /> @SAREEVERSEOFFICIAL
          </p>
          <h2 className="font-serif-italic mt-1 text-3xl font-bold text-[#5B0E1D] sm:text-4xl">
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
                className="group aspect-square overflow-hidden rounded-2xl bg-[#EFE7D8]"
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
      </RevealBlock>
    </div>
  );
}
