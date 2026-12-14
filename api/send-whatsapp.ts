interface ApiRequest {
  method?: string;
  body?: Record<string, unknown>;
}

interface ApiResponse {
  status: (code: number) => ApiResponse;
  json: (data: unknown) => void;
}

interface OrderItemInput {
  name: string;
  product_code?: string;
  colour?: string;
  quantity: number;
  line_total: number;
}

function normalizePhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 10) return `91${digits}`;
  return digits;
}

async function sendMetaWhatsAppMessage(params: {
  accessToken: string;
  phoneNumberId: string;
  to: string;
  textBody: string;
  templateName?: string;
  templateParams?: string[];
}): Promise<{ ok: boolean; messageId?: string; error?: string }> {
  const { accessToken, phoneNumberId, to, textBody, templateName, templateParams } = params;
  const endpoint = `https://graph.facebook.com/v21.0/${phoneNumberId}/messages`;

  const payload = templateName
    ? {
        messaging_product: 'whatsapp',
        to,
        type: 'template',
        template: {
          name: templateName,
          language: { code: 'en' },
          components: templateParams?.length
            ? [
                {
                  type: 'body',
                  parameters: templateParams.map((val) => ({ type: 'text', text: val })),
                },
              ]
            : undefined,
        },
      }
    : {
        messaging_product: 'whatsapp',
        recipient_type: 'individual',
        to,
        type: 'text',
        text: { preview_url: false, body: textBody },
      };

  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  const data = (await res.json()) as {
    messages?: Array<{ id: string }>;
    error?: { message?: string; code?: number };
  };

  if (!res.ok || !data.messages?.[0]?.id) {
    return {
      ok: false,
      error: data.error?.message || `WhatsApp API error (HTTP ${res.status})`,
    };
  }

  return { ok: true, messageId: data.messages[0].id };
}

