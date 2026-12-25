-- ============================================================
-- Christmas Party App — Database Migration
-- Run this in your Supabase SQL Editor
-- ============================================================

-- 1. Add guest_id column to participants
--    (replaces user_id which was tied to Supabase Auth)
ALTER TABLE participants ADD COLUMN IF NOT EXISTS guest_id TEXT;

-- 2. Add avatar_url column to participants
ALTER TABLE participants ADD COLUMN IF NOT EXISTS avatar_url TEXT DEFAULT '';

-- 3. Copy existing user_id values into guest_id (keeps old data intact)
UPDATE participants SET guest_id = user_id::TEXT WHERE guest_id IS NULL;

-- 4. Drop old auth.users foreign-key constraints & allow user_id to be optional
--    so guest UUIDs can both join AND host rooms without a Supabase Auth account.
ALTER TABLE participants DROP CONSTRAINT IF EXISTS participants_user_id_fkey;
ALTER TABLE rooms DROP CONSTRAINT IF EXISTS rooms_host_id_fkey;
ALTER TABLE participants ALTER COLUMN user_id DROP NOT NULL;

-- 5. Make guest_id required for new rows
ALTER TABLE participants ALTER COLUMN guest_id SET NOT NULL;

-- 6. Add an index for fast lookups
CREATE INDEX IF NOT EXISTS idx_participants_guest_id ON participants(guest_id);

-- 7. Transparent host master-list setting on rooms
ALTER TABLE rooms ADD COLUMN IF NOT EXISTS host_can_view_master BOOLEAN DEFAULT FALSE;

-- 8. Occasion the room is celebrating (drives the theme for every guest)
--    occasion: exchange | christmas | newyear | eid | valentine | other
ALTER TABLE rooms ADD COLUMN IF NOT EXISTS occasion TEXT DEFAULT 'exchange';
ALTER TABLE rooms ADD COLUMN IF NOT EXISTS occasion_name TEXT DEFAULT '';

-- 9. Scalability & integrity constraints
--    Prevent race-condition duplicate gift picks within the same room
CREATE UNIQUE INDEX IF NOT EXISTS idx_participants_unique_pick
  ON participants(room_id, picked_number)
  WHERE picked_number IS NOT NULL;

--    Guarantee unique 6-character room codes
CREATE UNIQUE INDEX IF NOT EXISTS idx_rooms_unique_code
  ON rooms(code);

--    Speed up room participant queries ordered by join time
CREATE INDEX IF NOT EXISTS idx_participants_room_joined
  ON participants(room_id, joined_at);

-- 10. Periodic cleanup helper for expired rooms (default: older than 60 days)
CREATE OR REPLACE FUNCTION cleanup_old_rooms(retention_days INT DEFAULT 60)
RETURNS INT
LANGUAGE plpgsql
AS $$
DECLARE
  deleted_count INT;
BEGIN
  DELETE FROM participants
  WHERE room_id IN (
    SELECT id FROM rooms
    WHERE created_at < NOW() - make_interval(days => retention_days)
  );

  DELETE FROM rooms
  WHERE created_at < NOW() - make_interval(days => retention_days);

  GET DIAGNOSTICS deleted_count = ROW_COUNT;
  RETURN deleted_count;
END;
$$;
-- To run this every day, run supabase-room-cleanup.sql after this file. The privacy
-- page (src/pages/LegalPage.js) promises 60 days, so keep the two in step.

-- ============================================================
-- Row Level Security (RLS) — safe & re-runnable
-- ============================================================

-- Participants policies
DROP POLICY IF EXISTS "Anyone can read participants" ON participants;
CREATE POLICY "Anyone can read participants"
  ON participants FOR SELECT USING (true);

DROP POLICY IF EXISTS "Guests can join rooms" ON participants;
CREATE POLICY "Guests can join rooms"
  ON participants FOR INSERT
  WITH CHECK (true);

DROP POLICY IF EXISTS "Guests can update own row" ON participants;
CREATE POLICY "Guests can update own row"
  ON participants FOR UPDATE
  USING (true);

DROP POLICY IF EXISTS "Guests can leave rooms" ON participants;
CREATE POLICY "Guests can leave rooms"
  ON participants FOR DELETE
  USING (true);

-- One device / guest account per room
CREATE UNIQUE INDEX IF NOT EXISTS idx_participants_unique_guest
  ON participants(room_id, guest_id);

-- Rooms policies
DROP POLICY IF EXISTS "Anyone can read rooms" ON rooms;
CREATE POLICY "Anyone can read rooms"
  ON rooms FOR SELECT USING (true);

DROP POLICY IF EXISTS "Anyone can create rooms" ON rooms;
CREATE POLICY "Anyone can create rooms"
  ON rooms FOR INSERT
  WITH CHECK (true);

DROP POLICY IF EXISTS "Anyone can update rooms" ON rooms;
CREATE POLICY "Anyone can update rooms"
  ON rooms FOR UPDATE
  USING (true);

