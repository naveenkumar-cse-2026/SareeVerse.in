import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Check, CheckCircle2, Copy, MessageCircle, ShoppingBag } from 'lucide-react';
import { FIXED_COURIER_CHARGE, formatINR } from '../lib/format';

interface OrderedItemSummary {
  name: string;
  product_code: string;
  colour: string;
  quantity: number;
  line_total: number;
}

interface ConfirmationState {
  orderNumber: string;
  subtotal: number;
  courierCharges: number | null;
  grandTotal: number | null;
  status: string;
  whatsappUrl: string | null;
  whatsappMessage: string;
  popupOpened: boolean;
  customerName: string;
  deliveryAddress?: string;
  orderedItems?: OrderedItemSummary[];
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
          CONTINUE SHOPPING
        </Link>
      </div>
    );
  }

  const resolvedCourier = state.courierCharges ?? FIXED_COURIER_CHARGE;
  const resolvedTotal = state.grandTotal ?? state.subtotal + resolvedCourier;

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
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-12">
      <div className="rounded-3xl border border-[#C89B3C]/60 bg-[#FDFBF7] p-6 text-center shadow-lg sm:p-10">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
          <CheckCircle2 className="h-9 w-9" />
        </div>

        <h1 className="font-display mt-4 text-3xl font-bold text-[#5B0E1D] sm:text-4xl">
          🎉 ORDER CONFIRMED!
        </h1>
        <p className="mt-2 text-sm font-medium text-[#2A181B]">
          Your order has been successfully placed with SareeVerse.
        </p>
        <p className="mt-1 text-xs text-[#6E5358]">
          Customer: <strong className="text-[#5B0E1D]">{state.customerName}</strong> • Order ID:{' '}
          <span className="rounded-md bg-[#F3ECE0] px-2 py-0.5 font-mono font-bold text-[#5B0E1D]">
            {state.orderNumber}
          </span>
        </p>

        <div className="mt-4 flex flex-wrap justify-center gap-2 text-xs">
          <span className="rounded-full bg-emerald-100 px-3 py-1 font-semibold text-emerald-800">
            Order status: {state.status || 'Confirmed'}
          </span>
        </div>

        {/* Ordered Items & Totals */}
        <div className="mx-auto mt-6 max-w-lg rounded-2xl border border-[#E7DCC9] bg-white p-5 text-left text-sm">
          {state.orderedItems && state.orderedItems.length > 0 && (
            <div className="mb-4 space-y-2 border-b border-[#F3ECE0] pb-4">
              <p className="text-xs font-bold uppercase tracking-wider text-[#A57C24]">
                Ordered Products
              </p>
              {state.orderedItems.map((item, i) => (
                <div key={`${item.product_code}-${i}`} className="flex justify-between gap-2 text-xs">
                  <span className="text-[#2A181B]">
                    {item.name} ({item.colour}) × {item.quantity}
                  </span>
                  <span className="shrink-0 font-semibold text-[#5B0E1D]">
                    {formatINR(item.line_total)}
                  </span>
                </div>
              ))}
            </div>
          )}

          {state.deliveryAddress && (
            <div className="mb-4 border-b border-[#F3ECE0] pb-3 text-xs text-[#4A2E33]">
              <p className="font-bold uppercase tracking-wider text-[#A57C24]">Delivery Address</p>
              <p className="mt-1">{state.deliveryAddress}</p>
            </div>
          )}

          <div className="flex justify-between text-[#4A2E33]">
            <span>Product Subtotal</span>
            <span className="font-semibold">{formatINR(state.subtotal)}</span>
          </div>
          <div className="mt-2 flex justify-between text-[#4A2E33]">
            <span>Courier Charge</span>
            <span className="font-semibold">{formatINR(resolvedCourier)}</span>
          </div>
          <div className="ornate-border my-3 opacity-40" />
          <div className="flex justify-between text-base font-bold text-[#5B0E1D]">
            <span>Total Amount</span>
            <span>{formatINR(resolvedTotal)}</span>
          </div>
        </div>

        <p className="mt-5 text-xs font-medium text-[#5B0E1D]">
          Your order details have been shared with our WhatsApp team.
        </p>

        {/* WhatsApp Action */}
        <div className="mt-5 space-y-3">
          {state.whatsappUrl && (
            <a
              href={state.whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex w-full max-w-md items-center justify-center gap-2 rounded-xl bg-[#1B7A43] px-6 py-3.5 text-sm font-bold uppercase tracking-wider text-white shadow-md transition hover:bg-[#156336]"
            >
              <MessageCircle className="h-5 w-5" />
              {state.popupOpened ? 'Open WhatsApp Again' : 'Send Order on WhatsApp'}
            </a>
          )}

          <div>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-2 rounded-full border border-[#E7DCC9] bg-white px-5 py-2 text-xs font-semibold text-[#5B0E1D] transition hover:border-[#C89B3C]"
            >
              {copied ? (
                <Check className="h-3.5 w-3.5 text-emerald-700" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              {copied ? 'Order Message Copied!' : 'Copy Order Message'}
            </button>
          </div>
        </div>

        <div className="mt-8 border-t border-[#E7DCC9] pt-6">
          <Link
            to="/collections"
            className="btn-luxury-gold inline-flex items-center gap-2 rounded-full px-8 py-3 text-xs font-bold uppercase tracking-wider shadow-md"
          >
            <ShoppingBag className="h-4 w-4" /> CONTINUE SHOPPING
          </Link>
        </div>
      </div>
    </div>
  );
}
