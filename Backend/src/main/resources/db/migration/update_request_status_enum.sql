-- Migration script to update RequestStatus enum to include new pickup statuses
-- This script adds the new detailed pickup statuses to the existing constraint

-- First, check if we're dealing with an enum type or check constraint
-- If using enum type, we need to add new values
DO $$
BEGIN
    -- Check if request_status enum type exists
    IF EXISTS (SELECT 1 FROM pg_type WHERE typname = 'request_status') THEN
        -- Add new enum values if they don't exist
        IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'STARTED_TO_USER' AND enumtypid = (SELECT oid FROM pg_type WHERE typname = 'request_status')) THEN
            ALTER TYPE request_status ADD VALUE 'STARTED_TO_USER';
        END IF;
        
        IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'ON_THE_WAY_TO_USER' AND enumtypid = (SELECT oid FROM pg_type WHERE typname = 'request_status')) THEN
            ALTER TYPE request_status ADD VALUE 'ON_THE_WAY_TO_USER';
        END IF;
        
        IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'PICKED_UP' AND enumtypid = (SELECT oid FROM pg_type WHERE typname = 'request_status')) THEN
            ALTER TYPE request_status ADD VALUE 'PICKED_UP';
        END IF;
        
        IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'ON_THE_WAY_BACK' AND enumtypid = (SELECT oid FROM pg_type WHERE typname = 'request_status')) THEN
            ALTER TYPE request_status ADD VALUE 'ON_THE_WAY_BACK';
        END IF;
        
        RAISE NOTICE 'Updated request_status enum type with new values';
    ELSE
        -- If no enum type exists, check for check constraints on ewaste_requests table
        IF EXISTS (SELECT 1 FROM information_schema.table_constraints 
                  WHERE constraint_type = 'CHECK' 
                  AND table_name = 'ewaste_requests' 
                  AND constraint_name LIKE '%status%') THEN
            
            -- Drop existing check constraint
            ALTER TABLE ewaste_requests DROP CONSTRAINT IF EXISTS ewaste_requests_status_check;
            
            -- Add new check constraint with all status values
            ALTER TABLE ewaste_requests ADD CONSTRAINT ewaste_requests_status_check 
            CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED', 'SCHEDULED', 
                             'STARTED_TO_USER', 'ON_THE_WAY_TO_USER', 'PICKED_UP', 
                             'ON_THE_WAY_BACK', 'COMPLETED', 'CANCELLED'));
            
            RAISE NOTICE 'Updated check constraint with new status values';
        ELSE
            RAISE NOTICE 'No enum type or check constraint found for status column';
        END IF;
    END IF;
END $$;

-- Verify the changes
SELECT 
    CASE 
        WHEN EXISTS (SELECT 1 FROM pg_type WHERE typname = 'request_status') THEN 'ENUM_TYPE'
        WHEN EXISTS (SELECT 1 FROM information_schema.table_constraints 
                    WHERE constraint_type = 'CHECK' 
                    AND table_name = 'ewaste_requests' 
                    AND constraint_name LIKE '%status%') THEN 'CHECK_CONSTRAINT'
        ELSE 'NO_CONSTRAINT'
    END as constraint_type;