DROP POLICY IF EXISTS "Anyone can delete empty rooms" ON rooms;
CREATE POLICY "Anyone can delete empty rooms"
  ON rooms FOR DELETE
  USING (true);

-- 11. Async / Anytime room mode & shuffled gift order
--     pick_mode: 'turn' (live turn-by-turn) | 'anytime' (pick in any order)
--     gift_order: shuffled JSON array of participant IDs mapping box #1..#N to gift owners
ALTER TABLE rooms ADD COLUMN IF NOT EXISTS pick_mode TEXT DEFAULT 'turn';
ALTER TABLE rooms ADD COLUMN IF NOT EXISTS gift_order JSONB DEFAULT NULL;

-- ============================================================
-- 12. Security Hardening: Anonymous Auth, Strict RLS,
--     Server-Side Secrets, Input Limits & DB Rate Limiting
--     IMPORTANT: Enable "Allow anonymous sign-ins" in Supabase
--     Dashboard -> Authentication -> Providers BEFORE running
--     this section against your live project.
-- ============================================================

-- 12.1 Fix cleanup_old_rooms search_path & prune old rate-limit buckets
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

-- 12.2 Non-secret indicator so lobby UI can still show "wishlist saved" without leaking text
ALTER TABLE public.participants
  ADD COLUMN IF NOT EXISTS has_wishlist BOOLEAN DEFAULT FALSE;

UPDATE public.participants
SET has_wishlist = TRUE
WHERE wishlist IS NOT NULL AND trim(wishlist) <> '';

-- 12.2b When a player leaves a running game their row stays (their name is in a
--       box), so remember that they left
ALTER TABLE public.participants
  ADD COLUMN IF NOT EXISTS left_at TIMESTAMPTZ DEFAULT NULL;

-- 12.3 Private tables (RLS enabled, NO direct client access)
CREATE TABLE IF NOT EXISTS public.room_secrets (
  room_id UUID PRIMARY KEY REFERENCES public.rooms(id) ON DELETE CASCADE,
  gift_order JSONB NOT NULL
);
ALTER TABLE public.room_secrets ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.room_secrets FROM PUBLIC, anon, authenticated;

CREATE TABLE IF NOT EXISTS public.participant_wishlists (
  participant_id UUID PRIMARY KEY REFERENCES public.participants(id) ON DELETE CASCADE,
  wishlist TEXT NOT NULL DEFAULT '' CHECK (char_length(wishlist) <= 300)
);
ALTER TABLE public.participant_wishlists ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.participant_wishlists FROM PUBLIC, anon, authenticated;

-- Migrate any existing wishlists out of public.participants
INSERT INTO public.participant_wishlists (participant_id, wishlist)
SELECT id, left(wishlist, 300)
FROM public.participants
WHERE wishlist IS NOT NULL AND trim(wishlist) <> ''
ON CONFLICT (participant_id) DO NOTHING;

UPDATE public.participants SET wishlist = '' WHERE wishlist IS NOT NULL AND wishlist <> '';

CREATE TABLE IF NOT EXISTS public.api_rate_limits (
  user_id UUID NOT NULL,
  action TEXT NOT NULL,
  window_start TIMESTAMPTZ NOT NULL,
  hit_count INT NOT NULL DEFAULT 1,
  PRIMARY KEY (user_id, action, window_start)
);
ALTER TABLE public.api_rate_limits ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.api_rate_limits FROM PUBLIC, anon, authenticated;

-- 12.4 Column CHECK constraints (idempotent, NOT VALID so legacy rows don't block)
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'rooms_code_len_chk') THEN
    ALTER TABLE public.rooms ADD CONSTRAINT rooms_code_len_chk CHECK (char_length(code) = 6) NOT VALID;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'rooms_occasion_name_len_chk') THEN
    ALTER TABLE public.rooms ADD CONSTRAINT rooms_occasion_name_len_chk CHECK (occasion_name IS NULL OR char_length(occasion_name) <= 60) NOT VALID;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'rooms_price_rule_len_chk') THEN
    ALTER TABLE public.rooms ADD CONSTRAINT rooms_price_rule_len_chk CHECK (price_rule IS NULL OR char_length(price_rule) <= 60) NOT VALID;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'rooms_pick_mode_chk') THEN
    ALTER TABLE public.rooms ADD CONSTRAINT rooms_pick_mode_chk CHECK (pick_mode IN ('turn', 'anytime')) NOT VALID;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'participants_name_len_chk') THEN
    ALTER TABLE public.participants ADD CONSTRAINT participants_name_len_chk CHECK (char_length(trim(name)) BETWEEN 1 AND 40) NOT VALID;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'participants_avatar_url_len_chk') THEN
    ALTER TABLE public.participants ADD CONSTRAINT participants_avatar_url_len_chk CHECK (avatar_url IS NULL OR char_length(avatar_url) <= 8000) NOT VALID;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'participants_avatar_url_safe_chk') THEN
    ALTER TABLE public.participants ADD CONSTRAINT participants_avatar_url_safe_chk CHECK (
      avatar_url IS NULL
      OR avatar_url = ''
      OR (
        avatar_url LIKE 'data:image/svg+xml;utf8,%'
        AND avatar_url !~* '(<script|%3cscript|javascript:|on[a-z]+\s*=|on[a-z]+%3d)'
      )
    ) NOT VALID;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'participants_wishlist_len_chk') THEN
    ALTER TABLE public.participants ADD CONSTRAINT participants_wishlist_len_chk CHECK (wishlist IS NULL OR char_length(wishlist) <= 300) NOT VALID;
  END IF;