async function persistWhatsAppStatus(params: {
  orderId: string;
  whatsappStatus: 'PENDING' | 'SENT' | 'DELIVERED' | 'FAILED';
  messageId?: string;
  storeStatus: 'PENDING' | 'SENT' | 'FAILED';
  error?: string | null;
  isRetry?: boolean;
}) {
  const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceKey || !params.orderId) return;

  try {
    const body: Record<string, unknown> = {
      whatsapp_status: params.whatsappStatus,
      whatsapp_store_status: params.storeStatus,
      whatsapp_error: params.error ?? null,
    };
    if (params.messageId) {
      body.whatsapp_message_id = params.messageId;
    }
    if (params.whatsappStatus === 'SENT') {
      body.whatsapp_sent_at = new Date().toISOString();
    }
    if (params.isRetry) {
      // Increment retry count via RPC or direct read-update
      const existingRes = await fetch(
        `${supabaseUrl}/rest/v1/orders?id=eq.${encodeURIComponent(params.orderId)}&select=whatsapp_retry_count`,
        {
          headers: {
            apikey: serviceKey,
            Authorization: `Bearer ${serviceKey}`,
          },
        }
      );
      if (existingRes.ok) {
        const rows = (await existingRes.json()) as Array<{ whatsapp_retry_count?: number }>;
        body.whatsapp_retry_count = (rows[0]?.whatsapp_retry_count ?? 0) + 1;
      }
    }

    await fetch(
      `${supabaseUrl}/rest/v1/orders?id=eq.${encodeURIComponent(params.orderId)}`,
      {
        method: 'PATCH',
        headers: {
          apikey: serviceKey,
          Authorization: `Bearer ${serviceKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      }
    );
  } catch (err) {
    console.error('[SareeVerse] Failed to persist WhatsApp status:', err);
  }
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const body = req.body ?? {};
  const orderId = String(body.orderId ?? '');
  const orderNumber = String(body.orderNumber ?? '');
  const customerName = String(body.customerName ?? '');
  const whatsappNumber = normalizePhone(String(body.whatsappNumber ?? ''));
  const deliveryAddress = String(body.deliveryAddress ?? '');
  const city = String(body.city ?? '');
  const state = String(body.state ?? '');
  const subtotal = Number(body.subtotal ?? 0);
  const courierCharges = Number(body.courierCharges ?? 80);
  const grandTotal = Number(body.grandTotal ?? subtotal + courierCharges);
  const items = Array.isArray(body.items) ? (body.items as OrderItemInput[]) : [];
  const isRetry = Boolean(body.isRetry);

  if (!orderNumber || !customerName || !whatsappNumber || items.length === 0) {
    res.status(400).json({ error: 'Missing required order fields for WhatsApp notification.' });
    return;
  }

  const accessToken = process.env.WHATSAPP_ACCESS_TOKEN;
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const storeNumber = normalizePhone(process.env.WHATSAPP_STORE_NUMBER || '917338759575');
  const customerTemplate = process.env.WHATSAPP_CUSTOMER_TEMPLATE_NAME;

  if (!accessToken || !phoneNumberId) {
    const msg =
      'Meta WhatsApp Cloud API credentials (WHATSAPP_ACCESS_TOKEN / WHATSAPP_PHONE_NUMBER_ID) are not configured on the server.';
    await persistWhatsAppStatus({
      orderId,
      whatsappStatus: 'FAILED',
      storeStatus: 'FAILED',
      error: msg,
      isRetry,
    });
    res.status(200).json({
      configured: false,
      customerStatus: 'FAILED',
      storeStatus: 'FAILED',
      error: msg,
    });
    return;
  }

  const productSummary = items.map((i) => `${i.name} (x${i.quantity})`).join(', ');
  const totalQty = items.reduce((sum, i) => sum + i.quantity, 0);

  const customerText = [
    'Thank you for your order!',
    '',
    'Welcome to SareeVerse!',
    '',
    'Your order has been successfully received.',
    '',
    `Order ID: ${orderNumber}`,
    `Customer Name: ${customerName}`,
    `Product: ${productSummary}`,
    `Quantity: ${totalQty}`,
    `Total Amount: ₹${grandTotal.toLocaleString('en-IN')}`,
    '',
    'Our SareeVerse team will contact you shortly regarding your order.',
    '',
    'Thank you for shopping with SareeVerse!',
  ].join('\n');

  const customerResult = await sendMetaWhatsAppMessage({
    accessToken,
    phoneNumberId,
    to: whatsappNumber,
    textBody: customerText,
    templateName: customerTemplate || undefined,
    templateParams: customerTemplate
      ? [orderNumber, customerName, productSummary, String(totalQty), `₹${grandTotal.toLocaleString('en-IN')}`]
      : undefined,
  });

  const customerStatus: 'SENT' | 'FAILED' = customerResult.ok ? 'SENT' : 'FAILED';

  const storeText = [
    'NEW ORDER – SAREEVERSE',
    '',
    `Order ID: ${orderNumber}`,
    `Customer Name: ${customerName}`,
    `Customer WhatsApp: +${whatsappNumber}`,
    `Delivery Address: ${deliveryAddress}`,
    `City: ${city}`,
    `State: ${state}`,
    '',
    'Product Details:',
    items.map((i) => `${i.name} (${i.product_code || 'SV'}) × ${i.quantity} — ₹${i.line_total.toLocaleString('en-IN')}`).join('\n'),
    '',
    `Quantity: ${totalQty}`,
    `Subtotal: ₹${subtotal.toLocaleString('en-IN')}`,
    `Courier Charges: ₹${courierCharges.toLocaleString('en-IN')}`,
    `Final Total: ₹${grandTotal.toLocaleString('en-IN')}`,
    '',
    `CUSTOMER NOTIFICATION STATUS: ${customerStatus}`,
    'ORDER STATUS: CONFIRMED',
    '',
    'A new customer order has been received!',
  ].join('\n');

  const storeResult = await sendMetaWhatsAppMessage({
    accessToken,
    phoneNumberId,
    to: storeNumber,
    textBody: storeText,
  });

  const storeStatus: 'SENT' | 'FAILED' = storeResult.ok ? 'SENT' : 'FAILED';
  const combinedError = [customerResult.error, storeResult.error].filter(Boolean).join(' | ') || null;

  await persistWhatsAppStatus({
    orderId,
    whatsappStatus: customerStatus,
    messageId: customerResult.messageId,
    storeStatus,
    error: combinedError,
    isRetry,
  });

  res.status(200).json({
    configured: true,
    customerStatus,
    customerMessageId: customerResult.messageId ?? null,
    storeStatus,
    error: combinedError,
  });
}
