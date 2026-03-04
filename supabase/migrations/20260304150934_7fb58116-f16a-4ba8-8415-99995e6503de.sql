
-- Allow admins to insert food items
CREATE POLICY "Admins can insert food items"
ON public.food_items
FOR INSERT
TO authenticated
WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Allow admins to update food items
CREATE POLICY "Admins can update food items"
ON public.food_items
FOR UPDATE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

-- Allow admins to delete food items
CREATE POLICY "Admins can delete food items"
ON public.food_items
FOR DELETE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));
