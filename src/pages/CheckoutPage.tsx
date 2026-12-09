import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Loader2, Lock, MessageCircle } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useStore } from '../context/StoreContext';
import {
  buildWhatsAppOrderMessage,
  buildWhatsAppUrl,
  formatINR,
  getPrimaryImage,
} from '../lib/format';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type { CheckoutFormData, CreateOrderResult } from '../types/database';

export function CheckoutPage() {
  const { items, subtotal, clearCart, showToast } = useCart();
  const { settings, refreshCatalog } = useStore();
  const navigate = useNavigate();

  // Stable idempotency key per checkout session to prevent duplicate orders
  const idempotencyKey = useMemo(
    () => (typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `sv-${Date.now()}-${Math.random()}`),
    []
  );

  const [form, setForm] = useState<CheckoutFormData>({
    full_name: '',
    mobile_number: '',
    whatsapp_number: '',
    same_as_mobile: true,
    delivery_address: '',
    city: '',
    district: '',
    state: '',
    pin_code: '',
    delivery_instructions: '',
  });
  const [detailsConfirmed, setDetailsConfirmed] = useState(false);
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
    if (!/^\d{10,13}$/.test(form.mobile_number.replace(/\D/g, ''))) {
      return 'Please enter a valid 10-digit Mobile Number.';
    }
    if (
      !form.same_as_mobile &&
      !/^\d{10,13}$/.test(form.whatsapp_number.replace(/\D/g, ''))
    ) {
      return 'Please enter a valid WhatsApp Number or check "Same as Mobile Number".';
    }
    if (!form.delivery_address.trim()) return 'Please enter your Complete Delivery Address.';
    if (!form.city.trim()) return 'Please enter your City.';
    if (!form.district.trim()) return 'Please enter your District.';
    if (!form.state.trim()) return 'Please enter your State.';
    if (!/^\d{6}$/.test(form.pin_code.trim())) {
      return 'Please enter a valid 6-digit PIN Code.';
    }
    if (!detailsConfirmed) {
      return 'Please confirm that your delivery details and contact numbers are correct.';
    }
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
      const whatsappNum = form.same_as_mobile
        ? form.mobile_number.trim()
        : form.whatsapp_number.trim();

      // 1. Save order in Supabase FIRST (never depend on WhatsApp to save orders)
      const { data, error } = await supabase.rpc('create_order', {
        p_customer: {
          full_name: form.full_name.trim(),
          mobile_number: form.mobile_number.trim(),
          whatsapp_number: whatsappNum,
          delivery_address: form.delivery_address.trim(),
          city: form.city.trim(),
          district: form.district.trim(),
          state: form.state.trim(),
          pin_code: form.pin_code.trim(),
          delivery_instructions: form.delivery_instructions.trim(),
        },
        p_items: items.map((i) => ({
          product_id: i.product.id,
          quantity: i.quantity,
        })),
        p_idempotency_key: idempotencyKey,
      });

      if (error) throw error;

      const result = data as CreateOrderResult;

      // 2. Build WhatsApp message & click-to-chat URL using configured Business WhatsApp Number
      const whatsappMessage = buildWhatsAppOrderMessage({
        orderNumber: result.order_number,
        customer: form,
        items,
        subtotal: Number(result.subtotal),
        courierCharges: result.courier_charges !== null ? Number(result.courier_charges) : null,
        courierConfirmed: Boolean(result.courier_confirmed),
        grandTotal: result.grand_total !== null ? Number(result.grand_total) : null,
      });

      const businessNumber = settings?.business_whatsapp_number || '919543249696';
      const whatsappUrl = buildWhatsAppUrl(businessNumber, whatsappMessage);

      let popupOpened = false;
      if (whatsappUrl) {
        const win = window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
        popupOpened = Boolean(win);
      }

      clearCart();
      await refreshCatalog();
      showToast(`Order ${result.order_number} saved!`, 'success');

      navigate('/order-confirmation', {
        state: {
          orderNumber: result.order_number,
          subtotal: Number(result.subtotal),
          courierCharges: result.courier_charges !== null ? Number(result.courier_charges) : null,
          courierConfirmed: Boolean(result.courier_confirmed),
          grandTotal: result.grand_total !== null ? Number(result.grand_total) : null,
          status: result.status,
          paymentStatus: result.payment_status,
          whatsappUrl,
          whatsappMessage,
          popupOpened,
          customerName: form.full_name.trim(),
        },
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to submit your order.';
      setFormError(msg);
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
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
        <h1 className="font-display mt-1 text-3xl font-bold text-[#5B0E1D] sm:text-4xl">
          Delivery Details & Confirmation
        </h1>
      </div>

      <form onSubmit={handleSubmit} className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Customer Form */}
        <div className="space-y-5 rounded-3xl border border-[#E7DCC9] bg-[#FDFBF7] p-6 shadow-xs sm:p-8 lg:col-span-2">
          <h2 className="font-display text-2xl font-bold text-[#5B0E1D]">
            Customer & Delivery Address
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
                className="mt-1.5 w-full rounded-xl border border-[#E7DCC9] bg-white px-4 py-2.5 text-sm focus:border-[#5B0E1D] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#5B0E1D]">
                Mobile Number *
              </label>
              <input
                type="tel"
                required
                value={form.mobile_number}
                onChange={(e) => setForm({ ...form, mobile_number: e.target.value })}
                placeholder="10-digit mobile number"
                className="mt-1.5 w-full rounded-xl border border-[#E7DCC9] bg-white px-4 py-2.5 text-sm focus:border-[#5B0E1D] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#5B0E1D]">
                WhatsApp Number *
              </label>
              <input
                type="tel"
                disabled={form.same_as_mobile}
                value={form.same_as_mobile ? form.mobile_number : form.whatsapp_number}
                onChange={(e) => setForm({ ...form, whatsapp_number: e.target.value })}
                placeholder="WhatsApp number"
                className="mt-1.5 w-full rounded-xl border border-[#E7DCC9] bg-white px-4 py-2.5 text-sm disabled:bg-[#F3ECE0] disabled:text-[#7D5E63] focus:border-[#5B0E1D] focus:outline-none"
              />
              <label className="mt-2 flex cursor-pointer items-center gap-2 text-xs text-[#6E5358]">
                <input
                  type="checkbox"
                  checked={form.same_as_mobile}
                  onChange={(e) => setForm({ ...form, same_as_mobile: e.target.checked })}
                  className="rounded border-[#C89B3C] text-[#5B0E1D]"
                />
                Same as Mobile Number
              </label>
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
                placeholder="House / Flat No., Street, Landmark"
                className="mt-1.5 w-full rounded-xl border border-[#E7DCC9] bg-white px-4 py-2.5 text-sm focus:border-[#5B0E1D] focus:outline-none"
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
                className="mt-1.5 w-full rounded-xl border border-[#E7DCC9] bg-white px-4 py-2.5 text-sm focus:border-[#5B0E1D] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#5B0E1D]">
                District *
              </label>
              <input
                type="text"
                required
                value={form.district}
                onChange={(e) => setForm({ ...form, district: e.target.value })}
                placeholder="e.g. Chennai"
                className="mt-1.5 w-full rounded-xl border border-[#E7DCC9] bg-white px-4 py-2.5 text-sm focus:border-[#5B0E1D] focus:outline-none"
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
                className="mt-1.5 w-full rounded-xl border border-[#E7DCC9] bg-white px-4 py-2.5 text-sm focus:border-[#5B0E1D] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#5B0E1D]">
                PIN Code *
              </label>
              <input
                type="text"
                required
                maxLength={6}
                value={form.pin_code}
                onChange={(e) => setForm({ ...form, pin_code: e.target.value })}
                placeholder="6-digit PIN Code"
                className="mt-1.5 w-full rounded-xl border border-[#E7DCC9] bg-white px-4 py-2.5 text-sm focus:border-[#5B0E1D] focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#5B0E1D]">
                Additional Delivery Instructions (Optional)
              </label>
              <input
                type="text"
                value={form.delivery_instructions}
                onChange={(e) => setForm({ ...form, delivery_instructions: e.target.value })}
                placeholder="e.g. Deliver after 5 PM, gift wrap requested"
                className="mt-1.5 w-full rounded-xl border border-[#E7DCC9] bg-white px-4 py-2.5 text-sm focus:border-[#5B0E1D] focus:outline-none"
              />
            </div>
          </div>

          {/* Confirmation Checkbox */}
          <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-[#C89B3C]/50 bg-[#FAF6EE] p-4 text-xs text-[#3E2328]">
            <input
              type="checkbox"
              checked={detailsConfirmed}
              onChange={(e) => setDetailsConfirmed(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-[#C89B3C] text-[#5B0E1D]"
            />
            <span>
              I confirm that my delivery address, PIN code, mobile number, and WhatsApp number are
              accurate for shipping and order confirmation.
            </span>
          </label>
        </div>

        {/* Order Summary */}
        <div className="rounded-3xl border border-[#C89B3C]/50 bg-[#FDFBF7] p-6 shadow-sm lg:self-start">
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

          <div className="space-y-3 text-sm">
            <div className="flex justify-between text-[#4A2E33]">
              <span>Product Subtotal</span>
              <span className="font-bold text-[#5B0E1D]">{formatINR(subtotal)}</span>
            </div>

            <div className="rounded-xl border border-[#E7DCC9] bg-[#FAF6EE] p-3 text-xs">
              <div className="flex justify-between font-semibold text-[#5B0E1D]">
                <span>Courier Charges</span>
                <span>Pending</span>
              </div>
              <p className="mt-1 text-[#6E5358]">Courier charges will be confirmed by our team.</p>
            </div>

            <div className="flex justify-between pt-1 text-sm font-bold text-[#5B0E1D]">
              <span>Grand Total</span>
              <span className="text-right text-xs font-semibold text-[#A57C24]">
                Confirmed after shipping charge
              </span>
            </div>

            <div className="rounded-xl border border-[#C89B3C]/40 bg-[#F4E6C3]/40 p-3 text-xs text-[#5B0E1D]">
              Payment details will be confirmed by our SareeVerse team through WhatsApp.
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
                Saving Order...
              </>
            ) : (
              <>
                <MessageCircle className="h-5 w-5" />
                CONFIRM ORDER
              </>
            )}
          </button>

          <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-[11px] text-[#7D5E63]">
            <Lock className="h-3.5 w-3.5 text-[#A57C24]" />
            Order saved securely in database first, then opens WhatsApp
          </p>
        </div>
      </form>
    </div>
  );
}
