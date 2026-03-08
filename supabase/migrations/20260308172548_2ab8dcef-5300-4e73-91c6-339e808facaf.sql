
-- 1. Add unique constraint on water_logs for upsert to work
ALTER TABLE public.water_logs ADD CONSTRAINT water_logs_user_date_unique UNIQUE (user_id, log_date);

-- 2. Allow authenticated users to search profiles by name (for friend leaderboard)
CREATE POLICY "Authenticated users can search profiles by name"
ON public.profiles
FOR SELECT
TO authenticated
USING (true);

-- 3. Allow friends to view each other's meal_logs (for leaderboard stats)
CREATE POLICY "Friends can view meal logs"
ON public.meal_logs
FOR SELECT
TO authenticated
USING (
  auth.uid() = user_id
  OR EXISTS (
    SELECT 1 FROM public.friendships
    WHERE status = 'accepted'
    AND (
      (user_id = auth.uid() AND friend_id = meal_logs.user_id)
      OR (friend_id = auth.uid() AND user_id = meal_logs.user_id)
    )
  )
);

-- Drop the old restrictive policies that conflict
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can view own meal logs" ON public.meal_logs;
