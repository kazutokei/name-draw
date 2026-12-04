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
