# New enquiry email notifications

When a visitor submits an enquiry, the existing `submit_enquiry` function stores it. A database webhook then asks the `notify-new-enquiry` Edge Function to email the admin. The visitor is not waiting on that email. If the email fails, the enquiry stays in the database.

The public website and the admin CMS are unchanged.

## Architecture

```
Visitor form
  → submit_enquiry()
  → public.enquiries INSERT
  → Supabase Database Webhook (INSERT only)
  → Edge Function notify-new-enquiry
  → Resend
  → admin inbox
```

The function reads the enquiry back from the database. It does not trust the webhook body beyond the enquiry id, the table name, and the event type.

Admin link, built from `SITE_URL`:

`{SITE_URL}/en/admin/enquiries?id={enquiry-id}`

## Secrets

Set these as Supabase Edge Function secrets. Do not put them in Vite, Vercel public variables, or git.

| Secret | Purpose |
| --- | --- |
| `RESEND_API_KEY` | Resend API key |
| `EMAIL_FROM` | Verified sender, for example `Green Hill Lombok <hello@your-verified-domain>` |
| `ADMIN_NOTIFICATION_EMAILS` | Comma-separated inbox list |
| `SITE_URL` | Public site origin, `https://…`, no trailing slash |
| `ENQUIRY_WEBHOOK_SECRET` | Shared secret the webhook sends in `x-green-hill-webhook-secret` |

`SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` are already provided to Edge Functions by Supabase. The service role key is not in the website bundle.

Until a Green Hill domain is verified in Resend, do not invent a From address. Use the address Resend has actually verified. `SITE_URL` can be the current Vercel origin until the custom domain is live. The template does not hardcode that host.

### Change who receives the email

```sh
supabase secrets set ADMIN_NOTIFICATION_EMAILS="first@example.com,second@example.com"
```

Addresses are trimmed, lowercased, and de-duplicated. Invalid addresses are ignored. If none remain, no email is sent and the function logs `config_missing` with the enquiry id.

## Database

Migration: `supabase/migrations/20261006_enquiry_notifications.sql`

Applied to the production project on 27 September 2026. `20261007_enquiry_notification_grants.sql` gives the service role the minimum read/write it needs. Anonymous visitors still have no access.

The function `notify-new-enquiry` is deployed. Email delivery is not live until `RESEND_API_KEY`, a verified `EMAIL_FROM`, `ADMIN_NOTIFICATION_EMAILS`, and `ENQUIRY_WEBHOOK_SECRET` are set, and the INSERT webhook is created. The webhook is intentionally not created before those secrets exist: without them the function would accept the event and then skip it, so a real enquiry would not be retried later.

`public.enquiry_notifications` stores one row per enquiry for `notification_type = new_enquiry`.

- `pending` — a send is in progress
- `sent` — Resend accepted it (`provider_message_id`, `sent_at`)
- `failed` — the last attempt failed (`last_error`, `attempt_count`)

Row level security is on. Anonymous visitors have no access. Signed-in admins may read the delivery state. Only the service role inserts and updates rows.

## Webhook

In the Supabase dashboard: Database → Webhooks → Create.

- Table: `public.enquiries`
- Events: INSERT only
- Type: Supabase Edge Function `notify-new-enquiry`
- HTTP header: `x-green-hill-webhook-secret: <the same value as ENQUIRY_WEBHOOK_SECRET>`

The function has `verify_jwt = false` because a database webhook has no user session. Every request without the matching secret is rejected with 401 and does not call Resend.

## Duplicate protection

The unique key is `(enquiry_id, notification_type)`.

- Already `sent`: the function returns without emailing again.
- `pending` and updated in the last two minutes: another attempt is in flight, so this one stops.
- `failed` with fewer than 3 attempts: it tries again.
- 3 failed attempts: it stops. The enquiry is still stored.

## Failure behaviour

A Resend error updates the notification row to `failed` and writes a short `last_error`. It does not delete or change the enquiry, and it does not change the enquiry status.

Attempts 1 and 2 return HTTP 502 so the webhook can retry. Attempt 3 returns HTTP 200 so retries stop.

Missing email configuration returns HTTP 200 with `config_missing` and does not create a notification row. After the secrets are set, replay that enquiry by sending the same INSERT payload to the function with the webhook secret. The function will send, because no `sent` row exists yet.

Function logs include the enquiry id, the result (`sending`, `sent`, `failed`, `skip_sent`, `config_missing`), and the Resend message id. They do not include the API keys or the visitor’s message.

## Email

Forest `#17382E`, gold `#C79D5A`, ivory `#F1EDE5`. The header is a text lockup (GREEN HILL / LOMBOK) so the email still reads when images are blocked. Headings use Georgia. Body text uses Arial. The timestamp is Asia/Makassar (WITA), which is Lombok’s time.

The enquiry table does not store a language. Production emails are English. Indonesian, Dutch, and Spanish copy is in the template and can be previewed locally.

Local preview (development server only, fixture data, not available in production):

`http://localhost:8081/email-preview/new-enquiry`

`?case=complete|minimal|opportunity` and `?locale=en|id|nl|es`

## Production checklist

1. Confirm `20261006` and `20261007` are applied (they are, on the current production project).
2. Deploy the `notify-new-enquiry` function.
3. Set the five secrets above. Confirm the From address in Resend.
4. Create the INSERT webhook with the secret header.
5. Submit one enquiry with a test name and a test address, not a client.
6. Confirm the enquiry is in Admin → Enquiries.
7. Confirm one email arrived, the subject is calm, and View enquiry opens that enquiry.
8. Confirm a second delivery of the same webhook does not send a second email.

Do not send a live test to Reece until that checklist has passed with a controlled recipient.
