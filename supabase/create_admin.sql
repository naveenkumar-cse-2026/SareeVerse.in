-- ============================================================================
-- SareeVerse Admin Account Promotion Script
-- ============================================================================
-- Step 1: In Supabase Dashboard -> Authentication -> Users -> "Add user",
--         create your admin account with your email and a strong password.
--         (Check "Auto Confirm User" so you can log in immediately.)
--
-- Step 2: Replace 'owner@example.com' below with your admin email and run this
--         query in Supabase SQL Editor.
-- ============================================================================

INSERT INTO public.profiles (id, email, full_name, role)
SELECT id, email, COALESCE(raw_user_meta_data ->> 'full_name', 'SareeVerse Admin'), 'admin'
FROM auth.users
WHERE lower(email) = lower('owner@example.com')
ON CONFLICT (id) DO UPDATE
SET role = 'admin';

-- Verify the admin role was assigned:
SELECT id, email, role, created_at
FROM public.profiles
WHERE role = 'admin';
