-- Add image type and label columns to request_images table
DO $$
BEGIN
    -- Add image_type column if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'request_images' AND column_name = 'image_type') THEN
        ALTER TABLE request_images ADD COLUMN image_type VARCHAR(50);
    END IF;
    
    -- Add image_label column if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'request_images' AND column_name = 'image_label') THEN
        ALTER TABLE request_images ADD COLUMN image_label VARCHAR(100);
    END IF;
    
END $$;

-- Create index for better performance on image_type
CREATE INDEX IF NOT EXISTS idx_request_images_type ON request_images(image_type);
