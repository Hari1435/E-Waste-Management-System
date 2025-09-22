-- Fix the status constraint to allow simplified status values
-- This migration ensures the constraint allows: PENDING, APPROVED, REJECTED, SCHEDULED, STARTED, PICKED_UP, COMPLETED, CANCELLED

-- First, update any existing records with old statuses to new ones
UPDATE ewaste_requests 
SET status = 'STARTED' 
WHERE status IN ('STARTED_TO_USER', 'ON_THE_WAY_TO_USER');

UPDATE ewaste_requests 
SET status = 'COMPLETED' 
WHERE status = 'ON_THE_WAY_BACK';

-- Drop the existing constraint that's causing issues
ALTER TABLE ewaste_requests DROP CONSTRAINT IF EXISTS ewaste_requests_status_check;

-- Add new constraint with all allowed status values including simplified ones
ALTER TABLE ewaste_requests ADD CONSTRAINT ewaste_requests_status_check 
CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED', 'SCHEDULED', 'STARTED', 'PICKED_UP', 'COMPLETED', 'CANCELLED'));
