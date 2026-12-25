import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUp, ShieldCheck } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useStore } from '../context/StoreContext';
import { buildWhatsAppUrl } from '../lib/format';

const CURRENT_YEAR = new Date().getFullYear();

export function Footer() {
  const { settings } = useStore();
  const { showToast } = useCart();
  const [newsletterEmail, setNewsletterEmail] = useState('');

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    showToast('Subscribed to The Silk Gazette private previews!', 'success');
    setNewsletterEmail('');
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const whatsappUrl = buildWhatsAppUrl(
    settings?.business_whatsapp_number || '917338759575',
    `Hello ${settings?.store_name || 'SareeVerse'}! I would like assistance choosing a saree.`
  );

  return (
    <footer className="border-t border-[#D6A64B]/40 bg-[#701C25] text-[#FFF8EF]">
      <div className="mx-auto max-w-7xl px-4 pt-14 pb-10 sm:px-6 lg:px-8">
        {/* Top Row: Brand + Newsletter */}
        <div className="grid grid-cols-1 items-start gap-10 border-b border-[#D6A64B]/25 pb-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[#D6A64B]/80 text-[#D6A64B]">
                <svg viewBox="0 0 32 32" className="h-5 w-5" fill="none" aria-hidden="true">
                  <path
                    d="M16 4C11 9 7 13.5 7 19a9 9 0 0 0 18 0c0-5.5-4-10-9-15Z"
                    stroke="currentColor"
                    strokeWidth="1.6"
                  />
                </svg>
              </div>
              <div>
                <h3 className="font-heading text-xl font-bold tracking-[0.14em] text-[#D6A64B] uppercase">
                  {settings?.store_name || 'SareeVerse'}
                </h3>
                <p className="font-serif-italic text-xs text-[#FFF8EF]/85">
                  “{settings?.tagline || 'Every Saree, A New Story.'}”
                </p>
              </div>
            </div>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#F5EBDD]/85">
              Celebrating India’s finest handloom traditions with curated Kanchipuram silks,
              Banarasi brocades, and contemporary artisanal sarees.
            </p>
          </div>

          <div className="lg:col-span-7">
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#D6A64B]">
              NEWSLETTER • THE SILK GAZETTE
            </p>
            <p className="font-serif-italic mt-1 text-xl text-[#FFF8EF] sm:text-2xl">
              Receive private invitations to preview new handloom arrivals.
            </p>
            <form onSubmit={handleSubscribe} className="mt-4 flex max-w-lg items-center gap-2">
              <input
                type="email"
                required
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="Enter your email address"
                className="flex-1 rounded-full border border-[#D6A64B]/50 bg-[#57131B] px-5 py-3 text-sm text-[#FFF8EF] placeholder-[#E8D8C3]/65 focus:border-[#D6A64B] focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Subscribe"
                className="btn-luxury-gold flex h-11 w-11 shrink-0 items-center justify-center rounded-full"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>

        {/* Middle Row: 4 Navigation Columns */}
        <div className="grid grid-cols-2 gap-8 py-12 md:grid-cols-4">
          <div>
            <h4 className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#D6A64B]">
              SHOPPING CATEGORIES
            </h4>
            <ul className="mt-4 space-y-2.5 text-xs text-[#F5EBDD]/90">
              <li>
                <Link
                  to="/collections?category=kanchipuram-silk-sarees"
                  className="hover:text-[#D6A64B]"
                >
                  Kanchipuram Silk
                </Link>
              </li>
              <li>
                <Link to="/collections?category=banarasi-sarees" className="hover:text-[#D6A64B]">
                  Banarasi Sarees
                </Link>
              </li>
              <li>
                <Link to="/collections?category=bridal-sarees" className="hover:text-[#D6A64B]">
                  Bridal Trousseau
                </Link>
              </li>
              <li>
                <Link to="/collections?category=soft-silk-sarees" className="hover:text-[#D6A64B]">
                  Soft Silk Sarees
                </Link>
              </li>
              <li>
                <Link to="/collections?category=designer-sarees" className="hover:text-[#D6A64B]">
                  Designer Sarees
                </Link>
              </li>
              <li>
                <Link to="/collections?category=cotton-sarees" className="hover:text-[#D6A64B]">
                  Handloom Cotton
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#D6A64B]">
              ABOUT US
            </h4>
            <ul className="mt-4 space-y-2.5 text-xs text-[#F5EBDD]/90">
              <li>
                <Link to="/#about-us" className="hover:text-[#D6A64B]">
                  Our Weaver Heritage
                </Link>
              </li>
              <li>
                <Link to="/collections" className="hover:text-[#D6A64B]">
                  Silk Mark Authenticity
                </Link>
              </li>
              <li>
                <Link to="/collections?sort=latest" className="hover:text-[#D6A64B]">
                  New Arrivals
                </Link>
              </li>
              <li>
                <Link to="/wishlist" className="hover:text-[#D6A64B]">
                  Saved Wishlist
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#D6A64B]">
              CUSTOMER SUPPORT
            </h4>
            <ul className="mt-4 space-y-2.5 text-xs text-[#F5EBDD]/90">
              <li>
                <Link to="/cart" className="hover:text-[#D6A64B]">
                  Flat ₹80 Pan-India Shipping
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-[#D6A64B]">
                  7-Day Exchange &amp; Care
                </Link>
              </li>
              <li>
                <Link to="/account" className="hover:text-[#D6A64B]">
                  Customer Account
                </Link>
              </li>
              <li>
                <Link
                  to="/admin/login"
                  className="inline-flex items-center gap-1.5 text-[#D6A64B] hover:underline"
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Admin Portal
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#D6A64B]">
              CONTACT INFORMATION
            </h4>
            <ul className="mt-4 space-y-2.5 text-xs text-[#F5EBDD]/90">
              {settings?.store_address && <li>{settings.store_address}</li>}
              <li>Phone: +{settings?.store_contact_number || '91 73387 59575'}</li>
              <li>Email: {settings?.store_email || 'care@sareeverse.in'}</li>
              <li>Hours: Mon–Sat 10:00 to 19:00 IST</li>
              {whatsappUrl && (
                <li>
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="font-semibold text-[#D6A64B] hover:underline"
                  >
                    WhatsApp Saree Stylist →
                  </a>
                </li>
              )}
            </ul>
          </div>
        </div>

        {/* Bottom Row */}
        <div className="flex flex-col items-center justify-between gap-4 border-t border-[#D6A64B]/25 pt-6 text-xs text-[#F5EBDD]/80 sm:flex-row">
          <p>
            © {CURRENT_YEAR} {settings?.store_name || 'SareeVerse'}. All rights reserved.
          </p>

          <div className="flex items-center gap-3">
            <a
              href={settings?.instagram_url || 'https://instagram.com'}
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[#D6A64B]/50 text-[#FFF8EF] transition hover:border-[#D6A64B] hover:text-[#D6A64B]"
            >
              <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <rect x="2" y="2" width="20" height="20" rx="5" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
              </svg>
            </a>
            <a
              href={settings?.facebook_url || 'https://facebook.com'}
              target="_blank"
              rel="noreferrer"
              aria-label="Facebook"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[#D6A64B]/50 text-[#FFF8EF] transition hover:border-[#D6A64B] hover:text-[#D6A64B]"
            >
              <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
              </svg>
            </a>
            <a
              href={settings?.youtube_url || 'https://youtube.com'}
              target="_blank"
              rel="noreferrer"
              aria-label="YouTube"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[#D6A64B]/50 text-[#FFF8EF] transition hover:border-[#D6A64B] hover:text-[#D6A64B]"
            >
              <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <rect x="2" y="5" width="20" height="14" rx="4" />
                <polygon points="10 9 15 12 10 15 10 9" fill="currentColor" stroke="none" />
              </svg>
            </a>
          </div>

          <button
            type="button"
            onClick={scrollToTop}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#D6A64B]/50 px-4 py-1.5 text-[11px] font-bold uppercase tracking-wider text-[#FFF8EF] transition hover:border-[#D6A64B] hover:text-[#D6A64B]"
          >
            BACK TO TOP <ArrowUp className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </footer>
  );
}
