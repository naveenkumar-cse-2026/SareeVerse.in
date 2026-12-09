import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone, ShieldCheck } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export function Footer() {
  const { settings } = useStore();

  return (
    <footer className="border-t border-[#C89B3C]/40 bg-[#380711] text-[#FAF6EE]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div>
            <h3 className="font-display text-2xl font-bold text-[#E6C26E]">
              {settings?.store_name || 'SareeVerse'}
            </h3>
            <p className="mt-1 text-xs uppercase tracking-[0.2em] text-[#DFB963]/80">
              {settings?.tagline || 'Every Saree, A New Story.'}
            </p>
            <p className="mt-4 text-sm leading-relaxed text-[#E7DCC9]/85">
              Celebrating India’s timeless handloom heritage with authenticated Kanchipuram silks,
              Banarasi brocades, and contemporary artisanal weaves.
            </p>
          </div>

          {/* Collections */}
          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-[#E6C26E]">
              Collections
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-[#E7DCC9]/90">
              <li>
                <Link to="/collections?category=kanchipuram-silk-sarees" className="hover:text-[#E6C26E]">
                  Kanchipuram Silk Sarees
                </Link>
              </li>
              <li>
                <Link to="/collections?category=banarasi-sarees" className="hover:text-[#E6C26E]">
                  Banarasi Sarees
                </Link>
              </li>
              <li>
                <Link to="/collections?category=bridal-sarees" className="hover:text-[#E6C26E]">
                  Bridal Trousseau
                </Link>
              </li>
              <li>
                <Link to="/collections?category=cotton-sarees" className="hover:text-[#E6C26E]">
                  Handloom Cotton Sarees
                </Link>
              </li>
              <li>
                <Link to="/collections?category=designer-sarees" className="hover:text-[#E6C26E]">
                  Designer & Fancy Sarees
                </Link>
              </li>
            </ul>
          </div>

          {/* Policies & Help */}
          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-[#E6C26E]">
              Customer Care & Policies
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-[#E7DCC9]/90">
              <li>
                <Link to="/collections" className="hover:text-[#E6C26E]">
                  Silk Mark Authenticity Guarantee
                </Link>
              </li>
              <li>
                <Link to="/cart" className="hover:text-[#E6C26E]">
                  Insured Pan-India Shipping
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-[#E6C26E]">
                  7-Day Exchange & Care Guide
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-[#E6C26E]">
                  Bridal Styling Assistance
                </Link>
              </li>
              <li>
                <Link
                  to="/admin/login"
                  className="inline-flex items-center gap-1 text-[#DFB963]/80 hover:text-[#E6C26E]"
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Store Admin Portal
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-[#E6C26E]">
              Boutique Contact
            </h4>
            <ul className="mt-4 space-y-3 text-sm text-[#E7DCC9]/90">
              {settings?.store_address && (
                <li className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#C89B3C]" />
                  <span>{settings.store_address}</span>
                </li>
              )}
              {settings?.store_contact_number && (
                <li className="flex items-center gap-2.5">
                  <Phone className="h-4 w-4 shrink-0 text-[#C89B3C]" />
                  <span>{settings.store_contact_number}</span>
                </li>
              )}
              {settings?.store_email && (
                <li className="flex items-center gap-2.5">
                  <Mail className="h-4 w-4 shrink-0 text-[#C89B3C]" />
                  <span>{settings.store_email}</span>
                </li>
              )}
            </ul>

            <div className="mt-5 flex flex-wrap gap-3 text-xs">
              {settings?.instagram_url && (
                <a
                  href={settings.instagram_url}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-full border border-[#C89B3C]/40 px-3 py-1 text-[#E6C26E] transition hover:bg-[#5B0E1D]"
                >
                  Instagram
                </a>
              )}
              {settings?.facebook_url && (
                <a
                  href={settings.facebook_url}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-full border border-[#C89B3C]/40 px-3 py-1 text-[#E6C26E] transition hover:bg-[#5B0E1D]"
                >
                  Facebook
                </a>
              )}
              {settings?.youtube_url && (
                <a
                  href={settings.youtube_url}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-full border border-[#C89B3C]/40 px-3 py-1 text-[#E6C26E] transition hover:bg-[#5B0E1D]"
                >
                  YouTube
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="ornate-border my-8 opacity-60" />

        <div className="flex flex-col items-center justify-between gap-3 text-xs text-[#E7DCC9]/70 sm:flex-row">
          <p>© {new Date().getFullYear()} {settings?.store_name || 'SareeVerse'}. All rights reserved.</p>
          <p>Crafted for Indian Handloom & Luxury Bridal Sarees</p>
        </div>
      </div>
    </footer>
  );
}
