
-- Prevent users from updating their own subscription_status
-- Only admins should be able to change subscription_status
CREATE OR REPLACE FUNCTION public.prevent_subscription_self_update()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  -- If subscription_status is being changed and the user is not an admin
  IF NEW.subscription_status IS DISTINCT FROM OLD.subscription_status THEN
    IF NOT has_role(auth.uid(), 'admin') THEN
      NEW.subscription_status := OLD.subscription_status;
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER prevent_subscription_self_update_trigger
BEFORE UPDATE ON public.profiles
FOR EACH ROW
EXECUTE FUNCTION public.prevent_subscription_self_update();
