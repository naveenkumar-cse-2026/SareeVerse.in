import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Loader2, Lock } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useStore } from '../context/StoreContext';
import { FIXED_COURIER_CHARGE, formatINR, getPrimaryImage } from '../lib/format';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type {
  CheckoutFormData,
  CreateOrderResult,
  WhatsAppNotificationStatus,
} from '../types/database';

function extractErrorMessage(err: unknown): string {
  if (err instanceof Error) return err.message;
  if (err && typeof err === 'object') {
    const obj = err as { message?: string; details?: string; hint?: string };
    if (obj.message) {
      return obj.details ? `${obj.message} (${obj.details})` : obj.message;
    }
  }
  return 'Unable to submit your order right now. Please try again.';
}

export function CheckoutPage() {
  const { items, subtotal, courierCharges, grandTotal, clearCart, showToast } = useCart();
  const { refreshCatalog } = useStore();
  const navigate = useNavigate();

  // Stable idempotency key per checkout session to prevent duplicate orders
  const [idempotencyKey] = useState(() =>
    typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID()
      : `sv-${Date.now()}-${Math.random()}`
  );

  const [form, setForm] = useState<CheckoutFormData>({
    full_name: '',
    whatsapp_number: '',
    delivery_address: '',
    city: '',
    state: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="font-display text-3xl font-bold text-[#5B0E1D]">Nothing to Checkout</h1>
        <p className="mt-2 text-sm text-[#6E5358]">Add sarees to your bag before checking out.</p>
        <Link
          to="/collections"
          className="mt-6 inline-block rounded-full bg-[#5B0E1D] px-6 py-3 text-sm font-semibold text-[#FAF6EE]"
        >
          Shop Sarees
        </Link>
      </div>
    );
  }

  const validate = (): string | null => {
    if (!form.full_name.trim()) return 'Please enter your Full Name.';
    const digits = form.whatsapp_number.replace(/\D/g, '');
    if (!/^\d{10,15}$/.test(digits)) {
      return 'Please enter a valid WhatsApp Number (at least 10 digits).';
    }
    if (!form.delivery_address.trim()) return 'Please enter your Complete Address.';
    if (!form.city.trim()) return 'Please enter your City.';
    if (!form.state.trim()) return 'Please enter your State.';
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setFormError(null);

    const validationMsg = validate();
    if (validationMsg) {
      setFormError(validationMsg);
      return;
    }

    if (!isSupabaseConfigured) {
      setFormError(
        'Database is not configured. Please connect Supabase in .env to place real orders.'
      );
      return;
    }

    setSubmitting(true);
    try {
      // 1. Save order in Supabase FIRST (never show confirmation unless saved)
      const { data, error } = await supabase.rpc('create_order', {
        p_customer: {
          full_name: form.full_name.trim(),
          whatsapp_number: form.whatsapp_number.trim(),
          delivery_address: form.delivery_address.trim(),
          city: form.city.trim(),
          state: form.state.trim(),
        },
        p_items: items.map((i) => ({
          product_id: i.product.id,
          quantity: i.quantity,
        })),
        p_idempotency_key: idempotencyKey,
      });

      if (error) throw error;
      const result = data as CreateOrderResult | null;
      if (!result || !result.order_number) {
        throw new Error('Order could not be confirmed by the server. Please try again.');
      }

      const finalSubtotal = Number(result.subtotal ?? subtotal);
      const finalCourier =
        result.courier_charges !== null && result.courier_charges !== undefined
          ? Number(result.courier_charges)
          : FIXED_COURIER_CHARGE;
      const finalGrandTotal =
        result.grand_total !== null && result.grand_total !== undefined
          ? Number(result.grand_total)
          : finalSubtotal + finalCourier;

      const orderedItemsSnapshot = items.map((i) => ({
        name: i.product.name,
        product_code: i.product.product_code,
        colour: i.product.colour,
        quantity: i.quantity,
        line_total: i.product.price * i.quantity,
      }));

      // 2. Trigger automatic WhatsApp Cloud API notifications via backend (no window.open / no about:blank)
      let whatsappStatus: WhatsAppNotificationStatus = 'PENDING';
      let storeStatus: 'PENDING' | 'SENT' | 'FAILED' = 'PENDING';
      let whatsappError: string | null = null;

      try {
        const waRes = await fetch('/api/send-whatsapp', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            orderId: result.order_id,
            orderNumber: result.order_number,
            customerName: form.full_name.trim(),
            whatsappNumber: form.whatsapp_number.trim(),
            deliveryAddress: form.delivery_address.trim(),
            city: form.city.trim(),
            state: form.state.trim(),
            items: orderedItemsSnapshot,
            subtotal: finalSubtotal,
            courierCharges: finalCourier,
            grandTotal: finalGrandTotal,
            isRetry: false,
          }),
        });
        const waData = (await waRes.json()) as {
          customerStatus?: WhatsAppNotificationStatus;
          storeStatus?: 'PENDING' | 'SENT' | 'FAILED';
          error?: string | null;
        };
        whatsappStatus = waData.customerStatus ?? 'FAILED';
        storeStatus = waData.storeStatus ?? 'FAILED';
        whatsappError = waData.error ?? null;
      } catch (waErr) {
        console.error('[SareeVerse WhatsApp API Error]', waErr);
        whatsappStatus = 'FAILED';
        storeStatus = 'FAILED';
        whatsappError = 'Could not reach the WhatsApp notification service.';
      }

      clearCart();
      await refreshCatalog();
      showToast(`Order ${result.order_number} placed successfully!`, 'success');

      navigate('/order-confirmation', {
        state: {
          orderId: result.order_id,
          orderNumber: result.order_number,
          subtotal: finalSubtotal,
          courierCharges: finalCourier,
          grandTotal: finalGrandTotal,
          status: 'Confirmed',
          customerName: form.full_name.trim(),
          whatsappNumber: form.whatsapp_number.trim(),
          deliveryAddress: form.delivery_address.trim(),
          city: form.city.trim(),
          state: form.state.trim(),
          orderedItems: orderedItemsSnapshot,
          whatsappStatus,
          storeStatus,
          whatsappError,
        },
      });
    } catch (err) {
      console.error('[SareeVerse Checkout Error]', err);
      const msg = extractErrorMessage(err);
      setFormError(msg);
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <Link
        to="/cart"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#5B0E1D] hover:text-[#A57C24]"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Bag
      </Link>

      <div className="mt-4 border-b border-[#E7DCC9] pb-5">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A57C24]">
          Secure Checkout
        </p>
        <h1 className="font-display mt-1 text-2xl font-bold text-[#5B0E1D] sm:text-4xl">
          Delivery Details &amp; Order Confirmation
        </h1>
      </div>

      <form onSubmit={handleSubmit} className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Simplified 5-Field Checkout Form */}
        <div className="space-y-5 rounded-3xl border border-[#E7DCC9] bg-[#FDFBF7] p-5 shadow-xs sm:p-8 lg:col-span-2">
          <h2 className="font-display text-2xl font-bold text-[#5B0E1D]">
            Customer &amp; Delivery Details
          </h2>

          {formError && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800">
              {formError}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#5B0E1D]">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={form.full_name}
                onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                placeholder="e.g. Ananya Krishnan"
                className="mt-1.5 w-full rounded-xl border border-[#E7DCC9] bg-white px-4 py-3 text-sm focus:border-[#5B0E1D] focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#5B0E1D]">
                WhatsApp Number *
              </label>
              <input
                type="tel"
                required
                value={form.whatsapp_number}
                onChange={(e) => setForm({ ...form, whatsapp_number: e.target.value })}
                placeholder="10-digit WhatsApp number (e.g. 9876543210)"
                className="mt-1.5 w-full rounded-xl border border-[#E7DCC9] bg-white px-4 py-3 text-sm focus:border-[#5B0E1D] focus:outline-none"
              />
              <p className="mt-1 text-[11px] text-[#6E5358]">
                Order confirmation and updates will be sent to this WhatsApp number.
              </p>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#5B0E1D]">
                Complete Address *
              </label>
              <textarea
                rows={3}
                required
                value={form.delivery_address}
                onChange={(e) => setForm({ ...form, delivery_address: e.target.value })}
                placeholder="House / Flat No., Street, Area, Landmark"
                className="mt-1.5 w-full rounded-xl border border-[#E7DCC9] bg-white px-4 py-3 text-sm focus:border-[#5B0E1D] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#5B0E1D]">
                City *
              </label>
              <input
                type="text"
                required
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                placeholder="e.g. Chennai"
                className="mt-1.5 w-full rounded-xl border border-[#E7DCC9] bg-white px-4 py-3 text-sm focus:border-[#5B0E1D] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#5B0E1D]">
                State *
              </label>
              <input
                type="text"
                required
                value={form.state}
                onChange={(e) => setForm({ ...form, state: e.target.value })}
                placeholder="e.g. Tamil Nadu"
                className="mt-1.5 w-full rounded-xl border border-[#E7DCC9] bg-white px-4 py-3 text-sm focus:border-[#5B0E1D] focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Order Summary */}
        <div className="rounded-3xl border border-[#C89B3C]/50 bg-[#FDFBF7] p-5 shadow-sm sm:p-6 lg:self-start">
          <h2 className="font-display text-2xl font-bold text-[#5B0E1D]">Order Summary</h2>

          <div className="mt-4 max-h-64 space-y-3 overflow-y-auto pr-1">
            {items.map(({ product, quantity }) => (
              <div key={product.id} className="flex items-center gap-3 text-sm">
                <img
                  src={getPrimaryImage(product)}
                  alt={product.name}
                  className="h-14 w-12 shrink-0 rounded-lg object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-[#2A181B]">{product.name}</p>
                  <p className="text-xs text-[#7D5E63]">
                    {product.product_code} • {product.colour} × {quantity}
                  </p>
                </div>
                <span className="font-bold text-[#5B0E1D]">
                  {formatINR(product.price * quantity)}
                </span>
              </div>
            ))}
          </div>

          <div className="ornate-border my-4 opacity-50" />

          <div className="space-y-2.5 text-sm">
            <div className="flex justify-between text-[#4A2E33]">
              <span>Product Subtotal</span>
              <span className="font-semibold">{formatINR(subtotal)}</span>
            </div>

            <div className="flex justify-between text-[#4A2E33]">
              <span>Courier Charge</span>
              <span className="font-semibold">{formatINR(courierCharges)}</span>
            </div>

            <div className="ornate-border my-2 opacity-40" />

            <div className="flex justify-between pt-1 text-lg font-bold text-[#5B0E1D]">
              <span>Final Total</span>
              <span>{formatINR(grandTotal)}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[#1B7A43] px-6 py-4 text-sm font-bold uppercase tracking-wider text-white shadow-lg transition hover:bg-[#156336] disabled:opacity-60"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Placing Order...
              </>
            ) : (
              <>
                <CheckCircle2 className="h-5 w-5" />
                CONFIRM ORDER
              </>
            )}
          </button>

          <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-[11px] text-[#7D5E63]">
            <Lock className="h-3.5 w-3.5 text-[#A57C24]" />
            Saves order securely &amp; sends automatic WhatsApp confirmation
          </p>
        </div>
      </form>
    </div>
  );
}
