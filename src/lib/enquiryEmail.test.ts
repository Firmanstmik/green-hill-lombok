// @vitest-environment node
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { handle, type Env } from '../../supabase/functions/notify-new-enquiry/handler';
import {
  PREVIEW_FIXTURES,
  adminEnquiryUrl,
  decideNotification,
  parseRecipients,
  renderEnquiryEmail,
  type EnquiryNotice,
} from '../../supabase/functions/_shared/enquiryEmail';

const env: Env = {
  url: 'https://project.supabase.co',
  serviceKey: 'service-key',
  resendKey: 're_test_not_a_real_key',
  from: 'Green Hill Lombok <hello@example.com>',
  recipients: ' admin@example.com, admin@example.com, not-an-email, second@example.com ',
  siteUrl: 'https://green-hill.example',
  webhookSecret: 'whsec-test',
};

const enquiryId = '11111111-1111-4111-8111-111111111111';

const enquiryRow = {
  id: enquiryId,
  created_at: '2026-09-27T12:14:00.000Z',
  name: 'John Smith',
  email: 'john@example.com',
  whatsapp: '+44 7700 900123',
  country: 'United Kingdom',
  enquiry_type: 'South Lombok land',
  message: 'I would like to learn more about the land.',
  source: 'opportunity',
  opportunity_id: '22222222-2222-4222-8222-222222222222',
  opportunity_title: 'South Coast Hillside Land',
  budget: 'Price on request',
  objective: 'Long-term investment',
  timeframe: '6–12 months',
  interests: ['Land'],
  company: null,
  investor_type: null,
};

function filesUnder(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return filesUnder(path);
    return /\.(tsx?|js|css|html)$/.test(name) && !name.includes('.test.') ? [path] : [];
  });
}

function webhook(body: unknown, secret = env.webhookSecret) {
  return new Request('https://fn/notify-new-enquiry', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-green-hill-webhook-secret': secret },
    body: JSON.stringify(body),
  });
}

function insertEvent() {
  return { type: 'INSERT', table: 'enquiries', schema: 'public', record: { id: enquiryId } };
}

