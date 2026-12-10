import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUp, Instagram, Facebook, Youtube, ShieldCheck } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useStore } from '../context/StoreContext';
import { buildWhatsAppUrl } from '../lib/format';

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
    settings?.business_whatsapp_number || '919543249696',
    `Hello ${settings?.store_name || 'SareeVerse'}! I would like to book a virtual saree styling session.`
  );

  return (
    <footer className="border-t border-[#164445] bg-[#062D2E] text-[#FBF8F1]">
      <div className="mx-auto max-w-7xl px-4 pt-14 pb-10 sm:px-6 lg:px-8">
        {/* Top Row: Brand + Silk Gazette Newsletter */}
        <div className="grid grid-cols-1 items-start gap-10 border-b border-[#164445] pb-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[#E0AC2B]/70 text-[#E0AC2B]">
                <svg viewBox="0 0 32 32" className="h-5 w-5" fill="none" aria-hidden="true">
                  <path
                    d="M16 4C11 9 7 13.5 7 19a9 9 0 0 0 18 0c0-5.5-4-10-9-15Z"
                    stroke="currentColor"
                    strokeWidth="1.6"
                  />
                </svg>
              </div>
              <div>
                <h3 className="font-heading text-xl font-bold tracking-[0.14em] text-[#E0AC2B] uppercase">
                  {settings?.store_name || 'SareeVerse'}
                </h3>
                <p className="font-serif-italic text-xs text-[#FBF8F1]/80">
                  “{settings?.tagline || 'Every Saree, A New Story.'}”
                </p>
              </div>
            </div>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#D4DFDD]/85">
              Preserving sacred Indian handloom lineages. Direct patron-to-artisan bridge for
              Kanchipuram, Banarasi, and Patan master weavers.
            </p>
          </div>

          <div className="lg:col-span-7">
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#E0AC2B]">
              THE SILK GAZETTE
            </p>
            <p className="font-serif-italic mt-1 text-xl text-[#FBF8F1] sm:text-2xl">
              Receive private invitations to preview limited edition handloom drops.
            </p>
            <form onSubmit={handleSubscribe} className="mt-4 flex max-w-lg items-center gap-2">
              <input
                type="email"
                required
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="Enter your email address"
                className="flex-1 rounded-full border border-[#1E5456] bg-[#041F20] px-5 py-3 text-sm text-[#FBF8F1] placeholder-[#89A5A3] focus:border-[#E0AC2B] focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Subscribe"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#E0AC2B] text-[#041F20] transition hover:bg-[#ECC04A]"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>

        {/* Middle Row: 4 Navigation Columns */}
        <div className="grid grid-cols-2 gap-8 py-12 md:grid-cols-4">
          <div>
            <h4 className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#E0AC2B]">
              SHOP
            </h4>
            <ul className="mt-4 space-y-2.5 text-xs text-[#D4DFDD]/90">
              <li>
                <Link to="/collections?category=banarasi-sarees" className="hover:text-[#E0AC2B]">
                  Banarasi Heirlooms
                </Link>
              </li>
              <li>
                <Link
                  to="/collections?category=kanchipuram-silk-sarees"
                  className="hover:text-[#E0AC2B]"
                >
                  Kanjivaram Icons
                </Link>
              </li>
              <li>
                <Link to="/collections?category=bridal-sarees" className="hover:text-[#E0AC2B]">
                  Bridal Trousseau
                </Link>
              </li>
              <li>
                <Link to="/collections?category=soft-silk-sarees" className="hover:text-[#E0AC2B]">
                  Pure Soft Silks
                </Link>
              </li>
              <li>
                <Link to="/collections?sort=latest" className="hover:text-[#E0AC2B]">
                  All New Drops
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#E0AC2B]">
              EDITIONS
            </h4>
            <ul className="mt-4 space-y-2.5 text-xs text-[#D4DFDD]/90">
              <li>
                <Link to="/collections?category=wedding-collection" className="hover:text-[#E0AC2B]">
                  Wedding Edit
                </Link>
              </li>
              <li>
                <Link to="/collections?category=fancy-sarees" className="hover:text-[#E0AC2B]">
                  Festive Splendour
                </Link>
              </li>
              <li>
                <Link to="/collections?category=cotton-sarees" className="hover:text-[#E0AC2B]">
                  Handloom Cottons
                </Link>
              </li>
              <li>
                <Link to="/collections?category=designer-sarees" className="hover:text-[#E0AC2B]">
                  Designer Couture
                </Link>
              </li>
              <li>
                <Link to="/collections?category=daily-wear-sarees" className="hover:text-[#E0AC2B]">
                  Daily Grace
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#E0AC2B]">
              CARE & ETHOS
            </h4>
            <ul className="mt-4 space-y-2.5 text-xs text-[#D4DFDD]/90">
              <li>
                <Link to="/collections" className="hover:text-[#E0AC2B]">
                  Silk Mark Certification
                </Link>
              </li>
              <li>
                <Link to="/collections" className="hover:text-[#E0AC2B]">
                  Tested Zari Purity
                </Link>
              </li>
              <li>
                <Link to="/cart" className="hover:text-[#E0AC2B]">
                  Flat ₹80 Pan-India Shipping
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-[#E0AC2B]">
                  Direct Weaver Patronage
                </Link>
              </li>
              <li>
                <Link
                  to="/admin/login"
                  className="inline-flex items-center gap-1.5 text-[#E0AC2B] hover:underline"
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Admin Console
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#E0AC2B]">
              CONCIERGE
            </h4>
            <ul className="mt-4 space-y-2.5 text-xs text-[#D4DFDD]/90">
              {settings?.store_address && <li>{settings.store_address}</li>}
              <li>Phone: +{settings?.store_contact_number || '91 95432 49696'}</li>
              <li>Email: {settings?.store_email || 'care@sareeverse.in'}</li>
              <li>Hours: Mon–Sat 10:00 to 19:00 IST</li>
              {whatsappUrl && (
                <li>
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="font-semibold text-[#E0AC2B] hover:underline"
                  >
                    Virtual Styling Available →
                  </a>
                </li>
              )}
            </ul>
          </div>
        </div>

        {/* Giant Bold Wordmark */}
        <div className="my-4 overflow-hidden border-y border-[#164445] py-6 text-center">
          <p className="font-heading select-none text-[14vw] font-bold leading-none tracking-tight text-[#E0AC2B] uppercase sm:text-[11vw] lg:text-[118px]">
            {settings?.store_name || 'SAREEVERSE'}
          </p>
        </div>

        {/* Bottom Row */}
        <div className="mt-6 flex flex-col items-center justify-between gap-4 text-xs text-[#9BB0AE] sm:flex-row">
          <p>
            © {new Date().getFullYear()} {settings?.store_name || 'SareeVerse'} Atelier. All
            rights reserved.
          </p>

          <div className="flex items-center gap-3">
            <a
              href={settings?.instagram_url || 'https://instagram.com'}
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[#1E5456] text-[#FBF8F1] transition hover:border-[#E0AC2B] hover:text-[#E0AC2B]"
            >
              <Instagram className="h-3.5 w-3.5" />
            </a>
            <a
              href={settings?.facebook_url || 'https://facebook.com'}
              target="_blank"
              rel="noreferrer"
              aria-label="Facebook"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[#1E5456] text-[#FBF8F1] transition hover:border-[#E0AC2B] hover:text-[#E0AC2B]"
            >
              <Facebook className="h-3.5 w-3.5" />
            </a>
            <a
              href={settings?.youtube_url || 'https://youtube.com'}
              target="_blank"
              rel="noreferrer"
              aria-label="YouTube"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[#1E5456] text-[#FBF8F1] transition hover:border-[#E0AC2B] hover:text-[#E0AC2B]"
            >
              <Youtube className="h-3.5 w-3.5" />
            </a>
          </div>

          <button
            type="button"
            onClick={scrollToTop}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#1E5456] px-4 py-1.5 text-[11px] font-bold uppercase tracking-wider text-[#FBF8F1] transition hover:border-[#E0AC2B] hover:text-[#E0AC2B]"
          >
            BACK TO TOP <ArrowUp className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </footer>
  );
}
