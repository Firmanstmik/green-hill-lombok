/**
 * Green Hill new-enquiry notification.
 * Plain TypeScript: no Deno APIs, no secrets, no network.
 * The Edge Function fetches the database row and passes it here.
 */

export const MAX_ATTEMPTS = 3;
export const INFLIGHT_MS = 2 * 60 * 1000;
export const TIMEZONE = 'Asia/Makassar';

export type EnquiryLocale = 'en' | 'id' | 'nl' | 'es';

export type EnquiryNotice = {
  id: string;
  createdAt: string;
  name: string;
  email: string;
  whatsapp: string;
  country: string;
  enquiryType: string;
  message: string;
  source: string;
  opportunityId: string;
  opportunityTitle: string;
  opportunityKey: string;
  opportunityPrivate: boolean;
  budget: string;
  objective: string;
  timeframe: string;
  interests: string[];
  company: string;
  investorType: string;
  locale: EnquiryLocale;
};

export type NotificationRow = {
  id: string;
  status: 'pending' | 'sent' | 'failed';
  attempt_count: number;
  updated_at: string;
};

export type NoticeDecision = 'send' | 'skip_sent' | 'skip_inflight' | 'exhausted';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const LOCALES: EnquiryLocale[] = ['en', 'id', 'nl', 'es'];

export function asLocale(value: unknown): EnquiryLocale {
  return LOCALES.includes(value as EnquiryLocale) ? (value as EnquiryLocale) : 'en';
}

export function parseRecipients(raw: string | undefined | null): string[] {
  if (!raw) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const part of raw.split(/[,;\n]/)) {
    const email = part.trim().toLowerCase();
    if (!email || !EMAIL.test(email) || seen.has(email)) continue;
    seen.add(email);
    out.push(email);
  }
  return out;
}

/** Absolute https origin. Localhost and bare domains are rejected. */
export function siteOrigin(raw: string | undefined | null): string | null {
  const value = (raw ?? '').trim().replace(/\/+$/, '');
  if (!/^https:\/\/[a-z0-9.-]+(?::\d+)?$/i.test(value)) return null;
  if (/localhost|127\.0\.0\.1/i.test(value)) return null;
  return value;
}

export function senderAddress(raw: string | undefined | null): string | null {
  const value = (raw ?? '').trim();
  if (!value || value.length > 200) return null;
  const angle = value.match(/<([^>]+)>\s*$/);
  const email = (angle ? angle[1] : value).trim().toLowerCase();
  return EMAIL.test(email) ? value : null;
}

export function decideNotification(row: NotificationRow | null, now: number): NoticeDecision {
  if (!row) return 'send';
  if (row.status === 'sent') return 'skip_sent';
  if (row.attempt_count >= MAX_ATTEMPTS) return 'exhausted';
  if (row.status === 'pending') {
    const updated = Date.parse(row.updated_at);
    if (Number.isFinite(updated) && now - updated < INFLIGHT_MS) return 'skip_inflight';
  }
  return 'send';
}

export function adminEnquiryUrl(origin: string, enquiryId: string): string {
  return `${origin}/en/admin/enquiries?id=${encodeURIComponent(enquiryId)}`;
}

export function opportunityUrl(origin: string, notice: EnquiryNotice): string | null {
  const key = notice.opportunityKey || notice.opportunityId;
  if (!key) return null;
  const section = notice.opportunityPrivate ? 'private' : 'property';
  return `${origin}/en/${section}/${encodeURIComponent(key)}`;
}

export function whatsappUrl(number: string): string | null {
  const digits = number.replace(/[^\d]/g, '');
  return digits.length >= 7 ? `https://wa.me/${digits}` : null;
}

type Copy = {
  subject: string;
  subjectOpportunity: string;
  preheader: string;
  eyebrow: string;
  lead: string;
  from: string;
  interest: string;
  budget: string;
  objective: string;
  timeframe: string;
  country: string;
  company: string;
  investorType: string;
  message: string;
  opportunity: string;
  status: string;
  statusNew: string;
  received: string;
  viewEnquiry: string;
  reply: string;
  whatsapp: string;
  viewOpportunity: string;
  brandLine: string;
  place: string;
  closing: string;
  auto: string;
  sourcePrivate: string;
  sourceOpportunity: string;
  sourceGeneral: string;
};

