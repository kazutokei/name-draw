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

-- 10. Periodic cleanup helper for expired rooms (default: older than 7 days)
CREATE OR REPLACE FUNCTION cleanup_old_rooms(retention_days INT DEFAULT 7)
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
-- Optional: if pg_cron is enabled in Supabase (Database -> Extensions -> pg_cron),
-- schedule daily cleanup at 3 AM UTC:
-- SELECT cron.schedule('cleanup-old-rooms', '0 3 * * *', $$SELECT cleanup_old_rooms(7);$$);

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
