import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Award, ChevronRight, MessageCircle, ShieldCheck, Sparkles, Truck } from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { useStore } from '../context/StoreContext';
import { buildWhatsAppUrl } from '../lib/format';
import { isSupabaseConfigured } from '../lib/supabase';

const HERO_SLIDES = [
  {
    tag: 'TRADITION, WOVEN FORWARD',
    headingTop: 'EVERY DRAPE,',
    headingItalic: 'An Heirloom',
    subtitle:
      "Handwoven silks and modern drapes from India's finest looms, styled for the moments you'll remember forever.",
    primaryCta: 'SHOP COLLECTIONS',
    primaryTo: '/collections',
    secondaryCta: 'BRIDAL SAREES',
    secondaryTo: '/collections?category=bridal-sarees',
    modelCaption: 'Maroon Banarasi Brocade • Pure Zari',
    image: '/images/hero-model-1.jpg',
  },
  {
    tag: 'SACRED WEDDING REPERTOIRE',
    headingTop: 'CONSECRATED FOR',
    headingItalic: 'Generations',
    subtitle:
      'Pure Kanchipuram mulberry silks, Banarasi brocades, and breathable handloom cottons delivered across India.',
    primaryCta: 'EXPLORE SILK SAREES',
    primaryTo: '/collections?category=kanchipuram-silk-sarees',
    secondaryCta: 'NEW ARRIVALS',
    secondaryTo: '/collections?sort=latest',
    modelCaption: 'Royal Crimson Kanchipuram • Bridal Edit',
    image:
      'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=1400&q=85',
  },
];

const FEATURED_COLLECTIONS = [
  {
    title: 'Kanchipuram Silk',
    subtitle: 'Pure Mulberry Zari Weaves',
    to: '/collections?category=kanchipuram-silk-sarees',
    image:
      'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=800&q=80',
  },
  {
    title: 'Banarasi Sarees',
    subtitle: 'Gilded Kadwa Brocades',
    to: '/collections?category=banarasi-sarees',
    image: '/images/hero-model-1.jpg',
  },
  {
    title: 'Bridal Trousseau',
    subtitle: 'Heirloom Wedding Silks',
    to: '/collections?category=bridal-sarees',
    image:
      'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=800&q=80',
  },
  {
    title: 'Soft Silk Sarees',
    subtitle: 'Featherlight Festive Drape',
    to: '/collections?category=soft-silk-sarees',
    image:
      'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=800&q=80',
  },
  {
    title: 'Designer Sarees',
    subtitle: 'Contemporary Couture',
    to: '/collections?category=designer-sarees',
    image:
      'https://images.unsplash.com/photo-1610030469668-8e9f641aaf27?auto=format&fit=crop&w=800&q=80',
  },
  {
    title: 'Handloom Cotton',
    subtitle: 'Breathable Everyday Grace',
    to: '/collections?category=cotton-sarees',
    image:
      'https://images.unsplash.com/photo-1610030469839-f909584b445e?auto=format&fit=crop&w=800&q=80',
  },
];