const copy: Record<EnquiryLocale, Copy> = {
  en: {
    subject: 'New Investor Enquiry — Green Hill Lombok',
    subjectOpportunity: 'New Enquiry — {title} | Green Hill',
    preheader: 'A new investor enquiry has been received through Green Hill Lombok.',
    eyebrow: 'New enquiry',
    lead: 'A new investor enquiry has been received.',
    from: 'New enquiry from',
    interest: 'Interest',
    budget: 'Budget',
    objective: 'Objective',
    timeframe: 'Timeframe',
    country: 'Country',
    company: 'Company',
    investorType: 'Investor',
    message: 'Message',
    opportunity: 'Opportunity',
    status: 'Status',
    statusNew: 'New',
    received: 'Received',
    viewEnquiry: 'View enquiry',
    reply: 'Reply by email',
    whatsapp: 'WhatsApp',
    viewOpportunity: 'View opportunity',
    brandLine: 'Curated Land & Investments',
    place: 'South Lombok',
    closing: 'Private conversations. Considered opportunities.',
    auto: 'This notification was generated automatically from the Green Hill Lombok website.',
    sourcePrivate: 'Green Hill Private',
    sourceOpportunity: 'A selected opportunity',
    sourceGeneral: 'South Lombok',
  },
  id: {
    subject: 'Pertanyaan Investor Baru — Green Hill Lombok',
    subjectOpportunity: 'Pertanyaan Baru — {title} | Green Hill',
    preheader: 'Sebuah pertanyaan investor baru telah diterima melalui Green Hill Lombok.',
    eyebrow: 'Pertanyaan baru',
    lead: 'Sebuah pertanyaan investor baru telah diterima.',
    from: 'Pertanyaan baru dari',
    interest: 'Minat',
    budget: 'Anggaran',
    objective: 'Tujuan',
    timeframe: 'Jangka waktu',
    country: 'Negara',
    company: 'Perusahaan',
    investorType: 'Investor',
    message: 'Pesan',
    opportunity: 'Peluang',
    status: 'Status',
    statusNew: 'Baru',
    received: 'Diterima',
    viewEnquiry: 'Lihat pertanyaan',
    reply: 'Balas melalui email',
    whatsapp: 'WhatsApp',
    viewOpportunity: 'Lihat peluang',
    brandLine: 'Lahan & investasi terkurasi',
    place: 'Lombok Selatan',
    closing: 'Percakapan yang privat. Peluang yang dipertimbangkan.',
    auto: 'Pemberitahuan ini dibuat secara otomatis dari situs Green Hill Lombok.',
    sourcePrivate: 'Green Hill Private',
    sourceOpportunity: 'Peluang terpilih',
    sourceGeneral: 'Lombok Selatan',
  },
  nl: {
    subject: 'Nieuwe investeerdersvraag — Green Hill Lombok',
    subjectOpportunity: 'Nieuwe vraag — {title} | Green Hill',
    preheader: 'Er is een nieuwe investeerdersvraag ontvangen via Green Hill Lombok.',
    eyebrow: 'Nieuwe vraag',
    lead: 'Er is een nieuwe investeerdersvraag ontvangen.',
    from: 'Nieuwe vraag van',
    interest: 'Interesse',
    budget: 'Budget',
    objective: 'Doel',
    timeframe: 'Termijn',
    country: 'Land',
    company: 'Bedrijf',
    investorType: 'Investeerder',
    message: 'Bericht',
    opportunity: 'Kans',
    status: 'Status',
    statusNew: 'Nieuw',
    received: 'Ontvangen',
    viewEnquiry: 'Bekijk vraag',
    reply: 'Antwoord per e-mail',
    whatsapp: 'WhatsApp',
    viewOpportunity: 'Bekijk kans',
    brandLine: 'Geselecteerd land & investeringen',
    place: 'Zuid-Lombok',
    closing: 'Privégesprekken. Zorgvuldig gekozen kansen.',
    auto: 'Deze melding is automatisch aangemaakt via de website van Green Hill Lombok.',
    sourcePrivate: 'Green Hill Private',
    sourceOpportunity: 'Een geselecteerde kans',
    sourceGeneral: 'Zuid-Lombok',
  },
  es: {
    subject: 'Nueva consulta de inversor — Green Hill Lombok',
    subjectOpportunity: 'Nueva consulta — {title} | Green Hill',
    preheader: 'Se ha recibido una nueva consulta de inversor a través de Green Hill Lombok.',
    eyebrow: 'Nueva consulta',
    lead: 'Se ha recibido una nueva consulta de inversor.',
    from: 'Nueva consulta de',
    interest: 'Interés',
    budget: 'Presupuesto',
    objective: 'Objetivo',
    timeframe: 'Plazo',
    country: 'País',
    company: 'Empresa',
    investorType: 'Inversor',
    message: 'Mensaje',
    opportunity: 'Oportunidad',
    status: 'Estado',
    statusNew: 'Nueva',
    received: 'Recibida',
    viewEnquiry: 'Ver consulta',
    reply: 'Responder por email',
    whatsapp: 'WhatsApp',
    viewOpportunity: 'Ver oportunidad',
    brandLine: 'Terreno e inversiones seleccionados',
    place: 'Lombok Sur',
    closing: 'Conversaciones privadas. Oportunidades consideradas.',
    auto: 'Esta notificación se generó automáticamente desde el sitio de Green Hill Lombok.',
    sourcePrivate: 'Green Hill Private',
    sourceOpportunity: 'Una oportunidad seleccionada',
    sourceGeneral: 'Lombok Sur',
  },
};

