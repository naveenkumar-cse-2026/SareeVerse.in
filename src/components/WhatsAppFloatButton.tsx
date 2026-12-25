import { MessageCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { buildWhatsAppUrl } from '../lib/format';

export function WhatsAppFloatButton() {
  const { settings } = useStore();
  const navigate = useNavigate();

  const url = buildWhatsAppUrl(
    settings?.business_whatsapp_number ?? '',
    `Hello ${settings?.store_name || 'SareeVerse'}! I would like assistance choosing a saree.`
  );

  if (url) {
    return (
      <a
        href={url}
        target="_blank"
        rel="noreferrer"
        aria-label="Chat on WhatsApp"
        className="fixed bottom-5 left-5 z-30 hidden items-center gap-2 rounded-full border border-[#C89B3C]/60 bg-[#1B7A43] px-4 py-3 text-sm font-semibold text-white shadow-xl transition hover:scale-105 hover:bg-[#156336] sm:flex"
      >
        <MessageCircle className="h-5 w-5" />
        <span className="hidden sm:inline">WhatsApp Concierge</span>
      </a>
    );
  }

  return (
    <button
      type="button"
      onClick={() => navigate('/contact')}
      aria-label="Contact SareeVerse"
      className="fixed bottom-5 left-5 z-30 hidden items-center gap-2 rounded-full border border-[#D6A64B]/60 bg-[#701C25] px-4 py-3 text-sm font-semibold text-[#FFF8EF] shadow-xl transition hover:scale-105 hover:bg-[#57131B] sm:flex"
    >
      <MessageCircle className="h-5 w-5 text-[#E6C26E]" />
      <span className="hidden sm:inline">Concierge</span>
    </button>
  );
}