describe('enquiry email', () => {
  it('parses recipients without duplicates or invalid addresses', () => {
    expect(parseRecipients(env.recipients)).toEqual(['admin@example.com', 'second@example.com']);
    expect(parseRecipients('')).toEqual([]);
    expect(parseRecipients(undefined)).toEqual([]);
  });

  it('builds a configurable admin deep link and never a hardcoded production host', () => {
    const url = adminEnquiryUrl('https://green-hill.example', enquiryId);
    expect(url).toBe(`https://green-hill.example/en/admin/enquiries?id=${enquiryId}`);
    expect(url).not.toContain('vercel.app');
  });

  it('renders a complete enquiry, and omits empty message, budget and WhatsApp', () => {
    const full = renderEnquiryEmail(PREVIEW_FIXTURES.complete, 'https://green-hill.example');
    expect(full.subject).toBe('New Investor Enquiry — Green Hill Lombok');
    expect(full.html).toContain('John Smith');
    expect(full.html).toContain('A new investor enquiry has been received through Green Hill Lombok.');
    expect(full.html).toContain('View enquiry');
    expect(full.html).toContain('/en/admin/enquiries?id=');
    expect(full.html).toContain('Reply by email');
    expect(full.html).toContain('https://wa.me/447700900123');
    expect(full.html).not.toContain('<script');
    expect(full.html).not.toContain('localhost');

    const quiet = renderEnquiryEmail(PREVIEW_FIXTURES.minimal, 'https://green-hill.example');
    expect(quiet.html).not.toContain('>Message<');
    expect(quiet.html).not.toContain('mailto:');
    expect(quiet.html).toContain('https://wa.me/6281200000000');
    expect(quiet.subject).toContain('Green Hill Lombok');
  });

  it('localises the subject and shows an opportunity only when one is attached', () => {
    const nl = renderEnquiryEmail(PREVIEW_FIXTURES.opportunity, 'https://green-hill.example');
    expect(nl.subject).toBe('Nieuwe vraag — South Coast Hillside Land | Green Hill');
    expect(nl.html).toContain('/en/property/demo-south-coast-hillside-land');
    expect(nl.html).not.toContain('>Bericht<');

    const id = renderEnquiryEmail({ ...PREVIEW_FIXTURES.complete, locale: 'id' }, 'https://green-hill.example');
    expect(id.subject).toBe('Pertanyaan Investor Baru — Green Hill Lombok');
    expect(id.html).toContain('Lihat pertanyaan');

    const es = renderEnquiryEmail({ ...PREVIEW_FIXTURES.minimal, locale: 'es', name: 'Lucía' }, 'https://green-hill.example');
    expect(es.html).toContain('Lucía');
    expect(es.html).toContain('Nueva consulta');

    const plain = renderEnquiryEmail(
      { ...PREVIEW_FIXTURES.complete, opportunityTitle: '', message: '', whatsapp: '', budget: '', timeframe: '' },
      'https://green-hill.example',
    );
    expect(plain.html).not.toContain('South Coast');
    expect(plain.html).not.toContain('wa.me');
    expect(plain.subject).not.toContain('|');
  });

  it('does not send a second email after a successful notification', () => {
    expect(decideNotification(null, 0)).toBe('send');
    expect(
      decideNotification({ id: 'n', status: 'sent', attempt_count: 1, updated_at: '2026-09-27T12:14:00.000Z' }, Date.now()),
    ).toBe('skip_sent');
    expect(
      decideNotification({ id: 'n', status: 'pending', attempt_count: 1, updated_at: new Date().toISOString() }, Date.now()),
    ).toBe('skip_inflight');
    expect(
      decideNotification({ id: 'n', status: 'failed', attempt_count: 3, updated_at: '2026-09-27T12:00:00.000Z' }, Date.now()),
    ).toBe('exhausted');
    expect(
      decideNotification({ id: 'n', status: 'failed', attempt_count: 1, updated_at: '2026-09-27T12:00:00.000Z' }, Date.now()),
    ).toBe('send');
  });

  it('keeps private opportunity links on the private route', () => {
    const notice: EnquiryNotice = { ...PREVIEW_FIXTURES.opportunity, opportunityPrivate: true, locale: 'en' };
    const email = renderEnquiryEmail(notice, 'https://green-hill.example');
    expect(email.html).toContain('/en/private/demo-south-coast-hillside-land');
    expect(email.html).not.toContain('/en/property/');
  });
});

