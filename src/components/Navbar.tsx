import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Heart, Menu, Search, ShoppingBag, Sparkles, User, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useStore } from '../context/StoreContext';
import { formatINR, getPrimaryImage, getProductPath } from '../lib/format';

const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Collections', to: '/collections' },
  { label: 'Shop', to: '/collections?sort=latest' },
  { label: 'About Us', to: '/#about-us' },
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

  const handleNavClick = (to: string) => {
    setMobileOpen(false);
    if (to === '/#about-us') {
      if (window.location.pathname === '/') {
        document.getElementById('about-us')?.scrollIntoView({ behavior: 'smooth' });
      } else {
        navigate('/');
        window.setTimeout(() => {
          document.getElementById('about-us')?.scrollIntoView({ behavior: 'smooth' });
        }, 120);
      }
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#D6A64B]/40 bg-[#FFF8EF]/95 text-[#39251F] backdrop-blur-md">
      {/* Subtle Top Announcement */}
      {settings?.website_announcement && (
        <div className="bg-[#701C25] px-4 py-1.5 text-center text-[11px] font-medium tracking-[0.14em] text-[#FFF8EF] uppercase">
          <span className="inline-flex items-center gap-1.5">
            <Sparkles className="h-3 w-3 text-[#D6A64B]" />
            {settings.website_announcement}
          </span>
        </div>
      )}

      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-2.5 sm:gap-4 sm:px-6 sm:py-3 lg:px-8">
        {/* Mobile Menu Trigger */}
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          aria-label="Open menu"
          className="rounded-lg p-1.5 text-[#701C25] transition hover:bg-[#F5EBDD] sm:p-2 lg:hidden"
        >
          <Menu className="h-5 w-5 sm:h-6 sm:w-6" />
        </button>

        {/* Brand Logo */}
        <Link to="/" className="group flex min-w-0 items-center gap-2 sm:gap-3">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#D6A64B] bg-[#701C25] text-[#D6A64B] shadow-xs transition-transform duration-300 group-hover:scale-105 sm:h-10 sm:w-10">
            <svg viewBox="0 0 32 32" className="h-5 w-5 sm:h-6 sm:w-6" fill="none" aria-hidden="true">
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
          <div className="min-w-0">
            <span className="font-heading block truncate text-base font-bold tracking-[0.12em] text-[#701C25] uppercase sm:text-2xl sm:tracking-[0.14em]">
              {settings?.store_name || 'SareeVerse'}
            </span>
            <span className="font-serif-italic hidden text-xs tracking-wide text-[#6F564F] sm:block">
              {settings?.tagline || 'Every Saree, A New Story.'}
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-7 lg:flex">
          {NAV_LINKS.map((item) =>
            item.to === '/#about-us' ? (
              <button
                key={item.label}
                type="button"
                onClick={() => handleNavClick(item.to)}
                className="nav-link-luxury text-xs font-semibold uppercase tracking-[0.16em] text-[#39251F] transition-colors hover:text-[#701C25]"
              >
                {item.label}
              </button>
            ) : (
              <NavLink
                key={item.label}
                to={item.to}
                className={({ isActive }) =>
                  `nav-link-luxury text-xs font-semibold uppercase tracking-[0.16em] transition-colors hover:text-[#701C25] ${
                    isActive && item.to === '/'
                      ? 'nav-link-luxury-active text-[#701C25]'
                      : 'text-[#39251F]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            )
          )}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-1 sm:gap-2">
          <button
            type="button"
            onClick={() => setSearchOpen((v) => !v)}
            aria-label="Search sarees"
            className="rounded-full p-2 text-[#701C25] transition hover:bg-[#F5EBDD]"
          >
            <Search className="h-5 w-5" />
          </button>

          <Link
            to="/wishlist"
            aria-label="Wishlist"
            className="relative rounded-full p-2 text-[#701C25] transition hover:bg-[#F5EBDD]"
          >
            <Heart className="h-5 w-5" />
            {wishlistIds.length > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#D6A64B] px-1 text-[10px] font-bold text-[#39251F]">
                {wishlistIds.length}
              </span>
            )}
          </Link>

          <Link
            to="/account"
            aria-label={user ? 'My Account' : 'Sign In'}
            className="relative rounded-full p-2 text-[#701C25] transition hover:bg-[#F5EBDD]"
          >
            <User className="h-5 w-5" />
            {user && (
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-emerald-600" />
            )}
          </Link>

          <Link
            ref={cartIconRef}
            to="/cart"
            aria-label="Shopping Bag"
            className={`relative flex items-center gap-1.5 rounded-full border border-[#D6A64B]/60 bg-[#701C25] px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-[#FFF8EF] shadow-xs transition hover:bg-[#57131B] sm:px-3.5 ${
              cartBump ? 'animate-cart-3d' : ''
            }`}
          >
            <ShoppingBag className="h-4 w-4 text-[#D6A64B]" />
            <span className="hidden sm:inline">Bag</span>
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#D6A64B] px-1.5 text-[11px] font-bold text-[#39251F]">
              {totalQuantity}
            </span>
          </Link>
        </div>
      </div>

      {/* Expandable Live Search Bar */}
      {searchOpen && (
        <div className="border-t border-[#D6A64B]/30 bg-[#F5EBDD] px-4 py-4 text-[#39251F] shadow-lg">
          <div className="mx-auto max-w-3xl">
            <form onSubmit={handleSearchSubmit} className="relative flex items-center gap-2">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#701C25]" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder='Search e.g. "Red Silk Saree", "Kanchipuram", "Cotton"...'
                  className="w-full rounded-full border border-[#D6A64B]/60 bg-white py-2.5 pl-10 pr-4 text-sm text-[#39251F] placeholder-[#8C756D] focus:border-[#701C25] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="rounded-full bg-[#701C25] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-[#FFF8EF] transition hover:bg-[#57131B]"
              >
                Search
              </button>
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                aria-label="Close search"
                className="rounded-full p-2 text-[#701C25] hover:bg-[#FFF8EF]"
              >
                <X className="h-5 w-5" />
              </button>
            </form>

            {query.trim() && (
              <div className="mt-3 rounded-2xl border border-[#E8D8C3] bg-white p-2 shadow-sm">
                {suggestions.length > 0 ? (
                  <ul className="divide-y divide-[#F5EBDD]">
                    {suggestions.map((p) => (
                      <li key={p.id}>
                        <Link
                          to={getProductPath(p)}
                          onClick={() => setSearchOpen(false)}
                          className="flex items-center justify-between gap-3 rounded-xl p-2 transition hover:bg-[#FFF8EF]"
                        >
                          <div className="flex items-center gap-3">
                            <img
                              src={getPrimaryImage(p)}
                              alt={p.name}
                              className="h-12 w-10 rounded-lg object-cover"
                            />
                            <div>
                              <p className="text-sm font-semibold text-[#39251F]">{p.name}</p>
                              <p className="text-xs text-[#6F564F]">
                                {p.colour} • {p.category?.name || p.fabric_type}
                              </p>
                            </div>
                          </div>
                          <span className="text-sm font-bold text-[#701C25]">
                            {formatINR(p.price)}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="p-3 text-center text-sm text-[#6F564F]">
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
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 flex h-full w-72 flex-col bg-[#FFF8EF] p-6 text-[#39251F] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#D6A64B]/40 pb-4">
              <div>
                <p className="font-heading text-xl font-bold tracking-wider text-[#701C25] uppercase">
                  {settings?.store_name || 'SareeVerse'}
                </p>
                <p className="font-serif-italic text-xs text-[#6F564F]">
                  {settings?.tagline || 'Every Saree, A New Story.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close menu"
                className="rounded-lg p-1.5 text-[#701C25] hover:bg-[#F5EBDD]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="mt-6 flex flex-1 flex-col gap-1.5 overflow-y-auto">
              {NAV_LINKS.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => {
                    if (item.to === '/#about-us') {
                      handleNavClick(item.to);
                    } else {
                      setMobileOpen(false);
                      navigate(item.to);
                    }
                  }}
                  className="rounded-xl px-3 py-2.5 text-left text-sm font-semibold uppercase tracking-wider text-[#39251F] transition hover:bg-[#F5EBDD] hover:text-[#701C25]"
                >
                  {item.label}
                </button>
              ))}
              <Link
                to="/wishlist"
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3 py-2.5 text-sm font-semibold uppercase tracking-wider text-[#39251F] transition hover:bg-[#F5EBDD]"
              >
                Wishlist ({wishlistIds.length})
              </Link>
              <Link
                to="/cart"
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3 py-2.5 text-sm font-semibold uppercase tracking-wider text-[#39251F] transition hover:bg-[#F5EBDD]"
              >
                Shopping Bag ({totalQuantity})
              </Link>
              <Link
                to="/account"
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3 py-2.5 text-sm font-semibold uppercase tracking-wider text-[#701C25] transition hover:bg-[#F5EBDD]"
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
