
-- Allow authenticated users to upload to their own folder in food-photos
CREATE POLICY "Users can upload own food photos"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'food-photos' 
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- Allow public read access to food-photos
CREATE POLICY "Public read access for food photos"
ON storage.objects
FOR SELECT
TO public
USING (bucket_id = 'food-photos');

-- Allow users to delete their own photos
CREATE POLICY "Users can delete own food photos"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'food-photos' 
  AND (storage.foldername(name))[1] = auth.uid()::text
);
