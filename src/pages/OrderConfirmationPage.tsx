import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Check, CheckCircle2, Copy, MessageCircle, ShoppingBag } from 'lucide-react';
import { formatINR } from '../lib/format';

interface ConfirmationState {
  orderNumber: string;
  subtotal: number;
  courierCharges: number | null;
  courierConfirmed: boolean;
  grandTotal: number | null;
  status: string;
  paymentStatus: string;
  whatsappUrl: string | null;
  whatsappMessage: string;
  popupOpened: boolean;
  customerName: string;
}

export function OrderConfirmationPage() {
  const location = useLocation();
  const state = location.state as ConfirmationState | null;
  const [copied, setCopied] = useState(false);

  if (!state) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <h1 className="font-display text-3xl font-bold text-[#5B0E1D]">No Recent Order</h1>
        <p className="mt-2 text-sm text-[#6E5358]">
          Start shopping to place your SareeVerse order.
        </p>
        <Link
          to="/collections"
          className="mt-6 inline-block rounded-full bg-[#5B0E1D] px-6 py-3 text-sm font-semibold text-[#FAF6EE]"
        >
          Explore Collections
        </Link>
      </div>
    );
  }

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(state.whatsappMessage);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback ignored
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <div className="rounded-3xl border border-[#C89B3C]/60 bg-[#FDFBF7] p-8 text-center shadow-lg sm:p-10">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
          <CheckCircle2 className="h-9 w-9" />
        </div>

        <p className="mt-4 text-xs font-semibold uppercase tracking-[0.2em] text-[#A57C24]">
          Order Recorded Successfully
        </p>
        <h1 className="font-display mt-1 text-3xl font-bold text-[#5B0E1D] sm:text-4xl">
          Thank You, {state.customerName}!
        </h1>
        <p className="mt-2 text-sm text-[#6E5358]">
          Your Order ID is{' '}
          <span className="rounded-md bg-[#F3ECE0] px-2.5 py-1 font-mono font-bold text-[#5B0E1D]">
            {state.orderNumber}
          </span>
        </p>

        {/* Status Badges */}
        <div className="mt-4 flex flex-wrap justify-center gap-2 text-xs">
          <span className="rounded-full bg-amber-100 px-3 py-1 font-semibold text-amber-900">
            Order Status: {state.status || 'Awaiting Shipping Charge'}
          </span>
          <span className="rounded-full bg-[#F3ECE0] px-3 py-1 font-semibold text-[#5B0E1D]">
            Payment: {state.paymentStatus || 'Awaiting Confirmation'}
          </span>
        </div>

        {/* Totals */}
        <div className="mx-auto mt-6 max-w-md rounded-2xl border border-[#E7DCC9] bg-white p-5 text-left text-sm">
          <div className="flex justify-between text-[#4A2E33]">
            <span>Product Subtotal</span>
            <span className="font-bold text-[#5B0E1D]">{formatINR(state.subtotal)}</span>
          </div>
          <div className="mt-2 flex justify-between text-[#4A2E33]">
            <span>Courier Charges</span>
            <span className="text-right text-xs font-semibold text-[#A57C24]">
              {state.courierConfirmed && state.courierCharges !== null
                ? formatINR(state.courierCharges)
                : 'Courier charges will be confirmed by our team.'}
            </span>
          </div>
          <div className="ornate-border my-3 opacity-40" />
          <div className="flex justify-between text-sm font-bold text-[#5B0E1D]">
            <span>Final Total</span>
            <span>
              {state.courierConfirmed && state.grandTotal !== null
                ? formatINR(state.grandTotal)
                : 'Pending shipping confirmation'}
            </span>
          </div>
          <p className="mt-3 rounded-xl bg-[#FAF6EE] px-3 py-2 text-xs text-[#5B0E1D]">
            Payment details will be confirmed by our SareeVerse team through WhatsApp.
          </p>
        </div>

        {/* WhatsApp Action */}
        <div className="mt-8 space-y-3">
          {state.whatsappUrl ? (
            <>
              <p className="text-xs text-[#6E5358]">
                {state.popupOpened
                  ? 'WhatsApp was opened with your pre-filled order message. Please press Send in WhatsApp to receive your courier charge and payment details.'
                  : 'Click the button below to open WhatsApp with your pre-filled order message and press Send.'}
              </p>
              <a
                href={state.whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex w-full max-w-md items-center justify-center gap-2 rounded-xl bg-[#1B7A43] px-6 py-4 text-sm font-bold uppercase tracking-wider text-white shadow-md transition hover:bg-[#156336]"
              >
                <MessageCircle className="h-5 w-5" />
                Send Order on WhatsApp
              </a>
            </>
          ) : (
            <div className="mx-auto max-w-md rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
              Your order <strong>{state.orderNumber}</strong> has been saved in the database. You
              can copy the order summary below.
            </div>
          )}

          <div>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-2 rounded-full border border-[#E7DCC9] bg-white px-5 py-2 text-xs font-semibold text-[#5B0E1D] transition hover:border-[#C89B3C]"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-700" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Order Message Copied!' : 'Copy Order Message (Fallback)'}
            </button>
          </div>
        </div>

        <div className="mt-8 border-t border-[#E7DCC9] pt-6">
          <Link
            to="/collections"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#5B0E1D] hover:text-[#A57C24]"
          >
            <ShoppingBag className="h-4 w-4" /> Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
