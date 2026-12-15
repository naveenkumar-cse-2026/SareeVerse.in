import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Filter, RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { useStore } from '../context/StoreContext';

const ITEMS_PER_PAGE = 12;

export function CollectionsPage() {
  const { products, categories, loading } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();

  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') ?? '');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') ?? 'all');
  const [selectedColour, setSelectedColour] = useState(searchParams.get('colour') ?? 'all');
  const [minPrice, setMinPrice] = useState(searchParams.get('min') ?? '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('max') ?? '');
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [sortBy, setSortBy] = useState(searchParams.get('sort') ?? 'latest');
  const [page, setPage] = useState(1);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Sync URL query params into state when navigating via navbar links
  useEffect(() => {
    setSearchQuery(searchParams.get('q') ?? '');
    setSelectedCategory(searchParams.get('category') ?? 'all');
    setSortBy(searchParams.get('sort') ?? 'latest');
    setPage(1);
  }, [searchParams]);

  const availableColours = useMemo(() => {
    const map = new Map<string, string>();
    products.forEach((p) => {
      const clean = p.colour.trim();
      if (clean && !map.has(clean.toLowerCase())) {
        map.set(clean.toLowerCase(), clean);
      }
    });
    return Array.from(map.values()).sort((a, b) => a.localeCompare(b));
  }, [products]);

  const filteredProducts = useMemo(() => {
    const tokens = searchQuery.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const min = minPrice ? Number(minPrice) : null;
    const max = maxPrice ? Number(maxPrice) : null;

    const result = products.filter((p) => {
      if (onlyAvailable && (!p.is_available || p.stock_quantity <= 0)) return false;

      if (selectedCategory !== 'all') {
        if (selectedCategory === 'new-arrivals') {
          if (!p.is_new_arrival && p.category?.slug !== 'new-arrivals') return false;
        } else if (p.category?.slug !== selectedCategory) {
          return false;
        }
      }

      if (selectedColour !== 'all' && p.colour.toLowerCase() !== selectedColour.toLowerCase()) {
        return false;
      }

      if (min !== null && !Number.isNaN(min) && p.price < min) return false;
      if (max !== null && !Number.isNaN(max) && p.price > max) return false;

      if (tokens.length > 0) {
        const haystack = [
          p.name,
          p.product_code,
          p.colour,
          p.fabric_type,
          p.collection_name ?? '',
          p.category?.name ?? '',
          p.description,
          String(p.price),
        ]
          .join(' ')
          .toLowerCase();
        if (!tokens.every((token) => haystack.includes(token))) return false;
      }

      return true;
    });

    if (sortBy === 'price-asc') {
      return [...result].sort((a, b) => a.price - b.price);
    }
    if (sortBy === 'price-desc') {
      return [...result].sort((a, b) => b.price - a.price);
    }
    return [...result].sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
  }, [
    products,
    searchQuery,
    selectedCategory,
    selectedColour,
    minPrice,
    maxPrice,
    onlyAvailable,
    sortBy,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / ITEMS_PER_PAGE));
  const paginatedProducts = filteredProducts.slice(
    (page - 1) * ITEMS_PER_PAGE,
    page * ITEMS_PER_PAGE
  );

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('all');
    setSelectedColour('all');
    setMinPrice('');
    setMaxPrice('');
    setOnlyAvailable(false);
    setSortBy('latest');
    setPage(1);
    setSearchParams({});
  };

  return (
    <div className="mx-auto max-w-7xl px-3 py-6 sm:px-6 sm:py-10 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 border-b border-[#E7DCC9] pb-4 sm:gap-4 sm:pb-6 md:flex-row md:items-end">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#A57C24] sm:text-xs">
            SareeVerse Boutique
          </p>
          <h1 className="font-display mt-0.5 text-2xl font-bold text-[#5B0E1D] sm:mt-1 sm:text-4xl">
            {selectedCategory === 'all'
              ? 'All Saree Collections'
              : categories.find((c) => c.slug === selectedCategory)?.name || 'Curated Sarees'}
          </h1>
          <p className="mt-1 text-sm text-[#6E5358]">
            Showing {filteredProducts.length} handcrafted saree{filteredProducts.length === 1 ? '' : 's'}
          </p>
        </div>

        {/* Search + Sort */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 sm:w-72">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A57C24]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
              placeholder='Search "Red Silk Saree", colour...'
              className="w-full rounded-full border border-[#C89B3C]/60 bg-white py-2.5 pl-10 pr-4 text-sm text-[#2A181B] focus:border-[#5B0E1D] focus:outline-none"
            />
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort products"
            className="rounded-full border border-[#E7DCC9] bg-white px-4 py-2.5 text-sm font-medium text-[#2A181B] focus:border-[#5B0E1D] focus:outline-none"
          >
            <option value="latest">Latest Arrivals</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>

          <button
            type="button"
            onClick={() => setMobileFiltersOpen((v) => !v)}
            className="inline-flex items-center gap-2 rounded-full border border-[#5B0E1D]/30 bg-white px-4 py-2.5 text-sm font-semibold text-[#5B0E1D] lg:hidden"
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filters
          </button>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-4">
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
                onClick={() => {
                  setSelectedCategory('all');
                  setPage(1);
                }}
                className={`rounded-lg px-3 py-1.5 text-left text-sm transition ${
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
                  onClick={() => {
                    setSelectedCategory(cat.slug);
                    setPage(1);
                  }}
                  className={`rounded-lg px-3 py-1.5 text-left text-sm transition ${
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
                onClick={() => {
                  setSelectedColour('all');
                  setPage(1);
                }}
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
                  onClick={() => {
                    setSelectedColour(col);
                    setPage(1);
                  }}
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
                onChange={(e) => {
                  setMinPrice(e.target.value);
                  setPage(1);
                }}
                placeholder="Min ₹"
                className="w-full rounded-lg border border-[#E7DCC9] bg-white px-3 py-2 text-sm focus:border-[#5B0E1D] focus:outline-none"
              />
              <input
                type="number"
                min={0}
                value={maxPrice}
                onChange={(e) => {
                  setMaxPrice(e.target.value);
                  setPage(1);
                }}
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
              onChange={(e) => {
                setOnlyAvailable(e.target.checked);
                setPage(1);
              }}
              className="h-4 w-4 rounded border-[#C89B3C] text-[#5B0E1D] focus:ring-[#5B0E1D]"
            />
            Show In-Stock Sarees Only
          </label>
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-3">
          {loading ? (
            <div className="grid grid-cols-2 gap-2.5 sm:gap-5 xl:grid-cols-3">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div key={n} className="skeleton-shimmer h-64 rounded-xl border border-[#E7DCC9] sm:h-96 sm:rounded-2xl" />
              ))}
            </div>
          ) : paginatedProducts.length === 0 ? (
            <div className="rounded-3xl border border-[#E7DCC9] bg-[#FDFBF7] p-10 text-center sm:p-12">
              <p className="font-display text-2xl font-bold text-[#5B0E1D]">No Sarees Found</p>
              <p className="mt-2 text-sm text-[#6E5358]">
                No products matched your current search or filter criteria. Try adjusting your
                price range, colour, or category.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-6 min-h-[44px] rounded-full bg-[#5B0E1D] px-6 py-2.5 text-sm font-semibold text-[#FAF6EE] hover:bg-[#7A1428]"
              >
                Clear All Filters
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-2.5 sm:gap-5 xl:grid-cols-3">
                {paginatedProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="mt-10 flex items-center justify-center gap-2">
                  <button
                    type="button"
                    disabled={page === 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="rounded-full border border-[#E7DCC9] bg-white px-4 py-2 text-sm font-medium text-[#5B0E1D] disabled:opacity-40"
                  >
                    Previous
                  </button>
                  <span className="px-3 text-sm text-[#6E5358]">
                    Page {page} of {totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={page === totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    className="rounded-full border border-[#E7DCC9] bg-white px-4 py-2 text-sm font-medium text-[#5B0E1D] disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
