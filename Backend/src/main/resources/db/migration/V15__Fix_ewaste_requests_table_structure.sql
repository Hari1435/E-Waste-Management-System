-- Fix ewaste_requests table structure to match entity
DO $$
BEGIN
    -- Rename device_condition to condition
    IF EXISTS (SELECT 1 FROM information_schema.columns 
               WHERE table_name = 'ewaste_requests' AND column_name = 'device_condition') 
       AND NOT EXISTS (SELECT 1 FROM information_schema.columns 
                       WHERE table_name = 'ewaste_requests' AND column_name = 'condition') THEN
        ALTER TABLE ewaste_requests RENAME COLUMN device_condition TO condition;
    END IF;
    
    -- Add description column if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'ewaste_requests' AND column_name = 'description') THEN
        ALTER TABLE ewaste_requests ADD COLUMN description TEXT;
    END IF;
    
    -- Add has_data column if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'ewaste_requests' AND column_name = 'has_data') THEN
        ALTER TABLE ewaste_requests ADD COLUMN has_data BOOLEAN DEFAULT FALSE;
    END IF;
    
    -- Add data_wipe_required column if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'ewaste_requests' AND column_name = 'data_wipe_required') THEN
        ALTER TABLE ewaste_requests ADD COLUMN data_wipe_required BOOLEAN DEFAULT FALSE;
    END IF;
    
    -- Add preferred_date column if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'ewaste_requests' AND column_name = 'preferred_date') THEN
        ALTER TABLE ewaste_requests ADD COLUMN preferred_date DATE;
    END IF;
    
    -- Add time_slot column if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'ewaste_requests' AND column_name = 'time_slot') THEN
        ALTER TABLE ewaste_requests ADD COLUMN time_slot VARCHAR(50);
    END IF;
    
    -- Add rejection_reason column if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'ewaste_requests' AND column_name = 'rejection_reason') THEN
        ALTER TABLE ewaste_requests ADD COLUMN rejection_reason TEXT;
    END IF;
    
    -- Rename preferred_time_slot to time_slot if needed
    IF EXISTS (SELECT 1 FROM information_schema.columns 
               WHERE table_name = 'ewaste_requests' AND column_name = 'preferred_time_slot') 
       AND EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'ewaste_requests' AND column_name = 'time_slot') THEN
        -- Copy data from preferred_time_slot to time_slot if time_slot is empty
        UPDATE ewaste_requests SET time_slot = preferred_time_slot WHERE time_slot IS NULL;
        -- Drop the old column
        ALTER TABLE ewaste_requests DROP COLUMN preferred_time_slot;
    ELSIF EXISTS (SELECT 1 FROM information_schema.columns 
                  WHERE table_name = 'ewaste_requests' AND column_name = 'preferred_time_slot') THEN
        ALTER TABLE ewaste_requests RENAME COLUMN preferred_time_slot TO time_slot;
    END IF;
    
    -- Rename additional_notes to description if needed
    IF EXISTS (SELECT 1 FROM information_schema.columns 
               WHERE table_name = 'ewaste_requests' AND column_name = 'additional_notes') 
       AND EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'ewaste_requests' AND column_name = 'description') THEN
        -- Copy data from additional_notes to description if description is empty
        UPDATE ewaste_requests SET description = additional_notes WHERE description IS NULL;
        -- Drop the old column
        ALTER TABLE ewaste_requests DROP COLUMN additional_notes;
    ELSIF EXISTS (SELECT 1 FROM information_schema.columns 
                  WHERE table_name = 'ewaste_requests' AND column_name = 'additional_notes') THEN
        ALTER TABLE ewaste_requests RENAME COLUMN additional_notes TO description;
    END IF;
    
    -- Make model column nullable (it's required in table but optional in entity)
    IF EXISTS (SELECT 1 FROM information_schema.columns 
               WHERE table_name = 'ewaste_requests' AND column_name = 'model' AND is_nullable = 'NO') THEN
        ALTER TABLE ewaste_requests ALTER COLUMN model DROP NOT NULL;
    END IF;
    
    -- Drop unused columns if they exist
    IF EXISTS (SELECT 1 FROM information_schema.columns 
               WHERE table_name = 'ewaste_requests' AND column_name = 'purchase_year') THEN
        ALTER TABLE ewaste_requests DROP COLUMN purchase_year;
    END IF;
    
    IF EXISTS (SELECT 1 FROM information_schema.columns 
               WHERE table_name = 'ewaste_requests' AND column_name = 'image_urls') THEN
        ALTER TABLE ewaste_requests DROP COLUMN image_urls;
    END IF;
    
END $$;
