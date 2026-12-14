interface WebhookRequest {
  method?: string;
  query?: Record<string, string | string[] | undefined>;
  body?: {
    entry?: Array<{
      changes?: Array<{
        value?: {
          statuses?: Array<{
            id: string;
            status: 'sent' | 'delivered' | 'read' | 'failed';
            timestamp?: string;
            errors?: Array<{ title?: string; message?: string }>;
          }>;
        };
      }>;
    }>;
  };
}

interface WebhookResponse {
  status: (code: number) => WebhookResponse;
  send: (data: unknown) => void;
  json: (data: unknown) => void;
}

export default async function handler(req: WebhookRequest, res: WebhookResponse) {
  // 1. Meta Webhook Verification (GET)
  if (req.method === 'GET') {
    const mode = req.query?.['hub.mode'];
    const token = req.query?.['hub.verify_token'];
    const challenge = req.query?.['hub.challenge'];

    if (mode === 'subscribe' && token === process.env.WHATSAPP_VERIFY_TOKEN && challenge) {
      res.status(200).send(challenge);
      return;
    }
    res.status(403).send('Forbidden: Invalid webhook verify token');
    return;
  }

  // 2. Meta Delivery Status Webhooks (POST)
  if (req.method === 'POST') {
    const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    const entries = req.body?.entry ?? [];
    for (const entry of entries) {
      for (const change of entry.changes ?? []) {
        for (const s of change.value?.statuses ?? []) {
          if (!supabaseUrl || !serviceKey || !s.id) continue;

          const updateBody: Record<string, unknown> = {};
          if (s.status === 'delivered' || s.status === 'read') {
            updateBody.whatsapp_status = 'DELIVERED';
            updateBody.whatsapp_delivered_at = s.timestamp
              ? new Date(Number(s.timestamp) * 1000).toISOString()
              : new Date().toISOString();
          } else if (s.status === 'failed') {
            updateBody.whatsapp_status = 'FAILED';
            updateBody.whatsapp_error =
              s.errors?.[0]?.title || s.errors?.[0]?.message || 'WhatsApp delivery failed';
          } else if (s.status === 'sent') {
            updateBody.whatsapp_status = 'SENT';
          }

          if (Object.keys(updateBody).length > 0) {
            await fetch(
              `${supabaseUrl}/rest/v1/orders?whatsapp_message_id=eq.${encodeURIComponent(s.id)}`,
              {
                method: 'PATCH',
                headers: {
                  apikey: serviceKey,
                  Authorization: `Bearer ${serviceKey}`,
                  'Content-Type': 'application/json',
                },
                body: JSON.stringify(updateBody),
              }
            );
          }
        }
      }
    }

    res.status(200).json({ received: true });
    return;
  }

  res.status(405).json({ error: 'Method not allowed' });
}