END $$;

-- 12.5 Internal helper functions
CREATE OR REPLACE FUNCTION public.is_room_member(p_room_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.rooms r
    WHERE r.id = p_room_id AND r.host_id = auth.uid()
  )
  OR EXISTS (
    SELECT 1 FROM public.participants p
    WHERE p.room_id = p_room_id AND p.guest_id = auth.uid()::text
  );
$$;
REVOKE ALL ON FUNCTION public.is_room_member(UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_room_member(UUID) TO authenticated;

CREATE OR REPLACE FUNCTION public.check_rate_limit(
  p_action TEXT,
  p_limit INT,
  p_window_minutes INT DEFAULT 10
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_window_sec INT := p_window_minutes * 60;
  v_window_start TIMESTAMPTZ := to_timestamp(floor(extract(epoch FROM now()) / v_window_sec) * v_window_sec);
  v_hits INT;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  INSERT INTO public.api_rate_limits (user_id, action, window_start, hit_count)
  VALUES (v_uid, p_action, v_window_start, 1)
  ON CONFLICT (user_id, action, window_start)
  DO UPDATE SET hit_count = public.api_rate_limits.hit_count + 1
  RETURNING hit_count INTO v_hits;

  IF v_hits > p_limit THEN
    RAISE EXCEPTION 'RATE_LIMITED';
  END IF;
END;
$$;
REVOKE ALL ON FUNCTION public.check_rate_limit(TEXT, INT, INT) FROM PUBLIC, anon, authenticated;

-- Only the app's own inline images are kept. A web address would let one player
-- log the IP address of everyone who sees their avatar.
CREATE OR REPLACE FUNCTION public.clean_avatar(p_avatar_url TEXT)
RETURNS TEXT
LANGUAGE sql
IMMUTABLE
SET search_path = public, pg_temp
AS $$
  SELECT CASE WHEN p_avatar_url LIKE 'data:image/%' THEN p_avatar_url ELSE '' END;
$$;
REVOKE ALL ON FUNCTION public.clean_avatar(TEXT) FROM PUBLIC, anon, authenticated;

-- 12.6 Audited SECURITY DEFINER RPCs
CREATE OR REPLACE FUNCTION public.create_room(
  p_occasion TEXT,
  p_occasion_name TEXT,
  p_pick_mode TEXT,
  p_join_as_player BOOLEAN,
  p_name TEXT,
  p_avatar_url TEXT
)
RETURNS public.rooms
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_chars TEXT := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  v_code TEXT;
  v_room public.rooms;
  v_clean_name TEXT := trim(coalesce(p_occasion_name, ''));
  v_player_name TEXT := trim(coalesce(p_name, ''));
  v_attempt INT;
  v_i INT;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  PERFORM public.check_rate_limit('create_room', 5, 10);

  IF p_pick_mode NOT IN ('turn', 'anytime') THEN
    RAISE EXCEPTION 'Invalid picking mode';
  END IF;
  IF char_length(coalesce(p_occasion, '')) > 30 THEN
    RAISE EXCEPTION 'Invalid occasion';
  END IF;
  IF char_length(v_clean_name) < 1 OR char_length(v_clean_name) > 60 THEN
    RAISE EXCEPTION 'Invalid celebration name';
  END IF;
  IF p_join_as_player AND (char_length(v_player_name) < 1 OR char_length(v_player_name) > 40) THEN
    RAISE EXCEPTION 'Invalid player name';
  END IF;
  IF char_length(coalesce(p_avatar_url, '')) > 8000 OR (
    coalesce(p_avatar_url, '') <> '' AND (
      coalesce(p_avatar_url, '') NOT LIKE 'data:image/svg+xml;utf8,%'
      OR coalesce(p_avatar_url, '') ~* '(<script|%3cscript|javascript:|on[a-z]+\s*=|on[a-z]+%3d)'
    )
  ) THEN
    RAISE EXCEPTION 'Invalid avatar URL';
  END IF;

  FOR v_attempt IN 1..5 LOOP
    v_code := '';
    FOR v_i IN 1..6 LOOP
      v_code := v_code || substr(v_chars, 1 + floor(random() * length(v_chars))::int, 1);
    END LOOP;

    BEGIN
      INSERT INTO public.rooms (code, host_id, occasion, occasion_name, pick_mode)
      VALUES (v_code, v_uid, coalesce(nullif(trim(p_occasion), ''), 'exchange'), v_clean_name, p_pick_mode)
      RETURNING * INTO v_room;
      EXIT;
    EXCEPTION WHEN unique_violation THEN
      IF v_attempt = 5 THEN
        RAISE EXCEPTION 'Could not generate unique room code';
      END IF;
    END;
  END LOOP;

  IF p_join_as_player THEN
    INSERT INTO public.participants (room_id, user_id, guest_id, name, avatar_url)
    VALUES (v_room.id, v_uid, v_uid::text, v_player_name, public.clean_avatar(p_avatar_url));
  END IF;

  RETURN v_room;
END;
$$;
REVOKE ALL ON FUNCTION public.create_room(TEXT, TEXT, TEXT, BOOLEAN, TEXT, TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.create_room(TEXT, TEXT, TEXT, BOOLEAN, TEXT, TEXT) TO authenticated;

CREATE OR REPLACE FUNCTION public.join_room_by_code(
  p_code TEXT,
  p_name TEXT,
  p_avatar_url TEXT
)
RETURNS public.rooms
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_code TEXT := upper(trim(coalesce(p_code, '')));
  v_player_name TEXT := trim(coalesce(p_name, ''));
  v_room public.rooms;
  v_exists BOOLEAN;
  v_count INT;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  PERFORM public.check_rate_limit('join_room', 20, 10);

  -- A wrong code returns an empty room instead of raising: an exception would
  -- also undo the rate-limit count, allowing unlimited guesses.
  SELECT * INTO v_room FROM public.rooms WHERE code = v_code FOR UPDATE;
  IF NOT FOUND THEN
    RETURN NULL;
  END IF;

  SELECT EXISTS (
    SELECT 1 FROM public.participants
    WHERE room_id = v_room.id AND guest_id = v_uid::text
  ) INTO v_exists;

  IF NOT v_exists AND v_room.host_id <> v_uid THEN
    IF v_room.is_started THEN
      RAISE EXCEPTION 'GAME_ALREADY_STARTED';
    END IF;

    SELECT count(*) INTO v_count FROM public.participants WHERE room_id = v_room.id;
    IF v_count >= 100 THEN
      RAISE EXCEPTION 'ROOM_FULL';
    END IF;

    IF char_length(v_player_name) < 1 OR char_length(v_player_name) > 40 THEN
      RAISE EXCEPTION 'Invalid player name';
    END IF;
    IF char_length(coalesce(p_avatar_url, '')) > 8000 OR (
      coalesce(p_avatar_url, '') <> '' AND (
        coalesce(p_avatar_url, '') NOT LIKE 'data:image/svg+xml;utf8,%'
        OR coalesce(p_avatar_url, '') ~* '(<script|%3cscript|javascript:|on[a-z]+\s*=|on[a-z]+%3d)'
      )
    ) THEN
      RAISE EXCEPTION 'Invalid avatar URL';
    END IF;

    INSERT INTO public.participants (room_id, user_id, guest_id, name, avatar_url)
    VALUES (v_room.id, v_uid, v_uid::text, v_player_name, public.clean_avatar(p_avatar_url))
    ON CONFLICT (room_id, guest_id) DO NOTHING;
  END IF;

  IF v_exists THEN
    UPDATE public.participants SET left_at = NULL
    WHERE room_id = v_room.id AND guest_id = v_uid::text AND left_at IS NOT NULL;

    -- Everyone had left, host included: the first player back takes over
    IF v_room.host_id <> v_uid AND EXISTS (
      SELECT 1 FROM public.participants
      WHERE room_id = v_room.id AND guest_id = v_room.host_id::text AND left_at IS NOT NULL
    ) THEN
      UPDATE public.rooms SET host_id = v_uid WHERE id = v_room.id RETURNING * INTO v_room;
    END IF;
  END IF;

  RETURN v_room;
END;
$$;
REVOKE ALL ON FUNCTION public.join_room_by_code(TEXT, TEXT, TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.join_room_by_code(TEXT, TEXT, TEXT) TO authenticated;

CREATE OR REPLACE FUNCTION public.update_room_settings(
  p_room_id UUID,
  p_price_rule TEXT DEFAULT NULL,
  p_pick_mode TEXT DEFAULT NULL,
  p_host_can_view_master BOOLEAN DEFAULT NULL
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_room public.rooms;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  SELECT * INTO v_room FROM public.rooms WHERE id = p_room_id FOR UPDATE;
  IF NOT FOUND OR v_room.host_id <> v_uid THEN
    RAISE EXCEPTION 'Not authorized';
  END IF;

  IF p_price_rule IS NOT NULL AND char_length(p_price_rule) > 60 THEN
    RAISE EXCEPTION 'Budget text is too long';
  END IF;

  IF p_pick_mode IS NOT NULL THEN
    IF p_pick_mode NOT IN ('turn', 'anytime') THEN
      RAISE EXCEPTION 'Invalid picking mode';
    END IF;
    IF v_room.is_started THEN
      RAISE EXCEPTION 'Cannot change picking mode after start';
    END IF;
  END IF;

  IF p_host_can_view_master IS NOT NULL AND v_room.is_started THEN
    RAISE EXCEPTION 'Cannot change master list setting after start';
  END IF;

  UPDATE public.rooms
  SET
    price_rule = COALESCE(trim(p_price_rule), price_rule),
    pick_mode = COALESCE(p_pick_mode, pick_mode),
    host_can_view_master = COALESCE(p_host_can_view_master, host_can_view_master)
  WHERE id = p_room_id;
END;
$$;
REVOKE ALL ON FUNCTION public.update_room_settings(UUID, TEXT, TEXT, BOOLEAN) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.update_room_settings(UUID, TEXT, TEXT, BOOLEAN) TO authenticated;

CREATE OR REPLACE FUNCTION public.save_wishlist(
  p_room_id UUID,
  p_wishlist TEXT
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_part_id UUID;
  v_clean TEXT := coalesce(p_wishlist, '');
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;
  IF char_length(v_clean) > 300 THEN
    RAISE EXCEPTION 'Wishlist is too long (max 300 characters)';
  END IF;

  SELECT id INTO v_part_id
  FROM public.participants
  WHERE room_id = p_room_id AND guest_id = v_uid::text;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Participant not found';
  END IF;

  INSERT INTO public.participant_wishlists (participant_id, wishlist)
  VALUES (v_part_id, v_clean)
  ON CONFLICT (participant_id)
  DO UPDATE SET wishlist = EXCLUDED.wishlist;

  UPDATE public.participants
  SET has_wishlist = (trim(v_clean) <> ''), wishlist = ''
  WHERE id = v_part_id;
END;
$$;
REVOKE ALL ON FUNCTION public.save_wishlist(UUID, TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.save_wishlist(UUID, TEXT) TO authenticated;

CREATE OR REPLACE FUNCTION public.get_my_wishlist(p_room_id UUID)
RETURNS TEXT
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_wishlist TEXT;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  SELECT pw.wishlist INTO v_wishlist
  FROM public.participants p
  LEFT JOIN public.participant_wishlists pw ON pw.participant_id = p.id
  WHERE p.room_id = p_room_id AND p.guest_id = v_uid::text;

  RETURN coalesce(v_wishlist, '');
END;
$$;
REVOKE ALL ON FUNCTION public.get_my_wishlist(UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_my_wishlist(UUID) TO authenticated;

CREATE OR REPLACE FUNCTION public.update_my_profile_in_room(
  p_room_id UUID,
  p_name TEXT,
  p_avatar_url TEXT
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_clean_name TEXT := trim(coalesce(p_name, ''));
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;
  IF char_length(v_clean_name) < 1 OR char_length(v_clean_name) > 40 THEN
    RAISE EXCEPTION 'Invalid player name';
  END IF;
  IF char_length(coalesce(p_avatar_url, '')) > 8000 OR (
    coalesce(p_avatar_url, '') <> '' AND (
      coalesce(p_avatar_url, '') NOT LIKE 'data:image/svg+xml;utf8,%'
      OR coalesce(p_avatar_url, '') ~* '(<script|%3cscript|javascript:|on[a-z]+\s*=|on[a-z]+%3d)'
    )
  ) THEN
    RAISE EXCEPTION 'Invalid avatar URL';
  END IF;

  UPDATE public.participants
  SET name = v_clean_name, avatar_url = public.clean_avatar(p_avatar_url)
  WHERE room_id = p_room_id AND guest_id = v_uid::text;
END;
$$;
REVOKE ALL ON FUNCTION public.update_my_profile_in_room(UUID, TEXT, TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.update_my_profile_in_room(UUID, TEXT, TEXT) TO authenticated;

CREATE OR REPLACE FUNCTION public.start_game(p_room_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_room public.rooms;
  v_count INT;
  v_order JSONB;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  SELECT * INTO v_room FROM public.rooms WHERE id = p_room_id FOR UPDATE;
  IF NOT FOUND OR v_room.host_id <> v_uid THEN
    RAISE EXCEPTION 'Not authorized';
  END IF;

  -- Starting again would reshuffle the boxes under picks already made
  IF v_room.is_started THEN
    RAISE EXCEPTION 'Game already started';
  END IF;

  SELECT count(*), jsonb_agg(id::text ORDER BY random())
  INTO v_count, v_order
  FROM public.participants
  WHERE room_id = p_room_id;

  IF v_count < 2 THEN
    RAISE EXCEPTION 'At least 2 players are needed to start';
  END IF;

  INSERT INTO public.room_secrets (room_id, gift_order)
  VALUES (p_room_id, v_order)
  ON CONFLICT (room_id)
  DO UPDATE SET gift_order = EXCLUDED.gift_order;

  UPDATE public.rooms
  SET is_started = TRUE, reveal_phase = FALSE, gift_order = NULL
  WHERE id = p_room_id;
END;
$$;
REVOKE ALL ON FUNCTION public.start_game(UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.start_game(UUID) TO authenticated;

-- Always returns NULL. Knowing your own box number would reveal who drew you as
-- soon as someone picks it. Kept so browser tabs running older code don't error.
CREATE OR REPLACE FUNCTION public.get_my_gift_number(p_room_id UUID)
RETURNS INT
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT NULL::int;
$$;
REVOKE ALL ON FUNCTION public.get_my_gift_number(UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_my_gift_number(UUID) TO authenticated;

-- Shared by pick_gift and pick_for_player, which lock the room and check who may
-- pick. Not callable by clients.
CREATE OR REPLACE FUNCTION public.apply_pick(
  p_room_id UUID,
  p_participant_id UUID,
  p_number INT
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_total INT;
  v_order JSONB;
  v_own_pos INT;
  v_swap_num INT;
  v_own_val TEXT;
  v_other_val TEXT;
BEGIN
  SELECT count(*) INTO v_total
  FROM public.participants
  WHERE room_id = p_room_id;

  IF EXISTS (
    SELECT 1 FROM public.participants
    WHERE room_id = p_room_id AND picked_number = p_number
  ) THEN
    RAISE EXCEPTION 'NUMBER_TAKEN';
  END IF;

  SELECT gift_order INTO v_order FROM public.room_secrets WHERE room_id = p_room_id;
  IF v_order IS NULL THEN
    SELECT jsonb_agg(id::text ORDER BY joined_at ASC) INTO v_order
    FROM public.participants
    WHERE room_id = p_room_id;
  END IF;

  SELECT ord::int INTO v_own_pos
  FROM jsonb_array_elements_text(v_order) WITH ORDINALITY AS t(val, ord)
  WHERE val = p_participant_id::text
  LIMIT 1;

  IF p_number = v_own_pos THEN
    -- Quietly swap contents with another box so nobody draws themselves. No error
    -- is raised, because that would tell the player which box is theirs. Unpicked
    -- boxes come first so existing picks keep their match; only the last player
    -- ever needs to swap with a picked one.
    SELECT n INTO v_swap_num
    FROM generate_series(1, v_total) AS n
    WHERE n <> p_number
    ORDER BY EXISTS (
      SELECT 1 FROM public.participants
      WHERE room_id = p_room_id AND picked_number = n
    ), random()
    LIMIT 1;

    IF v_swap_num IS NOT NULL THEN
      v_own_val := v_order ->> (v_own_pos - 1);
      v_other_val := v_order ->> (v_swap_num - 1);
      v_order := jsonb_set(v_order, ARRAY[(v_own_pos - 1)::text], to_jsonb(v_other_val));
      v_order := jsonb_set(v_order, ARRAY[(v_swap_num - 1)::text], to_jsonb(v_own_val));

      INSERT INTO public.room_secrets (room_id, gift_order)
      VALUES (p_room_id, v_order)
      ON CONFLICT (room_id)
      DO UPDATE SET gift_order = EXCLUDED.gift_order;
    END IF;
  END IF;

  UPDATE public.participants
  SET picked_number = p_number
  WHERE id = p_participant_id;
END;
$$;
REVOKE ALL ON FUNCTION public.apply_pick(UUID, UUID, INT) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.pick_gift(
  p_room_id UUID,
  p_number INT
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_room public.rooms;
  v_me public.participants;
  v_total INT;
  v_turn_id UUID;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  SELECT * INTO v_room FROM public.rooms WHERE id = p_room_id FOR UPDATE;
  IF NOT FOUND OR NOT v_room.is_started OR v_room.reveal_phase THEN
    RAISE EXCEPTION 'Game is not accepting picks';
  END IF;

  SELECT * INTO v_me
  FROM public.participants
  WHERE room_id = p_room_id AND guest_id = v_uid::text;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'You are not a player in this room';
  END IF;
  IF v_me.picked_number IS NOT NULL THEN
    RAISE EXCEPTION 'ALREADY_PICKED';
  END IF;

  SELECT count(*) INTO v_total
  FROM public.participants
  WHERE room_id = p_room_id;

  IF p_number < 1 OR p_number > v_total THEN
    RAISE EXCEPTION 'Invalid gift number';
  END IF;

  IF v_room.pick_mode = 'turn' THEN
    SELECT id INTO v_turn_id
    FROM public.participants
    WHERE room_id = p_room_id AND picked_number IS NULL
    ORDER BY joined_at ASC
    LIMIT 1;

    IF v_turn_id <> v_me.id THEN
      RAISE EXCEPTION 'NOT_YOUR_TURN';
    END IF;
  END IF;

  PERFORM public.apply_pick(p_room_id, v_me.id, p_number);
END;
$$;
REVOKE ALL ON FUNCTION public.pick_gift(UUID, INT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.pick_gift(UUID, INT) TO authenticated;

-- Host picks a random free box for a player who isn't around, so the game can finish
CREATE OR REPLACE FUNCTION public.pick_for_player(
  p_room_id UUID,
  p_participant_id UUID
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_room public.rooms;
  v_picked INT;
  v_number INT;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  SELECT * INTO v_room FROM public.rooms WHERE id = p_room_id FOR UPDATE;
  IF NOT FOUND OR v_room.host_id <> v_uid THEN
    RAISE EXCEPTION 'Not authorized';
  END IF;
  IF NOT v_room.is_started OR v_room.reveal_phase THEN
    RAISE EXCEPTION 'Game is not accepting picks';
  END IF;

  SELECT picked_number INTO v_picked
  FROM public.participants
  WHERE id = p_participant_id AND room_id = p_room_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Participant not found';
  END IF;
  IF v_picked IS NOT NULL THEN
    RAISE EXCEPTION 'ALREADY_PICKED';
  END IF;

  SELECT n INTO v_number
  FROM generate_series(1, (SELECT count(*)::int FROM public.participants WHERE room_id = p_room_id)) AS n
  WHERE NOT EXISTS (
    SELECT 1 FROM public.participants
    WHERE room_id = p_room_id AND picked_number = n
  )
  ORDER BY random()
  LIMIT 1;

  PERFORM public.apply_pick(p_room_id, p_participant_id, v_number);
END;
$$;
REVOKE ALL ON FUNCTION public.pick_for_player(UUID, UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.pick_for_player(UUID, UUID) TO authenticated;

-- Host removes a player. Lobby only: once started, their name is in a box
CREATE OR REPLACE FUNCTION public.remove_player(
  p_room_id UUID,
  p_participant_id UUID
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_room public.rooms;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  SELECT * INTO v_room FROM public.rooms WHERE id = p_room_id FOR UPDATE;
  IF NOT FOUND OR v_room.host_id <> v_uid THEN
    RAISE EXCEPTION 'Not authorized';
  END IF;
  IF v_room.is_started THEN
    RAISE EXCEPTION 'Cannot remove players after start';
  END IF;

  DELETE FROM public.participants
  WHERE id = p_participant_id AND room_id = p_room_id AND guest_id <> v_uid::text;
END;
$$;
REVOKE ALL ON FUNCTION public.remove_player(UUID, UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.remove_player(UUID, UUID) TO authenticated;

CREATE OR REPLACE FUNCTION public.reveal_room(p_room_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_host_id UUID;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  SELECT host_id INTO v_host_id FROM public.rooms WHERE id = p_room_id FOR UPDATE;
  IF NOT FOUND OR v_host_id <> v_uid THEN
    RAISE EXCEPTION 'Not authorized';
  END IF;

  UPDATE public.rooms SET reveal_phase = TRUE WHERE id = p_room_id;
END;
$$;
REVOKE ALL ON FUNCTION public.reveal_room(UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.reveal_room(UUID) TO authenticated;

CREATE OR REPLACE FUNCTION public.get_room_results(p_room_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_room public.rooms;
  v_me public.participants;
  v_order JSONB;
  v_all_picked BOOLEAN;
  v_is_host BOOLEAN;
  v_my_match JSONB := NULL;
  v_master_list JSONB := NULL;
  v_match_id TEXT;
BEGIN
  IF v_uid IS NULL OR NOT public.is_room_member(p_room_id) THEN
    RAISE EXCEPTION 'Not authorized';
  END IF;

  SELECT * INTO v_room FROM public.rooms WHERE id = p_room_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'ROOM_NOT_FOUND';
  END IF;

  v_is_host := (v_room.host_id = v_uid);

  SELECT * INTO v_me
  FROM public.participants
  WHERE room_id = p_room_id AND guest_id = v_uid::text;

  SELECT NOT EXISTS (
    SELECT 1 FROM public.participants
    WHERE room_id = p_room_id AND picked_number IS NULL
  ) AND EXISTS (
    SELECT 1 FROM public.participants
    WHERE room_id = p_room_id
  ) INTO v_all_picked;

  SELECT gift_order INTO v_order FROM public.room_secrets WHERE room_id = p_room_id;
  IF v_order IS NULL THEN
    SELECT jsonb_agg(id::text ORDER BY joined_at ASC) INTO v_order
    FROM public.participants
    WHERE room_id = p_room_id;
  END IF;

  IF v_room.reveal_phase AND v_me.id IS NOT NULL AND v_me.picked_number IS NOT NULL THEN
    v_match_id := v_order ->> (v_me.picked_number - 1);
    SELECT jsonb_build_object(
      'name', p.name,
      'avatar_url', coalesce(p.avatar_url, ''),
      'wishlist', coalesce(pw.wishlist, '')
    ) INTO v_my_match
    FROM public.participants p
    LEFT JOIN public.participant_wishlists pw ON pw.participant_id = p.id
    WHERE p.id::text = v_match_id;
  END IF;

  IF v_is_host AND (v_me.id IS NULL OR v_room.host_can_view_master) AND (v_room.reveal_phase OR v_all_picked) THEN
    SELECT jsonb_agg(
      jsonb_build_object(
        'id', p.id,
        'name', p.name,
        'gifter_name', g.name
      ) ORDER BY p.joined_at ASC
    ) INTO v_master_list
    FROM public.participants p
    LEFT JOIN public.participants g
      ON p.picked_number IS NOT NULL
      AND g.id::text = (v_order ->> (p.picked_number - 1))
    WHERE p.room_id = p_room_id;
  END IF;

  RETURN jsonb_build_object(
    'my_match', v_my_match,
    'master_list', v_master_list
  );
END;
$$;
REVOKE ALL ON FUNCTION public.get_room_results(UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_room_results(UUID) TO authenticated;

CREATE OR REPLACE FUNCTION public.reset_game(p_room_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_host_id UUID;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  SELECT host_id INTO v_host_id FROM public.rooms WHERE id = p_room_id FOR UPDATE;
  IF NOT FOUND OR v_host_id <> v_uid THEN
    RAISE EXCEPTION 'Not authorized';
  END IF;

  DELETE FROM public.room_secrets WHERE room_id = p_room_id;

  UPDATE public.rooms
  SET is_started = FALSE, reveal_phase = FALSE, price_rule = 'Open budget', gift_order = NULL
  WHERE id = p_room_id;

  UPDATE public.participants
  SET picked_number = NULL
  WHERE room_id = p_room_id;
END;
$$;
REVOKE ALL ON FUNCTION public.reset_game(UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.reset_game(UUID) TO authenticated;

CREATE OR REPLACE FUNCTION public.leave_room(p_room_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_room public.rooms;
  v_next_host_guest TEXT;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  SELECT * INTO v_room FROM public.rooms WHERE id = p_room_id FOR UPDATE;
  IF NOT FOUND THEN
    RETURN;
  END IF;

  IF v_room.host_id = v_uid THEN
    SELECT guest_id INTO v_next_host_guest
    FROM public.participants
    WHERE room_id = p_room_id AND guest_id <> v_uid::text AND left_at IS NULL
    ORDER BY joined_at ASC
    LIMIT 1;

    IF v_next_host_guest IS NOT NULL THEN
      UPDATE public.rooms SET host_id = v_next_host_guest::uuid WHERE id = p_room_id;
    ELSIF NOT v_room.is_started OR NOT EXISTS (
      SELECT 1 FROM public.participants
      WHERE room_id = p_room_id AND guest_id <> v_uid::text
    ) THEN
      DELETE FROM public.rooms WHERE id = p_room_id;
      RETURN;
    END IF;
    -- Otherwise a game is running but everyone else has left: keep the room so
    -- players can come back to it
  END IF;

  IF v_room.is_started THEN
    UPDATE public.participants SET left_at = now()
    WHERE room_id = p_room_id AND guest_id = v_uid::text;
  ELSE
    DELETE FROM public.participants WHERE room_id = p_room_id AND guest_id = v_uid::text;
  END IF;
END;
$$;
REVOKE ALL ON FUNCTION public.leave_room(UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.leave_room(UUID) TO authenticated;

-- 12.7 Strict RLS & least-privilege table grants
REVOKE ALL ON public.rooms, public.participants FROM anon;
REVOKE INSERT, UPDATE, DELETE ON public.rooms, public.participants FROM authenticated;
GRANT SELECT ON public.rooms, public.participants TO authenticated;

DROP POLICY IF EXISTS "Anyone can read participants" ON public.participants;
DROP POLICY IF EXISTS "Guests can join rooms" ON public.participants;
DROP POLICY IF EXISTS "Guests can update own row" ON public.participants;
DROP POLICY IF EXISTS "Guests can leave rooms" ON public.participants;
DROP POLICY IF EXISTS "Allow logged in users" ON public.participants;
DROP POLICY IF EXISTS "Members can read participants" ON public.participants;

CREATE POLICY "Members can read participants"
  ON public.participants FOR SELECT
  TO authenticated
  USING (public.is_room_member(room_id));

DROP POLICY IF EXISTS "Anyone can read rooms" ON public.rooms;
DROP POLICY IF EXISTS "Anyone can create rooms" ON public.rooms;
DROP POLICY IF EXISTS "Anyone can update rooms" ON public.rooms;
DROP POLICY IF EXISTS "Anyone can delete empty rooms" ON public.rooms;
DROP POLICY IF EXISTS "Allow players to join" ON public.rooms;
DROP POLICY IF EXISTS "Members can read rooms" ON public.rooms;

CREATE POLICY "Members can read rooms"
  ON public.rooms FOR SELECT
  TO authenticated
  USING (public.is_room_member(id));
