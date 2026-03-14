
-- Fix friendship self-accept: only recipient can update
DROP POLICY IF EXISTS "Users can update own friendships" ON public.friendships;
CREATE POLICY "Only recipient can update friendships"
  ON public.friendships
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = friend_id);

-- Fix profiles data exposure: replace broad SELECT with own-profile only
DROP POLICY IF EXISTS "Authenticated users can search profiles by name" ON public.profiles;
CREATE POLICY "Users can view own profile"
  ON public.profiles
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);
