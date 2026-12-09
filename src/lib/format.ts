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

export function normalizeWhatsAppNumber(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (!digits) return '';
  // If 10-digit Indian number, prepend 91
  if (digits.length === 10) return `91${digits}`;
  return digits;
}

export function calculateCourierCharges(
  subtotal: number,
  settings: StoreSettings | null
): number {
  if (subtotal <= 0) return 0;
  const base = Number(settings?.courier_charges ?? 0);
  const threshold = settings?.free_shipping_threshold;
  if (threshold !== null && threshold !== undefined && subtotal >= Number(threshold)) {
    return 0;
  }
  return base;
}

export function buildWhatsAppOrderMessage(params: {
  orderNumber: string;
  customer: CheckoutFormData;
  items: CartItem[];
  subtotal: number;
  courierCharges: number | null;
  courierConfirmed: boolean;
  grandTotal: number | null;
}): string {
  const {
    orderNumber,
    customer,
    items,
    subtotal,
    courierCharges,
    courierConfirmed,
    grandTotal,
  } = params;
  const whatsappPhone = customer.same_as_mobile
    ? customer.mobile_number
    : customer.whatsapp_number || customer.mobile_number;

  const productLines = items
    .map((item, idx) => {
      const prefix = items.length > 1 ? `${idx + 1}. ` : '';
      return [
        `${prefix}Product: ${item.product.name}`,
        `Product ID: ${item.product.product_code}`,
        `Colour: ${item.product.colour}`,
        `Quantity: ${item.quantity}`,
        `Unit Price: ₹${item.product.price.toLocaleString('en-IN')}`,
        `Item Total: ₹${(item.product.price * item.quantity).toLocaleString('en-IN')}`,
      ].join('\n');
    })
    .join('\n\n');

  const lines = [
    'Hello SareeVerse!',
    'I would like to place an order.',
    `Order ID: ${orderNumber}`,
    '',
    'Customer Details:',
    `Name: ${customer.full_name}`,
    `Mobile Number: ${customer.mobile_number}`,
    `WhatsApp Number: ${whatsappPhone}`,
    `Delivery Address: ${customer.delivery_address}, ${customer.city}, ${customer.district}, ${customer.state}`,
    `PIN Code: ${customer.pin_code}`,
  ];

  if (customer.delivery_instructions.trim()) {
    lines.push(`Delivery Instructions: ${customer.delivery_instructions.trim()}`);
  }

  const courierLine =
    courierConfirmed && courierCharges !== null
      ? `Courier Charges: ₹${courierCharges.toLocaleString('en-IN')}`
      : 'Courier Charges: Pending (Courier charges will be confirmed by our team)';

  const totalLine =
    courierConfirmed && grandTotal !== null
      ? `FINAL TOTAL: ₹${grandTotal.toLocaleString('en-IN')}`
      : 'FINAL TOTAL: Pending shipping charge confirmation';

  lines.push(
    '',
    'ORDER DETAILS:',
    productLines,
    '',
    `Subtotal: ₹${subtotal.toLocaleString('en-IN')}`,
    courierLine,
    totalLine,
    '',
    'Please confirm shipping charges and payment details.',
    'Thank you!',
    'SareeVerse Customer.'
  );

  return lines.join('\n');
}

export function buildWhatsAppUrl(businessNumber: string, message: string): string | null {
  const normalized = normalizeWhatsAppNumber(businessNumber);
  if (!normalized) return null;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}
