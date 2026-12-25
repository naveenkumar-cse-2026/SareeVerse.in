import type { CartItem, CheckoutFormData, Product, StoreSettings } from '../types/database';

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function getPrimaryImage(product: Product): string {
  const images = product.images ?? [];
  const sorted = [...images].sort((a, b) => {
    if (a.is_primary !== b.is_primary) return a.is_primary ? -1 : 1;
    return a.display_order - b.display_order;
  });
  return (
    sorted[0]?.image_url ||
    'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=900&q=80'
  );
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export function normalizeWhatsAppNumber(raw?: string | null): string {
  const digits = (raw ?? '').replace(/\D/g, '');
  if (!digits) return '';
  // If 10-digit Indian number, prepend 91
  if (digits.length === 10) return `91${digits}`;
  return digits;
}

export const FIXED_COURIER_CHARGE = 80;
export const BUSINESS_WHATSAPP_NUMBER = '917338759575';

export function calculateCourierCharges(
  subtotal: number,
  _settings?: StoreSettings | null
): number {
  if (subtotal <= 0) return 0;
  return FIXED_COURIER_CHARGE;
}

export function buildWhatsAppOrderMessage(params: {
  orderNumber: string;
  customer: CheckoutFormData;
  items: CartItem[];
  subtotal: number;
  courierCharges: number | null;
  courierConfirmed?: boolean;
  grandTotal: number | null;
}): string {
  const { orderNumber, customer, items, subtotal, courierCharges, grandTotal } = params;

  const productLines = items
    .map((item) =>
      [
        `Product: ${item.product.name}`,
        `Product Code: ${item.product.product_code}`,
        `Colour: ${item.product.colour}`,
        `Quantity: ${item.quantity}`,
        `Product Price: ₹${(item.product.price * item.quantity).toLocaleString('en-IN')}`,
      ].join('\n')
    )
    .join('\n\n');

  const resolvedCourier =
    courierCharges !== null && courierCharges !== undefined
      ? courierCharges
      : FIXED_COURIER_CHARGE;
  const resolvedTotal =
    grandTotal !== null && grandTotal !== undefined
      ? grandTotal
      : subtotal + resolvedCourier;

  const lines = [
    '🛍️ NEW ORDER – SAREEVERSE',
    '',
    'Hello SareeVerse Team!',
    '',
    'I would like to place an order.',
    '',
    'CUSTOMER DETAILS:',
    `Name: ${customer.full_name}`,
    '',
    'DELIVERY ADDRESS:',
    `Address: ${customer.delivery_address}`,
    `City: ${customer.city}`,
    `State: ${customer.state}`,
    '',
    'ORDER DETAILS:',
    productLines,
    '',
    `Courier Charges: ₹${resolvedCourier.toLocaleString('en-IN')}`,
    '',
    `TOTAL AMOUNT: ₹${resolvedTotal.toLocaleString('en-IN')}`,
    '',
    `Order ID: ${orderNumber}`,
    '',
    'Please confirm my order.',
    '',
    'Thank you!',
  ];

  return lines.join('\n');
}

export function buildWhatsAppUrl(businessNumber: string, message: string): string | null {
  const normalized = normalizeWhatsAppNumber(businessNumber);
  if (!normalized) return null;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}

export function getProductPath(product: Pick<Product, 'id' | 'slug'>): string {
  return `/product/${product.slug || product.id}`;
}

export function getProductShareUrl(product: Pick<Product, 'id' | 'slug'>): string {
  const origin =
    typeof window !== 'undefined' && window.location?.origin
      ? window.location.origin
      : 'https://sareeversein.vercel.app';
  return `${origin}${getProductPath(product)}`;
}

export function buildProductShareWhatsAppUrl(product: Pick<Product, 'id' | 'slug' | 'name'>): string {
  const url = getProductShareUrl(product);
  const text = `Check out this beautiful saree on SareeVerse! Shop here: ${url}`;
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}
