-- Update the request status enum to use simplified flow
-- Remove old statuses and keep only: PENDING, APPROVED, REJECTED, SCHEDULED, STARTED, PICKED_UP, COMPLETED, CANCELLED

-- First, update any existing records with old statuses to new ones
UPDATE ewaste_requests 
SET status = 'STARTED' 
WHERE status IN ('STARTED_TO_USER', 'ON_THE_WAY_TO_USER');

UPDATE ewaste_requests 
SET status = 'COMPLETED' 
WHERE status = 'ON_THE_WAY_BACK';

-- For PostgreSQL, we need to drop the old constraint and create a new one
ALTER TABLE ewaste_requests DROP CONSTRAINT IF EXISTS ewaste_requests_status_check;

-- Add new constraint with simplified status values
ALTER TABLE ewaste_requests ADD CONSTRAINT ewaste_requests_status_check 
CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED', 'SCHEDULED', 'STARTED', 'PICKED_UP', 'COMPLETED', 'CANCELLED'));
