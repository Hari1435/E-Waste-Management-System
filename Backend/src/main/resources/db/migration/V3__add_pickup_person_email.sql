-- Add pickup_person_email column to ewaste_requests table if it doesn't exist
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'ewaste_requests' AND column_name = 'pickup_person_email') THEN
        ALTER TABLE ewaste_requests ADD COLUMN pickup_person_email VARCHAR(255);
    END IF;
END $$;

-- Create index for better query performance if it doesn't exist
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_indexes 
                   WHERE tablename = 'ewaste_requests' AND indexname = 'idx_ewaste_requests_pickup_person_email') THEN
        CREATE INDEX idx_ewaste_requests_pickup_person_email ON ewaste_requests(pickup_person_email);
    END IF;
END $$;
