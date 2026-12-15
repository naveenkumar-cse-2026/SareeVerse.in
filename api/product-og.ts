interface OgRequest {
  headers?: Record<string, string | string[] | undefined>;
  query?: Record<string, string | string[] | undefined>;
}

interface OgResponse {
  status: (code: number) => OgResponse;
  setHeader: (name: string, value: string) => void;
  send: (body: string) => void;
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function isUuid(val: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(val);
}

export default async function handler(req: OgRequest, res: OgResponse) {
  const rawSlug = req.query?.slug;
  const slug = Array.isArray(rawSlug) ? rawSlug[0] : (rawSlug ?? '');
  const hostHeader = req.headers?.['x-forwarded-host'] || req.headers?.host || 'sareeversein.vercel.app';
  const host = Array.isArray(hostHeader) ? hostHeader[0] : hostHeader;
  const origin = host.startsWith('localhost') ? `http://${host}` : `https://${host}`;

  // Fetch base index.html from our own deployment
  let html = '';
  try {
    const indexRes = await fetch(`${origin}/index.html`);
    if (indexRes.ok) {
      html = await indexRes.text();
    }
  } catch {
    // Fallback handled below
  }

  if (!html) {
    html = `<!doctype html><html lang="en"><head><meta charset="UTF-8" /><meta name="viewport" content="width=device-width, initial-scale=1.0" /><title>SareeVerse</title></head><body><div id="root"></div></body></html>`;
  }

  const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const supabaseKey =
    process.env.VITE_SUPABASE_PUBLISHABLE_KEY || process.env.SUPABASE_PUBLISHABLE_KEY;

  let ogTitle = 'SareeVerse — Every Saree, A New Story.';
  let ogDesc =
    'Handwoven Kanchipuram silks, Banarasi brocades, and designer sarees from SareeVerse.';
  let ogImage = `${origin}/images/hero-model-1.jpg`;
  const ogUrl = `${origin}/product/${encodeURIComponent(slug)}`;

  if (supabaseUrl && supabaseKey && slug) {
    try {
      const filter = isUuid(slug)
        ? `id=eq.${encodeURIComponent(slug)}`
        : `slug=eq.${encodeURIComponent(slug)}`;
      const apiUrl = `${supabaseUrl}/rest/v1/products?${filter}&select=id,name,slug,description,price,colour,fabric_type,images:product_images(image_url,is_primary,display_order)&limit=1`;

      const prodRes = await fetch(apiUrl, {
        headers: {
          apikey: supabaseKey,
          Authorization: `Bearer ${supabaseKey}`,
        },
      });

      if (prodRes.ok) {
        const rows = (await prodRes.json()) as Array<{
          id: string;
          name: string;
          slug: string;
          description?: string;
          price: number;
          colour: string;
          fabric_type: string;
          images?: Array<{ image_url: string; is_primary: boolean; display_order: number }>;
        }>;
        const p = rows[0];
        if (p) {
          const priceFormatted = `₹${Number(p.price).toLocaleString('en-IN')}`;
          ogTitle = `${p.name} — ${priceFormatted} | SareeVerse`;
          ogDesc =
            p.description?.trim().slice(0, 155) ||
            `${p.colour} ${p.fabric_type} Saree at ${priceFormatted}. Shop on SareeVerse.`;
          const sortedImages = [...(p.images ?? [])].sort((a, b) => {
            if (a.is_primary !== b.is_primary) return a.is_primary ? -1 : 1;
            return a.display_order - b.display_order;
          });
          if (sortedImages[0]?.image_url) {
            ogImage = sortedImages[0].image_url;
          }
        }
      }
    } catch {
      // Keep default SareeVerse OG tags on transient error
    }
  }

  const metaTags = `
    <title>${escapeHtml(ogTitle)}</title>
    <meta property="og:type" content="product" />
    <meta property="og:site_name" content="SareeVerse" />
    <meta property="og:title" content="${escapeHtml(ogTitle)}" />
    <meta property="og:description" content="${escapeHtml(ogDesc)}" />
    <meta property="og:image" content="${escapeHtml(ogImage)}" />
    <meta property="og:url" content="${escapeHtml(ogUrl)}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeHtml(ogTitle)}" />
    <meta name="twitter:description" content="${escapeHtml(ogDesc)}" />
    <meta name="twitter:image" content="${escapeHtml(ogImage)}" />
  `;

  const injectedHtml = html
    .replace(/<title>.*?<\/title>/i, '')
    .replace('</head>', `${metaTags}</head>`);

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 's-maxage=60, stale-while-revalidate=300');
  res.status(200).send(injectedHtml);
}
