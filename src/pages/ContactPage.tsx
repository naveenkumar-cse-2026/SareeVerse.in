import { Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { buildWhatsAppUrl } from '../lib/format';

export function ContactPage() {
  const { settings } = useStore();
  const whatsappUrl = buildWhatsAppUrl(
    settings?.business_whatsapp_number ?? '',
    `Hello ${settings?.store_name || 'SareeVerse'}! I have an enquiry about a saree.`
  );

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A57C24]">
          Boutique Concierge
        </p>
        <h1 className="font-display mt-1 text-4xl font-bold text-[#5B0E1D]">Contact SareeVerse</h1>
        <p className="mx-auto mt-3 max-w-xl text-sm text-[#6E5358]">
          Need bridal trousseau styling, custom weave enquiries, or order updates? Connect with
          our saree specialists directly.
        </p>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="rounded-3xl border border-[#E7DCC9] bg-[#FDFBF7] p-8 shadow-sm">
          <h2 className="font-display text-2xl font-bold text-[#5B0E1D]">Flagship Boutique</h2>
          <div className="mt-6 space-y-4 text-sm text-[#4A2E33]">
            {settings?.store_address && (
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#A57C24]" />
                <span>{settings.store_address}</span>
              </div>
            )}
            {settings?.store_contact_number && (
              <div className="flex items-center gap-3">
                <Phone className="h-5 w-5 shrink-0 text-[#A57C24]" />
                <span>{settings.store_contact_number}</span>
              </div>
            )}
            {settings?.store_email && (
              <div className="flex items-center gap-3">
                <Mail className="h-5 w-5 shrink-0 text-[#A57C24]" />
                <span>{settings.store_email}</span>
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-3xl border border-[#C89B3C]/50 bg-gradient-to-br from-[#5B0E1D] to-[#380711] p-8 text-[#FAF6EE] shadow-md">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#E6C26E]">
              WhatsApp Saree Stylist
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#E7DCC9]">
              Request close-up daylight videos of any Kanchipuram or Banarasi saree, check blouse
              measurements, or confirm your order directly on WhatsApp.
            </p>
          </div>

          <div className="mt-8">
            {whatsappUrl ? (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#1B7A43] px-6 py-3.5 text-sm font-bold text-white shadow-lg transition hover:bg-[#156336]"
              >
                <MessageCircle className="h-5 w-5" />
                Chat on WhatsApp Now
              </a>
            ) : (
              <div className="rounded-xl border border-[#C89B3C]/40 bg-[#380711]/70 p-4 text-xs text-[#E7DCC9]">
                Business WhatsApp number is not configured yet. Store owner can set it in{' '}
                <strong className="text-[#E6C26E]">Admin → Settings</strong>.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
