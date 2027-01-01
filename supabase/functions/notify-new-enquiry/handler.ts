/**
 * notify-new-enquiry
 *
 * Database webhook (INSERT on public.enquiries) → this function → Resend.
 * The service key and Resend key stay in Supabase secrets. The enquiry row
 * in the database is the source of truth; the webhook body only supplies the id.
 */
import {
  MAX_ATTEMPTS,
  asLocale,
  decideNotification,
  parseRecipients,
  renderEnquiryEmail,
  senderAddress,
  siteOrigin,
  type EnquiryNotice,
  type NotificationRow,
} from '../_shared/enquiryEmail.ts';

export type Env = {
  url: string;
  serviceKey: string;
  resendKey: string;
  from: string;
  recipients: string;
  siteUrl: string;
  webhookSecret: string;
};

type Fetch = (input: string, init?: RequestInit) => Promise<Response>;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function json(status: number, body: Record<string, unknown>) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

function text(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function noticeFromRow(row: Record<string, unknown>, property?: Record<string, unknown> | null): EnquiryNotice {
  const visibility = text(property?.visibility);
  return {
    id: text(row.id),
    createdAt: text(row.created_at),
    name: text(row.name),
    email: text(row.email),
    whatsapp: text(row.whatsapp),
    country: text(row.country),
    enquiryType: text(row.enquiry_type),
    message: text(row.message),
    source: text(row.source),
    opportunityId: text(row.opportunity_id),
    opportunityTitle: text(property?.title) || text(row.opportunity_title),
    opportunityKey: text(property?.slug) || text(row.opportunity_id),
    opportunityPrivate: visibility === 'private',
    budget: text(row.budget),
    objective: text(row.objective),
    timeframe: text(row.timeframe),
    interests: Array.isArray(row.interests) ? row.interests.map(text).filter(Boolean) : [],
    company: text(row.company),
    investorType: text(row.investor_type),
    locale: asLocale(row.locale),
  };
}

export async function handle(request: Request, env: Env, fetchFn: Fetch = fetch): Promise<Response> {
  if (request.method !== 'POST') return json(405, { ok: false, error: 'method' });

  const provided = request.headers.get('x-green-hill-webhook-secret') ?? '';
  if (!env.webhookSecret || !safeEqual(provided, env.webhookSecret)) {
    return json(401, { ok: false, error: 'unauthorized' });
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return json(400, { ok: false, error: 'invalid_body' });
  }

  const record = body.record as Record<string, unknown> | undefined;
  const enquiryId = text(record?.id);
  const event = text(body.type).toUpperCase();
  const table = text(body.table);
  if (event !== 'INSERT' || table !== 'enquiries' || !UUID.test(enquiryId)) {
    return json(202, { ok: true, skipped: 'not_a_new_enquiry' });
  }

  const origin = siteOrigin(env.siteUrl);
  const from = senderAddress(env.from);
  const recipients = parseRecipients(env.recipients);
  if (!origin || !from || !env.resendKey || recipients.length === 0) {
    console.log(JSON.stringify({ enquiryId, result: 'config_missing' }));
    return json(200, { ok: false, error: 'config_missing' });
  }

  const headers = {
    apikey: env.serviceKey,
    Authorization: `Bearer ${env.serviceKey}`,
    'Content-Type': 'application/json',
  };

  const enquiryRes = await fetchFn(
    `${env.url}/rest/v1/enquiries?id=eq.${enquiryId}&select=id,created_at,name,email,whatsapp,country,enquiry_type,message,source,opportunity_id,opportunity_title,budget,objective,timeframe,interests,company,investor_type`,
    { headers },
  );
  if (!enquiryRes.ok) {
    console.log(JSON.stringify({ enquiryId, result: 'enquiry_fetch_failed', status: enquiryRes.status }));
    return json(502, { ok: false, error: 'enquiry_fetch_failed' });
  }
  const rows = (await enquiryRes.json()) as Record<string, unknown>[];
  const enquiry = rows[0];
  if (!enquiry) return json(202, { ok: true, skipped: 'enquiry_missing' });

  let property: Record<string, unknown> | null = null;
  const opportunityId = text(enquiry.opportunity_id);
  if (opportunityId) {
    const propertyRes = await fetchFn(
      `${env.url}/rest/v1/properties?id=eq.${opportunityId}&select=title,slug,visibility`,
      { headers },
    );
    if (propertyRes.ok) {
      const properties = (await propertyRes.json()) as Record<string, unknown>[];
      property = properties[0] ?? null;
    }
  }

  const existingRes = await fetchFn(
    `${env.url}/rest/v1/enquiry_notifications?enquiry_id=eq.${enquiryId}&notification_type=eq.new_enquiry&select=id,status,attempt_count,updated_at`,
    { headers },
  );
  if (!existingRes.ok) return json(502, { ok: false, error: 'notification_fetch_failed' });
  const existing = ((await existingRes.json()) as NotificationRow[])[0] ?? null;
  const decision = decideNotification(existing, Date.now());
  if (decision !== 'send') {
    console.log(JSON.stringify({ enquiryId, result: decision }));
    return json(200, { ok: true, skipped: decision });
  }

  const attempt = (existing?.attempt_count ?? 0) + 1;
  const claimBody = {
    enquiry_id: enquiryId,
    notification_type: 'new_enquiry',
    status: 'pending',
    attempt_count: attempt,
    updated_at: new Date().toISOString(),
  };
  const claim = existing
    ? await fetchFn(
        `${env.url}/rest/v1/enquiry_notifications?id=eq.${existing.id}&status=neq.sent&attempt_count=lt.${MAX_ATTEMPTS}`,
        { method: 'PATCH', headers: { ...headers, Prefer: 'return=representation' }, body: JSON.stringify(claimBody) },
      )
    : await fetchFn(`${env.url}/rest/v1/enquiry_notifications`, {
        method: 'POST',
        headers: { ...headers, Prefer: 'return=representation' },
        body: JSON.stringify(claimBody),
      });
  if (!claim.ok) {
    console.log(JSON.stringify({ enquiryId, result: 'claim_failed', status: claim.status }));
    return json(200, { ok: true, skipped: 'claim_failed' });
  }
  const claimed = (await claim.json()) as NotificationRow[];
  const notification = claimed[0];
  if (!notification?.id) return json(200, { ok: true, skipped: 'already_claimed' });

  const notice = noticeFromRow(enquiry, property);
  const email = renderEnquiryEmail(notice, origin);
  console.log(JSON.stringify({ enquiryId, result: 'sending', attempt }));

  const sent = await fetchFn('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.resendKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from, to: recipients, subject: email.subject, html: email.html, text: email.text }),
  });
  const provider = (await sent.json().catch(() => ({}))) as { id?: string; message?: string };

  if (!sent.ok) {
    await fetchFn(`${env.url}/rest/v1/enquiry_notifications?id=eq.${notification.id}`, {
      method: 'PATCH',
      headers,
      body: JSON.stringify({
        status: 'failed',
        last_error: text(provider.message).slice(0, 300) || `resend_${sent.status}`,
        updated_at: new Date().toISOString(),
      }),
    });
    console.log(JSON.stringify({ enquiryId, result: 'failed', attempt, status: sent.status }));
    return json(attempt >= MAX_ATTEMPTS ? 200 : 502, { ok: false, error: 'send_failed' });
  }

  await fetchFn(`${env.url}/rest/v1/enquiry_notifications?id=eq.${notification.id}`, {
    method: 'PATCH',
    headers,
    body: JSON.stringify({
      status: 'sent',
      provider_message_id: text(provider.id).slice(0, 120) || null,
      sent_at: new Date().toISOString(),
      last_error: null,
      updated_at: new Date().toISOString(),
    }),
  });
  console.log(JSON.stringify({ enquiryId, result: 'sent', messageId: text(provider.id) }));
  return json(200, { ok: true, sent: true });
}
