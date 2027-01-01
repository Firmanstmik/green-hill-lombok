-- New-enquiry email notifications.
-- Visitors still submit only through submit_enquiry(). This table records
-- whether the admin notification for that enquiry was sent. It is not part
-- of the public website. The Edge Function uses the service role, which
-- bypasses row level security. Admins may read the delivery state; nobody
-- else can.

CREATE TABLE IF NOT EXISTS public.enquiry_notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  enquiry_id UUID NOT NULL REFERENCES public.enquiries(id) ON DELETE CASCADE,
  notification_type TEXT NOT NULL DEFAULT 'new_enquiry' CHECK (notification_type = 'new_enquiry'),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'sent', 'failed')),
  provider_message_id TEXT,
  attempt_count INTEGER NOT NULL DEFAULT 0 CHECK (attempt_count >= 0 AND attempt_count <= 10),
  last_error TEXT,
  sent_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (enquiry_id, notification_type)
);

ALTER TABLE public.enquiry_notifications ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admin reads enquiry notifications" ON public.enquiry_notifications;
CREATE POLICY "Admin reads enquiry notifications"
  ON public.enquiry_notifications FOR SELECT
  TO authenticated
  USING (public.is_admin());

REVOKE ALL ON public.enquiry_notifications FROM anon, authenticated;
GRANT SELECT ON public.enquiry_notifications TO authenticated;

DROP TRIGGER IF EXISTS trg_enquiry_notifications_touch ON public.enquiry_notifications;
CREATE TRIGGER trg_enquiry_notifications_touch
  BEFORE UPDATE ON public.enquiry_notifications
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
