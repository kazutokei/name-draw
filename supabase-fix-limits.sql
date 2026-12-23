-- Counts wrong room codes towards the rate limit, caps the occasion text and stops
-- avatars from pointing at outside web addresses.
-- Safe on a live project: replaces functions only; changes no rooms, players or picks.
-- Deploy the website FIRST, then run this file on its own in the Supabase SQL Editor,
-- after supabase-fix-leaving-players.sql. Do NOT re-run supabase-migration.sql on a
-- live project (it briefly recreates the old open policies).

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
  IF char_length(coalesce(p_avatar_url, '')) > 8000 THEN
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
    IF char_length(coalesce(p_avatar_url, '')) > 8000 THEN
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
  IF char_length(coalesce(p_avatar_url, '')) > 8000 THEN
    RAISE EXCEPTION 'Invalid avatar URL';
  END IF;

  UPDATE public.participants
  SET name = v_clean_name, avatar_url = public.clean_avatar(p_avatar_url)
  WHERE room_id = p_room_id AND guest_id = v_uid::text;
END;
$$;
REVOKE ALL ON FUNCTION public.update_my_profile_in_room(UUID, TEXT, TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.update_my_profile_in_room(UUID, TEXT, TEXT) TO authenticated;
