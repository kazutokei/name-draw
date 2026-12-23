-- Stops start_game from reshuffling a game that is already running.
-- Safe on a live project: replaces one function, changes no rooms, players or picks.
-- Run this file on its own in the Supabase SQL Editor. Do NOT re-run
-- supabase-migration.sql on a live project (it briefly recreates the old open policies).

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