export function HomePage() {
  const { products, settings, loading, error } = useStore();
  const [heroIdx, setHeroIdx] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setHeroIdx((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, []);

  const featuredProducts = useMemo(() => {
    const curated = products.filter((p) => p.is_featured || p.is_new_arrival || p.is_bestseller);
    return (curated.length >= 4 ? curated : products).slice(0, 8);
  }, [products]);

  const whatsappUrl = buildWhatsAppUrl(
    settings?.business_whatsapp_number || '917338759575',
    `Hello ${settings?.store_name || 'SareeVerse'}! I would like help choosing a saree.`
  );

  const hero = HERO_SLIDES[heroIdx];

  return (
    <div className="min-h-screen bg-[#FAF6EE] text-[#1A1C1D]">
      {!isSupabaseConfigured && (
        <div className="bg-[#260309] px-4 py-2.5 text-center text-xs text-[#E6C26E]">
          Connect your Supabase project in <code className="underline">.env</code> to load live
          catalog products.
        </div>
      )}

      {/* 1. HERO SECTION WITH ANIMATED SAREE FASHION MODEL */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#2B0309] via-[#4A0814] to-[#260309] text-[#FAF6EE]">
        <div className="animate-gold-pulse pointer-events-none absolute -left-24 top-12 h-80 w-80 rounded-full bg-[#E6C26E]/15 blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-6 px-4 py-7 sm:gap-8 sm:px-6 sm:py-14 lg:min-h-[78vh] lg:grid-cols-12 lg:gap-10 lg:px-8">
          <div key={hero.tag} className="animate-fade-up z-10 lg:col-span-6">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E6C26E]/50 bg-[#260309]/80 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[#E6C26E] sm:gap-2 sm:px-4 sm:py-1.5 sm:text-[11px] sm:tracking-[0.22em]">
              <Sparkles className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
              {hero.tag}
            </span>

            <h1 className="font-heading mt-3.5 text-3xl font-bold leading-[1.06] tracking-tight text-[#FAF6EE] uppercase sm:mt-5 sm:text-5xl lg:text-6xl">
              {hero.headingTop}
              <span className="font-serif-italic mt-0.5 block font-semibold normal-case text-[#E6C26E] sm:mt-1">
                {hero.headingItalic}
              </span>
            </h1>

            <p className="mt-3 max-w-lg text-xs leading-relaxed text-[#E7DCC9] sm:mt-4 sm:text-base">
              {hero.subtitle}
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-2.5 sm:mt-7 sm:gap-3.5">
              <Link
                to={hero.primaryTo}
                className="btn-luxury-gold inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-5 py-2.5 text-[11px] font-bold uppercase tracking-[0.12em] shadow-xl sm:gap-2 sm:px-7 sm:py-3.5 sm:text-xs sm:tracking-[0.14em]"
              >
                {hero.primaryCta}
                <ChevronRight className="h-4 w-4" />
              </Link>
              <Link
                to={hero.secondaryTo}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[#E6C26E]/50 bg-[#260309]/70 px-5 py-2.5 text-[11px] font-bold uppercase tracking-[0.12em] text-[#FAF6EE] transition hover:border-[#E6C26E] hover:bg-[#5B0E1D] sm:gap-2 sm:px-6 sm:py-3.5 sm:text-xs sm:tracking-[0.14em]"
              >
                {hero.secondaryCta}
              </Link>
            </div>

            <div className="mt-8 flex items-center gap-2.5">
              {HERO_SLIDES.map((s, i) => (
                <button
                  key={s.tag}
                  type="button"
                  onClick={() => setHeroIdx(i)}
                  aria-label={`Hero slide ${i + 1}`}
                  className={`h-1.5 rounded-full transition-all ${
                    i === heroIdx ? 'w-10 bg-[#E6C26E]' : 'w-3 bg-[#FAF6EE]/35'
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[270px] sm:max-w-md lg:col-span-6">
            <div className="relative aspect-[3/4] overflow-hidden rounded-3xl border border-[#E6C26E]/50 bg-[#260309] shadow-2xl">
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
              <div className="absolute inset-x-4 bottom-4 flex items-center justify-between rounded-2xl border border-[#E6C26E]/35 bg-[#260309]/85 px-4 py-2.5 backdrop-blur-md">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#E6C26E]">
                    SIGNATURE SILK COUTURE
                  </p>
                  <p className="text-xs font-medium text-[#FAF6EE]">{hero.modelCaption}</p>
                </div>
                <Link
                  to="/collections"
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-[#E6C26E] text-[#260309]"
                  aria-label="Explore sarees"
                >
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. TRUST PILLARS */}
      <section className="border-b border-[#E7DCC9] bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-4 px-4 py-6 sm:px-6 lg:grid-cols-4 lg:gap-6 lg:px-8">
          <div className="flex items-center gap-3">
            <Award className="h-5 w-5 shrink-0 text-[#A57C24]" />
            <div>
              <p className="text-xs font-bold text-[#1A1C1D] sm:text-sm">Pure Silk Certified</p>
              <p className="text-[11px] text-[#6E675C]">Authentic handloom weaves</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Truck className="h-5 w-5 shrink-0 text-[#A57C24]" />
            <div>
              <p className="text-xs font-bold text-[#1A1C1D] sm:text-sm">Flat ₹80 Shipping</p>
              <p className="text-[11px] text-[#6E675C]">Pan-India insured delivery</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <MessageCircle className="h-5 w-5 shrink-0 text-[#A57C24]" />
            <div>
              <p className="text-xs font-bold text-[#1A1C1D] sm:text-sm">WhatsApp Support</p>
              <p className="text-[11px] text-[#6E675C]">Instant order updates</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <ShieldCheck className="h-5 w-5 shrink-0 text-[#A57C24]" />
            <div>
              <p className="text-xs font-bold text-[#1A1C1D] sm:text-sm">Quality Checked</p>
              <p className="text-[11px] text-[#6E675C]">Inspected zari &amp; pallu</p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. SAREE COLLECTIONS */}
      <section className="mx-auto max-w-7xl px-3 py-10 sm:px-6 sm:py-14 lg:px-8">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end sm:gap-3">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#A57C24] sm:text-[11px]">
              CURATED WEAVES
            </p>
            <h2 className="font-heading mt-0.5 text-2xl font-bold uppercase text-[#5B0E1D] sm:mt-1 sm:text-4xl">
              Explore Saree Collections
            </h2>
          </div>
          <Link
            to="/collections"
            className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#5B0E1D] hover:text-[#A57C24]"
          >
            View All Collections <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-2.5 sm:mt-8 sm:grid-cols-3 sm:gap-4 lg:grid-cols-6">
          {FEATURED_COLLECTIONS.map((col) => (
            <Link
              key={col.title}
              to={col.to}
              className="group relative aspect-[3/4] overflow-hidden rounded-2xl border border-[#E7DCC9] bg-[#260309] shadow-xs transition-all hover:-translate-y-1 hover:border-[#C89B3C] hover:shadow-lg"
            >
              <img
                src={col.image}
                alt={col.title}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#260309]/95 via-[#260309]/30 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-3.5">
                <h3 className="font-serif-italic text-lg font-bold text-[#FAF6EE] sm:text-xl">
                  {col.title}
                </h3>
                <p className="mt-0.5 text-[11px] text-[#E6C26E]">{col.subtitle}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 4. FEATURED PRODUCTS */}
      <section className="border-t border-[#E7DCC9] bg-[#F5EFE4]/70 px-3 py-10 sm:px-6 sm:py-14 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end sm:gap-3">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#A57C24] sm:text-[11px]">
                HANDPICKED FOR YOU
              </p>
              <h2 className="font-heading mt-0.5 text-2xl font-bold uppercase text-[#5B0E1D] sm:mt-1 sm:text-4xl">
                Featured Sarees
              </h2>
            </div>
            <Link
              to="/collections"
              className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#5B0E1D] hover:text-[#A57C24]"
            >
              Shop All Sarees <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {loading ? (
            <div className="mt-6 grid grid-cols-2 gap-2.5 sm:mt-8 sm:gap-6 lg:grid-cols-4">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="skeleton-shimmer h-64 rounded-xl border border-[#E7DCC9] sm:h-96 sm:rounded-2xl" />
              ))}
            </div>
          ) : error ? (
            <div className="mt-6 rounded-2xl border border-[#E7DCC9] bg-white p-8 text-center text-sm text-[#6E675C] sm:mt-8">
              {error}
            </div>
          ) : (
            <div className="mt-6 grid grid-cols-2 gap-2.5 sm:mt-8 sm:gap-5 lg:grid-cols-4 lg:gap-6">
              {featuredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}

          <div className="mt-10 text-center">
            <Link
              to="/collections"
              className="btn-luxury-gold inline-flex items-center gap-2 rounded-full px-8 py-3.5 text-xs font-bold uppercase tracking-[0.16em] shadow-md"
            >
              BROWSE ALL SAREES <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* 5. ABOUT US / HERITAGE */}
      <section id="about-us" className="bg-[#3B060F] px-4 py-14 text-[#FAF6EE] sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-8 text-center md:flex-row md:text-left">
          <div className="max-w-xl">
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#E6C26E]">
              OUR HERITAGE
            </p>
            <h2 className="font-heading mt-1 text-3xl font-bold uppercase sm:text-4xl">
              Every Saree,{' '}
              <span className="font-serif-italic font-normal normal-case text-[#E6C26E]">
                A New Story.
              </span>
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#E7DCC9]/90">
              SareeVerse partners directly with master weaver clusters in Kanchipuram, Varanasi,
              and Karaikudi to bring authenticated handloom silks and artisanal cottons straight to
              your wardrobe.
            </p>
          </div>

          {whatsappUrl && (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="btn-luxury-gold inline-flex shrink-0 items-center gap-2 rounded-full px-7 py-3.5 text-xs font-bold uppercase tracking-[0.14em] shadow-lg"
            >
              <MessageCircle className="h-4 w-4" />
              Chat With Stylist
            </a>
          )}
        </div>
      </section>
    </div>
  );
}
