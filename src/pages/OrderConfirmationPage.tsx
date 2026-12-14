import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Check, CheckCircle2, Copy, Loader2, MessageCircle, ShoppingBag } from 'lucide-react';
import { FIXED_COURIER_CHARGE, formatINR } from '../lib/format';
import { supabase } from '../lib/supabase';
import type { OrderStatus } from '../types/database';

interface OrderedItemSummary {
  name: string;
  product_code: string;
  colour: string;
  quantity: number;
  line_total: number;
}

interface ConfirmationState {
  orderId: string;
  orderNumber: string;
  subtotal: number;
  courierCharges: number | null;
  grandTotal: number | null;
  status: OrderStatus;
  customerName: string;
  deliveryAddress: string;
  city: string;
  state: string;
  orderedItems: OrderedItemSummary[];
  whatsappUrl: string | null;
  whatsappMessage: string;
  popupOpened: boolean;
}

export function OrderConfirmationPage() {
  const location = useLocation();
  const state = location.state as ConfirmationState | null;

  const [orderStatus, setOrderStatus] = useState<OrderStatus>(
    state?.status ?? 'WHATSAPP_PENDING'
  );
  const [markingSent, setMarkingSent] = useState(false);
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

  const handleMarkSent = async () => {
    if (markingSent || orderStatus === 'CUSTOMER_SENT') return;
    setMarkingSent(true);
    try {
      const { data } = await supabase.rpc('mark_order_customer_sent', {
        p_order_id: state.orderId,
        p_order_number: state.orderNumber,
      });
      const res = data as { status?: OrderStatus } | null;
      setOrderStatus(res?.status || 'CUSTOMER_SENT');
    } catch {
      setOrderStatus('CUSTOMER_SENT');
    } finally {
      setMarkingSent(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-12">
      <div className="rounded-3xl border border-[#C89B3C]/60 bg-[#FDFBF7] p-6 text-center shadow-lg sm:p-10">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
          <CheckCircle2 className="h-9 w-9" />
        </div>

        <h1 className="font-display mt-4 text-3xl font-bold text-[#5B0E1D] sm:text-4xl">
          ORDER PREPARED!
        </h1>
        <p className="mx-auto mt-2 max-w-lg text-sm font-medium text-[#2A181B]">
          {orderStatus === 'CUSTOMER_SENT'
            ? 'Thank you! Your order has been marked as sent to SareeVerse. Our team will confirm your order shortly.'
            : 'Your order has been prepared successfully. Please press SEND in WhatsApp to share your order with SareeVerse.'}
        </p>

        {/* Status Badge */}
        <div className="mt-4 flex flex-wrap justify-center gap-2 text-xs">
          <span
            className={`rounded-full px-3.5 py-1 font-semibold ${
              orderStatus === 'CUSTOMER_SENT' || orderStatus === 'STORE_CONFIRMED'
                ? 'bg-emerald-100 text-emerald-800'
                : 'bg-amber-100 text-amber-900'
            }`}
          >
            Status: {orderStatus}
          </span>
        </div>

        {/* Complete Order Summary */}
        <div className="mx-auto mt-6 max-w-lg rounded-2xl border border-[#E7DCC9] bg-white p-5 text-left text-sm">
          <div className="grid grid-cols-1 gap-2 border-b border-[#F3ECE0] pb-4 text-xs text-[#4A2E33] sm:grid-cols-2">
            <div>
              <span className="block font-bold uppercase tracking-wider text-[#A57C24]">
                Order ID
              </span>
              <span className="font-mono font-bold text-[#5B0E1D]">{state.orderNumber}</span>
            </div>
            <div>
              <span className="block font-bold uppercase tracking-wider text-[#A57C24]">
                Customer
              </span>
              <span className="font-semibold text-[#1A1C1D]">{state.customerName}</span>
            </div>
            <div className="sm:col-span-2">
              <span className="block font-bold uppercase tracking-wider text-[#A57C24]">
                Delivery Address
              </span>
              <span>
                {state.deliveryAddress}, {state.city}, {state.state}
              </span>
            </div>
          </div>

          <div className="my-4 space-y-2 border-b border-[#F3ECE0] pb-4">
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

          <div className="flex justify-between text-[#4A2E33]">
            <span>Product Subtotal</span>
            <span className="font-semibold">{formatINR(state.subtotal)}</span>
          </div>
          <div className="mt-2 flex justify-between text-[#4A2E33]">
            <span>Courier Charges</span>
            <span className="font-semibold">{formatINR(resolvedCourier)}</span>
          </div>
          <div className="ornate-border my-3 opacity-40" />
          <div className="flex justify-between text-base font-bold text-[#5B0E1D]">
            <span>Total Amount</span>
            <span>{formatINR(resolvedTotal)}</span>
          </div>
        </div>

        {/* Direct Store WhatsApp Actions */}
        <div className="mt-6 flex flex-col items-center gap-3">
          {state.whatsappUrl && (
            <a
              href={state.whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex w-full max-w-md items-center justify-center gap-2 rounded-xl bg-[#1B7A43] px-6 py-4 text-sm font-bold uppercase tracking-wider text-white shadow-md transition hover:bg-[#156336]"
            >
              <MessageCircle className="h-5 w-5" />
              {state.popupOpened ? 'Open Store WhatsApp Again' : 'Open WhatsApp to Send Order'}
            </a>
          )}

          {orderStatus === 'WHATSAPP_PENDING' && (
            <button
              type="button"
              disabled={markingSent}
              onClick={handleMarkSent}
              className="inline-flex w-full max-w-md items-center justify-center gap-2 rounded-xl border border-[#5B0E1D]/30 bg-white px-6 py-3 text-xs font-bold uppercase tracking-wider text-[#5B0E1D] transition hover:bg-[#F3ECE0] disabled:opacity-60"
            >
              {markingSent ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <CheckCircle2 className="h-4 w-4 text-emerald-700" />
              )}
              I have sent my order on WhatsApp
            </button>
          )}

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