describe('notify-new-enquiry function', () => {
  function fakeFetch(options?: { notifications?: unknown[]; resendStatus?: number }) {
    const calls: { url: string; init?: RequestInit }[] = [];
    const fetchFn = vi.fn(async (url: string, init?: RequestInit) => {
      calls.push({ url, init });
      if (url.includes('/enquiries?')) return Response.json([enquiryRow]);
      if (url.includes('/properties?')) {
        return Response.json([{ title: 'South Coast Hillside Land', slug: 'demo-south-coast-hillside-land', visibility: 'public' }]);
      }
      if (url.includes('/enquiry_notifications?') && (!init?.method || init.method === 'GET')) {
        return Response.json(options?.notifications ?? []);
      }
      if (url.endsWith('/enquiry_notifications') && init?.method === 'POST') {
        return Response.json([{ id: 'notice-1', status: 'pending', attempt_count: 1 }]);
      }
      if (url.includes('/enquiry_notifications?') && init?.method === 'PATCH') return Response.json([]);
      if (url.includes('api.resend.com')) {
        return Response.json(
          options?.resendStatus && options.resendStatus >= 400 ? { message: 'rejected' } : { id: 'msg_1' },
          { status: options?.resendStatus ?? 200 },
        );
      }
      throw new Error(`unexpected ${url}`);
    });
    return { fetchFn, calls };
  }

  it('refuses a request without the webhook secret and does not call Resend', async () => {
    const { fetchFn, calls } = fakeFetch();
    const response = await handle(webhook(insertEvent(), 'wrong'), env, fetchFn);
    expect(response.status).toBe(401);
    expect(calls).toHaveLength(0);
  });

  it('ignores updates and status changes', async () => {
    const { fetchFn, calls } = fakeFetch();
    const response = await handle(webhook({ type: 'UPDATE', table: 'enquiries', record: { id: enquiryId } }), env, fetchFn);
    expect(response.status).toBe(202);
    expect(calls).toHaveLength(0);
  });

  it('sends once for a new enquiry and records the provider id', async () => {
    const { fetchFn, calls } = fakeFetch();
    const response = await handle(webhook(insertEvent()), env, fetchFn);
    expect(response.status).toBe(200);
    const sent = calls.find((call) => call.url.includes('api.resend.com'));
    const body = JSON.parse(String(sent?.init?.body));
    expect(body.to).toEqual(['admin@example.com', 'second@example.com']);
    expect(body.subject).toContain('South Coast Hillside Land');
    expect(body.html).toContain(`/en/admin/enquiries?id=${enquiryId}`);
    expect(calls.some((call) => call.url.includes('/enquiries?') && call.init?.method === 'DELETE')).toBe(false);
    const recorded = calls.find((call) => call.init?.method === 'PATCH' && String(call.init.body).includes('msg_1'));
    expect(recorded).toBeTruthy();
  });

  it('does not send again when the notification was already sent', async () => {
    const { fetchFn, calls } = fakeFetch({
      notifications: [{ id: 'notice-1', status: 'sent', attempt_count: 1, updated_at: '2026-09-27T12:14:00.000Z' }],
    });
    const response = await handle(webhook(insertEvent()), env, fetchFn);
    expect((await response.json()).skipped).toBe('skip_sent');
    expect(calls.some((call) => call.url.includes('api.resend.com'))).toBe(false);
  });

  it('records a failed send without deleting the enquiry', async () => {
    const { fetchFn, calls } = fakeFetch({ resendStatus: 422 });
    const response = await handle(webhook(insertEvent()), env, fetchFn);
    expect(response.status).toBe(502);
    expect(calls.some((call) => call.init?.method === 'DELETE')).toBe(false);
    const failed = calls.find((call) => call.init?.method === 'PATCH' && String(call.init.body).includes('failed'));
    expect(failed).toBeTruthy();
  });

  it('does not call Resend when the sender or recipients are not configured', async () => {
    const { fetchFn, calls } = fakeFetch();
    const response = await handle(webhook(insertEvent()), { ...env, from: '', recipients: '' }, fetchFn);
    expect(response.status).toBe(200);
    expect((await response.json()).error).toBe('config_missing');
    expect(calls).toHaveLength(0);
  });
});

describe('enquiry notification secrets stay off the website', () => {
  it('does not put the Resend key or service role into the client source', () => {
    const bundled = filesUnder('src').map((file) => readFileSync(file, 'utf8')).join('\n');
    expect(bundled).not.toContain('RESEND_API_KEY');
    expect(bundled).not.toContain('SUPABASE_SERVICE_ROLE_KEY');
    expect(bundled).not.toContain('ENQUIRY_WEBHOOK_SECRET');
  });

  it('locks the notification table to admins in the migration', () => {
    const sql = readFileSync('supabase/migrations/20261006_enquiry_notifications.sql', 'utf8');
    expect(sql).toContain('ENABLE ROW LEVEL SECURITY');
    expect(sql).toContain('REVOKE ALL ON public.enquiry_notifications FROM anon, authenticated');
    expect(sql).toContain('USING (public.is_admin())');
    expect(sql).not.toContain('GRANT INSERT');
    expect(sql).not.toContain('GRANT ALL');
    const grants = readFileSync('supabase/migrations/20261007_enquiry_notification_grants.sql', 'utf8');
    expect(grants).toContain('GRANT SELECT ON public.enquiries TO service_role');
    expect(grants).toContain('GRANT SELECT, INSERT, UPDATE ON public.enquiry_notifications TO service_role');
    expect(grants).not.toContain('TO anon');
    expect(grants).not.toContain('TO authenticated');
  });
});
