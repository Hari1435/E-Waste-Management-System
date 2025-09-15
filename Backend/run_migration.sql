-- Simple migration script to fix PostgreSQL constraint for new status values
-- Run this script against your PostgreSQL database to add the new status values

-- Method 1: If using enum type, add new values
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_type WHERE typname = 'request_status') THEN
        ALTER TYPE request_status ADD VALUE IF NOT EXISTS 'STARTED_TO_USER';
        ALTER TYPE request_status ADD VALUE IF NOT EXISTS 'ON_THE_WAY_TO_USER';
        ALTER TYPE request_status ADD VALUE IF NOT EXISTS 'PICKED_UP';
        ALTER TYPE request_status ADD VALUE IF NOT EXISTS 'ON_THE_WAY_BACK';
        RAISE NOTICE 'Added new values to request_status enum';
    END IF;
END $$;

-- Method 2: If using check constraint, update it
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.table_constraints 
              WHERE constraint_type = 'CHECK' 
              AND table_name = 'ewaste_requests' 
              AND constraint_name LIKE '%status%') THEN
        
        ALTER TABLE ewaste_requests DROP CONSTRAINT IF EXISTS ewaste_requests_status_check;
        ALTER TABLE ewaste_requests ADD CONSTRAINT ewaste_requests_status_check 
        CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED', 'SCHEDULED', 
                         'STARTED_TO_USER', 'ON_THE_WAY_TO_USER', 'PICKED_UP', 
                         'ON_THE_WAY_BACK', 'COMPLETED', 'CANCELLED'));
        RAISE NOTICE 'Updated status check constraint';
    END IF;
END $$;
