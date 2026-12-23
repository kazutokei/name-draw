-- Handles players who leave a running game, and lets the host pick for or remove players.
-- Safe on a live project: adds one empty column and updates functions; changes no
-- existing rooms, players or picks. Run this file on its own in the Supabase SQL Editor,
-- after supabase-fix-secret-leak.sql and before deploying the website. Do NOT re-run
-- supabase-migration.sql on a live project (it briefly recreates the old open policies).

-- When a player leaves a running game their row stays (their name is in a
--       box), so remember that they left
ALTER TABLE public.participants
  ADD COLUMN IF NOT EXISTS left_at TIMESTAMPTZ DEFAULT NULL;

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

  IF char_length(v_code) <> 6 THEN
    RAISE EXCEPTION 'ROOM_NOT_FOUND';
  END IF;

  SELECT * INTO v_room FROM public.rooms WHERE code = v_code FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'ROOM_NOT_FOUND';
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
    VALUES (v_room.id, v_uid, v_uid::text, v_player_name, coalesce(p_avatar_url, ''))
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

NOTIFY pgrst, 'reload schema';
