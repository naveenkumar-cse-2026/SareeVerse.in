import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Heart, Menu, Search, ShoppingBag, Sparkles, User, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useStore } from '../context/StoreContext';
import { formatINR, getPrimaryImage } from '../lib/format';

const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'All Collections', to: '/collections' },
  { label: 'Silk Sarees', to: '/collections?category=kanchipuram-silk-sarees' },
  { label: 'Cotton Sarees', to: '/collections?category=cotton-sarees' },
  { label: 'Designer Sarees', to: '/collections?category=designer-sarees' },
  { label: 'Bridal Sarees', to: '/collections?category=bridal-sarees' },
  { label: 'Fancy Sarees', to: '/collections?category=fancy-sarees' },
  { label: 'Contact', to: '/contact' },
];

export function Navbar() {
  const { settings, products } = useStore();
  const { user } = useAuth();
  const { totalQuantity, wishlistIds, cartIconRef, cartBump } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (searchOpen) {
      window.setTimeout(() => searchInputRef.current?.focus(), 60);
    }
  }, [searchOpen]);

  const suggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const tokens = q.split(/\s+/).filter(Boolean);
    return products
      .filter((p) => {
        const haystack = [
          p.name,
          p.colour,
          p.fabric_type,
          p.collection_name ?? '',
          p.category?.name ?? '',
          String(p.price),
        ]
          .join(' ')
          .toLowerCase();
        return tokens.every((t) => haystack.includes(t));
      })
      .slice(0, 6);
  }, [query, products]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    setSearchOpen(false);
    navigate(trimmed ? `/collections?q=${encodeURIComponent(trimmed)}` : '/collections');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#164445] bg-[#062D2E]/95 text-[#FBF8F1] backdrop-blur-md">
      {/* Announcement Bar */}
      {settings?.website_announcement && (
        <div className="border-b border-[#E0AC2B]/25 bg-[#041F20] px-4 py-1.5 text-center text-[11px] font-medium tracking-[0.14em] text-[#E0AC2B] uppercase">
          <span className="inline-flex items-center gap-1.5">
            <Sparkles className="h-3 w-3 text-[#E0AC2B]" />
            {settings.website_announcement}
          </span>
        </div>
      )}

      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        {/* Mobile Menu Trigger */}
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          aria-label="Open menu"
          className="rounded-lg p-2 text-[#FBF8F1] transition hover:bg-[#0D3E3F] lg:hidden"
        >
          <Menu className="h-6 w-6" />
        </button>

        {/* Brand Logo */}
        <Link to="/" className="group flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[#E0AC2B]/70 bg-[#041F20] text-[#E0AC2B] shadow-sm transition-transform duration-300 group-hover:scale-105">
            <svg viewBox="0 0 32 32" className="h-6 w-6" fill="none" aria-hidden="true">
              <path
                d="M16 4C11 9 7 13.5 7 19a9 9 0 0 0 18 0c0-5.5-4-10-9-15Z"
                stroke="currentColor"
                strokeWidth="1.6"
              />
              <path
                d="M16 9c-2.8 3.2-4.8 6-4.8 9.2a4.8 4.8 0 0 0 9.6 0C20.8 15 18.8 12.2 16 9Z"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeDasharray="2 2"
              />
            </svg>
          </div>
          <div>
            <span className="font-heading block text-xl font-bold tracking-[0.12em] text-[#E0AC2B] uppercase sm:text-2xl">
              {settings?.store_name || 'SareeVerse'}
            </span>
            <span className="font-serif-italic block text-xs tracking-wide text-[#FBF8F1]/80">
              {settings?.tagline || 'Every Saree, A New Story.'}
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-5 lg:flex xl:gap-6">
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.label}
              to={item.to}
              className={({ isActive }) =>
                `text-xs font-semibold uppercase tracking-[0.12em] transition-colors hover:text-[#E0AC2B] ${
                  isActive && item.to === '/'
                    ? 'text-[#E0AC2B] underline decoration-[#E0AC2B] decoration-2 underline-offset-4'
                    : 'text-[#FBF8F1]/90'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2.5">
          <button
            type="button"
            onClick={() => setSearchOpen((v) => !v)}
            aria-label="Search sarees"
            className="rounded-full p-2 text-[#FBF8F1] transition hover:bg-[#0D3E3F] hover:text-[#E0AC2B]"
          >
            <Search className="h-5 w-5" />
          </button>

          <Link
            to="/wishlist"
            aria-label="Wishlist"
            className="relative rounded-full p-2 text-[#FBF8F1] transition hover:bg-[#0D3E3F] hover:text-[#E0AC2B]"
          >
            <Heart className="h-5 w-5" />
            {wishlistIds.length > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#E0AC2B] px-1 text-[10px] font-bold text-[#041F20]">
                {wishlistIds.length}
              </span>
            )}
          </Link>

          <Link
            to="/account"
            aria-label={user ? 'My Account' : 'Sign In'}
            className="relative rounded-full p-2 text-[#FBF8F1] transition hover:bg-[#0D3E3F] hover:text-[#E0AC2B]"
          >
            <User className="h-5 w-5" />
            {user && (
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-emerald-400" />
            )}
          </Link>

          <Link
            ref={cartIconRef}
            to="/cart"
            aria-label="Shopping Cart"
            className={`relative flex items-center gap-1.5 rounded-full bg-[#E0AC2B] px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-[#041F20] shadow-sm transition hover:bg-[#ECC04A] ${
              cartBump ? 'animate-cart-3d' : ''
            }`}
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="hidden sm:inline">Bag</span>
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#062D2E] px-1.5 text-[11px] font-bold text-[#E0AC2B]">
              {totalQuantity}
            </span>
          </Link>
        </div>
      </div>

      {/* Expandable Live Search Bar */}
      {searchOpen && (
        <div className="border-t border-[#164445] bg-[#FBF8F1] px-4 py-4 text-[#1A1C1D] shadow-xl">
          <div className="mx-auto max-w-3xl">
            <form onSubmit={handleSearchSubmit} className="relative flex items-center gap-2">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#062D2E]" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder='Search e.g. "Red Silk Saree", "Kanchipuram", "Gold", "Cotton"...'
                  className="w-full rounded-full border border-[#D4CBB8] bg-white py-2.5 pl-10 pr-4 text-sm text-[#1A1C1D] placeholder-[#7B7468] focus:border-[#062D2E] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="rounded-full bg-[#062D2E] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-[#E0AC2B] transition hover:bg-[#0D3E3F]"
              >
                Search
              </button>
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                aria-label="Close search"
                className="rounded-full p-2 text-[#062D2E] hover:bg-[#EFE9DC]"
              >
                <X className="h-5 w-5" />
              </button>
            </form>

            {query.trim() && (
              <div className="mt-3 rounded-2xl border border-[#E5DEC9] bg-white p-2 shadow-sm">
                {suggestions.length > 0 ? (
                  <ul className="divide-y divide-[#F5EFE4]">
                    {suggestions.map((p) => (
                      <li key={p.id}>
                        <Link
                          to={`/product/${p.id}`}
                          onClick={() => setSearchOpen(false)}
                          className="flex items-center justify-between gap-3 rounded-xl p-2 transition hover:bg-[#FBF8F1]"
                        >
                          <div className="flex items-center gap-3">
                            <img
                              src={getPrimaryImage(p)}
                              alt={p.name}
                              className="h-12 w-10 rounded-lg object-cover"
                            />
                            <div>
                              <p className="text-sm font-semibold text-[#1A1C1D]">{p.name}</p>
                              <p className="text-xs text-[#6E675C]">
                                {p.colour} • {p.category?.name || p.fabric_type}
                              </p>
                            </div>
                          </div>
                          <span className="text-sm font-bold text-[#062D2E]">
                            {formatINR(p.price)}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="p-3 text-center text-sm text-[#6E675C]">
                    No sarees matched "{query}". Try searching by colour, silk type, or collection.
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 flex h-full w-72 flex-col bg-[#062D2E] p-6 text-[#FBF8F1] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#164445] pb-4">
              <div>
                <p className="font-heading text-xl font-bold tracking-wider text-[#E0AC2B] uppercase">
                  {settings?.store_name || 'SareeVerse'}
                </p>
                <p className="font-serif-italic text-xs text-[#FBF8F1]/75">
                  {settings?.tagline || 'Every Saree, A New Story.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close menu"
                className="rounded-lg p-1.5 text-[#E0AC2B] hover:bg-[#0D3E3F]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="mt-6 flex flex-1 flex-col gap-1.5 overflow-y-auto">
              {NAV_LINKS.map((item) => (
                <Link
                  key={item.label}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl px-3 py-2.5 text-sm font-medium uppercase tracking-wider text-[#FBF8F1]/90 transition hover:bg-[#0D3E3F] hover:text-[#E0AC2B]"
                >
                  {item.label}
                </Link>
              ))}
              <Link
                to="/wishlist"
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3 py-2.5 text-sm font-medium uppercase tracking-wider text-[#FBF8F1]/90 transition hover:bg-[#0D3E3F]"
              >
                Wishlist ({wishlistIds.length})
              </Link>
              <Link
                to="/cart"
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3 py-2.5 text-sm font-medium uppercase tracking-wider text-[#FBF8F1]/90 transition hover:bg-[#0D3E3F]"
              >
                Shopping Bag ({totalQuantity})
              </Link>
              <Link
                to="/account"
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3 py-2.5 text-sm font-medium uppercase tracking-wider text-[#E0AC2B] transition hover:bg-[#0D3E3F]"
              >
                {user ? 'My Account' : 'Sign In / Sign Up'}
              </Link>
            </nav>
          </div>
        </div>
      )}
    </header>
  );
}
