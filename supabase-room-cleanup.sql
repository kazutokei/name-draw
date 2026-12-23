-- Deletes rooms 60 days after they were created, checked once a day.
-- WARNING: once scheduled, the next daily run permanently deletes every room older than
-- 60 days, with its players, picks and wishlists. To see how many that is, run this first:
--   SELECT count(*) FROM public.rooms WHERE created_at < now() - INTERVAL '60 days';
-- Run this file on its own in the Supabase SQL Editor. Running it again is harmless.
-- To stop the cleanup: SELECT cron.unschedule('cleanup-old-rooms');

CREATE EXTENSION IF NOT EXISTS pg_cron WITH SCHEMA pg_catalog;
GRANT USAGE ON SCHEMA cron TO postgres;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA cron TO postgres;

CREATE OR REPLACE FUNCTION public.cleanup_old_rooms(retention_days INT DEFAULT 60)
RETURNS INT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  deleted_count INT;
BEGIN
  DELETE FROM public.participants
  WHERE room_id IN (
    SELECT id FROM public.rooms
    WHERE created_at < NOW() - make_interval(days => retention_days)
  );

  DELETE FROM public.rooms
  WHERE created_at < NOW() - make_interval(days => retention_days);

  GET DIAGNOSTICS deleted_count = ROW_COUNT;

  DELETE FROM public.api_rate_limits
  WHERE window_start < NOW() - INTERVAL '1 hour';

  RETURN deleted_count;
END;
$$;
REVOKE ALL ON FUNCTION public.cleanup_old_rooms(INT) FROM PUBLIC, anon, authenticated;

-- Every day at 19:00 UTC. Reusing the name replaces any earlier schedule.
SELECT cron.schedule('cleanup-old-rooms', '0 19 * * *', 'SELECT public.cleanup_old_rooms(60)');
