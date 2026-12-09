-- ============================================================================
-- SareeVerse Normal Admin Account Promotion Script
-- ============================================================================
-- Run this in Supabase Dashboard -> SQL Editor -> New Query
-- (Never store or hardcode passwords in SQL or frontend source code.)
-- ============================================================================

-- 1. Ensure email is confirmed in auth.users
UPDATE auth.users
SET email_confirmed_at = COALESCE(email_confirmed_at, now())
WHERE lower(email) = lower('naveenkumar2k08@gmail.com');

-- 2. Assign normal 'admin' role in public.profiles
INSERT INTO public.profiles (id, email, full_name, role)
SELECT id, email, COALESCE(raw_user_meta_data ->> 'full_name', 'SareeVerse Admin'), 'admin'
FROM auth.users
WHERE lower(email) = lower('naveenkumar2k08@gmail.com')
ON CONFLICT (id) DO UPDATE
SET role = 'admin';

-- 3. Verify the admin role was assigned:
SELECT id, email, role, created_at
FROM public.profiles
WHERE lower(email) = lower('naveenkumar2k08@gmail.com');
