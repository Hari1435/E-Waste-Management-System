-- Simple approach: Add pickup person columns to ewaste_requests table
-- This will fail gracefully if columns already exist

-- Add pickup_person_name column
ALTER TABLE ewaste_requests ADD COLUMN IF NOT EXISTS pickup_person_name VARCHAR(255);

-- Add pickup_person_phone column  
ALTER TABLE ewaste_requests ADD COLUMN IF NOT EXISTS pickup_person_phone VARCHAR(20);

-- Update existing records with pickup person details
UPDATE ewaste_requests 
SET pickup_person_name = pp.full_name,
    pickup_person_phone = pp.phone_number
FROM pickup_persons pp 
WHERE ewaste_requests.pickup_person_email = pp.email 
AND ewaste_requests.pickup_person_email IS NOT NULL
AND ewaste_requests.pickup_person_name IS NULL;