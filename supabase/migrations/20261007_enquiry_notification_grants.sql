-- The Edge Function reads the stored enquiry with the service role.
-- This project does not grant table access to service_role by default.
-- service_role bypasses row level security, so the grants stay limited
-- to what the notification needs. Visitors and anon are unchanged.
-- The role exists on Supabase and not in the local security test database.

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'service_role') THEN
    EXECUTE 'GRANT SELECT ON public.enquiries TO service_role';
    EXECUTE 'GRANT SELECT (id, title, slug, visibility) ON public.properties TO service_role';
    EXECUTE 'GRANT SELECT, INSERT, UPDATE ON public.enquiry_notifications TO service_role';
  END IF;
END $$;
