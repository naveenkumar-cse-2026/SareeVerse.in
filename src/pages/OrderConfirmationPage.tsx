import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, Loader2, RefreshCw, ShoppingBag } from 'lucide-react';
import { FIXED_COURIER_CHARGE, formatINR } from '../lib/format';
import type { WhatsAppNotificationStatus } from '../types/database';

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
  status: string;
  customerName: string;
  whatsappNumber: string;
  deliveryAddress: string;
  city: string;
  state: string;
  orderedItems: OrderedItemSummary[];
  whatsappStatus: WhatsAppNotificationStatus;
  storeStatus: 'PENDING' | 'SENT' | 'FAILED';
  whatsappError?: string | null;
}

export function OrderConfirmationPage() {
  const location = useLocation();
  const initialState = location.state as ConfirmationState | null;

  const [waStatus, setWaStatus] = useState<WhatsAppNotificationStatus>(
    initialState?.whatsappStatus ?? 'PENDING'
  );
  const [waError, setWaError] = useState<string | null>(initialState?.whatsappError ?? null);
  const [retrying, setRetrying] = useState(false);

  if (!initialState) {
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

  const resolvedCourier = initialState.courierCharges ?? FIXED_COURIER_CHARGE;
  const resolvedTotal = initialState.grandTotal ?? initialState.subtotal + resolvedCourier;

  const handleRetryNotification = async () => {
    if (retrying) return;
    setRetrying(true);
    setWaError(null);
    try {
      const res = await fetch('/api/send-whatsapp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId: initialState.orderId,
          orderNumber: initialState.orderNumber,
          customerName: initialState.customerName,
          whatsappNumber: initialState.whatsappNumber,
          deliveryAddress: initialState.deliveryAddress,
          city: initialState.city,
          state: initialState.state,
          items: initialState.orderedItems,
          subtotal: initialState.subtotal,
          courierCharges: resolvedCourier,
          grandTotal: resolvedTotal,
          isRetry: true,
        }),
      });
      const data = (await res.json()) as {
        customerStatus?: WhatsAppNotificationStatus;
        error?: string | null;
      };
      setWaStatus(data.customerStatus ?? 'FAILED');
      setWaError(data.error ?? null);
    } catch {
      setWaStatus('FAILED');
      setWaError('Network error while retrying WhatsApp notification.');
    } finally {
      setRetrying(false);
    }
  };

  const isSentOrDelivered = waStatus === 'SENT' || waStatus === 'DELIVERED';

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-12">
      <div className="rounded-3xl border border-[#C89B3C]/60 bg-[#FDFBF7] p-6 text-center shadow-lg sm:p-10">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
          <CheckCircle2 className="h-9 w-9" />
        </div>

        <h1 className="font-display mt-4 text-3xl font-bold text-[#5B0E1D] sm:text-4xl">
          ORDER CONFIRMED!
        </h1>
        <p className="mt-2 text-sm font-medium text-[#2A181B]">Thank you for your order.</p>

        {/* Order & WhatsApp Status Badges */}
        <div className="mt-4 flex flex-wrap justify-center gap-2 text-xs">
          <span className="rounded-full bg-emerald-100 px-3 py-1 font-semibold text-emerald-800">
            Order Status: {initialState.status || 'Confirmed'}
          </span>
          <span
            className={`rounded-full px-3 py-1 font-semibold ${
              isSentOrDelivered
                ? 'bg-emerald-100 text-emerald-800'
                : waStatus === 'FAILED'
                ? 'bg-amber-100 text-amber-900'
                : 'bg-[#F3ECE0] text-[#5B0E1D]'
            }`}
          >
            WhatsApp Notification: {waStatus}
          </span>
        </div>

        {/* Complete Order Summary */}
        <div className="mx-auto mt-6 max-w-lg rounded-2xl border border-[#E7DCC9] bg-white p-5 text-left text-sm">
          <div className="grid grid-cols-1 gap-2 border-b border-[#F3ECE0] pb-4 text-xs text-[#4A2E33] sm:grid-cols-2">
            <div>
              <span className="block font-bold uppercase tracking-wider text-[#A57C24]">
                Order ID
              </span>
              <span className="font-mono font-bold text-[#5B0E1D]">
                {initialState.orderNumber}
              </span>
            </div>
            <div>
              <span className="block font-bold uppercase tracking-wider text-[#A57C24]">
                Customer
              </span>
              <span className="font-semibold text-[#1A1C1D]">{initialState.customerName}</span>
            </div>
            <div>
              <span className="block font-bold uppercase tracking-wider text-[#A57C24]">
                WhatsApp Number
              </span>
              <span>{initialState.whatsappNumber}</span>
            </div>
            <div>
              <span className="block font-bold uppercase tracking-wider text-[#A57C24]">
                City &amp; State
              </span>
              <span>
                {initialState.city}, {initialState.state}
              </span>
            </div>
            <div className="sm:col-span-2">
              <span className="block font-bold uppercase tracking-wider text-[#A57C24]">
                Delivery Address
              </span>
              <span>{initialState.deliveryAddress}</span>
            </div>
          </div>

          <div className="my-4 space-y-2 border-b border-[#F3ECE0] pb-4">
            <p className="text-xs font-bold uppercase tracking-wider text-[#A57C24]">
              Ordered Products
            </p>
            {initialState.orderedItems.map((item, i) => (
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
            <span className="font-semibold">{formatINR(initialState.subtotal)}</span>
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

        {/* Honest WhatsApp Status Feedback & Retry Option */}
        <div className="mx-auto mt-5 max-w-lg">
          {isSentOrDelivered ? (
            <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-900">
              {waStatus === 'DELIVERED'
                ? 'Your WhatsApp order confirmation has been delivered.'
                : 'Your WhatsApp order confirmation has been sent via SareeVerse WhatsApp.'}
            </p>
          ) : (
            <div className="space-y-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-left text-xs text-amber-900">
              <div className="flex items-start gap-2">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                <div>
                  <p className="font-bold">
                    Order saved in database, but automatic WhatsApp notification is {waStatus}.
                  </p>
                  {waError && <p className="mt-1 text-[11px] opacity-90">{waError}</p>}
                </div>
              </div>
              <button
                type="button"
                disabled={retrying}
                onClick={handleRetryNotification}
                className="inline-flex items-center gap-2 rounded-lg bg-[#5B0E1D] px-4 py-2 text-xs font-bold text-[#FAF6EE] transition hover:bg-[#7A1428] disabled:opacity-60"
              >
                {retrying ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <RefreshCw className="h-3.5 w-3.5" />
                )}
                Retry Notification
              </button>
            </div>
          )}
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
