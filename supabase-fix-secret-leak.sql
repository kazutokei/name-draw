-- Stops players from learning who drew them before the reveal.
-- Safe on a live project: replaces two functions, changes no rooms, players or picks.
-- Run this file on its own in the Supabase SQL Editor. Do NOT re-run
-- supabase-migration.sql on a live project (it briefly recreates the old open policies).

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
  v_order JSONB;
  v_own_pos INT;
  v_swap_num INT;
  v_own_val TEXT;
  v_other_val TEXT;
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
  WHERE val = v_me.id::text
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
  WHERE id = v_me.id;
END;
$$;
REVOKE ALL ON FUNCTION public.pick_gift(UUID, INT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.pick_gift(UUID, INT) TO authenticated;
