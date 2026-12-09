import { Link } from 'react-router-dom';
import { ArrowRight, Award, MessageCircle, ShieldCheck, Sparkles, Truck } from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { useStore } from '../context/StoreContext';
import { isSupabaseConfigured } from '../lib/supabase';

const HERO_IMAGE =
  'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=1800&q=85';

export function HomePage() {
  const { products, categories, loading, error } = useStore();

  const newArrivals = products.filter((p) => p.is_new_arrival).slice(0, 4);
  const bestSellers = products.filter((p) => p.is_bestseller).slice(0, 4);
  const featuredCategories = categories.slice(0, 6);

  return (
    <div className="min-h-screen">
      {/* Configuration Notice if .env not set */}
      {!isSupabaseConfigured && (
        <div className="border-b border-[#C89B3C] bg-[#380711] px-4 py-3 text-center text-xs text-[#FAF6EE] sm:text-sm">
          <strong className="text-[#E6C26E]">Setup Required:</strong> Connect your Supabase project in{' '}
          <code className="rounded bg-[#5B0E1D] px-1.5 py-0.5">.env</code> and run{' '}
          <code className="rounded bg-[#5B0E1D] px-1.5 py-0.5">supabase/schema.sql</code> +{' '}
          <code className="rounded bg-[#5B0E1D] px-1.5 py-0.5">supabase/seed.sql</code> to load live products.
        </div>
      )}

      {/* Hero Banner */}
      <section className="relative overflow-hidden bg-[#380711] text-[#FAF6EE]">
        <div className="absolute inset-0">
          <img
            src={HERO_IMAGE}
            alt="Royal Maroon Kanchipuram Silk Saree"
            className="h-full w-full object-cover opacity-45"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#380711] via-[#380711]/85 to-transparent" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8 lg:py-32">
          <div className="max-w-2xl animate-fade-up">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#C89B3C]/60 bg-[#5B0E1D]/80 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#E6C26E]">
              <Sparkles className="h-3.5 w-3.5" />
              Handloom Heritage Boutique
            </span>

            <h1 className="font-display mt-6 text-4xl font-bold leading-tight tracking-tight text-[#FAF6EE] sm:text-6xl">
              Every Saree,{' '}
              <span className="italic text-[#E6C26E]">A New Story.</span>
            </h1>

            <p className="mt-5 text-base leading-relaxed text-[#E7DCC9] sm:text-lg">
              Discover heirloom Kanchipuram silks, opulent Banarasi brocades, and featherlight
              artisanal weaves—curated with pure zari craftsmanship for weddings, festivals, and
              timeless grace.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                to="/collections"
                className="inline-flex items-center gap-2 rounded-full bg-[#C89B3C] px-7 py-3.5 text-sm font-bold uppercase tracking-wider text-[#380711] shadow-lg transition hover:bg-[#DFB963]"
              >
                Shop Now
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/collections?category=bridal-sarees"
                className="inline-flex items-center gap-2 rounded-full border border-[#E6C26E]/60 bg-[#5B0E1D]/70 px-7 py-3.5 text-sm font-semibold uppercase tracking-wider text-[#FAF6EE] backdrop-blur-xs transition hover:bg-[#5B0E1D]"
              >
                Bridal Trousseau
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Value Pillars */}
      <section className="border-b border-[#E7DCC9] bg-[#FDFBF7]">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-8 sm:px-6 lg:grid-cols-4 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#F3ECE0] text-[#5B0E1D]">
              <Award className="h-5 w-5 text-[#A57C24]" />
            </div>
            <div>
              <p className="text-sm font-bold text-[#2A181B]">Pure Silk Certified</p>
              <p className="text-xs text-[#6E5358]">Authentic masterloom weaves</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#F3ECE0] text-[#5B0E1D]">
              <Truck className="h-5 w-5 text-[#A57C24]" />
            </div>
            <div>
              <p className="text-sm font-bold text-[#2A181B]">Pan-India Insured</p>
              <p className="text-xs text-[#6E5358]">Safe doorstep delivery</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#F3ECE0] text-[#5B0E1D]">
              <MessageCircle className="h-5 w-5 text-[#A57C24]" />
            </div>
            <div>
              <p className="text-sm font-bold text-[#2A181B]">WhatsApp Ordering</p>
              <p className="text-xs text-[#6E5358]">Instant boutique confirmation</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#F3ECE0] text-[#5B0E1D]">
              <ShieldCheck className="h-5 w-5 text-[#A57C24]" />
            </div>
            <div>
              <p className="text-sm font-bold text-[#2A181B]">Quality Inspected</p>
              <p className="text-xs text-[#6E5358]">Hand-checked zari & pallu</p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Collections */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A57C24]">
              Curated Weaves
            </p>
            <h2 className="font-display mt-1 text-3xl font-bold text-[#5B0E1D] sm:text-4xl">
              Featured Collections
            </h2>
          </div>
          <Link
            to="/collections"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#5B0E1D] hover:text-[#A57C24]"
          >
            View All Collections <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {featuredCategories.map((cat) => (
            <Link
              key={cat.id}
              to={`/collections?category=${cat.slug}`}
              className="group relative overflow-hidden rounded-2xl border border-[#E7DCC9] bg-gradient-to-br from-[#5B0E1D] to-[#380711] p-6 text-[#FAF6EE] shadow-sm transition-all hover:-translate-y-1 hover:border-[#C89B3C] hover:shadow-xl"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="font-display text-2xl font-bold text-[#E6C26E]">{cat.name}</h3>
                  <p className="mt-2 line-clamp-2 text-sm text-[#E7DCC9]/85">
                    {cat.description || 'Explore handcrafted sarees in this signature weave.'}
                  </p>
                </div>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#C89B3C]/50 text-[#E6C26E] transition-transform group-hover:translate-x-1">
                  <ArrowRight className="h-4 w-4" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <div className="ornate-border mx-auto max-w-5xl opacity-40" />

      {/* New Arrivals */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A57C24]">
              Fresh From The Loom
            </p>
            <h2 className="font-display mt-1 text-3xl font-bold text-[#5B0E1D] sm:text-4xl">
              New Arrivals
            </h2>
          </div>
          <Link
            to="/collections?sort=latest"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#5B0E1D] hover:text-[#A57C24]"
          >
            Explore New Arrivals <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="skeleton-shimmer h-96 rounded-2xl border border-[#E7DCC9]" />
            ))}
          </div>
        ) : error ? (
          <div className="mt-8 rounded-2xl border border-[#E7DCC9] bg-[#FDFBF7] p-8 text-center text-sm text-[#6E5358]">
            {error}
          </div>
        ) : newArrivals.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-[#E7DCC9] bg-[#FDFBF7] p-8 text-center text-sm text-[#6E5358]">
            No sarees added yet. Sign in to the Admin Dashboard to publish your first collection.
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {newArrivals.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* Best Sellers */}
      {bestSellers.length > 0 && (
        <section className="bg-[#F3ECE0]/60 py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A57C24]">
                  Most Loved By Brides & Connoisseurs
                </p>
                <h2 className="font-display mt-1 text-3xl font-bold text-[#5B0E1D] sm:text-4xl">
                  Best Sellers
                </h2>
              </div>
              <Link
                to="/collections"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#5B0E1D] hover:text-[#A57C24]"
              >
                Shop All Sarees <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {bestSellers.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
