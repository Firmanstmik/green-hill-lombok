// SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are injected by Supabase.
// RESEND_API_KEY, EMAIL_FROM, ADMIN_NOTIFICATION_EMAILS, SITE_URL and
// ENQUIRY_WEBHOOK_SECRET are function secrets. None of them are in the client.
import { handle } from './handler.ts';

Deno.serve((request) =>
  handle(request, {
    url: Deno.env.get('SUPABASE_URL') ?? '',
    serviceKey: Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
    resendKey: Deno.env.get('RESEND_API_KEY') ?? '',
    from: Deno.env.get('EMAIL_FROM') ?? '',
    recipients: Deno.env.get('ADMIN_NOTIFICATION_EMAILS') ?? '',
    siteUrl: Deno.env.get('SITE_URL') ?? '',
    webhookSecret: Deno.env.get('ENQUIRY_WEBHOOK_SECRET') ?? '',
  }),
);