function esc(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function clip(value: string, max: number): string {
  const text = value.trim();
  if (text.length <= max) return text;
  return `${text.slice(0, max - 1).trimEnd()}…`;
}

function interestOf(notice: EnquiryNotice, text: Copy): string {
  if (notice.enquiryType) return notice.enquiryType;
  if (notice.interests.length) return notice.interests.join(', ');
  if (notice.source === 'private') return text.sourcePrivate;
  if (notice.source === 'opportunity') return text.sourceOpportunity;
  return text.sourceGeneral;
}

export function formatReceived(iso: string, locale: EnquiryLocale): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const tag = locale === 'id' ? 'id-ID' : locale === 'nl' ? 'nl-NL' : locale === 'es' ? 'es-ES' : 'en-GB';
  const day = new Intl.DateTimeFormat(tag, {
    timeZone: TIMEZONE,
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
  const time = new Intl.DateTimeFormat(tag, {
    timeZone: TIMEZONE,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date);
  return `${day} · ${time} WITA`;
}

export function enquirySubject(notice: EnquiryNotice): string {
  const text = copy[notice.locale];
  if (!notice.opportunityTitle) return text.subject;
  return text.subjectOpportunity.replace('{title}', clip(notice.opportunityTitle, 60));
}

function row(label: string, value: string): string {
  if (!value.trim()) return '';
  return `<tr>
    <td style="padding:0 0 18px;">
      <p style="margin:0 0 4px;font-family:Arial,Helvetica,sans-serif;font-size:11px;line-height:16px;letter-spacing:0.16em;text-transform:uppercase;color:#8A7344;">${esc(label)}</p>
      <p style="margin:0;font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:24px;color:#17382E;">${esc(value)}</p>
    </td>
  </tr>`;
}

function link(href: string, label: string): string {
  return `<a href="${esc(href)}" style="font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:22px;color:#17382E;text-decoration:underline;">${esc(label)}</a>`;
}

export function renderEnquiryEmail(notice: EnquiryNotice, origin: string): { subject: string; html: string; text: string } {
  const text = copy[notice.locale];
  const subject = enquirySubject(notice);
  const adminUrl = adminEnquiryUrl(origin, notice.id);
  const reply = notice.email ? `mailto:${notice.email}` : '';
  const whatsapp = whatsappUrl(notice.whatsapp);
  const opportunity = notice.opportunityTitle ? opportunityUrl(origin, notice) : null;
  const received = formatReceived(notice.createdAt, notice.locale);
  const facts = [
    row(text.interest, interestOf(notice, text)),
    row(text.budget, notice.budget),
    row(text.objective, notice.objective),
    row(text.timeframe, notice.timeframe),
    row(text.country, notice.country),
    row(text.company, notice.company),
    row(text.investorType, notice.investorType),
    row(text.status, text.statusNew),
  ].join('');

  const message = notice.message.trim()
    ? `<tr><td style="padding:6px 40px 28px;">
        <p style="margin:0 0 10px;font-family:Arial,Helvetica,sans-serif;font-size:11px;line-height:16px;letter-spacing:0.16em;text-transform:uppercase;color:#8A7344;">${esc(text.message)}</p>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F7F4EE;">
          <tr>
            <td style="width:3px;background:#C79D5A;font-size:0;line-height:0;">&nbsp;</td>
            <td style="padding:18px 20px;font-family:Georgia,'Times New Roman',serif;font-size:17px;line-height:28px;color:#17382E;">${esc(notice.message).replace(/\n/g, '<br>')}</td>
          </tr>
        </table>
      </td></tr>`
    : '';

  const opportunityBlock = notice.opportunityTitle
    ? `<tr><td style="padding:0 40px 28px;">
        <p style="margin:0 0 4px;font-family:Arial,Helvetica,sans-serif;font-size:11px;line-height:16px;letter-spacing:0.16em;text-transform:uppercase;color:#8A7344;">${esc(text.opportunity)}</p>
        <p style="margin:0;font-family:Georgia,'Times New Roman',serif;font-size:20px;line-height:28px;color:#17382E;">${esc(notice.opportunityTitle)}</p>
      </td></tr>`
    : '';

  const secondary = [
    reply ? link(reply, text.reply) : '',
    whatsapp ? link(whatsapp, text.whatsapp) : '',
    opportunity ? link(opportunity, text.viewOpportunity) : '',
  ].filter(Boolean);

  const secondaryRow = secondary.length
    ? `<tr><td style="padding:18px 0 0;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:22px;color:#17382E;">${secondary.join('<span style="color:#C79D5A;">&nbsp;&nbsp;·&nbsp;&nbsp;</span>')}</td></tr>`
    : '';

  const contactLine = [notice.email, notice.whatsapp].filter(Boolean).map(esc).join('<br>');

  const html = `<!DOCTYPE html>
<html lang="${notice.locale}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${esc(subject)}</title>
</head>
<body style="margin:0;padding:0;background:#F1EDE5;">
  <div style="display:none;max-height:0;overflow:hidden;mso-hide:all;font-size:1px;line-height:1px;color:#F1EDE5;">${esc(text.preheader)}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F1EDE5;">
    <tr>
      <td align="center" style="padding:28px 12px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:640px;background:#FFFFFF;">
          <tr>
            <td style="background:#17382E;padding:36px 40px 32px;">
              <p style="margin:0;font-family:Georgia,'Times New Roman',serif;font-size:22px;line-height:26px;letter-spacing:0.22em;color:#F1EDE5;">GREEN HILL</p>
              <p style="margin:6px 0 0;font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:16px;letter-spacing:0.28em;color:#C79D5A;">LOMBOK</p>
              <p style="margin:14px 0 0;border-top:1px solid #C79D5A;padding-top:12px;font-family:Arial,Helvetica,sans-serif;font-size:11px;line-height:16px;letter-spacing:0.14em;text-transform:uppercase;color:#F1EDE5;">${esc(text.brandLine)}</p>
            </td>
          </tr>
          <tr>
            <td style="padding:40px 40px 8px;">
              <p style="margin:0 0 14px;font-family:Arial,Helvetica,sans-serif;font-size:11px;line-height:16px;letter-spacing:0.18em;text-transform:uppercase;color:#8A7344;">${esc(text.eyebrow)}</p>
              <p style="margin:0 0 8px;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:24px;color:#5E726B;">${esc(text.lead)}</p>
              <p style="margin:0;font-family:Georgia,'Times New Roman',serif;font-size:15px;line-height:22px;color:#5E726B;">${esc(text.from)}</p>
              <h1 style="margin:6px 0 0;font-family:Georgia,'Times New Roman',serif;font-size:32px;line-height:40px;font-weight:normal;color:#17382E;">${esc(notice.name)}</h1>
              <p style="margin:16px 0 0;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:24px;color:#17382E;">${contactLine}</p>
            </td>
          </tr>
          <tr>
            <td style="padding:28px 40px 0;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0">${facts}</table>
            </td>
          </tr>
          ${opportunityBlock}
          ${message}
          <tr>
            <td style="padding:8px 40px 36px;">
              <table role="presentation" cellpadding="0" cellspacing="0">
                <tr>
                  <td bgcolor="#17382E" style="background:#17382E;">
                    <a href="${esc(adminUrl)}" style="display:inline-block;padding:14px 28px;font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:18px;letter-spacing:0.16em;text-transform:uppercase;color:#F1EDE5;text-decoration:none;">${esc(text.viewEnquiry)}</a>
                  </td>
                </tr>
              </table>
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0">${secondaryRow}</table>
              ${received ? `<p style="margin:28px 0 0;font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:18px;letter-spacing:0.12em;text-transform:uppercase;color:#8A7344;">${esc(text.received)}</p><p style="margin:4px 0 0;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:22px;color:#17382E;">${esc(received)}</p>` : ''}
            </td>
          </tr>
          <tr>
            <td style="background:#F7F4EE;padding:28px 40px 32px;">
              <p style="margin:0;font-family:Georgia,'Times New Roman',serif;font-size:14px;line-height:20px;letter-spacing:0.16em;color:#17382E;">GREEN HILL LOMBOK</p>
              <p style="margin:8px 0 0;font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:20px;color:#5E726B;">${esc(text.brandLine)}<br>${esc(text.place)}</p>
              <p style="margin:14px 0 0;font-family:Georgia,'Times New Roman',serif;font-size:14px;line-height:22px;color:#17382E;">${esc(text.closing)}</p>
              <p style="margin:18px 0 0;border-top:1px solid #E4DDD2;padding-top:14px;font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:18px;color:#7D8E88;">${esc(text.auto)}</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  const lines = [
    text.preheader,
    '',
    `${text.from} ${notice.name}`,
    notice.email,
    notice.whatsapp,
    '',
    notice.opportunityTitle ? `${text.opportunity}: ${notice.opportunityTitle}` : '',
    notice.message ? `${text.message}: ${notice.message}` : '',
    `${text.viewEnquiry}: ${adminUrl}`,
    reply ? `${text.reply}: ${notice.email}` : '',
    whatsapp ? `${text.whatsapp}: ${whatsapp}` : '',
    opportunity ? `${text.viewOpportunity}: ${opportunity}` : '',
    received ? `${text.received}: ${received}` : '',
  ].filter(Boolean);

  return { subject, html, text: lines.join('\n') };
}

export const PREVIEW_FIXTURES: Record<string, EnquiryNotice> = {
  complete: {
    id: '00000000-0000-4000-8000-000000000001',
    createdAt: '2026-09-27T12:14:00.000Z',
    name: 'John Smith',
    email: 'john@example.com',
    whatsapp: '+44 7700 900123',
    country: 'United Kingdom',
    enquiryType: 'South Lombok land',
    message: 'I am interested in learning more about available land opportunities in South Lombok, and in understanding the next step.',
    source: 'general',
    opportunityId: '',
    opportunityTitle: '',
    opportunityKey: '',
    opportunityPrivate: false,
    budget: 'Price on request',
    objective: 'Long-term investment',
    timeframe: '6–12 months',
    interests: ['Land'],
    company: '',
    investorType: '',
    locale: 'en',
  },
  minimal: {
    id: '00000000-0000-4000-8000-000000000002',
    createdAt: '2026-09-27T12:14:00.000Z',
    name: 'Ayu',
    email: '',
    whatsapp: '+62 812 0000 0000',
    country: '',
    enquiryType: '',
    message: '',
    source: 'general',
    opportunityId: '',
    opportunityTitle: '',
    opportunityKey: '',
    opportunityPrivate: false,
    budget: '',
    objective: '',
    timeframe: '',
    interests: [],
    company: '',
    investorType: '',
    locale: 'id',
  },
  opportunity: {
    id: '00000000-0000-4000-8000-000000000003',
    createdAt: '2026-09-27T12:14:00.000Z',
    name: 'Elena Visser',
    email: 'elena@example.com',
    whatsapp: '',
    country: 'Netherlands',
    enquiryType: '',
    message: '',
    source: 'opportunity',
    opportunityId: '00000000-0000-4000-8000-000000000099',
    opportunityTitle: 'South Coast Hillside Land',
    opportunityKey: 'demo-south-coast-hillside-land',
    opportunityPrivate: false,
    budget: '',
    objective: '',
    timeframe: '',
    interests: [],
    company: '',
    investorType: '',
    locale: 'nl',
  },
};
