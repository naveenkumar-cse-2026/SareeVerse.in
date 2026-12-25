import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowLeft, Filter, Loader2, RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { useStore } from '../context/StoreContext';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type { Product } from '../types/database';

const BATCH_SIZE = 12;

export function CollectionsPage() {
  const { products: allCachedProducts, categories } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();

  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') ?? '');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') ?? 'all');
  const [selectedColour, setSelectedColour] = useState(searchParams.get('colour') ?? 'all');
  const [minPrice, setMinPrice] = useState(searchParams.get('min') ?? '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('max') ?? '');
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [sortBy, setSortBy] = useState(searchParams.get('sort') ?? 'latest');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Infinite scroll batch state
  const [items, setItems] = useState<Product[]>([]);
  const [totalCount, setTotalCount] = useState<number | null>(null);
  const [loadingInitial, setLoadingInitial] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);

  const offsetRef = useRef(0);
  const loadingMoreRef = useRef(false);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  // Sync URL query params into state when navigating via navbar or collection cards
  useEffect(() => {
    setSearchQuery(searchParams.get('q') ?? '');
    setSelectedCategory(searchParams.get('category') ?? 'all');
    setSortBy(searchParams.get('sort') ?? 'latest');
  }, [searchParams]);

  const activeCategoryObj = useMemo(
    () => categories.find((c) => c.slug === selectedCategory) ?? null,
    [categories, selectedCategory]
  );

  const availableColours = useMemo(() => {
    const map = new Map<string, string>();
    allCachedProducts.forEach((p) => {
      const clean = p.colour.trim();
      if (clean && !map.has(clean.toLowerCase())) {
        map.set(clean.toLowerCase(), clean);
      }
    });
    return Array.from(map.values()).sort((a, b) => a.localeCompare(b));
  }, [allCachedProducts]);

  const fetchBatch = useCallback(
    async (reset: boolean) => {
      if (!isSupabaseConfigured) {
        setLoadingInitial(false);
        setHasMore(false);
        return;
      }

      // Wait until categories are loaded when filtering by a specific category slug
      if (selectedCategory !== 'all' && categories.length === 0) {
        return;
      }

      if (!reset && (loadingMoreRef.current || !hasMore)) return;

      if (reset) {
        offsetRef.current = 0;
        setLoadingInitial(true);
        setHasMore(true);
        setFetchError(null);
      } else {
        loadingMoreRef.current = true;
        setLoadingMore(true);
      }

      const from = offsetRef.current;
      const to = from + BATCH_SIZE - 1;

      try {
        let query = supabase
          .from('products')
          .select('*, category:categories(*), images:product_images(*)', { count: 'exact' });

        // Strict category filtering
        if (selectedCategory !== 'all') {
          if (activeCategoryObj) {
            query = query.eq('category_id', activeCategoryObj.id);
          } else {
            // Category slug not found -> return empty list rather than showing unrelated products
            setItems([]);
            setTotalCount(0);
            setHasMore(false);
            setLoadingInitial(false);
            loadingMoreRef.current = false;
            setLoadingMore(false);
            return;
          }
        }

        if (selectedColour !== 'all') {
          query = query.ilike('colour', selectedColour);
        }

        const min = minPrice ? Number(minPrice) : null;
        const max = maxPrice ? Number(maxPrice) : null;
        if (min !== null && !Number.isNaN(min)) query = query.gte('price', min);
        if (max !== null && !Number.isNaN(max)) query = query.lte('price', max);

        if (onlyAvailable) {
          query = query.eq('is_available', true).gt('stock_quantity', 0);
        }

        const trimmedSearch = searchQuery.trim();
        if (trimmedSearch) {
          const safe = trimmedSearch.replace(/[%_,]/g, ' ').trim();
          if (safe) {
            query = query.or(
              `name.ilike.%${safe}%,colour.ilike.%${safe}%,fabric_type.ilike.%${safe}%,collection_name.ilike.%${safe}%,product_code.ilike.%${safe}%`
            );
          }
        }

        if (sortBy === 'price-asc') {
          query = query.order('price', { ascending: true });
        } else if (sortBy === 'price-desc') {
          query = query.order('price', { ascending: false });
        } else {
          query = query.order('created_at', { ascending: false });
        }

        const { data, count, error } = await query.range(from, to);
        if (error) throw error;

        const batch: Product[] = (data ?? []).map((p) => ({
          ...p,
          price: Number(p.price),
          compare_at_price: p.compare_at_price !== null ? Number(p.compare_at_price) : null,
          images: (p.images ?? []).sort(
            (a: { display_order: number }, b: { display_order: number }) =>
              a.display_order - b.display_order
          ),
        }));

        setTotalCount(count ?? batch.length);
        setItems((prev) => {
          if (reset) return batch;
          const seen = new Set(prev.map((item) => item.id));
          const uniqueNext = batch.filter((item) => !seen.has(item.id));
          return [...prev, ...uniqueNext];
        });

        offsetRef.current = from + batch.length;
        const total = count ?? 0;
        setHasMore(batch.length === BATCH_SIZE && from + batch.length < total);
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Unable to load sarees.';
        setFetchError(msg);
        setHasMore(false);
      } finally {
        setLoadingInitial(false);
        loadingMoreRef.current = false;
        setLoadingMore(false);
      }
    },
    [
      selectedCategory,
      activeCategoryObj,
      categories.length,
      selectedColour,
      minPrice,
      maxPrice,
      onlyAvailable,
      searchQuery,
      sortBy,
      hasMore,
    ]
  );

  // Reset & load first batch whenever filters/search/sort/categories change
  useEffect(() => {
    void fetchBatch(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    selectedCategory,
    activeCategoryObj?.id,
    categories.length,
    selectedColour,
    minPrice,
    maxPrice,
    onlyAvailable,
    searchQuery,
    sortBy,
  ]);

  // Continuous infinite scroll observer
  useEffect(() => {
    const el = sentinelRef.current;
    if (!el || loadingInitial || !hasMore) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          void fetchBatch(false);
        }
      },
      { rootMargin: '320px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [fetchBatch, loadingInitial, hasMore]);

  const handleCategoryChange = (slug: string) => {
    setSelectedCategory(slug);
    const nextParams = new URLSearchParams(searchParams);
    if (slug === 'all') {
      nextParams.delete('category');
    } else {
      nextParams.set('category', slug);
    }
    setSearchParams(nextParams, { replace: true });
  };

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('all');
    setSelectedColour('all');
    setMinPrice('');
    setMaxPrice('');
    setOnlyAvailable(false);
    setSortBy('latest');
    setSearchParams({});
  };

  return (
    <div className="mx-auto max-w-7xl px-3 py-6 sm:px-6 sm:py-10 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 border-b border-[#E7DCC9] pb-4 sm:gap-4 sm:pb-6 md:flex-row md:items-end">
        <div>
          {selectedCategory !== 'all' && (
            <button
              type="button"
              onClick={() => handleCategoryChange('all')}
              className="mb-2 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#5B0E1D] hover:text-[#A57C24]"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> All Collections
            </button>
          )}
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#A57C24] sm:text-xs">
            SareeVerse Boutique
          </p>
          <h1 className="font-display mt-0.5 text-2xl font-bold text-[#5B0E1D] sm:mt-1 sm:text-4xl">
            {selectedCategory === 'all'
              ? 'All Saree Collections'
              : activeCategoryObj?.name || 'Curated Sarees'}
          </h1>
          {activeCategoryObj?.description && (
            <p className="mt-1 max-w-2xl text-xs text-[#6E5358] sm:text-sm">
              {activeCategoryObj.description}
            </p>
          )}
          <p className="mt-1 text-xs text-[#6E5358] sm:text-sm">
            {totalCount !== null
              ? `Showing ${items.length} of ${totalCount} handcrafted saree${totalCount === 1 ? '' : 's'}`
              : 'Loading sarees...'}
          </p>
        </div>

        {/* Search + Sort */}
        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
          <div className="relative flex-1 sm:w-72">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A57C24]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder='Search "Red Silk", colour...'
              className="w-full rounded-full border border-[#C89B3C]/60 bg-white py-2.5 pl-10 pr-4 text-sm text-[#2A181B] focus:border-[#5B0E1D] focus:outline-none"
            />
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort products"
            className="min-h-[42px] rounded-full border border-[#E7DCC9] bg-white px-4 py-2 text-xs font-medium text-[#2A181B] focus:border-[#5B0E1D] focus:outline-none sm:text-sm"
          >
            <option value="latest">Latest Arrivals</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>

          <button
            type="button"
            onClick={() => setMobileFiltersOpen((v) => !v)}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-[#5B0E1D]/30 bg-white px-4 py-2 text-xs font-semibold text-[#5B0E1D] lg:hidden"
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filters
          </button>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 sm:mt-8 lg:grid-cols-4 lg:gap-8">
        {/* Sidebar Filters */}
        <aside
          className={`${
            mobileFiltersOpen ? 'block' : 'hidden'
          } space-y-6 rounded-2xl border border-[#E7DCC9] bg-[#FDFBF7] p-5 lg:block lg:self-start`}
        >
          <div className="flex items-center justify-between">
            <h2 className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-[#5B0E1D]">
              <Filter className="h-4 w-4 text-[#A57C24]" />
              Refine Sarees
            </h2>
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#A57C24] hover:text-[#5B0E1D]"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Reset
            </button>
          </div>

          {/* Category Filter */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#6E5358]">Category</h3>
            <div className="mt-2.5 flex flex-col gap-1.5">
              <button
                type="button"
                onClick={() => handleCategoryChange('all')}
                className={`rounded-lg px-3 py-2 text-left text-sm transition ${
                  selectedCategory === 'all'
                    ? 'bg-[#5B0E1D] font-semibold text-[#FAF6EE]'
                    : 'text-[#3E2328] hover:bg-[#F3ECE0]'
                }`}
              >
                All Categories
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleCategoryChange(cat.slug)}
                  className={`rounded-lg px-3 py-2 text-left text-sm transition ${
                    selectedCategory === cat.slug
                      ? 'bg-[#5B0E1D] font-semibold text-[#FAF6EE]'
                      : 'text-[#3E2328] hover:bg-[#F3ECE0]'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>

          {/* Colour Filter */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#6E5358]">Colour</h3>
            <div className="mt-2.5 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSelectedColour('all')}
                className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                  selectedColour === 'all'
                    ? 'border-[#5B0E1D] bg-[#5B0E1D] text-[#FAF6EE]'
                    : 'border-[#E7DCC9] bg-white text-[#3E2328] hover:border-[#C89B3C]'
                }`}
              >
                All
              </button>
              {availableColours.map((col) => (
                <button
                  key={col}
                  type="button"
                  onClick={() => setSelectedColour(col)}
                  className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                    selectedColour.toLowerCase() === col.toLowerCase()
                      ? 'border-[#5B0E1D] bg-[#5B0E1D] text-[#FAF6EE]'
                      : 'border-[#E7DCC9] bg-white text-[#3E2328] hover:border-[#C89B3C]'
                  }`}
                >
                  {col}
                </button>
              ))}
            </div>
          </div>

          {/* Price Range */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#6E5358]">
              Price Range (₹)
            </h3>
            <div className="mt-2.5 grid grid-cols-2 gap-2">
              <input
                type="number"
                min={0}
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                placeholder="Min ₹"
                className="w-full rounded-lg border border-[#E7DCC9] bg-white px-3 py-2 text-sm focus:border-[#5B0E1D] focus:outline-none"
              />
              <input
                type="number"
                min={0}
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                placeholder="Max ₹"
                className="w-full rounded-lg border border-[#E7DCC9] bg-white px-3 py-2 text-sm focus:border-[#5B0E1D] focus:outline-none"
              />
            </div>
          </div>

          {/* Availability */}
          <label className="flex cursor-pointer items-center gap-2.5 text-sm font-medium text-[#3E2328]">
            <input
              type="checkbox"
              checked={onlyAvailable}
              onChange={(e) => setOnlyAvailable(e.target.checked)}
              className="h-4 w-4 rounded border-[#C89B3C] text-[#5B0E1D] focus:ring-[#5B0E1D]"
            />
            Show In-Stock Sarees Only
          </label>
        </aside>

        {/* Continuous Infinite-Scroll Product Grid */}
        <div className="lg:col-span-3">
          {loadingInitial ? (
            <div className="grid grid-cols-2 gap-2.5 sm:gap-5 xl:grid-cols-3">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div
                  key={n}
                  className="skeleton-shimmer h-64 rounded-xl border border-[#E7DCC9] sm:h-96 sm:rounded-2xl"
                />
              ))}
            </div>
          ) : fetchError ? (
            <div className="rounded-3xl border border-red-200 bg-red-50 p-8 text-center text-sm text-red-800">
              {fetchError}
            </div>
          ) : items.length === 0 ? (
            <div className="rounded-3xl border border-[#E7DCC9] bg-[#FDFBF7] p-10 text-center sm:p-12">
              <p className="font-display text-2xl font-bold text-[#5B0E1D]">No Sarees Found</p>
              <p className="mt-2 text-sm text-[#6E5358]">
                No products matched your current search or category filter.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-6 min-h-[44px] rounded-full bg-[#5B0E1D] px-6 py-2.5 text-sm font-semibold text-[#FAF6EE] hover:bg-[#7A1428]"
              >
                View All Collections
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-2.5 sm:gap-5 xl:grid-cols-3">
                {items.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              {/* Infinite Scroll Sentinel */}
              <div ref={sentinelRef} className="mt-8 flex justify-center py-4">
                {loadingMore ? (
                  <span className="inline-flex items-center gap-2 rounded-full border border-[#E7DCC9] bg-white px-5 py-2 text-xs font-semibold text-[#5B0E1D] shadow-xs">
                    <Loader2 className="h-4 w-4 animate-spin text-[#C89B3C]" />
                    Loading more sarees...
                  </span>
                ) : !hasMore && items.length > 0 ? (
                  <span className="text-xs font-medium text-[#7D5E63]">
                    You&apos;ve explored all {items.length} saree{items.length === 1 ? '' : 's'} in
                    this selection.
                  </span>
                ) : null}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
