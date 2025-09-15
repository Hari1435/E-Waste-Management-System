-- Add pickup_person_email column to ewaste_requests table
ALTER TABLE ewaste_requests ADD COLUMN pickup_person_email VARCHAR(255);

-- Create index for better query performance
CREATE INDEX idx_ewaste_requests_pickup_person_email ON ewaste_requests(pickup_person_email);
