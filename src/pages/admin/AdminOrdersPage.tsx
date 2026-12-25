import { useCallback, useEffect, useMemo, useState } from 'react';
import { CheckCircle2, MessageCircle, Search, Truck } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { buildWhatsAppUrl, formatINR } from '../../lib/format';
import { supabase } from '../../lib/supabase';
import type { Order, OrderStatus, PaymentStatus } from '../../types/database';

const ORDER_STATUSES: OrderStatus[] = [
  'WHATSAPP_PENDING',
  'CUSTOMER_SENT',
  'STORE_CONFIRMED',
  'CANCELLED',
  'Pending',
  'Confirmed',
  'Processing',
  'Shipped',
  'Delivered',
  'Cancelled',
];

const PAYMENT_STATUSES: PaymentStatus[] = [
  'Awaiting Confirmation',
  'Payment Pending',
  'Payment Confirmed',
];

export function AdminOrdersPage() {
  const { showToast } = useCart();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [paymentFilter, setPaymentFilter] = useState<string>('ALL');
  const [courierInputs, setCourierInputs] = useState<Record<string, string>>({});
  const [savingId, setSavingId] = useState<string | null>(null);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('orders')
      .select('*, order_items(*), customer_details(*)')
      .order('created_at', { ascending: false });

    if (error) {
      showToast(error.message, 'error');
    } else {
      const list = (data as Order[]) ?? [];
      setOrders(list);
      const initialInputs: Record<string, string> = {};
      list.forEach((o) => {
        initialInputs[o.id] =
          o.courier_charges !== null && o.courier_charges !== undefined
            ? String(o.courier_charges)
            : '';
      });
      setCourierInputs(initialInputs);
    }
    setLoading(false);
  }, [showToast]);

  useEffect(() => {
    void fetchOrders();
  }, [fetchOrders]);

  const handleStatusChange = async (orderId: string, status: OrderStatus) => {
    const { error } = await supabase.from('orders').update({ status }).eq('id', orderId);
    if (error) {
      showToast(error.message, 'error');
      return;
    }
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
    showToast(`Order status updated to ${status}.`, 'success');
  };

  const handlePaymentStatusChange = async (orderId: string, payment_status: PaymentStatus) => {
    const { error } = await supabase
      .from('orders')
      .update({ payment_status })
      .eq('id', orderId);
    if (error) {
      showToast(error.message, 'error');
      return;
    }
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, payment_status } : o)));
    showToast(`Payment status updated to ${payment_status}.`, 'success');
  };

  const handleSaveCourier = async (order: Order, confirmOrderAfter = false) => {
    const raw = courierInputs[order.id] ?? '';
    const parsed = Number(raw);
    if (raw.trim() === '' || Number.isNaN(parsed) || parsed < 0) {
      showToast('Please enter a valid courier charge (0 or greater).', 'error');
      return;
    }

    const subtotal = Number(order.subtotal);
    const grandTotal = subtotal + parsed;
    const nextStatus: OrderStatus = confirmOrderAfter
      ? 'Confirmed'
      : order.status === 'Awaiting Shipping Charge'
      ? 'Pending'
      : order.status;

    setSavingId(order.id);
    const { error } = await supabase
      .from('orders')
      .update({
        courier_charges: parsed,
        courier_confirmed: true,
        grand_total: grandTotal,
        status: nextStatus,
      })
      .eq('id', order.id);
    setSavingId(null);

    if (error) {
      showToast(error.message, 'error');
      return;
    }

    setOrders((prev) =>
      prev.map((o) =>
        o.id === order.id
          ? {
              ...o,
              courier_charges: parsed,
              courier_confirmed: true,
              grand_total: grandTotal,
              status: nextStatus,
            }
          : o
      )
    );
    showToast(
      `Shipping ₹${parsed} saved. Final Total: ${formatINR(grandTotal)}.`,
      'success'
    );
  };

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusFilter !== 'ALL' && o.status !== statusFilter) return false;
      if (paymentFilter !== 'ALL' && o.payment_status !== paymentFilter) return false;
      if (!q) return true;
      const cust = Array.isArray(o.customer_details)
        ? o.customer_details[0]
        : o.customer_details;
      const haystack = [
        o.order_number,
        cust?.full_name ?? '',
        cust?.mobile_number ?? '',
        cust?.whatsapp_number ?? '',
        cust?.city ?? '',
        cust?.state ?? '',
        cust?.pin_code ?? '',
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [orders, search, statusFilter, paymentFilter]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-[#5B0E1D]">
          Order & Shipping Management
        </h1>
        <p className="mt-1 text-sm text-[#6E5358]">
          Set variable courier charges per order, calculate final totals, and confirm WhatsApp
          payments manually.
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 sm:max-w-sm">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A57C24]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search Order ID, customer, phone, PIN..."
            className="w-full rounded-xl border border-[#E7DCC9] bg-white py-2.5 pl-10 pr-4 text-sm focus:border-[#5B0E1D] focus:outline-none"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-[#E7DCC9] bg-white px-4 py-2.5 text-sm font-medium"
        >
          <option value="ALL">All Order Statuses</option>
          {ORDER_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>

        <select
          value={paymentFilter}
          onChange={(e) => setPaymentFilter(e.target.value)}
          className="rounded-xl border border-[#E7DCC9] bg-white px-4 py-2.5 text-sm font-medium"
        >
          <option value="ALL">All Payment Statuses</option>
          {PAYMENT_STATUSES.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <p className="text-sm text-[#6E5358]">Loading orders...</p>
      ) : filteredOrders.length === 0 ? (
        <div className="rounded-2xl border border-[#E7DCC9] bg-[#FDFBF7] p-8 text-center text-sm text-[#6E5358]">
          No matching orders found.
        </div>
      ) : (
        <div className="space-y-5">
          {filteredOrders.map((order) => {
            const cust = Array.isArray(order.customer_details)
              ? order.customer_details[0]
              : order.customer_details;
            const subtotal = Number(order.subtotal ?? 0);
            const rawInput = courierInputs[order.id] ?? '';
            const previewCourier = rawInput.trim() !== '' && !Number.isNaN(Number(rawInput))
              ? Number(rawInput)
              : null;
            const previewTotal = previewCourier !== null ? subtotal + previewCourier : null;

            const customerPhone = cust?.whatsapp_number || cust?.mobile_number || '';
            const customerWhatsAppUrl =
              cust && customerPhone
                ? buildWhatsAppUrl(
                    customerPhone,
                    `Hello ${cust.full_name}! Thank you for ordering from SareeVerse (Order ID: ${order.order_number}).\n\nSubtotal: ₹${subtotal.toLocaleString('en-IN')}\n${
                      order.courier_confirmed && order.courier_charges !== null
                        ? `Courier Charges: ₹${Number(order.courier_charges).toLocaleString('en-IN')}\nFinal Total: ₹${Number(order.grand_total).toLocaleString('en-IN')}`
                        : 'We will confirm your courier charges shortly.'
                    }\n\nPlease confirm your payment to proceed with dispatch.`
                  )
                : null;

            return (
              <div
                key={order.id}
                className="rounded-2xl border border-[#E7DCC9] bg-[#FDFBF7] p-5 shadow-xs sm:p-6"
              >
                {/* Header */}
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E7DCC9] pb-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-mono text-base font-bold text-[#5B0E1D]">
                        {order.order_number}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          order.courier_confirmed
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-900'
                        }`}
                      >
                        {order.courier_confirmed ? 'Shipping Confirmed' : 'Awaiting Shipping Charge'}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[#7D5E63]">
                      Placed: {new Date(order.created_at).toLocaleString('en-IN')}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <div>
                      <label className="block text-[10px] font-bold uppercase text-[#8A6D72]">
                        Order Status
                      </label>
                      <select
                        value={order.status}
                        onChange={(e) =>
                          handleStatusChange(order.id, e.target.value as OrderStatus)
                        }
                        className="mt-0.5 rounded-xl border border-[#C89B3C] bg-[#FAF6EE] px-3 py-1.5 text-xs font-bold text-[#5B0E1D]"
                      >
                        {ORDER_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold uppercase text-[#8A6D72]">
                        Payment Status
                      </label>
                      <select
                        value={order.payment_status}
                        onChange={(e) =>
                          handlePaymentStatusChange(order.id, e.target.value as PaymentStatus)
                        }
                        className={`mt-0.5 rounded-xl border px-3 py-1.5 text-xs font-bold ${
                          order.payment_status === 'Payment Confirmed'
                            ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                            : 'border-[#E7DCC9] bg-white text-[#5B0E1D]'
                        }`}
                      >
                        {PAYMENT_STATUSES.map((p) => (
                          <option key={p} value={p}>
                            {p}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                {/* Body */}
                <div className="mt-4 grid grid-cols-1 gap-6 lg:grid-cols-3">
                  {/* Customer Info */}
                  {cust && (
                    <div className="space-y-1 text-xs text-[#4A2E33]">
                      <p className="font-bold uppercase tracking-wider text-[#A57C24]">
                        Customer & Shipping
                      </p>
                      <p className="text-sm font-bold text-[#2A181B]">{cust.full_name}</p>
                      <p>
                        WhatsApp:{' '}
                        <strong>
                          {cust.whatsapp_number || cust.mobile_number || 'Direct Store WhatsApp'}
                        </strong>
                      </p>
                      <p>
                        {cust.delivery_address}, {cust.city}
                        {cust.district ? `, ${cust.district}` : ''}, {cust.state}
                        {cust.pin_code ? ` — ${cust.pin_code}` : ''}
                      </p>
                      {order.whatsapp_status && (
                        <p className="pt-1 text-[11px] font-semibold text-[#5B0E1D]">
                          WhatsApp Status: {order.whatsapp_status}
                          {order.whatsapp_error ? ` (${order.whatsapp_error})` : ''}
                        </p>
                      )}
                      {cust.delivery_instructions && (
                        <p className="italic text-[#6E5358]">
                          Note: {cust.delivery_instructions}
                        </p>
                      )}
                      {customerWhatsAppUrl && (
                        <a
                          href={customerWhatsAppUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-[#1B7A43] px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-[#156336]"
                        >
                          <MessageCircle className="h-3.5 w-3.5" />
                          Message Customer on WhatsApp
                        </a>
                      )}
                    </div>
                  )}

                  {/* Ordered Products */}
                  <div className="space-y-1.5 text-xs">
                    <p className="font-bold uppercase tracking-wider text-[#A57C24]">
                      Ordered Sarees
                    </p>
                    {(order.order_items ?? []).map((item) => (
                      <div key={item.id} className="flex justify-between gap-2 text-[#2A181B]">
                        <span>
                          {item.product_name}{' '}
                          <span className="font-mono text-[11px] text-[#7D5E63]">
                            ({item.product_code})
                          </span>{' '}
                          • {item.colour} × {item.quantity}
                        </span>
                        <span className="shrink-0 font-semibold">
                          {formatINR(Number(item.line_total))}
                        </span>
                      </div>
                    ))}
                    <div className="border-t border-[#E7DCC9] pt-2 text-sm font-bold text-[#5B0E1D]">
                      <div className="flex justify-between">
                        <span>Subtotal</span>
                        <span>{formatINR(subtotal)}</span>
                      </div>
                    </div>
                  </div>

                  {/* Variable Shipping Charge Editor */}
                  <div className="rounded-2xl border border-[#C89B3C]/50 bg-[#FAF6EE] p-4 text-xs">
                    <p className="flex items-center gap-1.5 font-bold uppercase tracking-wider text-[#5B0E1D]">
                      <Truck className="h-3.5 w-3.5 text-[#A57C24]" />
                      Shipping & Final Total
                    </p>

                    <div className="mt-3 space-y-2">
                      <label className="block text-[11px] font-semibold text-[#6E5358]">
                        Enter / Edit Courier Charge (₹)
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="number"
                          min={0}
                          value={rawInput}
                          onChange={(e) =>
                            setCourierInputs((prev) => ({ ...prev, [order.id]: e.target.value }))
                          }
                          placeholder="e.g. 180"
                          className="w-full rounded-xl border border-[#C89B3C]/60 bg-white px-3 py-2 text-sm font-semibold text-[#2A181B] focus:border-[#5B0E1D] focus:outline-none"
                        />
                      </div>

                      <div className="flex justify-between pt-1 text-sm font-bold text-[#5B0E1D]">
                        <span>Calculated Final Total:</span>
                        <span>
                          {previewTotal !== null
                            ? formatINR(previewTotal)
                            : order.courier_confirmed && order.grand_total !== null
                            ? formatINR(Number(order.grand_total))
                            : 'Pending'}
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-2 pt-2">
                        <button
                          type="button"
                          disabled={savingId === order.id}
                          onClick={() => handleSaveCourier(order, false)}
                          className="flex-1 rounded-xl bg-[#5B0E1D] px-3 py-2 text-xs font-bold text-[#FAF6EE] hover:bg-[#7A1428] disabled:opacity-60"
                        >
                          Save Shipping
                        </button>
                        <button
                          type="button"
                          disabled={savingId === order.id}
                          onClick={() => handleSaveCourier(order, true)}
                          className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl bg-[#1B7A43] px-3 py-2 text-xs font-bold text-white hover:bg-[#156336] disabled:opacity-60"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Save & Confirm
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
