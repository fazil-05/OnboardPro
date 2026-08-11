-- ============================================================
-- OnboardPro: Registration & Approval Flow Migration (FIXED)
-- Run this in Supabase SQL Editor
-- NOTE: Uses DROP POLICY IF EXISTS + CREATE (safe to re-run)
-- ============================================================

-- Step 1: Add 'pending_approval' to user_status enum safely
-- (Enums can only add values, not remove — this is idempotent)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_enum
    WHERE enumlabel = 'pending_approval'
      AND enumtypid = 'user_status'::regtype
  ) THEN
    ALTER TYPE user_status ADD VALUE 'pending_approval';
  END IF;
END $$;

-- Step 2: Add registration columns to users table (all idempotent)
ALTER TABLE users
  ADD COLUMN IF NOT EXISTS registration_notes TEXT,
  ADD COLUMN IF NOT EXISTS department_id UUID REFERENCES departments(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS phone TEXT,
  ADD COLUMN IF NOT EXISTS designation TEXT,
  ADD COLUMN IF NOT EXISTS expected_joining_date DATE,
  ADD COLUMN IF NOT EXISTS rejected_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS approved_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS approved_by UUID REFERENCES users(id) ON DELETE SET NULL;

-- Step 3: RLS Policies (DROP IF EXISTS first, then CREATE)

-- Allow authenticated users to insert their own row on signup
DROP POLICY IF EXISTS "Users can insert own registration" ON users;
CREATE POLICY "Users can insert own registration"
  ON users FOR INSERT TO authenticated
  WITH CHECK (id = auth.uid());

-- Allow users to read their own record (and admins to read all)
DROP POLICY IF EXISTS "pending_approval_self_read" ON users;
CREATE POLICY "pending_approval_self_read"
  ON users FOR SELECT TO authenticated
  USING (
    id = auth.uid()
    OR (SELECT role FROM users WHERE id = auth.uid()) IN ('admin', 'super_admin', 'mentor')
  );

-- Allow admins to update any user (for approve/reject)
DROP POLICY IF EXISTS "Admins can update pending registrations" ON users;
CREATE POLICY "Admins can update pending registrations"
  ON users FOR UPDATE TO authenticated
  USING (
    (SELECT role FROM users WHERE id = auth.uid()) IN ('admin', 'super_admin')
  );
