/**
 * The picture of a shared link: the photograph of a note, an opportunity or a
 * page, in the Green Hill frame, as a light JPEG (WhatsApp skips heavy images
 * and many apps do not read WebP).
 *
 *   /api/og?note=<slug>   /api/og?property=<slug or id>   /api/og?page=<key>&slot=<media slot>
 *
 * Reads published data with the public anon key, and only ever fetches files
 * from this project's own public storage. Anything else gets the ready-made
 * picture of the page. Self-contained on purpose: Vercel does not bundle
 * imports from src/ for Node functions.
 */
import { FRAME } from './_card.js';

const PUBLIC_STATUSES = 'in.(available,reserved,sold)';
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const LIMIT = 290 * 1024;

const wait = (ms) => ({ signal: AbortSignal.timeout(ms) });
const url = (value) => (value && typeof value === 'object' ? url(value.url) : typeof value === 'string' ? value.trim() : '');

async function rows(base, key, query) {
  const response = await fetch(`${base}/rest/v1/${query}`, { headers: { apikey: key, Authorization: `Bearer ${key}` }, ...wait(3000) });
  const data = response.ok ? await response.json() : [];
  return Array.isArray(data) ? data : [];
}

async function candidates(base, key, ask) {
  if (ask.note) {
    const [note] = await rows(base, key, `notes?select=cover_image,og_image&status=eq.published&slug=eq.${encodeURIComponent(ask.note)}&limit=1`);
    return [note?.og_image, note?.cover_image];
  }
  if (ask.property) {
    const column = UUID.test(ask.property) ? 'id' : 'slug';
    const [row] = await rows(base, key, `properties?select=og_image,image_url,images&visibility=eq.public&status=${PUBLIC_STATUSES}&${column}=eq.${encodeURIComponent(ask.property)}&limit=1`);
    return [row?.og_image, row?.image_url, ...(Array.isArray(row?.images) ? row.images : [])];
  }
  const found = await rows(base, key, `site_content?select=page_key,media&status=eq.published&locale=eq.*&page_key=in.(${encodeURIComponent(ask.page)},seo)`);
  const media = Object.assign({}, ...found.map((row) => row.media ?? {}));
  return [media[ask.slot], media['seo.default.image']];
}

export async function card(photo) {
  const { default: sharp } = await import('sharp');
  const base = await sharp(photo).rotate().resize(1200, 630, { fit: 'cover', position: 'attention' }).flatten({ background: '#fbfbf6' }).toBuffer();
  const whole = await sharp(base).composite([{ input: Buffer.from(FRAME, 'base64') }]).png().toBuffer();
  let out;
  for (const quality of [84, 76, 68, 58]) {
    out = await sharp(whole).jpeg({ quality, mozjpeg: true }).toBuffer();
    if (out.length <= LIMIT) break;
  }
  return out;
}

export default async function handler(request, response) {
  const query = new URL(request.url, 'https://local').searchParams;
  const ask = {};
  for (const name of ['note', 'property', 'page', 'slot']) {
    const value = query.get(name) ?? '';
    if (/^[\p{L}\p{N}._-]{1,160}$/u.test(value)) ask[name] = value;
  }
  const instead = ask.note ? 'intelligence' : ask.property ? 'properties' : 'home';
  try {
    const base = (process.env.VITE_SUPABASE_URL ?? '').trim().replace(/\/+$/, '');
    const key = (process.env.VITE_SUPABASE_ANON_KEY ?? '').trim();
    if (!base || !key || !(ask.note || ask.property || ask.page)) throw new Error('nothing to show');
    const source = (await candidates(base, key, ask)).map(url).find((file) => file.startsWith(`${base}/storage/v1/object/public/`));
    if (!source) throw new Error('no photograph');
    const file = await fetch(source, { redirect: 'error', ...wait(5000) });
    if (!file.ok) throw new Error('photograph unavailable');
    const picture = await card(Buffer.from(await file.arrayBuffer()));
    response.statusCode = 200;
    response.setHeader('content-type', 'image/jpeg');
    response.setHeader('cache-control', 'public, max-age=86400, s-maxage=604800, stale-while-revalidate=2592000');
    response.end(picture);
  } catch {
    response.statusCode = 302;
    response.setHeader('location', `/share/${instead}.jpg`);
    response.setHeader('cache-control', 'public, max-age=60, s-maxage=60');
    response.end();
  }
}
