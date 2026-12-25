import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  ChevronLeft,
  ChevronRight,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  Truck,
} from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { useStore } from '../context/StoreContext';
import { buildWhatsAppUrl, formatINR, getPrimaryImage, getProductPath } from '../lib/format';
import { isSupabaseConfigured } from '../lib/supabase';

export function HomePage() {
  const { products, categories, settings, loading, error } = useStore();
  const [heroIdx, setHeroIdx] = useState(0);

  // Build dynamic hero slides from live database products & uploaded images
  const heroSlides = useMemo(() => {
    const withImages = products.filter((p) => p.is_available && (p.images?.length ?? 0) > 0);
    const prioritized = [
      ...withImages.filter((p) => p.is_featured),
      ...withImages.filter((p) => !p.is_featured),
    ];
    // Deduplicate by product id and take up to 5 slides
    const seen = new Set<string>();
    const unique = prioritized.filter((p) => {
      if (seen.has(p.id)) return false;
      seen.add(p.id);
      return true;
    });

    return unique.slice(0, 5).map((p) => ({
      id: p.id,
      tag: p.category?.name || p.collection_name || 'HANDLOOM HERITAGE',
      title: p.name,
      subtitle:
        p.description?.trim() ||
        `${p.colour} ${p.fabric_type} — handcrafted for timeless Indian elegance.`,
      price: p.price,
      image: getPrimaryImage(p),
      productTo: getProductPath(p),
      caption: `${p.colour} • ${p.fabric_type}`,
    }));
  }, [products]);

  const safeHeroIdx = heroSlides.length > 0 ? heroIdx % heroSlides.length : 0;

  useEffect(() => {
    if (heroSlides.length <= 1) return;
    const timer = window.setInterval(() => {
      setHeroIdx((prev) => (prev + 1) % heroSlides.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [heroSlides.length]);

  // Dynamically pair each active category with a live uploaded product image from that category
  const collectionCards = useMemo(() => {
    return categories.slice(0, 6).map((cat) => {
      const catProduct = products.find(
        (p) => (p.category_id === cat.id || p.category?.slug === cat.slug) && (p.images?.length ?? 0) > 0
      );
      const image =
        cat.image_url ||
        (catProduct ? getPrimaryImage(catProduct) : '/images/hero-model-1.jpg');
      return {
        id: cat.id,
        title: cat.name,
        subtitle: cat.description || 'Explore signature handloom weaves',
        to: `/collections?category=${cat.slug}`,
        image,
      };
    });
  }, [categories, products]);

  const featuredProducts = useMemo(() => {
    const curated = products.filter((p) => p.is_featured || p.is_new_arrival || p.is_bestseller);
    return (curated.length >= 4 ? curated : products).slice(0, 8);
  }, [products]);

  const whatsappUrl = buildWhatsAppUrl(
    settings?.business_whatsapp_number || '917338759575',
    `Hello ${settings?.store_name || 'SareeVerse'}! I would like help choosing a saree.`
  );

  const activeSlide = heroSlides[safeHeroIdx];

  return (
    <div className="min-h-screen bg-[#FAF6EE] text-[#1A1C1D]">
      {!isSupabaseConfigured && (
        <div className="bg-[#260309] px-4 py-2.5 text-center text-xs text-[#E6C26E]">
          Connect your Supabase project in <code className="underline">.env</code> to load live
          catalog products.
        </div>
      )}

      {/* 1. DYNAMIC HERO SLIDESHOW */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#2B0309] via-[#4A0814] to-[#260309] text-[#FAF6EE]">
        <div className="animate-gold-pulse pointer-events-none absolute -left-24 top-12 h-80 w-80 rounded-full bg-[#E6C26E]/15 blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-6 px-4 py-7 sm:gap-8 sm:px-6 sm:py-14 lg:min-h-[78vh] lg:grid-cols-12 lg:gap-10 lg:px-8">
          <div className="animate-fade-up z-10 lg:col-span-6">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E6C26E]/50 bg-[#260309]/80 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[#E6C26E] sm:gap-2 sm:px-4 sm:py-1.5 sm:text-[11px] sm:tracking-[0.22em]">
              <Sparkles className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
              {activeSlide ? activeSlide.tag : 'TRADITION, WOVEN FORWARD'}
            </span>

            <h1 className="font-heading mt-3.5 text-3xl font-bold leading-[1.06] tracking-tight text-[#FAF6EE] uppercase sm:mt-5 sm:text-5xl lg:text-6xl">
              EVERY DRAPE,
              <span className="font-serif-italic mt-0.5 block font-semibold normal-case text-[#E6C26E] sm:mt-1">
                An Heirloom
              </span>
            </h1>

            <p className="mt-3 line-clamp-3 max-w-lg text-xs leading-relaxed text-[#E7DCC9] sm:mt-4 sm:text-base">
              {activeSlide
                ? `${activeSlide.title} — ${activeSlide.subtitle}`
                : "Handwoven silks and modern drapes from India's finest looms, styled for the moments you'll remember forever."}
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-2.5 sm:mt-7 sm:gap-3.5">
              <Link
                to="/collections"
                className="btn-luxury-gold inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-5 py-2.5 text-[11px] font-bold uppercase tracking-[0.12em] shadow-xl sm:gap-2 sm:px-7 sm:py-3.5 sm:text-xs sm:tracking-[0.14em]"
              >
                SHOP COLLECTIONS
                <ChevronRight className="h-4 w-4" />
              </Link>
              <Link
                to={activeSlide ? activeSlide.productTo : '/collections?category=bridal-sarees'}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[#E6C26E]/50 bg-[#260309]/70 px-5 py-2.5 text-[11px] font-bold uppercase tracking-[0.12em] text-[#FAF6EE] transition hover:border-[#E6C26E] hover:bg-[#5B0E1D] sm:gap-2 sm:px-6 sm:py-3.5 sm:text-xs sm:tracking-[0.14em]"
              >
                {activeSlide ? `VIEW SAREE • ${formatINR(activeSlide.price)}` : 'BRIDAL SAREES'}
              </Link>
            </div>

            {/* Manual Slide Dots */}
            {heroSlides.length > 1 && (
              <div className="mt-7 flex items-center gap-2">
                {heroSlides.map((s, i) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setHeroIdx(i)}
                    aria-label={`Hero slide ${i + 1}`}
                    className={`h-1.5 rounded-full transition-all ${
                      i === safeHeroIdx ? 'w-10 bg-[#E6C26E]' : 'w-3 bg-[#FAF6EE]/35 hover:bg-[#FAF6EE]/60'
                    }`}
                  />
                ))}
                <span className="ml-2 text-[11px] font-medium text-[#E7DCC9]/80">
                  {safeHeroIdx + 1} / {heroSlides.length}
                </span>
              </div>
            )}
          </div>

          {/* Right Dynamic Slideshow Card */}
          <div className="relative mx-auto w-full max-w-[270px] sm:max-w-md lg:col-span-6">
            <div className="relative aspect-[3/4] overflow-hidden rounded-3xl border border-[#E6C26E]/50 bg-[#260309] shadow-2xl">
              {heroSlides.length > 0 ? (
                heroSlides.map((slide, idx) => (
                  <Link
                    key={slide.id}
                    to={slide.productTo}
                    className={`absolute inset-0 block transition-opacity duration-700 ${
                      idx === safeHeroIdx ? 'opacity-100' : 'pointer-events-none opacity-0'
                    }`}
                  >
                    <img
                      src={slide.image}
                      alt={slide.title}
                      className="animate-ken-burns h-full w-full object-cover"
                    />
                  </Link>
                ))
              ) : (
                <img
                  src="/images/hero-model-1.jpg"
                  alt="SareeVerse Collection"
                  className="h-full w-full object-cover"
                />
              )}

              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#260309]/85 via-transparent to-transparent" />

              {/* Manual Previous / Next Arrows */}
              {heroSlides.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setHeroIdx((prev) => (prev - 1 + heroSlides.length) % heroSlides.length)
                    }
                    aria-label="Previous slide"
                    className="absolute left-3 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-[#E6C26E]/50 bg-[#260309]/75 text-[#E6C26E] backdrop-blur-xs transition hover:bg-[#5B0E1D]"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setHeroIdx((prev) => (prev + 1) % heroSlides.length)}
                    aria-label="Next slide"
                    className="absolute right-3 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-[#E6C26E]/50 bg-[#260309]/75 text-[#E6C26E] backdrop-blur-xs transition hover:bg-[#5B0E1D]"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </>
              )}

              {activeSlide && (
                <div className="absolute inset-x-4 bottom-4 z-10 flex items-center justify-between gap-2 rounded-2xl border border-[#E6C26E]/35 bg-[#260309]/85 px-4 py-2.5 backdrop-blur-md">
                  <div className="min-w-0">
                    <p className="truncate text-[10px] font-bold uppercase tracking-[0.2em] text-[#E6C26E]">
                      {activeSlide.tag}
                    </p>
                    <p className="truncate text-xs font-medium text-[#FAF6EE]">
                      {activeSlide.title}
                    </p>
                  </div>
                  <Link
                    to={activeSlide.productTo}
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#E6C26E] text-[#260309]"
                    aria-label="View saree details"
                  >
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              )}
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

      {/* 3. EXPLORE SAREE COLLECTIONS (DYNAMIC FROM DATABASE) */}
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
          {collectionCards.map((col) => (
            <Link
              key={col.id}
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
                <p className="mt-0.5 line-clamp-1 text-[11px] text-[#E6C26E]">{col.subtitle}</p>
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
                <div
                  key={n}
                  className="skeleton-shimmer h-64 rounded-xl border border-[#E7DCC9] sm:h-96 sm:rounded-2xl"
                />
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
