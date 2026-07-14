
-- 1. Promote the first-registered user to super_admin right now
UPDATE profiles
SET role = 'super_admin', updated_at = now()
WHERE id = (SELECT id FROM profiles ORDER BY created_at ASC LIMIT 1);

-- 2. Function: when a new profile is created, if no super_admin exists yet → make them super_admin
CREATE OR REPLACE FUNCTION auto_promote_first_super_admin()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Only promote if there is currently no super_admin
  IF NOT EXISTS (SELECT 1 FROM profiles WHERE role = 'super_admin') THEN
    NEW.role := 'super_admin';
  END IF;
  RETURN NEW;
END;
$$;

-- 3. Attach trigger on INSERT into profiles (fires before row is saved)
DROP TRIGGER IF EXISTS trg_auto_promote_first_super_admin ON profiles;
CREATE TRIGGER trg_auto_promote_first_super_admin
  BEFORE INSERT ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION auto_promote_first_super_admin();
